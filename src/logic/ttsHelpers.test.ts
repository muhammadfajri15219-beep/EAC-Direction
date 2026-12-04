import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDialogueNarrationScript, sanitizeAudioErrorMessage } from './ttsHelpers.ts';

test('sanitizeAudioErrorMessage replaces raw 429 JSON quota dumps with friendly guidance', () => {
  const rawDailyJson =
    '{"error":{"code":429,"message":"You exceeded your current quota","status":"RESOURCE_EXHAUSTED","details":[{"quotaMetric":"generativelanguage.googleapis.com/generate_content_free_tier_requests","quotaId":"GenerateRequestsPerDayPerProjectPerModel-FreeTier"}]}}';
  const cleaned = sanitizeAudioErrorMessage(rawDailyJson);
  assert.ok(!cleaned.includes('{'));
  assert.ok(cleaned.includes('10 requests/day'));
  assert.ok(cleaned.includes('Play Device Voice'));
});

test('sanitizeAudioErrorMessage preserves already friendly messages', () => {
  const friendly = 'Gemini voice reached its per-minute free limit.';
  assert.equal(sanitizeAudioErrorMessage(friendly), friendly);
});

test('buildDialogueNarrationScript combines dialogue lines into one readable script', () => {
  const script = buildDialogueNarrationScript([
    { speaker: 'Otis', text: 'Hurry up, Adit!' },
    { speaker: 'Adit', text: 'Let us ask Mr. Policeman.' },
  ]);
  assert.equal(script, 'Otis: Hurry up, Adit! Adit: Let us ask Mr. Policeman.');
});
