import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';

const apiKey = process.env.GEMINI_API_KEY;
export const ttsAi = apiKey
  ? new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

export const ALLOWED_VOICES = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);
export const MAX_TEXT_LENGTH = 1000;

const MAX_CACHE_ENTRIES = 120;
const CACHE_DIR = path.join(os.tmpdir(), 'compasslab-tts-cache');

export type AudioMimeType = 'audio/wav' | 'audio/mpeg';
export type AudioProvider = 'gemini_tts' | 'native_cloud_tts';

export interface CachedAudioEntry {
  base64: string;
  mimeType: AudioMimeType;
  provider: AudioProvider;
}

const audioCache = new Map<string, CachedAudioEntry>();
const inFlightTts = new Map<string, Promise<CachedAudioEntry>>();

let liteCooldownUntilMs = 0;
let flashCooldownUntilMs = 0;

function ensureCacheDir() {
  try {
    if (!fs.existsSync(CACHE_DIR)) {
      fs.mkdirSync(CACHE_DIR, { recursive: true });
    }
  } catch {
    // Non-fatal in serverless environments
  }
}

function getCacheFilePath(cacheKey: string, ext: 'wav' | 'mp3'): string {
  const hash = crypto.createHash('sha256').update(cacheKey).digest('hex');
  return path.join(CACHE_DIR, `${hash}.${ext}`);
}

function setMemoryAudioCache(key: string, entry: CachedAudioEntry) {
  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey) {
      audioCache.delete(oldestKey);
    }
  }
  audioCache.set(key, entry);
}

export function readCachedAudio(cacheKey: string): CachedAudioEntry | null {
  const mem = audioCache.get(cacheKey);
  if (mem) return mem;

  try {
    const wavPath = getCacheFilePath(cacheKey, 'wav');
    if (fs.existsSync(wavPath)) {
      const base64 = fs.readFileSync(wavPath).toString('base64');
      if (base64.length > 0) {
        const entry: CachedAudioEntry = {
          base64,
          mimeType: 'audio/wav',
          provider: 'gemini_tts',
        };
        setMemoryAudioCache(cacheKey, entry);
        return entry;
      }
    }

    const mp3Path = getCacheFilePath(cacheKey, 'mp3');
    if (fs.existsSync(mp3Path)) {
      const base64 = fs.readFileSync(mp3Path).toString('base64');
      if (base64.length > 0) {
        const entry: CachedAudioEntry = {
          base64,
          mimeType: 'audio/mpeg',
          provider: 'native_cloud_tts',
        };
        setMemoryAudioCache(cacheKey, entry);
        return entry;
      }
    }
  } catch {
    // Ignore /tmp read errors
  }

  return null;
}

function persistCachedAudio(cacheKey: string, entry: CachedAudioEntry) {
  setMemoryAudioCache(cacheKey, entry);
  try {
    ensureCacheDir();
    const ext = entry.mimeType === 'audio/mpeg' ? 'mp3' : 'wav';
    const filePath = getCacheFilePath(cacheKey, ext);
    fs.writeFileSync(filePath, Buffer.from(entry.base64, 'base64'));
  } catch {
    // Non-fatal in serverless environments
  }
}

function isQuotaError(err: unknown): { isQuota: boolean; retrySeconds: number } {
  const rawMessage = err instanceof Error ? err.message : String(err || '');
  const lower = rawMessage.toLowerCase();
  const isQuota =
    lower.includes('429') ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('rate-limit');
  return { isQuota, retrySeconds: 45 };
}

async function generateWithGeminiModel(
  model: 'gemini-3.8-flash-lite-tts' | 'gemini-3.8-flash-tts',
  rawText: string,
  voiceName: string,
  style: string
): Promise<string> {
  if (!ttsAi) {
    throw new Error('GEMINI_NOT_CONFIGURED');
  }

  const response = await ttsAi.models.generateContent({
    model,
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: rawText,
            speechMetadata: { style },
          },
        ],
      },
    ],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data ?? null;
  if (!base64Audio) {
    throw new Error('EMPTY_AUDIO_PAYLOAD');
  }
  return base64Audio;
}

