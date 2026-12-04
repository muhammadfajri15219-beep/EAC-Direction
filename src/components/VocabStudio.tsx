import React, { useState } from 'react';
import { Volume2, CheckCircle2, RotateCw, Eye, Gauge } from 'lucide-react';
import { ACTIVITY_3_CHECK, VOCAB_ITEMS, type VocabItem } from '../data/lessonData';
import { DirectionSignGlyph } from './DirectionGlyphs';
import { CharacterAvatar3D, ZooWarmerScene3D } from './CharacterAvatar3D';
import { playSfx, speakNative, speakWithBrowserVoice } from '../utils/audioService';
import { VoiceStatusBanner } from './VoiceStatusBanner';

interface VocabStudioProps {
  onAwardXp: (amount: number, reason: string) => void;
  onProceedToStory: () => void;
}

export function VocabStudio({ onAwardXp, onProceedToStory }: VocabStudioProps) {
  const [warmerRevealed, setWarmerRevealed] = useState(false);
  const [slowMode, setSlowMode] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [listenedIds, setListenedIds] = useState<Record<string, boolean>>({});
  const [audioError, setAudioError] = useState<string | null>(null);
  const [lastSpokenText, setLastSpokenText] = useState<string>('');

  const [act3Answers, setAct3Answers] = useState<Record<string, string>>({});
  const [act3Checked, setAct3Checked] = useState<Record<string, boolean>>({});

  const handleSpeakVocab = async (item: VocabItem) => {
    setAudioError(null);
    setPlayingId(item.id);
    setLastSpokenText(item.voiceCue);

    const result = await speakNative({
      text: item.voiceCue,
      voice: 'Kore',
      style: 'Cheerful, crystal-clear elementary English teacher pronouncing direction words',
      playbackRate: slowMode ? 0.82 : 1.0,
      onEnd: () => setPlayingId(null),
      onError: (msg) => {
        setPlayingId(null);
        setAudioError(msg);
      },
    });

    if (result.ok && !listenedIds[item.id]) {
      setListenedIds((prev) => ({ ...prev, [item.id]: true }));
      onAwardXp(15, `Heard "${item.word}"`);
    }
  };

  const handleToggleFlip = (id: string) => {
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelectAct3 = (questionId: string, option: string, correctAnswer: string) => {
    setAct3Answers((prev) => ({ ...prev, [questionId]: option }));
    if (option === correctAnswer) {
      playSfx('correct');
      if (!act3Checked[questionId]) {
        setAct3Checked((prev) => ({ ...prev, [questionId]: true }));
        onAwardXp(25, 'Solved Signpost Match');
      }
    } else {
      playSfx('wrong');
    }
  };

  const listenedCount = Object.keys(listenedIds).length;
  const act3CompletedCount = Object.keys(act3Checked).length;

  return (
    <div className="space-y-10">
      {/* Stage 1: 3D Warmer Scene (Activity 1) */}
      <section
        aria-labelledby="warmer-heading"
        className="rounded-3xl border-2 border-sky-200 bg-white p-6 md:p-8 shadow-sm"
      >
        <div className="grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7">
            <ZooWarmerScene3D />
          </div>
          <div className="lg:col-span-5 space-y-5">
            <div className="text-xs font-bold text-sky-700">
              Stage 1 · Warmer (5 min) · Activity 1
            </div>
            <h2
              id="warmer-heading"
              className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 text-balance"
            >
              Where is Adit going today?
            </h2>
            <p className="text-slate-700 text-base leading-relaxed">
              Look closely at our 3D street adventure! Adit is holding a map and chatting with Mr. Policeman. What is Adit asking for?
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  const cue = 'Adit is asking for directions to the zoo.';
                  setWarmerRevealed(true);
                  setAudioError(null);
                  setLastSpokenText(cue);
                  void speakNative({
                    text: cue,
                    voice: 'Kore',
                    playbackRate: slowMode ? 0.85 : 1.0,
                    onError: (msg) => setAudioError(msg),
                  });
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-500 border-b-4 border-sky-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-600 active:translate-y-0.5 transition-all whitespace-nowrap"
              >
                <Eye className="w-4 h-4" />
                {warmerRevealed ? 'Hear Answer Again' : 'Reveal Answer & Hear Audio'}
              </button>
            </div>

            {warmerRevealed && (
              <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-4 text-sm flex items-center gap-3">
                <CharacterAvatar3D character="adit" size="sm" />
                <div>
                  <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Answer: Adit is asking for directions to the zoo!</span>
                  </div>
                  <p className="mt-0.5 text-emerald-800 text-xs">
                    Let’s learn the 6 magic direction words so we can help him!
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Stage 2: 6 Colorful Direction Word Cards */}
      <section aria-labelledby="vocab-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-emerald-700 mb-1">
              Stage 2 · Vocabulary Adventure (10 min) · Activity 2
            </div>
            <h2 id="vocab-heading" className="text-2xl font-bold text-slate-900">
              Six Magic Direction Words
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Tap Hear to listen to our native speaker, flip cards for clues, and collect all 6 words!
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-sm font-mono font-bold tabular-nums text-sky-700">
              {listenedCount}/6 heard
            </span>
            <button
              type="button"
              onClick={() => setSlowMode((v) => !v)}
              aria-pressed={slowMode}
              className={`inline-flex items-center gap-2 rounded-xl border-2 px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                slowMode
                  ? 'border-amber-400 bg-amber-50 text-amber-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Gauge className="w-4 h-4" />
              {slowMode ? 'Speed: 0.82x (Slow)' : 'Speed: 1.0x (Normal)'}
            </button>
          </div>
        </div>

        {audioError && (
          <VoiceStatusBanner
            message={audioError}
            onPlayDeviceVoice={() => {
              if (lastSpokenText) {
                speakWithBrowserVoice(lastSpokenText, slowMode ? 0.8 : 0.95);
              }
            }}
            onDismiss={() => setAudioError(null)}
          />
        )}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {VOCAB_ITEMS.map((item, idx) => {
            const isFlipped = Boolean(flippedIds[item.id]);
            const isPlaying = playingId === item.id;
            const isHeard = Boolean(listenedIds[item.id]);

            return (
              <article
                key={item.id}
                className={`rounded-3xl border-2 p-6 flex flex-col justify-between transition-colors shadow-sm ${
                  isHeard
                    ? 'border-emerald-400 bg-emerald-50/40'
                    : `${item.cardBorder} ${item.cardBg}`
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-600 mb-4">
                    <span className="font-semibold">
                      0{idx + 1}. Target Word · <span className="font-mono">{item.ipa}</span>
                    </span>
                    {isHeard && (
                      <span className="font-bold text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" />
                        Collected!
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-5 mb-4">
                    <div className="shrink-0">
                      <DirectionSignGlyph
                        kind={
                          item.id as 'turn' | 'left' | 'right' | 'straight' | 'go' | 'stop'
                        }
                      />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-slate-900">{item.word}</h3>
                      <p className={`text-xs font-bold mt-0.5 ${item.accentText}`}>
                        {item.kidHint}
                      </p>
                    </div>
                  </div>

                  {!isFlipped ? (
                    <p className="text-sm text-slate-800 font-medium leading-relaxed">
                      “{item.exampleEn}”
                    </p>
                  ) : (
                    <div className="rounded-2xl bg-white border border-slate-200 p-3.5 text-sm space-y-1">
                      <p className="font-bold text-slate-900">What it means</p>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {item.definitionEn}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-5 mt-5 border-t border-slate-200/70">
                  <button
                    type="button"
                    onClick={() => void handleSpeakVocab(item)}
                    aria-label={`Play native speaker audio for ${item.word}`}
                    className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-bold text-white transition-all active:translate-y-0.5 whitespace-nowrap ${
                      isPlaying ? 'bg-slate-800 border-b-4 border-slate-950' : item.btnBg
                    }`}
                  >
                    <Volume2 className="w-4 h-4" />
                    {isPlaying ? 'Speaking...' : `Hear "${item.word}"`}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFlip(item.id)}
                    aria-label={`Flip card details for ${item.word}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    {isFlipped ? 'Example' : 'Meaning'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Stage 3: Activity 3 Signpost Check */}
      <section
        aria-labelledby="act3-heading"
        className="rounded-3xl border-2 border-violet-200 bg-white p-6 md:p-8 space-y-6 shadow-sm"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-violet-700 mb-1">
              Stage 3 · Signpost Match Check (5 min) · Activity 3
            </div>
            <h2 id="act3-heading" className="text-xl font-bold text-slate-900">
              Can You Match All 3 Road Signs?
            </h2>
          </div>
          <span className="text-sm font-mono font-bold tabular-nums text-violet-700">
            {act3CompletedCount}/3 solved
          </span>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {ACTIVITY_3_CHECK.map((q) => {
            const selected = act3Answers[q.id];
            const isCorrect = selected === q.answer;

            return (
              <div
                key={q.id}
                className="rounded-2xl border-2 border-slate-200 bg-slate-50/70 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500">{q.label}</span>
                    {isCorrect && (
                      <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" />
                        Awesome!
                      </span>
                    )}
                  </div>
                  <div className="flex justify-center py-2">
                    <DirectionSignGlyph kind={q.visualType} className="w-16 h-16" />
                  </div>
                  <p className="text-sm font-bold text-slate-900">{q.promptEn}</p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {q.options.map((opt) => {
                    const isPicked = selected === opt;
                    const optCorrect = isPicked && opt === q.answer;
                    const optWrong = isPicked && opt !== q.answer;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleSelectAct3(q.id, opt, q.answer)}
                        className={`rounded-xl border-2 px-2.5 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                          optCorrect
                            ? 'border-emerald-500 bg-emerald-500 text-white'
                            : optWrong
                            ? 'border-rose-400 bg-rose-50 text-rose-700'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-sky-50 hover:border-sky-300'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onProceedToStory}
            className="rounded-xl bg-sky-500 border-b-4 border-sky-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-600 active:translate-y-0.5 transition-all whitespace-nowrap"
          >
            Continue to Zoo Audio Story →
          </button>
        </div>
      </section>
    </div>
  );
}
