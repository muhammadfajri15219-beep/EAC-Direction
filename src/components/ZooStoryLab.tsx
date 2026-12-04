import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Square,
  Volume2,
  Eye,
  EyeOff,
  CheckCircle2,
  Clock,
  Unlock,
} from 'lucide-react';
import {
  ACTIVITY_5_QUESTIONS,
  PRE_LISTENING_QUESTIONS,
  ZOO_DIALOGUE,
  type DialogueLine,
} from '../data/lessonData';
import {
  playSfx,
  preloadNativeAudio,
  speakNative,
  speakWithBrowserVoice,
  stopActiveSpeech,
} from '../utils/audioService';
import { buildDialogueNarrationScript } from '../logic/ttsHelpers';
import { CharacterAvatar3D, type CharacterId } from './CharacterAvatar3D';
import { VoiceStatusBanner } from './VoiceStatusBanner';

function speakerToCharId(speaker: DialogueLine['speaker']): CharacterId {
  if (speaker === 'Otis') return 'otis';
  if (speaker === 'Adit') return 'adit';
  return 'policeman';
}

interface ZooStoryLabProps {
  onAwardXp: (amount: number, reason: string) => void;
  onProceedToMap: () => void;
}

export function ZooStoryLab({ onAwardXp, onProceedToMap }: ZooStoryLabProps) {
  const [activeLineId, setActiveLineId] = useState<string | null>(null);
  const [isPlayingStory, setIsPlayingStory] = useState(false);
  const [playsUsed, setPlaysUsed] = useState(0);
  const [playsUnlocked, setPlaysUnlocked] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [lastSpokenText, setLastSpokenText] = useState<string>(
    buildDialogueNarrationScript(ZOO_DIALOGUE)
  );

  const [preAnswers, setPreAnswers] = useState<Record<string, string>>({});
  const [act4Answer, setAct4Answer] = useState<string | null>(null);
  const [act5Answers, setAct5Answers] = useState<Record<string, string>>({});
  const [scoredIds, setScoredIds] = useState<Record<string, boolean>>({});

  const storyRunIdRef = useRef(0);
  const maxPlays = playsUnlocked ? 99 : 2;

  useEffect(() => {
    return () => {
      storyRunIdRef.current += 1;
      stopActiveSpeech();
    };
  }, []);

  const stopStoryPlayback = () => {
    storyRunIdRef.current += 1;
    stopActiveSpeech();
    setIsPlayingStory(false);
    setActiveLineId(null);
  };

  const playDialogueSequence = async (lines: DialogueLine[], countAsFullPlay: boolean) => {
    if (countAsFullPlay && playsUsed >= maxPlays) return;
    if (lines.length === 0) return;

    stopStoryPlayback();
    const myRunId = storyRunIdRef.current;
    setAudioError(null);

    const script = buildDialogueNarrationScript(lines);
    setLastSpokenText(script);
    setIsPlayingStory(true);

    if (countAsFullPlay) {
      setPlaysUsed((p) => p + 1);
    }

    for (let i = 0; i < lines.length; i += 1) {
      if (storyRunIdRef.current !== myRunId) return;

      const line = lines[i];
      const nextLine = lines[i + 1];
      if (nextLine) {
        preloadNativeAudio({
          text: nextLine.text,
          voice: nextLine.voice,
          style: nextLine.style,
        });
      }

      setActiveLineId(line.id);
      const res = await speakNative({
        text: line.text,
        voice: line.voice,
        style: line.style,
      });

      if (storyRunIdRef.current !== myRunId || res.superseded) {
        return;
      }

      if (!res.ok) {
        setIsPlayingStory(false);
        setActiveLineId(null);
        setAudioError(res.error || 'Unable to load native story audio.');
        return;
      }
    }

    if (storyRunIdRef.current === myRunId) {
      setIsPlayingStory(false);
      setActiveLineId(null);
    }
  };

  const playSingleLine = async (line: DialogueLine) => {
    stopStoryPlayback();
    const myRunId = storyRunIdRef.current;
    setAudioError(null);
    setLastSpokenText(`${line.speaker} says: ${line.text}`);
    setActiveLineId(line.id);
    const res = await speakNative({
      text: line.text,
      voice: line.voice,
      style: line.style,
      onEnd: () => {
        if (storyRunIdRef.current === myRunId) {
          setActiveLineId(null);
        }
      },
    });
    if (storyRunIdRef.current === myRunId && !res.ok) {
      setActiveLineId(null);
      setAudioError(res.error || 'Unable to play speaker line.');
    }
  };

  const handleAnswerPre = (qId: string, option: string, correct: string) => {
    setPreAnswers((prev) => ({ ...prev, [qId]: option }));
    if (option === correct) {
      playSfx('correct');
      if (!scoredIds[qId]) {
        setScoredIds((prev) => ({ ...prev, [qId]: true }));
        onAwardXp(20, 'Pre-listening check');
      }
    } else {
      playSfx('wrong');
    }
  };

  const handleAnswerAct4 = (val: string) => {
    setAct4Answer(val);
    if (val === 'yes') {
      playSfx('correct');
      if (!scoredIds['act4']) {
        setScoredIds((prev) => ({ ...prev, act4: true }));
        onAwardXp(30, 'Solved Activity 4 Listening Goal');
      }
    } else {
      playSfx('wrong');
    }
  };

  const handleAnswerAct5 = (qId: string, optId: string, correctId: string) => {
    setAct5Answers((prev) => ({ ...prev, [qId]: optId }));
    if (optId === correctId) {
      playSfx('correct');
      if (!scoredIds[qId]) {
        setScoredIds((prev) => ({ ...prev, [qId]: true }));
        onAwardXp(25, 'Solved Zoo Story Question');
      }
    } else {
      playSfx('wrong');
    }
  };

  const activeLine = ZOO_DIALOGUE.find((l) => l.id === activeLineId) || null;

  return (
    <div className="space-y-8">
      {/* Audio Player & 3D Cast Stage */}
      <section className="rounded-3xl border-2 border-sky-200 bg-white p-6 md:p-8 space-y-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-sky-700 mb-1">
              Stage 4 · Listening Adventure (15 min) · Audio: To the Zoo
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              Story Lab: Otis &amp; Adit Go to the Zoo
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Listen to the 20-second preview first, then listen closely to the whole story (2-play challenge!).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <span className="text-xs font-mono font-bold tabular-nums text-slate-700 mr-1">
              Plays used: {playsUsed}/{playsUnlocked ? '∞' : '2'}
            </span>
            {playsUsed >= 2 && !playsUnlocked && (
              <button
                type="button"
                onClick={() => setPlaysUnlocked(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 whitespace-nowrap"
              >
                <Unlock className="w-3.5 h-3.5" />
                Unlock Extra Play
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowTranscript((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              {showTranscript ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              {showTranscript ? 'Hide Words' : 'Show Words'}
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 rounded-2xl border-2 border-amber-200 bg-amber-50/50 p-5 flex flex-col justify-between gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-amber-950 border-b border-amber-200/70 pb-3">
              <span className="font-bold">
                9:30 AM · Race to the 10:00 AM Walrus Show!
              </span>
              <span className="font-semibold text-amber-800">3D Story Cast</span>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              {(
                [
                  { id: 'otis', name: 'Otis', sub: 'Checks Watch (9:30)', border: 'border-amber-200' },
                  { id: 'adit', name: 'Adit', sub: 'Holds Zoo Map', border: 'border-sky-200' },
                  { id: 'policeman', name: 'Mr. Policeman', sub: 'Gives Directions', border: 'border-indigo-200' },
                ] as const
              ).map((cast) => {
                const isSpeakingNow = activeLine?.speaker === cast.name;
                return (
                  <div
                    key={cast.id}
                    className={`rounded-2xl border-2 p-3 flex flex-col items-center text-center gap-2.5 transition-all bg-white ${
                      isSpeakingNow ? 'border-sky-500 shadow-md' : cast.border
                    }`}
                  >
                    <CharacterAvatar3D
                      character={cast.id}
                      size="lg"
                      isSpeaking={isSpeakingNow}
                      className="w-20 h-20 sm:w-28 sm:h-28"
                    />
                    <div>
                      <div className="text-xs sm:text-sm font-bold text-slate-900">
                        {cast.name}
                      </div>
                      <div className="text-[11px] font-medium text-slate-600">
                        {isSpeakingNow ? 'Speaking now...' : cast.sub}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={isPlayingStory}
                onClick={() =>
                  void playDialogueSequence(
                    ZOO_DIALOGUE.filter((l) => l.part === 'pre_listening'),
                    false
                  )
                }
                className="inline-flex items-center gap-2 rounded-xl border-2 border-amber-300 bg-white px-4 py-2.5 text-xs font-bold text-amber-900 hover:bg-amber-50 disabled:opacity-50 whitespace-nowrap"
              >
                <Clock className="w-4 h-4 text-amber-600" />
                Play Preview (First 20s)
              </button>

              {!isPlayingStory ? (
                <button
                  type="button"
                  disabled={playsUsed >= maxPlays}
                  onClick={() => void playDialogueSequence(ZOO_DIALOGUE, true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-500 border-b-4 border-sky-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-sky-600 disabled:opacity-50 whitespace-nowrap"
                >
                  <Play className="w-4 h-4" />
                  {playsUsed >= maxPlays
                    ? '2 Plays Completed'
                    : `Play Full Story (${2 - Math.min(2, playsUsed)} left)`}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopStoryPlayback}
                  className="inline-flex items-center gap-2 rounded-xl bg-rose-500 border-b-4 border-rose-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-rose-600 whitespace-nowrap"
                >
                  <Square className="w-4 h-4" />
                  Stop Story
                </button>
              )}
            </div>

            {activeLine && (
              <div className="rounded-xl border-2 border-sky-300 bg-white p-3.5 text-sm">
                <span className="font-bold text-sky-700">{activeLine.speaker}: </span>
                <span className="text-slate-800">
                  {showTranscript ? activeLine.text : 'Listen closely to the native speaker!'}
                </span>
              </div>
            )}

            {audioError && (
              <VoiceStatusBanner
                message={audioError}
                onPlayDeviceVoice={() => speakWithBrowserVoice(lastSpokenText)}
                onDismiss={() => setAudioError(null)}
              />
            )}
          </div>

          {/* Dialogue Script */}
          <div className="lg:col-span-5 rounded-2xl border-2 border-slate-200 bg-slate-50/70 p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900">
                Story Lines (Tap any line to hear!)
              </h3>
              <span className="text-xs font-semibold text-sky-700">3 Native Voices</span>
            </div>

            <div className="space-y-2.5 overflow-y-auto max-h-72 pr-1">
              {ZOO_DIALOGUE.map((line) => {
                const isActive = activeLineId === line.id;
                return (
                  <button
                    key={line.id}
                    type="button"
                    onClick={() => void playSingleLine(line)}
                    className={`w-full text-left rounded-2xl border-2 p-3 transition-colors ${
                      isActive
                        ? 'border-sky-500 bg-sky-50'
                        : 'border-slate-200 bg-white hover:bg-sky-50/40'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
                      <span className="inline-flex items-center gap-2 font-bold text-slate-900">
                        <CharacterAvatar3D
                          character={speakerToCharId(line.speaker)}
                          size="sm"
                          isSpeaking={isActive}
                          className="w-7 h-7 rounded-lg"
                        />
                        {line.speaker}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono font-semibold">
                        <Volume2 className="w-3.5 h-3.5 text-sky-600" />
                        {line.timeLabel}
                      </span>
                    </div>
                    {showTranscript ? (
                      <p className="text-xs text-slate-800 leading-relaxed">{line.text}</p>
                    ) : (
                      <p className="text-xs text-slate-500 italic">
                        Listening mystery mode — tap to hear this line!
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Pre-Listening + Activity 4 Check */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border-2 border-emerald-200 bg-white p-6 space-y-4 shadow-sm">
          <div className="text-xs font-bold text-emerald-700">
            Pre-Listening Check (First 20s)
          </div>
          <h3 className="text-lg font-bold text-slate-900">Warm-Up Story Clues</h3>
          <div className="space-y-4">
            {PRE_LISTENING_QUESTIONS.map((q) => {
              const picked = preAnswers[q.id];
              return (
                <div key={q.id} className="space-y-2">
                  <p className="text-sm font-bold text-slate-800">{q.questionEn}</p>
                  <div className="space-y-1.5">
                    {q.options.map((opt) => {
                      const isPicked = picked === opt;
                      const isRight = isPicked && opt === q.answer;
                      const isWrong = isPicked && opt !== q.answer;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleAnswerPre(q.id, opt, q.answer)}
                          className={`w-full text-left rounded-xl border-2 px-3.5 py-2 text-xs font-semibold transition-colors ${
                            isRight
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                              : isWrong
                              ? 'border-rose-300 bg-rose-50 text-rose-800'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-sky-50'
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
        </div>

        <div className="rounded-3xl border-2 border-amber-200 bg-white p-6 flex flex-col justify-between space-y-4 shadow-sm">
          <div className="space-y-4">
            <div className="text-xs font-bold text-amber-700">
              Listening Mission · Activity 4
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              Do Otis and Adit find their way to the zoo in time?
            </h3>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleAnswerAct4('yes')}
                className={`rounded-2xl border-2 py-3.5 px-4 text-sm font-bold transition-colors ${
                  act4Answer === 'yes'
                    ? 'border-emerald-500 bg-emerald-500 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-emerald-50'
                }`}
              >
                Yes, they do!
              </button>
              <button
                type="button"
                onClick={() => handleAnswerAct4('no')}
                className={`rounded-2xl border-2 py-3.5 px-4 text-sm font-bold transition-colors ${
                  act4Answer === 'no'
                    ? 'border-rose-400 bg-rose-50 text-rose-800'
                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-rose-50'
                }`}
              >
                No, they don&apos;t.
              </button>
            </div>
            {act4Answer === 'yes' && (
              <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Correct! Mr. Policeman tells them to go straight and turn left at the first T-junction.
                </span>
              </div>
            )}
          </div>
          <div className="text-xs text-slate-500 border-t border-slate-100 pt-3">
            Tip: Try hiding the words on your first listen, share ideas with a friend, then listen once more!
          </div>
        </div>
      </section>

      {/* Post-Listening Task (Activity 5) */}
      <section className="rounded-3xl border-2 border-indigo-200 bg-white p-6 md:p-8 space-y-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-indigo-700 mb-1">
              Post-Listening Speed Challenge · Activity 5
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              Zoo Story Detective Questions
            </h3>
          </div>
          <span className="text-sm font-mono font-bold tabular-nums text-indigo-700">
            {ACTIVITY_5_QUESTIONS.filter((q) => act5Answers[q.id] === q.correctId).length}/4 correct
          </span>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {ACTIVITY_5_QUESTIONS.map((q, idx) => {
            const picked = act5Answers[q.id];
            return (
              <div
                key={q.id}
                className="rounded-2xl border-2 border-slate-200 bg-slate-50/70 p-5 space-y-3"
              >
                <div>
                  <span className="text-xs font-bold text-indigo-700">
                    Question 0{idx + 1}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 mt-0.5">
                    {q.questionEn}
                  </h4>
                </div>
                <div className="space-y-2">
                  {q.options.map((opt) => {
                    const isPicked = picked === opt.id;
                    const isRight = isPicked && opt.id === q.correctId;
                    const isWrong = isPicked && opt.id !== q.correctId;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleAnswerAct5(q.id, opt.id, q.correctId)}
                        className={`w-full text-left rounded-xl border-2 px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                          isRight
                            ? 'border-emerald-500 bg-emerald-500 text-white'
                            : isWrong
                            ? 'border-rose-300 bg-rose-50 text-rose-800'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-indigo-50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onProceedToMap}
            className="rounded-xl bg-emerald-500 border-b-4 border-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-600 active:translate-y-0.5 transition-all whitespace-nowrap"
          >
            Continue to Interactive City Map →
          </button>
        </div>
      </section>
    </div>
  );
}
