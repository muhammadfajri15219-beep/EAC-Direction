import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUp,
  CornerUpLeft,
  CornerUpRight,
  OctagonX,
  Play,
  RotateCcw,
  Volume2,
  CheckCircle2,
  Compass,
  Users,
} from 'lucide-react';
import type { DirectionCommand } from '../data/lessonData';
import {
  GRID_COLS,
  GRID_ROWS,
  INITIAL_POS,
  LANDMARKS,
  MAP_MISSIONS,
  checkMissionArrival,
  formatCommandsToSentence,
  simulateRoute,
  type Heading,
} from '../logic/mapEngine';
import { playSfx, speakNative, speakWithBrowserVoice } from '../utils/audioService';
import { CharacterAvatar3D } from './CharacterAvatar3D';
import { VoiceStatusBanner } from './VoiceStatusBanner';

interface CityMapNavigatorProps {
  onAwardXp: (amount: number, reason: string) => void;
  onProceedToQuiz: () => void;
}

const HEADING_DEG: Record<Heading, number> = {
  N: 0,
  E: 90,
  S: 180,
  W: 270,
};

const HEADING_LABEL: Record<Heading, string> = {
  N: 'North (Up)',
  E: 'East (Right)',
  S: 'South (Down)',
  W: 'West (Left)',
};

const CMD_LABEL: Record<DirectionCommand, string> = {
  go_straight: 'Go straight',
  turn_left: 'Turn left',
  turn_right: 'Turn right',
  stop: 'Stop',
};