function splitTextForCloudTts(text: string, maxLen = 180): string[] {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) return [];
  if (normalized.length <= maxLen) return [normalized];

  const segments = normalized.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let current = '';

  const pushWordSplit = (longSeg: string) => {
    const words = longSeg.split(/\s+/);
    let line = '';
    for (const w of words) {
      if (!line) {
        line = w.slice(0, maxLen);
      } else if (line.length + 1 + w.length <= maxLen) {
        line += ` ${w}`;
      } else {
        chunks.push(line);
        line = w.slice(0, maxLen);
      }
    }
    if (line) chunks.push(line);
  };

  for (const seg of segments) {
    if (seg.length > maxLen) {
      if (current) {
        chunks.push(current);
        current = '';
      }
      const subParts = seg.split(/(?<=[,;:])\s+/);
      for (const sub of subParts) {
        if (sub.length > maxLen) {
          pushWordSplit(sub);
        } else if (!current) {
          current = sub;
        } else if (current.length + 1 + sub.length <= maxLen) {
          current += ` ${sub}`;
        } else {
          chunks.push(current);
          current = sub;
        }
      }
      continue;
    }

    if (!current) {
      current = seg;
    } else if (current.length + 1 + seg.length <= maxLen) {
      current += ` ${seg}`;
    } else {
      chunks.push(current);
      current = seg;
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

function getCloudVoiceLocale(voiceName: string): string {
  if (voiceName === 'Charon' || voiceName === 'Fenrir') return 'en-GB';
  if (voiceName === 'Zephyr') return 'en-AU';
  return 'en-US';
}

async function fetchCloudNativeEnglishMp3(rawText: string, voiceName: string): Promise<string> {
  const chunks = splitTextForCloudTts(rawText, 180);
  if (chunks.length === 0) {
    throw new Error('EMPTY_TEXT');
  }

  const locale = getCloudVoiceLocale(voiceName);
  const buffers: Buffer[] = [];

  for (const chunk of chunks) {
    const url =
      `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob` +
      `&tl=${encodeURIComponent(locale)}&q=${encodeURIComponent(chunk)}`;

    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        Accept: 'audio/mpeg,audio/*;q=0.9,*/*;q=0.8',
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      throw new Error(`CLOUD_TTS_HTTP_${res.status}`);
    }

    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.byteLength === 0) {
      throw new Error('CLOUD_TTS_EMPTY');
    }
    buffers.push(buf);
  }

  return Buffer.concat(buffers).toString('base64');
}

async function synthesizeBestRealNativeAudio(
  rawText: string,
  voiceName: string,
  style: string
): Promise<CachedAudioEntry> {
  const now = Date.now();

  if (ttsAi && now >= liteCooldownUntilMs) {
    try {
      const base64 = await generateWithGeminiModel(
        'gemini-3.8-flash-lite-tts',
        rawText,
        voiceName,
        style
      );
      return { base64, mimeType: 'audio/wav', provider: 'gemini_tts' };
    } catch (err) {
      const q = isQuotaError(err);
      if (q.isQuota) {
        liteCooldownUntilMs = Date.now() + q.retrySeconds * 1000;
      }
    }
  }

  if (ttsAi && Date.now() >= flashCooldownUntilMs) {
    try {
      const base64 = await generateWithGeminiModel(
        'gemini-3.8-flash-tts',
        rawText,
        voiceName,
        style
      );
      return { base64, mimeType: 'audio/wav', provider: 'gemini_tts' };
    } catch (err) {
      const q = isQuotaError(err);
      if (q.isQuota) {
        flashCooldownUntilMs = Date.now() + q.retrySeconds * 1000;
      }
    }
  }

  const mp3Base64 = await fetchCloudNativeEnglishMp3(rawText, voiceName);
  return {
    base64: mp3Base64,
    mimeType: 'audio/mpeg',
    provider: 'native_cloud_tts',
  };
}

export async function generateOrGetSpeech(
  rawText: string,
  voiceName: string,
  style: string
): Promise<{ entry: CachedAudioEntry; cached: boolean }> {
  const cacheKey = `${voiceName}::${style}::${rawText}`;
  const cached = readCachedAudio(cacheKey);
  if (cached) {
    return { entry: cached, cached: true };
  }

  let generationPromise = inFlightTts.get(cacheKey);
  if (!generationPromise) {
    generationPromise = (async () => {
      try {
        const generated = await synthesizeBestRealNativeAudio(rawText, voiceName, style);
        persistCachedAudio(cacheKey, generated);
        return generated;
      } finally {
        inFlightTts.delete(cacheKey);
      }
    })();

    inFlightTts.set(cacheKey, generationPromise);
  }

  const entry = await generationPromise;
  return { entry, cached: false };
}

export function getHealthSnapshot() {
  return {
    ok: true,
    platform: 'vercel',
    ttsConfigured: Boolean(ttsAi),
    cachedClips: audioCache.size,
    liteInCooldown: Date.now() < liteCooldownUntilMs,
    flashInCooldown: Date.now() < flashCooldownUntilMs,
  };
}
