export function sanitizeAudioErrorMessage(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) {
    return 'Native Gemini voice is unavailable right now. You can use Device Voice below.';
  }

  // Never expose raw Google RPC JSON dumps to students or teachers
  if (trimmed.startsWith('{') || trimmed.includes('"RESOURCE_EXHAUSTED"') || trimmed.includes('"quotaMetric"')) {
    const lower = trimmed.toLowerCase();
    if (lower.includes('perday') || lower.includes('per day')) {
      return 'Gemini voice free-tier daily quota (10 requests/day) was reached. Tap "Play Device Voice" to keep listening, or use a billing-enabled key in Settings > Secrets.';
    }
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate-limit')) {
      return 'Too many Gemini voice requests right now. Wait a moment or tap "Play Device Voice" to keep listening.';
    }
    return 'Native Gemini voice is temporarily unavailable. You can tap "Play Device Voice" below.';
  }

  return trimmed;
}

export function buildDialogueNarrationScript(
  lines: ReadonlyArray<{ speaker: string; text: string }>
): string {
  return lines
    .map((line) => `${line.speaker}: ${line.text.trim()}`)
    .join(' ');
}
