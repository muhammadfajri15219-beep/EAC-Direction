export type TtsVoice = 'Kore' | 'Puck' | 'Zephyr' | 'Charon' | 'Fenrir';

export interface SpeakOptions {
  text: string;
  voice?: TtsVoice;
  style?: string;
  playbackRate?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

const BROWSER_CACHE_NAME = 'compasslab-tts-v2';
const clientAudioUrlCache = new Map<string, string>();
const inFlightAudioFetches = new Map<
  string,
  Promise<{ blobUrl?: string; provider?: string; useDeviceVoice?: boolean }>
>();

let activeAudioEl: HTMLAudioElement | null = null;
let activeSpeechSeq = 0;
let sfxMuted = false;
let audioCtx: AudioContext | null = null;

export function setSfxMuted(muted: boolean) {
  sfxMuted = muted;
}

export function isSfxMuted(): boolean {
  return sfxMuted;
}

export function stopActiveSpeech() {
  activeSpeechSeq += 1;
  if (activeAudioEl) {
    activeAudioEl.onended = null;
    activeAudioEl.onerror = null;
    activeAudioEl.onplay = null;
    activeAudioEl.pause();
    activeAudioEl.currentTime = 0;
    activeAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

async function hashCacheKey(cacheKey: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(cacheKey);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    const hex = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return `/__tts-cache/${hex}`;
  }
  return `/__tts-cache/${encodeURIComponent(cacheKey.slice(0, 120))}`;
}

async function getFromBrowserCache(cacheKey: string): Promise<string | null> {
  if (typeof window === 'undefined' || !('caches' in window)) return null;
  try {
    const cache = await window.caches.open(BROWSER_CACHE_NAME);
    const url = await hashCacheKey(cacheKey);
    const match = await cache.match(url);
    if (!match) return null;
    const blob = await match.blob();
    if (blob.size === 0) return null;
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

async function saveToBrowserCache(cacheKey: string, blob: Blob): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  try {
    const cache = await window.caches.open(BROWSER_CACHE_NAME);
    const url = await hashCacheKey(cacheKey);
    await cache.put(
      url,
      new Response(blob, {
        status: 200,
        headers: { 'Content-Type': blob.type || 'audio/mpeg' },
      })
    );
  } catch {
    // Non-fatal if Cache API storage is unavailable
  }
}

async function fetchAndCacheAudioBlob(
  cacheKey: string,
  text: string,
  voice: TtsVoice,
  style: string
): Promise<{ blobUrl?: string; provider?: string; useDeviceVoice?: boolean }> {
  const existingMem = clientAudioUrlCache.get(cacheKey);
  if (existingMem) return { blobUrl: existingMem, provider: 'cache' };

  const existingDisk = await getFromBrowserCache(cacheKey);
  if (existingDisk) {
    clientAudioUrlCache.set(cacheKey, existingDisk);
    return { blobUrl: existingDisk, provider: 'cache' };
  }

  const existingFlight = inFlightAudioFetches.get(cacheKey);
  if (existingFlight) return existingFlight;

  const flight = (async (): Promise<{
    blobUrl?: string;
    provider?: string;
    useDeviceVoice?: boolean;
  }> => {
    try {
      const res = await fetch('/api/tts/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice, style }),
      });

      if (!res.ok) {
        return { useDeviceVoice: true };
      }

      const payload = (await res.json()) as {
        audioBase64?: string | null;
        mimeType?: string;
        provider?: string;
        fallbackMode?: string;
      };

      if (!payload.audioBase64 || payload.fallbackMode === 'device_voice') {
        return { useDeviceVoice: true };
      }

      const binary = atob(payload.audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: payload.mimeType || 'audio/wav' });
      const blobUrl = URL.createObjectURL(blob);
      clientAudioUrlCache.set(cacheKey, blobUrl);
      void saveToBrowserCache(cacheKey, blob);
      return { blobUrl, provider: payload.provider || 'gemini_tts' };
    } catch {
      return { useDeviceVoice: true };
    } finally {
      inFlightAudioFetches.delete(cacheKey);
    }
  })();

  inFlightAudioFetches.set(cacheKey, flight);
  return flight;
}

export function preloadNativeAudio(options: {
  text: string;
  voice?: TtsVoice;
  style?: string;
}): void {
  const voice = options.voice ?? 'Kore';
  const style =
    options.style ??
    'Clear, friendly native English teacher pronouncing directions for ESL students';
  const cacheKey = `${voice}::${style}::${options.text}`;
  void fetchAndCacheAudioBlob(cacheKey, options.text, voice, style);
}

export async function speakNative(
  options: SpeakOptions
): Promise<{
  ok: boolean;
  error?: string;
  provider?: string;
  superseded?: boolean;
  usedDeviceVoice?: boolean;
}> {
  const {
    text,
    voice = 'Kore',
    style = 'Clear, friendly native English teacher pronouncing directions for ESL students',
    playbackRate = 1.0,
    onStart,
    onEnd,
  } = options;

  stopActiveSpeech();
  const mySeq = activeSpeechSeq;

  const cacheKey = `${voice}::${style}::${text}`;
  const fetched = await fetchAndCacheAudioBlob(cacheKey, text, voice, style);

  // If the user started another audio clip or stopped playback while fetching, abort cleanly
  if (mySeq !== activeSpeechSeq) {
    return { ok: true, superseded: true };
  }

  if (fetched.useDeviceVoice || !fetched.blobUrl) {
    return await speakWithBrowserVoiceAsync(text, playbackRate, mySeq, onStart, onEnd);
  }

  return await new Promise((resolve) => {
    const audio = new Audio(fetched.blobUrl);
    audio.playbackRate = playbackRate;
    activeAudioEl = audio;

    let started = false;
    let settled = false;

    const cleanup = () => {
      if (activeAudioEl === audio) {
        activeAudioEl = null;
      }
    };

    const finishSuccess = () => {
      if (settled) return;
      settled = true;
      cleanup();
      if (mySeq === activeSpeechSeq) {
        onEnd?.();
      }
      resolve({ ok: true, provider: fetched.provider });
    };

    audio.onloadedmetadata = () => {
      audio.playbackRate = playbackRate;
    };

    audio.onplay = () => {
      if (mySeq !== activeSpeechSeq) {
        audio.pause();
        return;
      }
      if (!started) {
        started = true;
        onStart?.();
      }
    };

    audio.onended = () => {
      finishSuccess();
    };

    audio.onerror = () => {
      if (settled) return;
      settled = true;
      cleanup();
      if (mySeq !== activeSpeechSeq) {
        resolve({ ok: true, superseded: true });
        return;
      }
      void speakWithBrowserVoiceAsync(text, playbackRate, mySeq, onStart, onEnd).then(resolve);
    };

    audio.play().catch(() => {
      if (settled) return;
      settled = true;
      cleanup();
      if (mySeq !== activeSpeechSeq) {
        resolve({ ok: true, superseded: true });
        return;
      }
      void speakWithBrowserVoiceAsync(text, playbackRate, mySeq, onStart, onEnd).then(resolve);
    });
  });
}

function speakWithBrowserVoiceAsync(
  text: string,
  rate = 0.95,
  expectedSeq = activeSpeechSeq,
  onStart?: () => void,
  onEnd?: () => void
): Promise<{ ok: boolean; usedDeviceVoice: boolean; superseded?: boolean }> {
  return new Promise((resolve) => {
    if (expectedSeq !== activeSpeechSeq) {
      resolve({ ok: true, usedDeviceVoice: true, superseded: true });
      return;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) {
      onStart?.();
      setTimeout(() => {
        if (expectedSeq === activeSpeechSeq) {
          onEnd?.();
        }
        resolve({ ok: true, usedDeviceVoice: true });
      }, 450);
      return;
    }

    window.speechSynthesis.cancel();
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      if (expectedSeq === activeSpeechSeq) {
        onEnd?.();
      }
      resolve({ ok: true, usedDeviceVoice: true });
    };

    const startSpeaking = () => {
      if (expectedSeq !== activeSpeechSeq) {
        settled = true;
        resolve({ ok: true, usedDeviceVoice: true, superseded: true });
        return;
      }
      try {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        utterance.rate = rate;
        const voices = window.speechSynthesis.getVoices();
        const englishVoice =
          voices.find((v) => v.lang.startsWith('en-US')) ||
          voices.find((v) => v.lang.startsWith('en'));
        if (englishVoice) {
          utterance.voice = englishVoice;
        }
        utterance.onstart = () => {
          if (expectedSeq === activeSpeechSeq) onStart?.();
        };
        utterance.onend = () => finish();
        utterance.onerror = () => finish();

        onStart?.();
        window.speechSynthesis.speak(utterance);

        const wordCount = Math.max(2, text.split(/\s+/).length);
        setTimeout(() => {
          if (!settled) finish();
        }, Math.min(18000, Math.max(900, wordCount * 380)));
      } catch {
        finish();
      }
    };

    const voices = window.speechSynthesis.getVoices();
    if (voices.length === 0 && 'onvoiceschanged' in window.speechSynthesis) {
      let triggered = false;
      const handleVoices = () => {
        if (triggered) return;
        triggered = true;
        window.speechSynthesis.removeEventListener('voiceschanged', handleVoices);
        startSpeaking();
      };
      window.speechSynthesis.addEventListener('voiceschanged', handleVoices);
      setTimeout(() => {
        if (!triggered) {
          triggered = true;
          window.speechSynthesis.removeEventListener('voiceschanged', handleVoices);
          startSpeaking();
        }
      }, 120);
    } else {
      startSpeaking();
    }
  });
}

