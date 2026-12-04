import {
  ALLOWED_VOICES,
  MAX_TEXT_LENGTH,
  generateOrGetSpeech,
} from '../_ttsCore';

interface ServerlessRequest {
  method?: string;
  body?: unknown;
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
  end: () => void;
}

export default async function handler(req: ServerlessRequest, res: ServerlessResponse) {
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  try {
    let bodyObj: Record<string, unknown> = {};
    if (typeof req.body === 'string') {
      try {
        bodyObj = JSON.parse(req.body) as Record<string, unknown>;
      } catch {
        bodyObj = {};
      }
    } else if (req.body && typeof req.body === 'object') {
      bodyObj = req.body as Record<string, unknown>;
    }

    const rawText = typeof bodyObj.text === 'string' ? bodyObj.text.trim() : '';
    const requestedVoice = typeof bodyObj.voice === 'string' ? bodyObj.voice : 'Kore';
    const style =
      typeof bodyObj.style === 'string' && bodyObj.style.trim().length > 0
        ? bodyObj.style.trim().slice(0, 160)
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
    const { entry, cached } = await generateOrGetSpeech(rawText, voiceName, style);

    res.status(200).json({
      audioBase64: entry.base64,
      mimeType: entry.mimeType,
      provider: entry.provider,
      voice: voiceName,
      cached,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'TTS_UNAVAILABLE';
    console.info(`Vercel TTS using offline fallback (${msg}).`);
    res.status(200).json({
      audioBase64: null,
      fallbackMode: 'device_voice',
      reason: 'Using built-in device English voice.',
    });
  }
}
