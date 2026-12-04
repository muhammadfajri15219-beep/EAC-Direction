import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  RotateCcw,
  Star,
  Timer,
  Trophy,
  Users,
  XCircle,
} from 'lucide-react';
import {
  TUG_ADIT_QUESTIONS,
  TUG_OTIS_QUESTIONS,
  type QuizQuestion,
} from '../data/lessonData';
import {
  QUESTIONS_PER_TEAM,
  applyTugPull,
  calculateMasteryStars,
  createTugOfWarMatch,
  shuffleOptions,
  type TugMode,
  type TugOfWarState,
  type TugSide,
} from '../logic/quizEngine';
import { playSfx, stopActiveSpeech } from '../utils/audioService';
import { CharacterAvatar3D, TugCharacter3DFigure } from './CharacterAvatar3D';
import { TugOfWarStage3D } from './TugOfWarStage3D';

interface QuizArenaProps {
  onAwardXp: (amount: number, reason: string) => void;
  onProceedToBuilder: () => void;
}

const QUESTION_SECONDS = 18;
const CHOICE_LABELS = ['A', 'B', 'C', 'D'];

export function QuizArena({ onAwardXp, onProceedToBuilder }: QuizArenaProps) {
  const [phase, setPhase] = useState<'setup' | 'playing' | 'results'>('setup');
  const [mode, setMode] = useState<TugMode>('versus_class');
  const [leftName, setLeftName] = useState('Team Adit');
  const [rightName, setRightName] = useState('Team Otis');

  const [match, setMatch] = useState<TugOfWarState>(() =>
    createTugOfWarMatch({ mode: 'versus_class', leftName: 'Team Adit', rightName: 'Team Otis' })
  );
  const [aditDeck, setAditDeck] = useState<QuizQuestion[]>(() => TUG_ADIT_QUESTIONS);
  const [otisDeck, setOtisDeck] = useState<QuizQuestion[]>(() => TUG_OTIS_QUESTIONS);

  const [secondsLeft, setSecondsLeft] = useState(QUESTION_SECONDS);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [answeredTurn, setAnsweredTurn] = useState<{
    question: QuizQuestion;
    side: TugSide;
    questionNum: number;
  } | null>(null);
  const [lastPointsEarned, setLastPointsEarned] = useState(0);
  const [lastMultiplier, setLastMultiplier] = useState(1);
  const [lastPullStrength, setLastPullStrength] = useState(0);
  const [pullAnimSide, setPullAnimSide] = useState<TugSide | null>(null);
  const [botThinking, setBotThinking] = useState(false);

  const botTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (botTimerRef.current) clearTimeout(botTimerRef.current);
      if (animTimerRef.current) clearTimeout(animTimerRef.current);
    };
  }, []);

  const currentQuestion: QuizQuestion | null = useMemo(() => {
    if (match.status !== 'playing') return null;
    if (match.activeSide === 'left') {
      return aditDeck[match.leftTeam.questionsAnswered] ?? null;
    }
    return otisDeck[match.rightTeam.questionsAnswered] ?? null;
  }, [
    aditDeck,
    match.activeSide,
    match.leftTeam.questionsAnswered,
    match.rightTeam.questionsAnswered,
    match.status,
    otisDeck,
  ]);

  const triggerPullAnim = (side: TugSide) => {
    setPullAnimSide(side);
    if (animTimerRef.current) clearTimeout(animTimerRef.current);
    animTimerRef.current = setTimeout(() => setPullAnimSide(null), 800);
  };

  useEffect(() => {
    if (phase !== 'playing' || botThinking || selectedOptionId !== null || match.status !== 'playing') {
      return;
    }

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleAnswer('__timeout__');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  });

  const finishMatch = (finalState: TugOfWarState) => {
    playSfx('fanfare');
    setPhase('results');
    const totalCorrect = finalState.leftTeam.correctCount + finalState.rightTeam.correctCount;
    onAwardXp(45 + totalCorrect * 10, 'Completed 3D Tug-of-War Quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startMatch = () => {
    if (botTimerRef.current) clearTimeout(botTimerRef.current);
    stopActiveSpeech();
    playSfx('whistle');

    // Freshly shuffle answer option positions for every question on every new match
    setAditDeck(
      TUG_ADIT_QUESTIONS.map((q) => ({
        ...q,
        options: shuffleOptions(q.options),
      }))
    );
    setOtisDeck(
      TUG_OTIS_QUESTIONS.map((q) => ({
        ...q,
        options: shuffleOptions(q.options),
      }))
    );

    const initial = createTugOfWarMatch({
      mode,
      leftName,
      rightName: mode === 'solo_bot' ? 'Team Otis Bot' : rightName,
    });
    setMatch(initial);
    setSelectedOptionId(null);
    setAnsweredTurn(null);
    setSecondsLeft(QUESTION_SECONDS);
    setLastPointsEarned(0);
    setLastMultiplier(1);
    setLastPullStrength(0);
    setBotThinking(false);
    setPhase('playing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAnswer = (optionId: string) => {
    if (selectedOptionId !== null || !currentQuestion || match.status !== 'playing') return;

    const isCorrect = optionId === currentQuestion.correctOptionId;
    const actingSide = match.activeSide;
    const actingTeam = actingSide === 'left' ? match.leftTeam : match.rightTeam;
    const res = applyTugPull(match, {
      isCorrect,
      secondsRemaining: optionId === '__timeout__' ? 0 : secondsLeft,
      maxSeconds: QUESTION_SECONDS,
    });

    setAnsweredTurn({
      question: currentQuestion,
      side: actingSide,
      questionNum: actingTeam.questionsAnswered + 1,
    });
    setSelectedOptionId(optionId);
    setMatch(res.nextState);
    setLastPointsEarned(res.pointsEarned);
    setLastMultiplier(res.multiplier);
    setLastPullStrength(res.pullStrength);

    if (isCorrect) {
      playSfx(res.pullStrength >= 2 ? 'power_pull' : 'tug');
      triggerPullAnim(actingSide);
    } else {
      playSfx('wrong');
    }
  };

  const runBotTurn = (currentState: TugOfWarState) => {
    setBotThinking(true);
    setSelectedOptionId(null);
    setAnsweredTurn(null);

    botTimerRef.current = setTimeout(() => {
      const qIdx = currentState.rightTeam.questionsAnswered;
      const botCorrect = (qIdx * 7 + currentState.leftTeam.correctCount) % 3 !== 1;
      const botSeconds = botCorrect ? 10 : 4;

      const botRes = applyTugPull(currentState, {
        isCorrect: botCorrect,
        secondsRemaining: botSeconds,
        maxSeconds: QUESTION_SECONDS,
      });

      setMatch(botRes.nextState);
      setLastPullStrength(botRes.pullStrength);
      setBotThinking(false);
      setSecondsLeft(QUESTION_SECONDS);

      if (botCorrect) {
        playSfx(botRes.pullStrength >= 2 ? 'power_pull' : 'tug');
        triggerPullAnim('right');
      } else {
        playSfx('wrong');
      }

      if (botRes.nextState.status === 'finished') {
        finishMatch(botRes.nextState);
      }
    }, 950);
  };

  const handleNextTurn = () => {
    if (match.status === 'finished') {
      finishMatch(match);
      return;
    }

    if (match.mode === 'solo_bot' && match.activeSide === 'right') {
      runBotTurn(match);
      return;
    }

    setSelectedOptionId(null);
    setAnsweredTurn(null);
    setSecondsLeft(QUESTION_SECONDS);
  };

  // Setup View
  if (phase === 'setup') {
    return (
      <section className="rounded-3xl border-2 border-amber-200 bg-white p-6 md:p-8 max-w-5xl mx-auto space-y-7 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="text-xs font-bold text-amber-700">
              Stage 6 · 3D Tug-of-War Quiz Challenge (10 min)
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 text-balance">
              3D Tug-of-War: Team Adit vs Team Otis!
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Each team answers <strong>10 text direction questions</strong>! Answer right to pull the 3D rope flag toward your endzone—hit a 2x streak for a <strong>Power Pull</strong>!
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-3">
            <CharacterAvatar3D character="policeman" size="sm" />
            <div className="text-xs">
              <div className="font-bold text-slate-900">Referee: Mr. Policeman</div>
              <div className="text-emerald-700 font-semibold">10 Questions Each · Pull to ±5!</div>
            </div>
          </div>
        </div>

        {/* 3D Face-Off Preview */}
        <div className="grid gap-4 sm:grid-cols-2 items-center bg-gradient-to-r from-sky-50 via-emerald-50/70 to-amber-50 border-2 border-sky-200 rounded-3xl p-4 sm:p-5">
          <div className="space-y-2">
            <TugCharacter3DFigure side="left" active />
            <div className="flex items-center justify-between px-1 text-xs">
              <span className="font-bold text-sky-800">Left Puller · {leftName || 'Team Adit'}</span>
              <span className="font-mono font-bold text-sky-700">10 Questions</span>
            </div>
          </div>

          <div className="space-y-2">
            <TugCharacter3DFigure side="right" active />
            <div className="flex items-center justify-between px-1 text-xs">
              <span className="font-bold text-amber-800">
                Right Puller · {mode === 'solo_bot' ? 'Team Otis Bot' : rightName || 'Team Otis'}
              </span>
              <span className="font-mono font-bold text-amber-700">10 Questions</span>
            </div>
          </div>
        </div>

        {/* Mode Selector */}
        <div className="grid gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setMode('versus_class')}
            className={`rounded-2xl border-2 p-5 text-left transition-colors space-y-2 ${
              mode === 'versus_class'
                ? 'border-sky-500 bg-sky-50'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Users className="w-5 h-5 text-sky-600" />
              <span>2-Team Classroom Battle (10 Qs Each)</span>
            </div>
            <p className="text-xs text-slate-600">
              Split the class into Team Adit vs Team Otis! Teams take turns pulling across 10 questions per side.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setMode('solo_bot')}
            className={`rounded-2xl border-2 p-5 text-left transition-colors space-y-2 ${
              mode === 'solo_bot'
                ? 'border-amber-500 bg-amber-50'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Bot className="w-5 h-5 text-amber-600" />
              <span>Solo vs Otis Bot (10 Qs Each)</span>
            </div>
            <p className="text-xs text-slate-600">
              Play as Team Adit for 10 rounds while 3D Otis pulls back on his 10 turns!
            </p>
          </button>
        </div>

        {/* Team Names */}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-sky-800">Left Side Team Name (Adit)</span>
            <input
              type="text"
              value={leftName}
              onChange={(e) => setLeftName(e.target.value)}
              className="w-full rounded-xl border-2 border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm font-bold text-slate-900"
            />
          </label>

          {mode === 'versus_class' ? (
            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-amber-800">Right Side Team Name (Otis)</span>
              <input
                type="text"
                value={rightName}
                onChange={(e) => setRightName(e.target.value)}
                className="w-full rounded-xl border-2 border-amber-200 bg-amber-50/40 px-3.5 py-2.5 text-sm font-bold text-slate-900"
              />
            </label>
          ) : (
            <div className="rounded-xl border-2 border-amber-200 bg-amber-50/40 px-3.5 py-2.5 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-amber-800">Right Side Opponent</div>
                <div className="text-sm font-bold text-slate-900">Team Otis Bot</div>
              </div>
              <span className="text-xs font-bold text-amber-700">10 Questions</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="text-xs font-semibold text-slate-500">
            10 Questions Each · Shuffled Choices Every Match · Win at ±5 or Lead at End
          </div>
          <button
            type="button"
            onClick={startMatch}
            className="rounded-xl bg-amber-500 border-b-4 border-amber-700 px-6 py-3 text-sm font-bold text-white hover:bg-amber-600 active:translate-y-0.5 transition-all whitespace-nowrap"
          >
            Start Tug-of-War Match!
          </button>
        </div>
      </section>
    );
  }

  // Results Podium View
  if (phase === 'results') {
    const winnerTeam =
      match.winner === 'left'
        ? match.leftTeam
        : match.winner === 'right'
        ? match.rightTeam
        : null;
    const totalAnswered =
      match.leftTeam.questionsAnswered + match.rightTeam.questionsAnswered;
    const totalCorrect = match.leftTeam.correctCount + match.rightTeam.correctCount;
    const stars = calculateMasteryStars(
      match.mode === 'solo_bot' ? match.leftTeam.correctCount : totalCorrect,
      match.mode === 'solo_bot' ? match.leftTeam.questionsAnswered : totalAnswered
    );

    const winSubtitle =
      match.winReason === 'rope_knockout'
        ? 'Pulled the red victory flag all the way across the finish line!'
        : match.winReason === 'rope_advantage'
        ? 'Led on the rope after all 10 questions each!'
        : match.winReason === 'score_tiebreak'
        ? 'Won on speed & streak tiebreaker points after a dead-even rope finish!'
        : 'Both teams tied on rope position and points!';

    return (
      <section className="rounded-3xl border-2 border-amber-300 bg-white p-6 md:p-10 max-w-4xl mx-auto space-y-7 text-center shadow-sm">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-amber-100 border-2 border-amber-300 mx-auto">
          <Trophy className="w-8 h-8 text-amber-600" />
        </div>

        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
            {winnerTeam ? `${winnerTeam.name} Wins the Tug-of-War!` : 'Even Draw! Awesome Teamwork!'}
          </h2>
          <p className="text-sm text-slate-600 mt-1">{winSubtitle}</p>
        </div>

        <div
          className="flex items-center justify-center gap-2"
          aria-label={`${stars} out of 3 stars`}
        >
          {[1, 2, 3].map((s) => (
            <Star
              key={s}
              className={`w-9 h-9 ${
                s <= stars ? 'fill-amber-400 text-amber-500' : 'text-slate-200'
              }`}
            />
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 text-left">
          <div
            className={`rounded-2xl border-2 p-4 space-y-3 ${
              match.winner === 'left'
                ? 'border-sky-500 bg-sky-50'
                : 'border-sky-200 bg-sky-50/40'
            }`}
          >
            <TugCharacter3DFigure side="left" active={match.winner === 'left'} />
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900">{match.leftTeam.name}</span>
              {match.winner === 'left' && (
                <span className="text-xs font-bold text-sky-700">Champion!</span>
              )}
            </div>
            <div className="text-xs font-mono font-bold tabular-nums text-slate-700">
              {match.leftTeam.correctCount}/{match.leftTeam.questionsAnswered} correct ·{' '}
              {match.leftTeam.score} pts
            </div>
          </div>

          <div
            className={`rounded-2xl border-2 p-4 space-y-3 ${
              match.winner === 'right'
                ? 'border-amber-500 bg-amber-50'
                : 'border-amber-200 bg-amber-50/40'
            }`}
          >
            <TugCharacter3DFigure side="right" active={match.winner === 'right'} />
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900">{match.rightTeam.name}</span>
              {match.winner === 'right' && (
                <span className="text-xs font-bold text-amber-700">Champion!</span>
              )}
            </div>
            <div className="text-xs font-mono font-bold tabular-nums text-slate-700">
              {match.rightTeam.correctCount}/{match.rightTeam.questionsAnswered} correct ·{' '}
              {match.rightTeam.score} pts
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="inline-flex items-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="w-4 h-4" />
            Play Rematch
          </button>
          <button
            type="button"
            onClick={onProceedToBuilder}
            className="rounded-xl bg-emerald-500 border-b-4 border-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-600"
          >
            Go to Stage 3: Production →
          </button>
        </div>
      </section>
    );
  }

  // Active Playing View
  const displaySide = answeredTurn?.side ?? match.activeSide;
  const displayTeam = displaySide === 'left' ? match.leftTeam : match.rightTeam;
  const displayQuestion = answeredTurn?.question ?? currentQuestion;
  const displayQuestionNum =
    answeredTurn?.questionNum ?? displayTeam.questionsAnswered + 1;
  const isAnswered = selectedOptionId !== null;
  const isCorrect =
    displayQuestion !== null && selectedOptionId === displayQuestion.correctOptionId;

  return (
    <section className="max-w-5xl mx-auto space-y-4">
      <TugOfWarStage3D
        match={match}
        displaySide={displaySide}
        pullAnimSide={pullAnimSide}
        lastPullStrength={lastPullStrength}
        onRestart={() => setPhase('setup')}
      />

      {/* Question or Bot Turn Card (Text-Only, Shuffled Choices) */}
      {botThinking ? (
        <div className="rounded-3xl border-2 border-amber-300 bg-amber-50 p-6 text-center space-y-2 shadow-sm">
          <div className="text-sm font-bold text-amber-900">
            Team Otis Bot is answering Question {match.rightTeam.questionsAnswered + 1} of{' '}
            {QUESTIONS_PER_TEAM}...
          </div>
          <p className="text-xs text-amber-800">Hold tight on the rope!</p>
        </div>
      ) : displayQuestion ? (
        <div
          className={`rounded-3xl border-2 bg-white p-5 md:p-6 space-y-4 shadow-sm ${
            displaySide === 'left' ? 'border-sky-300' : 'border-amber-300'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5 text-xs font-bold">
              <span
                className={
                  displaySide === 'left' ? 'text-sky-700' : 'text-amber-700'
                }
              >
                {displayTeam.name}&apos;s Turn · Question{' '}
                <span className="font-mono tabular-nums">
                  {Math.min(displayQuestionNum, QUESTIONS_PER_TEAM)}/{QUESTIONS_PER_TEAM}
                </span>
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-slate-500">
                {displayQuestion.round === 'audio_sprint'
                  ? 'Direction Clue'
                  : displayQuestion.round === 'story_ccq'
                  ? 'Story & Concept Check'
                  : 'Town Map Puzzle'}
              </span>
            </div>

            <div
              className={`inline-flex items-center gap-1.5 font-mono text-sm font-bold tabular-nums ${
                secondsLeft <= 5 ? 'text-rose-600' : 'text-slate-800'
              }`}
            >
              <Timer className="w-4 h-4" />
              <span>{secondsLeft}s</span>
            </div>
          </div>

          <h3 className="text-lg md:text-xl font-bold text-slate-900 text-balance">
            {displayQuestion.promptEn}
          </h3>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {displayQuestion.options.map((opt, idx) => {
              const isPicked = selectedOptionId === opt.id;
              const isRightOption = opt.id === displayQuestion.correctOptionId;

              let cardStyle =
                'border-slate-200 bg-slate-50/70 text-slate-900 hover:bg-sky-50 hover:border-sky-300';
              if (isAnswered) {
                if (isRightOption) {
                  cardStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                } else if (isPicked) {
                  cardStyle = 'border-rose-400 bg-rose-50 text-rose-900';
                } else {
                  cardStyle = 'border-slate-200 bg-slate-50 text-slate-400';
                }
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleAnswer(opt.id)}
                  className={`rounded-2xl border-2 border-b-4 p-4 text-left transition-all flex items-center justify-between gap-3 ${cardStyle}`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`inline-flex items-center justify-center w-7 h-7 rounded-xl text-xs font-extrabold shrink-0 ${
                        isAnswered && isRightOption
                          ? 'bg-emerald-600 text-white'
                          : isAnswered && isPicked
                          ? 'bg-rose-600 text-white'
                          : displaySide === 'left'
                          ? 'bg-sky-100 text-sky-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {CHOICE_LABELS[idx] ?? idx + 1}
                    </span>
                    <div>
                      <div className="text-sm font-bold">{opt.label}</div>
                      {opt.hint && (
                        <div className="text-xs opacity-75 mt-0.5">{opt.hint}</div>
                      )}
                    </div>
                  </div>
                  {isAnswered && isRightOption && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  )}
                  {isAnswered && isPicked && !isRightOption && (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div
              role="status"
              className={`rounded-2xl border-2 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                isCorrect
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                  : 'border-amber-300 bg-amber-50 text-amber-950'
              }`}
            >
              <div className="space-y-1 text-sm">
                <div className="font-bold">
                  {isCorrect
                    ? `Great pull! +${lastPointsEarned} pts · Rope tugged ${lastPullStrength} step${
                        lastPullStrength > 1 ? 's' : ''
                      } (${lastMultiplier}x streak)`
                    : selectedOptionId === '__timeout__'
                    ? "Time's up! Rope slipped no steps."
                    : 'Oops, slip! Check the clue below:'}
                </div>
                <p className="text-xs opacity-90">{displayQuestion.explanationEn}</p>
              </div>

              <button
                type="button"
                onClick={handleNextTurn}
                className="rounded-xl bg-sky-500 border-b-4 border-sky-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-sky-600 whitespace-nowrap shrink-0"
              >
                {match.status === 'finished'
                  ? 'See Match Winner!'
                  : match.mode === 'solo_bot'
                  ? 'Let Otis Pull →'
                  : `Next: ${
                      match.activeSide === 'left' ? match.leftTeam.name : match.rightTeam.name
                    }'s Turn →`}
              </button>
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}