export function speakWithBrowserVoice(
  text: string,
  rate = 0.95,
  onEnd?: () => void
): boolean {
  activeSpeechSeq += 1;
  const seq = activeSpeechSeq;
  void speakWithBrowserVoiceAsync(text, rate, seq, undefined, onEnd);
  return true;
}

export function playSfx(
  kind: 'correct' | 'wrong' | 'step' | 'fanfare' | 'tug' | 'power_pull' | 'whistle'
) {
  if (sfxMuted || typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    if (!audioCtx) {
      audioCtx = new AudioCtx();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    const ctx = audioCtx;
    const now = ctx.currentTime;

    const tone = (freq: number, startOffset: number, duration: number, type: OscillatorType, gainVal: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + startOffset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    if (kind === 'step') {
      tone(520, 0, 0.07, 'sine', 0.05);
    } else if (kind === 'correct') {
      tone(587.33, 0, 0.12, 'triangle', 0.09);
      tone(880, 0.09, 0.2, 'triangle', 0.1);
    } else if (kind === 'tug') {
      tone(330, 0, 0.08, 'triangle', 0.09);
      tone(493.88, 0.06, 0.12, 'triangle', 0.1);
      tone(659.25, 0.13, 0.16, 'triangle', 0.1);
    } else if (kind === 'power_pull') {
      tone(440, 0, 0.09, 'triangle', 0.1);
      tone(587.33, 0.07, 0.1, 'triangle', 0.1);
      tone(880, 0.14, 0.14, 'triangle', 0.11);
      tone(1174.66, 0.22, 0.22, 'triangle', 0.12);
    } else if (kind === 'whistle') {
      tone(1950, 0, 0.12, 'sine', 0.06);
      tone(2150, 0.14, 0.18, 'sine', 0.06);
    } else if (kind === 'wrong') {
      tone(240, 0, 0.15, 'sawtooth', 0.05);
      tone(185, 0.12, 0.22, 'sawtooth', 0.05);
    } else if (kind === 'fanfare') {
      tone(523.25, 0, 0.12, 'triangle', 0.09);
      tone(659.25, 0.1, 0.12, 'triangle', 0.09);
      tone(783.99, 0.2, 0.14, 'triangle', 0.09);
      tone(1046.5, 0.32, 0.32, 'triangle', 0.11);
    }
  } catch {
    // Ignore browser audio context restrictions
  }
}
