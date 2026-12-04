import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Dedicated TTS client using v1beta as required by Gemini 3.8 TTS models
const apiKey = process.env.GEMINI_API_KEY;
const ttsAi = apiKey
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

const ALLOWED_VOICES = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);
const MAX_CACHE_ENTRIES = 240;
const MAX_TEXT_LENGTH = 1000;
const CACHE_DIR = path.resolve(process.cwd(), '.tts-cache');

type AudioMimeType = 'audio/wav' | 'audio/mpeg';
type AudioProvider = 'gemini_tts' | 'native_cloud_tts';

interface CachedAudioEntry {
  base64: string;
  mimeType: AudioMimeType;
  provider: AudioProvider;
}

const audioCache = new Map<string, CachedAudioEntry>();
const inFlightTts = new Map<string, Promise<CachedAudioEntry>>();

let liteCooldownUntilMs = 0;
let flashCooldownUntilMs = 0;
let lastQuotaInfoAt = 0;

function ensureCacheDir() {
  try {
    if (!fs.existsSync(CACHE_DIR)) {
      fs.mkdirSync(CACHE_DIR, { recursive: true });
    }
  } catch {
    // Non-fatal if filesystem is read-only; memory cache still works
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

function readCachedAudio(cacheKey: string): CachedAudioEntry | null {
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
    // Ignore disk read error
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
    // Non-fatal if filesystem is read-only
  }
}

interface ParsedTtsError {
  httpStatus: number;
  code: string;
  message: string;
  retryAfterSeconds?: number;
  scope?: 'minute' | 'day';
}

function parseGeminiTtsError(err: unknown): ParsedTtsError {
  const rawMessage = err instanceof Error ? err.message : String(err || 'Speech synthesis failed.');
  const errStatus =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : undefined;

  let nestedCode: number | undefined = errStatus;
  let nestedStatus = '';
  let nestedMessage = rawMessage;
  let retrySeconds: number | undefined;

  const jsonStart = rawMessage.indexOf('{');
  if (jsonStart !== -1) {
    try {
      const parsed = JSON.parse(rawMessage.slice(jsonStart)) as {
        error?: {
          code?: number;
          status?: string;
          message?: string;
          details?: Array<{ retryDelay?: string }>;
        };
      };
      if (parsed.error) {
        nestedCode = parsed.error.code ?? nestedCode;
        nestedStatus = parsed.error.status ?? '';
        nestedMessage = parsed.error.message ?? nestedMessage;
        for (const d of parsed.error.details ?? []) {
          if (typeof d.retryDelay === 'string') {
            const match = d.retryDelay.match(/(\d+)/);
            if (match) retrySeconds = Number(match[1]);
          }
        }
      }
    } catch {
      // Keep raw string inspection below
    }
  }

  const lower = `${nestedStatus} ${nestedMessage} ${rawMessage}`.toLowerCase();

  if (
    nestedCode === 429 ||
    nestedStatus === 'RESOURCE_EXHAUSTED' ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('rate-limit') ||
    lower.includes('429')
  ) {
    const isDaily =
      lower.includes('perday') ||
      lower.includes('per day') ||
      (retrySeconds !== undefined && retrySeconds > 120);

    const scope: 'minute' | 'day' = isDaily ? 'day' : 'minute';
    const safeRetry = isDaily ? Math.min(retrySeconds ?? 300, 300) : Math.min(retrySeconds ?? 35, 60);

    return {
      httpStatus: 429,
      code: 'TTS_QUOTA_EXCEEDED',
      message: 'Switched to real cloud native English speaker audio.',
      retryAfterSeconds: safeRetry,
      scope,
    };
  }

  if (
    nestedCode === 400 ||
    nestedCode === 401 ||
    nestedCode === 403 ||
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied') ||
    lower.includes('api key')
  ) {
    return {
      httpStatus: 403,
      code: 'TTS_AUTH_ERROR',
      message: 'Using real cloud native English speaker audio.',
    };
  }

  return {
    httpStatus: 502,
    code: 'TTS_UPSTREAM_ERROR',
    message: 'Using real cloud native English speaker audio.',
  };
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
            speechMetadata: {
              style,
            },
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
  if (voiceName === 'Charon' || voiceName === 'Fenrir') {
    return 'en-GB';
  }
  if (voiceName === 'Zephyr') {
    return 'en-AU';
  }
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

  // 1. Try Gemini 3.8 Flash Lite TTS if not in cooldown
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
      const parsed = parseGeminiTtsError(err);
      if (parsed.httpStatus === 429) {
        liteCooldownUntilMs = Date.now() + (parsed.retryAfterSeconds ?? 45) * 1000;
      }
    }
  }

  // 2. Fail over to Gemini 3.8 Flash TTS (separate quota pool) if not in cooldown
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
      const parsed = parseGeminiTtsError(err);
      if (parsed.httpStatus === 429) {
        flashCooldownUntilMs = Date.now() + (parsed.retryAfterSeconds ?? 45) * 1000;
      }
      if (Date.now() - lastQuotaInfoAt > 30000) {
        lastQuotaInfoAt = Date.now();
        console.info(`Gemini TTS quota busy (${parsed.code}); serving real cloud native audio.`);
      }
    }
  }

  // 3. Real Cloud Native English Speaker MP3 audio (en-US / en-GB / en-AU)
  const mp3Base64 = await fetchCloudNativeEnglishMp3(rawText, voiceName);
  return {
    base64: mp3Base64,
    mimeType: 'audio/mpeg',
    provider: 'native_cloud_tts',
  };
}

