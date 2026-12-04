import React from 'react';
import { Flame } from 'lucide-react';
import {
  QUESTIONS_PER_TEAM,
  ROPE_WIN_THRESHOLD,
  type TugOfWarState,
  type TugSide,
} from '../logic/quizEngine';
import { CharacterAvatar3D, TugCharacter3DFigure } from './CharacterAvatar3D';

interface TugOfWarStage3DProps {
  match: TugOfWarState;
  displaySide: TugSide;
  pullAnimSide: TugSide | null;
  lastPullStrength: number;
  onRestart: () => void;
}

export function TugOfWarStage3D({
  match,
  displaySide,
  pullAnimSide,
  lastPullStrength,
  onRestart,
}: TugOfWarStage3DProps) {
  const ropePercentShift = (match.ropePosition / ROPE_WIN_THRESHOLD) * 38;
  const ropePixelShift = match.ropePosition * 12;

  const ropeStatusLabel =
    match.ropePosition === 0
      ? 'Even Match · Center Chalk Line'
      : match.ropePosition < 0
      ? `${match.leftTeam.name} Pulling Ahead (${Math.abs(match.ropePosition)}/${ROPE_WIN_THRESHOLD})`
      : `${match.rightTeam.name} Pulling Ahead (${match.ropePosition}/${ROPE_WIN_THRESHOLD})`;

  return (
    <div className="rounded-3xl border-2 border-emerald-400 bg-gradient-to-b from-sky-300 via-sky-100 to-emerald-200 p-3.5 sm:p-5 space-y-3 shadow-[0_18px_36px_-18px_rgba(15,23,42,0.35)] overflow-hidden relative">
      {/* Stadium Sun Glow & Distant Crowd Banner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-[520px] h-40 rounded-full bg-amber-200/45 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-14 h-10 opacity-30"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, #38bdf8 0px, #38bdf8 18px, #fbbf24 18px, #fbbf24 36px, #34d399 36px, #34d399 54px)',
        }}
      />

      {/* Top Stadium Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 relative z-10">
        <div className="flex items-center gap-2.5 bg-white/95 backdrop-blur rounded-2xl border-2 border-white px-3 py-1.5 shadow-sm">
          <CharacterAvatar3D character="policeman" size="sm" />
          <div className="text-xs">
            <div className="font-bold text-slate-900">Referee · Mr. Policeman</div>
            <div className="font-semibold text-emerald-700">{ropeStatusLabel}</div>
          </div>
        </div>

        <button
          type="button"
          onClick={onRestart}
          className="rounded-xl border-2 border-white bg-white/95 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-white shadow-sm"
        >
          Change Teams / Restart
        </button>
      </div>

      {/* 3D Perspective Stadium Turf Stage */}
      <div className="relative pt-1 pb-2">
        {/* Full-Width 3D Perspective Grass Turf & Endzones */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 rounded-3xl overflow-hidden border-2 border-emerald-500/80 shadow-[inset_0_12px_24px_rgba(0,0,0,0.18)]"
          style={{
            transform: 'perspective(820px) rotateX(42deg)',
            transformOrigin: 'bottom center',
            background:
              'repeating-linear-gradient(90deg, #4ade80 0px, #4ade80 48px, #22c55e 48px, #22c55e 96px)',
          }}
        >
          {/* Top Horizon Grass Rim */}
          <div className="absolute inset-x-0 top-0 h-2 bg-emerald-700/25" />
          {/* Left Sky Win Endzone */}
          <div className="absolute inset-y-0 left-0 w-[22%] bg-sky-500/45 border-r-4 border-white/95" />
          {/* Right Amber Win Endzone */}
          <div className="absolute inset-y-0 right-0 w-[22%] bg-amber-500/45 border-l-4 border-white/95" />
          {/* Chalk Yardage Field Stripes */}
          <div className="absolute inset-y-0 left-[32%] w-0.5 bg-white/45" />
          <div className="absolute inset-y-0 left-[41%] w-0.5 bg-white/45" />
          <div className="absolute inset-y-0 right-[41%] w-0.5 bg-white/45" />
          <div className="absolute inset-y-0 right-[32%] w-0.5 bg-white/45" />
          {/* Center Chalk Mud Pit */}
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-16 bg-gradient-to-b from-amber-900/35 via-amber-800/45 to-amber-950/40 border-x-4 border-white/95" />
        </div>

        {/* Main 3D Arena Row */}
        <div className="relative z-10 grid gap-3 lg:grid-cols-12 items-end">
          {/* Left Puller: 3D Adit */}
          <div className="lg:col-span-3 flex flex-col items-center relative">
            {pullAnimSide === 'left' && (
              <div className="mb-1 rounded-xl bg-sky-600 px-3 py-1 text-xs font-extrabold text-white shadow-lg animate-bounce">
                {lastPullStrength >= 2 ? 'POWER PULL! +2' : 'HEAVE! +1'}
              </div>
            )}
            <div
              style={{ transform: `translateX(${ropePixelShift * 0.55}px)` }}
              className="w-full max-w-[240px] lg:max-w-none transition-transform duration-500 relative"
            >
              {/* Turf Ground Shadow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-1.5 inset-x-4 h-3 rounded-full bg-emerald-950/40 blur-[4px]"
              />
              <TugCharacter3DFigure
                side="left"
                active={displaySide === 'left'}
                pulling={pullAnimSide === 'left'}
              />
              <div
                className={`mt-2 rounded-xl border-2 px-3 py-1.5 bg-white/95 shadow-md ${
                  displaySide === 'left' ? 'border-sky-500' : 'border-sky-200'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-sky-900 truncate">{match.leftTeam.name}</span>
                  <span className="font-mono font-bold tabular-nums text-sky-700">
                    Q {match.leftTeam.questionsAnswered}/{QUESTIONS_PER_TEAM}
                  </span>
                </div>
                <div className="mt-0.5 flex items-center justify-between text-xs font-mono font-bold tabular-nums">
                  <span className="text-slate-900 text-sm">{match.leftTeam.score} pts</span>
                  <span className="text-amber-600 inline-flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5" />
                    {match.leftTeam.streak}x
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Center 3D Braided Rope & Moving Flag Over Open 3D Turf */}
          <div className="lg:col-span-6 flex flex-col justify-end space-y-2.5 pb-1">
            {/* Distance Scale Markers */}
            <div className="flex items-center justify-between text-[11px] font-extrabold px-1">
              <span className="rounded-lg bg-sky-600 text-white px-2 py-0.5 shadow-sm">
                ADIT WIN (-5)
              </span>
              <span className="rounded-lg bg-white/95 text-emerald-900 border border-emerald-200 px-2 py-0.5 shadow-sm">
                CENTER (0)
              </span>
              <span className="rounded-lg bg-amber-500 text-white px-2 py-0.5 shadow-sm">
                OTIS WIN (+5)
              </span>
            </div>

            {/* 3D Rope Suspended Over Turf Pit (No Opaque Box Blocking Grass) */}
            <div
              data-testid="tug-rope-track"
              className="relative h-16 flex items-center overflow-visible -mx-2 sm:-mx-4"
            >
              {/* Yardage Chalk Dots */}
              <div className="absolute inset-x-[10%] bottom-1 flex justify-between pointer-events-none">
                {Array.from({ length: ROPE_WIN_THRESHOLD * 2 + 1 }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`w-2 h-2 rounded-full ${
                      idx === ROPE_WIN_THRESHOLD
                        ? 'bg-white ring-2 ring-emerald-700 scale-125'
                        : 'bg-white/75'
                    }`}
                  />
                ))}
              </div>

              {/* Drop Shadow Cast Onto 3D Grass */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-2 bottom-2 h-3 rounded-full bg-emerald-950/35 blur-[4px]"
              />

              {/* Thick 3D Cylindrical Twisted Hemp Rope */}
              <div
                style={{
                  transform: `translateX(${ropePixelShift * 0.7}px)`,
                  backgroundImage: [
                    'repeating-linear-gradient(122deg, rgba(120,53,15,0.55) 0px, rgba(120,53,15,0.55) 7px, rgba(251,191,36,0.28) 7px, rgba(251,191,36,0.28) 13px, rgba(69,26,3,0.45) 13px, rgba(69,26,3,0.45) 17px)',
                    'linear-gradient(to bottom, #fde68a 0%, #d97706 32%, #92400e 72%, #451a03 100%)',
                  ].join(', '),
                }}
                className="relative w-full h-5 rounded-full border-y border-amber-950/60 shadow-[0_8px_14px_rgba(0,0,0,0.32)] transition-transform duration-500 ease-out flex items-center justify-around"
              >
                {/* 3D Rope Grip Knots */}
                {[-3, -1.5, 1.5, 3].map((knot) => (
                  <span
                    key={knot}
                    aria-hidden="true"
                    className="w-2.5 h-6 rounded-md bg-gradient-to-b from-amber-200 via-amber-700 to-amber-950 border border-amber-950/60 shadow"
                  />
                ))}
              </div>

              {/* Sliding 3D Brass Ring & Crimson Victory Pennant Flag */}
              <div
                data-testid="tug-rope-flag"
                data-rope-pos={match.ropePosition}
                style={{ left: `${50 + ropePercentShift}%` }}
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-500 ease-out flex flex-col items-center z-20"
              >
                {/* Brass Clamp Ring on Rope */}
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-rose-400 via-rose-600 to-rose-800 border-2 border-white shadow-[0_4px_12px_rgba(225,29,72,0.55)] flex items-center justify-center">
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-200 shadow-inner" />
                </div>
                {/* Fluttering Pennant Tail */}
                <div
                  className="w-4 h-5 bg-gradient-to-b from-rose-500 to-rose-700 shadow-md border-x border-rose-200/60"
                  style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }}
                />
              </div>
            </div>

            <div
              role="status"
              className="rounded-xl bg-white/95 border-2 border-white px-4 py-2 text-xs font-bold text-slate-900 text-center shadow-md"
            >
              {match.lastEventMessage}
            </div>
          </div>

          {/* Right Puller: 3D Otis */}
          <div className="lg:col-span-3 flex flex-col items-center relative">
            {pullAnimSide === 'right' && (
              <div className="mb-1 rounded-xl bg-amber-500 px-3 py-1 text-xs font-extrabold text-white shadow-lg animate-bounce">
                {lastPullStrength >= 2 ? 'POWER PULL! +2' : 'HEAVE! +1'}
              </div>
            )}
            <div
              style={{ transform: `translateX(${ropePixelShift * 0.55}px)` }}
              className="w-full max-w-[240px] lg:max-w-none transition-transform duration-500 relative"
            >
              {/* Turf Ground Shadow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-1.5 inset-x-4 h-3 rounded-full bg-emerald-950/40 blur-[4px]"
              />
              <TugCharacter3DFigure
                side="right"
                active={displaySide === 'right'}
                pulling={pullAnimSide === 'right'}
              />
              <div
                className={`mt-2 rounded-xl border-2 px-3 py-1.5 bg-white/95 shadow-md ${
                  displaySide === 'right' ? 'border-amber-500' : 'border-amber-200'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-amber-900 truncate">{match.rightTeam.name}</span>
                  <span className="font-mono font-bold tabular-nums text-amber-700">
                    Q {match.rightTeam.questionsAnswered}/{QUESTIONS_PER_TEAM}
                  </span>
                </div>
                <div className="mt-0.5 flex items-center justify-between text-xs font-mono font-bold tabular-nums">
                  <span className="text-slate-900 text-sm">{match.rightTeam.score} pts</span>
                  <span className="text-amber-600 inline-flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5" />
                    {match.rightTeam.streak}x
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