export function CityMapNavigator({
  onAwardXp,
  onProceedToQuiz,
}: CityMapNavigatorProps) {
  const [selectedMissionId, setSelectedMissionId] = useState<string>(MAP_MISSIONS[0].id);
  const [commands, setCommands] = useState<DirectionCommand[]>([]);
  const [animStep, setAnimStep] = useState<number | null>(null);
  const [completedMissions, setCompletedMissions] = useState<Record<string, boolean>>({});
  const [navigatorPromptId, setNavigatorPromptId] = useState<string>('fish_market');
  const [audioError, setAudioError] = useState<string | null>(null);
  const [lastSpokenText, setLastSpokenText] = useState<string>('');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const activeMission = useMemo(
    () => MAP_MISSIONS.find((m) => m.id === selectedMissionId) || MAP_MISSIONS[0],
    [selectedMissionId]
  );

  const simulation = useMemo(() => simulateRoute(commands, INITIAL_POS), [commands]);
  const arrival = useMemo(
    () => checkMissionArrival(activeMission, simulation.finalPos, commands),
    [activeMission, simulation.finalPos, commands]
  );

  const visiblePos =
    animStep !== null && simulation.path[animStep]
      ? simulation.path[animStep]
      : simulation.finalPos;

  useEffect(() => {
    if (arrival.arrivedAtLandmark && !completedMissions[activeMission.id]) {
      setCompletedMissions((prev) => ({ ...prev, [activeMission.id]: true }));
      playSfx('fanfare');
      onAwardXp(50, `Completed ${activeMission.title}`);
    }
  }, [arrival.arrivedAtLandmark, activeMission.id, activeMission.title, completedMissions, onAwardXp]);

  useEffect(() => {
    if (animStep === null) return;
    if (animStep >= simulation.path.length - 1) {
      const doneTimer = setTimeout(() => setAnimStep(null), 500);
      return () => clearTimeout(doneTimer);
    }
    const stepTimer = setTimeout(() => {
      playSfx('step');
      setAnimStep((prev) => (prev === null ? null : prev + 1));
    }, 450);
    return () => clearTimeout(stepTimer);
  }, [animStep, simulation.path.length]);

  const addCommand = (cmd: DirectionCommand) => {
    if (commands.length >= 14) return;
    playSfx('step');
    setCommands((prev) => [...prev, cmd]);
  };

  const handleLoadSolution = () => {
    setCommands([...activeMission.targetSteps]);
    setAnimStep(0);
  };

  const handleReplayAnimation = () => {
    if (commands.length === 0) return;
    setAnimStep(0);
  };

  const handleReset = () => {
    setAnimStep(null);
    setCommands([]);
  };

  const handleSelectMission = (missionId: string) => {
    setSelectedMissionId(missionId);
    setCommands([]);
    setAnimStep(null);
  };

  const builtSentence = useMemo(() => {
    const destLandmark = LANDMARKS.find((l) => l.id === activeMission.destinationId);
    if (arrival.exactLessonRoute) {
      return activeMission.lessonSentence;
    }
    return formatCommandsToSentence(
      commands,
      arrival.arrivedAtLandmark ? destLandmark?.name : undefined
    );
  }, [activeMission, arrival.arrivedAtLandmark, arrival.exactLessonRoute, commands]);

  const handleSpeakRoute = async () => {
    setAudioError(null);
    setLastSpokenText(builtSentence);
    setIsSpeaking(true);
    await speakNative({
      text: builtSentence,
      voice: 'Kore',
      style: 'Friendly, cheerful native English guide reading street directions',
      onEnd: () => setIsSpeaking(false),
      onError: (msg) => {
        setIsSpeaking(false);
        setAudioError(msg);
      },
    });
  };

  const padX = 115;
  const padY = 58;
  const cellW = 110;
  const cellH = 68;
  const svgW = padX * 2 + (GRID_COLS - 1) * cellW;
  const svgH = padY * 2 + (GRID_ROWS - 1) * cellH + 22;

  const toPx = (gx: number, gy: number) => ({
    cx: padX + gx * cellW,
    cy: padY + gy * cellH,
  });

  const pathPoints = simulation.path
    .slice(0, animStep !== null ? animStep + 1 : simulation.path.length)
    .map((p) => {
      const pt = toPx(p.x, p.y);
      return `${pt.cx},${pt.cy}`;
    })
    .join(' ');

  const avatarPt = toPx(visiblePos.x, visiblePos.y);
  const startPt = toPx(INITIAL_POS.x, INITIAL_POS.y);

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-bold text-emerald-700 mb-1">
            Stage 5 · Map Adventure (15 min) · Activity 6 &amp; 7
          </div>
          <h2 className="text-2xl font-bold text-slate-900">
            Interactive Town Map Navigator
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Guide Adit from Start using Go Straight, Turn Left, and Turn Right to visit each town landmark!
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-sky-100/80 p-1.5 rounded-2xl border border-sky-200">
          {MAP_MISSIONS.map((m) => {
            const isSelected = m.id === activeMission.id;
            const isDone = Boolean(completedMissions[m.id]);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleSelectMission(m.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                  isSelected
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-white/70'
                }`}
              >
                <span>
                  {m.code}: {LANDMARKS.find((l) => l.id === m.destinationId)?.name}
                </span>
                {isDone && (
                  <CheckCircle2
                    className={`w-3.5 h-3.5 ${isSelected ? 'text-amber-300' : 'text-emerald-600'}`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Two-Zone Sandbox Layout */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 xl:col-span-8 rounded-3xl border-2 border-emerald-200 bg-white p-4 sm:p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 text-xs text-slate-600">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Compass className="w-4 h-4 text-sky-600" />
              <span>Facing: {HEADING_LABEL[visiblePos.heading]}</span>
            </div>
            <div className="font-mono font-semibold tabular-nums">
              Grid ({visiblePos.x}, {visiblePos.y}) · Steps: {commands.length}
            </div>
          </div>

          <div className="overflow-x-auto">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              data-testid="city-map-svg"
              className="w-full h-auto rounded-2xl border-2 border-emerald-200 bg-emerald-50"
              role="img"
              aria-label="Interactive Town Grid Map showing streets, start marker, and destination landmarks"
            >
              {/* Bright sunny meadow town blocks */}
              <rect width={svgW} height={svgH} fill="#DCFCE7" />

              {/* Horizontal & Vertical Streets */}
              {Array.from({ length: GRID_ROWS }).map((_, rowIdx) => {
                const y = padY + rowIdx * cellH;
                return (
                  <g key={`h-${rowIdx}`}>
                    <line
                      x1={padX - 24}
                      y1={y}
                      x2={svgW - padX + 24}
                      y2={y}
                      stroke="#334155"
                      strokeWidth="26"
                      strokeLinecap="round"
                    />
                    <line
                      x1={padX - 24}
                      y1={y}
                      x2={svgW - padX + 24}
                      y2={y}
                      stroke="#FEF08A"
                      strokeWidth="2"
                      strokeDasharray="10 10"
                    />
                  </g>
                );
              })}

              {Array.from({ length: GRID_COLS }).map((_, colIdx) => {
                const x = padX + colIdx * cellW;
                return (
                  <g key={`v-${colIdx}`}>
                    <line
                      x1={x}
                      y1={padY - 24}
                      x2={x}
                      y2={svgH - padY + 24}
                      stroke="#334155"
                      strokeWidth="26"
                      strokeLinecap="round"
                    />
                    <line
                      x1={x}
                      y1={padY - 24}
                      x2={x}
                      y2={svgH - padY + 24}
                      stroke="#FEF08A"
                      strokeWidth="2"
                      strokeDasharray="10 10"
                    />
                  </g>
                );
              })}

              {Array.from({ length: GRID_ROWS }).map((_, r) =>
                Array.from({ length: GRID_COLS }).map((__, c) => {
                  const pt = toPx(c, r);
                  return (
                    <circle
                      key={`node-${c}-${r}`}
                      cx={pt.cx}
                      cy={pt.cy}
                      r="5"
                      fill="#94A3B8"
                      opacity="0.7"
                    />
                  );
                })
              )}

              {/* Glowing Route Trail */}
              {simulation.path.length > 1 && (
                <polyline
                  points={pathPoints}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Start Pin */}
              <g transform={`translate(${startPt.cx}, ${startPt.cy})`}>
                <circle r="15" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2.5" />
                <text
                  y="4"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="8.5"
                  fontWeight="800"
                >
                  START
                </text>
              </g>

              {/* Colorful Landmarks */}
              {LANDMARKS.map((lm) => {
                const block = toPx(lm.visualBlock.x, lm.visualBlock.y);
                const stopSpot = toPx(lm.targetPos.x, lm.targetPos.y);
                const isTarget = lm.id === activeMission.destinationId;

                return (
                  <g key={lm.id}>
                    {isTarget && (
                      <circle
                        cx={stopSpot.cx}
                        cy={stopSpot.cy}
                        r="19"
                        fill="none"
                        stroke={lm.accentColor}
                        strokeWidth="3.5"
                        strokeDasharray="5 4"
                      />
                    )}
                    <g transform={`translate(${block.cx}, ${block.cy})`}>
                      <rect
                        x="-44"
                        y="-22"
                        width="88"
                        height="44"
                        rx="12"
                        fill={isTarget ? lm.accentColor : '#FFFFFF'}
                        stroke={lm.accentColor}
                        strokeWidth="2.5"
                      />
                      <text
                        y="-2"
                        textAnchor="middle"
                        fill={isTarget ? '#FFFFFF' : '#0F172A'}
                        fontSize="10.5"
                        fontWeight="800"
                        fontFamily="Plus Jakarta Sans, sans-serif"
                      >
                        {lm.name}
                      </text>
                      <text
                        y="12"
                        textAnchor="middle"
                        fill={isTarget ? '#FEF08A' : '#475569'}
                        fontSize="8.5"
                        fontWeight="700"
                      >
                        {isTarget ? 'TARGET!' : lm.tag}
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* Explorer Arrow */}
              <g
                transform={`translate(${avatarPt.cx}, ${avatarPt.cy}) rotate(${HEADING_DEG[visiblePos.heading]})`}
                style={{ transition: 'transform 220ms ease-out' }}
              >
                <circle r="17" fill="#0284C7" stroke="#FFFFFF" strokeWidth="3" />
                <polygon points="0,-13 9,7 0,3 -9,7" fill="#FFFFFF" />
              </g>
            </svg>
          </div>
        </div>

        {/* Control Deck */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-5">
          <div className="rounded-3xl border-2 border-sky-200 bg-white p-5 space-y-4 shadow-sm">
            <div className="flex items-center gap-3">
              <CharacterAvatar3D character="adit" size="sm" />
              <div>
                <div className="text-xs font-bold text-sky-700">Active Mission</div>
                <h3 className="text-lg font-bold text-slate-900">{activeMission.title}</h3>
                <p className="text-xs text-slate-600">{activeMission.subtitle}</p>
              </div>
            </div>

            {simulation.hitBoundary && (
              <div
                role="status"
                className="rounded-xl border-2 border-amber-300 bg-amber-50 p-3 text-xs font-bold text-amber-900"
              >
                Oops, road edge! Try turning left or right to stay inside town.
              </div>
            )}

            {arrival.arrivedAtLandmark && (
              <div
                role="status"
                className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950 space-y-1"
              >
                <div className="font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>
                    You Made It! {arrival.exactLessonRoute ? '(Exact Lesson Route!)' : ''}
                  </span>
                </div>
                <p className="text-xs text-emerald-800">{activeMission.lessonSentence}</p>
              </div>
            )}

            {/* Kid-friendly tactile buttons */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => addCommand('go_straight')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 border-b-4 border-emerald-700 px-3 py-3 text-sm font-bold text-white hover:bg-emerald-600 active:translate-y-0.5 transition-all whitespace-nowrap"
              >
                <ArrowUp className="w-4 h-4" />
                Go Straight
              </button>
              <button
                type="button"
                onClick={() => addCommand('stop')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-500 border-b-4 border-rose-700 px-3 py-3 text-sm font-bold text-white hover:bg-rose-600 active:translate-y-0.5 transition-all whitespace-nowrap"
              >
                <OctagonX className="w-4 h-4" />
                Stop
              </button>
              <button
                type="button"
                onClick={() => addCommand('turn_left')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 border-b-4 border-sky-700 px-3 py-3 text-sm font-bold text-white hover:bg-sky-600 active:translate-y-0.5 transition-all whitespace-nowrap"
              >
                <CornerUpLeft className="w-4 h-4" />
                Turn Left
              </button>
              <button
                type="button"
                onClick={() => addCommand('turn_right')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-500 border-b-4 border-indigo-700 px-3 py-3 text-sm font-bold text-white hover:bg-indigo-600 active:translate-y-0.5 transition-all whitespace-nowrap"
              >
                <CornerUpRight className="w-4 h-4" />
                Turn Right
              </button>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>Your Direction Steps ({commands.length})</span>
                {commands.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCommands((prev) => prev.slice(0, -1))}
                    className="text-sky-700 hover:underline"
                  >
                    Undo last
                  </button>
                )}
              </div>
              {commands.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Tap Go Straight, Turn Left, or Turn Right to guide Adit.
                </p>
              ) : (
                <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                  {commands.map((c, idx) => `${idx + 1}. ${CMD_LABEL[c]}`).join(' → ')}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleReplayAnimation}
                disabled={commands.length === 0}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                Animate Walk
              </button>
              <button
                type="button"
                onClick={handleLoadSolution}
                className="inline-flex items-center justify-center rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                Show Lesson Route
              </button>
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset map route"
                className="inline-flex items-center justify-center rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <p className="text-xs font-medium text-slate-700 leading-relaxed">
                “{builtSentence}”
              </p>
              <button
                type="button"
                onClick={() => void handleSpeakRoute()}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 border-b-4 border-amber-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-amber-600 transition-all"
              >
                <Volume2 className="w-4 h-4" />
                {isSpeaking ? 'Speaking Directions...' : 'Hear Native Speaker Read Route'}
              </button>
              {audioError && (
                <VoiceStatusBanner
                  message={audioError}
                  onPlayDeviceVoice={() => speakWithBrowserVoice(lastSpokenText || builtSentence)}
                  onDismiss={() => setAudioError(null)}
                />
              )}
            </div>
          </div>

          <div className="rounded-3xl border-2 border-violet-200 bg-white p-5 space-y-3 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Users className="w-4 h-4 text-violet-600" />
              <span>Activity 7: Navigator &amp; Explorer</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Partner game! One friend is the <strong>Navigator</strong> (gives spoken directions), and one is the <strong>Explorer</strong> (clicks the map!).
            </p>
            <div className="flex items-center gap-2">
              <select
                aria-label="Choose a landmark for pair practice"
                value={navigatorPromptId}
                onChange={(e) => setNavigatorPromptId(e.target.value)}
                className="flex-1 rounded-xl border-2 border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800"
              >
                {LANDMARKS.map((lm) => (
                  <option key={lm.id} value={lm.id}>
                    {lm.name} ({lm.tag})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  const targetLm = LANDMARKS.find((l) => l.id === navigatorPromptId);
                  if (targetLm) {
                    const questionText = `Excuse me, how do I get to the ${targetLm.name}?`;
                    setAudioError(null);
                    setLastSpokenText(questionText);
                    void speakNative({
                      text: questionText,
                      voice: 'Puck',
                      onError: (msg) => setAudioError(msg),
                    });
                  }
                }}
                className="rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-violet-700 whitespace-nowrap"
              >
                Ask Aloud
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onProceedToQuiz}
            className="w-full rounded-xl bg-sky-500 border-b-4 border-sky-700 px-5 py-3 text-sm font-bold text-white hover:bg-sky-600 active:translate-y-0.5 transition-all"
          >
            Enter Gamified Quiz Arena →
          </button>
        </div>
      </div>
    </div>
  );
}