async function startServer() {
  ensureCacheDir();
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    let diskClips = 0;
    try {
      if (fs.existsSync(CACHE_DIR)) {
        diskClips = fs.readdirSync(CACHE_DIR).filter((f) => f.endsWith('.wav') || f.endsWith('.mp3')).length;
      }
    } catch {
      diskClips = 0;
    }

    res.json({
      ok: true,
      ttsConfigured: Boolean(ttsAi),
      cachedClips: audioCache.size,
      diskClips,
      liteInCooldown: Date.now() < liteCooldownUntilMs,
      flashInCooldown: Date.now() < flashCooldownUntilMs,
    });
  });

  app.post('/api/tts/speak', async (req, res) => {
    try {
      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const requestedVoice = typeof req.body?.voice === 'string' ? req.body.voice : 'Kore';
      const style =
        typeof req.body?.style === 'string' && req.body.style.trim().length > 0
          ? req.body.style.trim().slice(0, 160)
          : 'Clear, friendly native English teacher speaking naturally for elementary learners';

      if (!rawText) {
        res.status(400).json({ error: 'Text is required for speech generation.' });
        return;
      }

      if (rawText.length > MAX_TEXT_LENGTH) {
        res.status(400).json({
          error: `Text must be ${MAX_TEXT_LENGTH} characters or fewer.`,
        });
        return;
      }

      const voiceName = ALLOWED_VOICES.has(requestedVoice) ? requestedVoice : 'Kore';
      const cacheKey = `${voiceName}::${style}::${rawText}`;

      // 1. Always serve cached real WAV or MP3 (memory or disk) instantaneously
      const cached = readCachedAudio(cacheKey);
      if (cached) {
        res.json({
          audioBase64: cached.base64,
          mimeType: cached.mimeType,
          provider: cached.provider,
          voice: voiceName,
          cached: true,
        });
        return;
      }

      // 2. Deduplicate concurrent identical TTS requests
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

      const generated = await generationPromise;
      res.json({
        audioBase64: generated.base64,
        mimeType: generated.mimeType,
        provider: generated.provider,
        voice: voiceName,
        cached: false,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'TTS_UNAVAILABLE';
      console.info(`TTS using offline browser voice fallback (${msg}).`);
      res.json({
        audioBase64: null,
        fallbackMode: 'device_voice',
        reason: 'Using built-in device English voice.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CompassLab server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
