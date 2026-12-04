import React from 'react';
import {
  BookOpen,
  Compass,
  PenTool,
  ArrowRight,
  Clock,
  Volume2,
  ShieldCheck,
} from 'lucide-react';
import { CharacterAvatar3D } from './CharacterAvatar3D';

export type LearningDestination =
  | 'vocab'
  | 'story'
  | 'map'
  | 'quiz'
  | 'builder'
  | 'rules';

interface PPPMenuProps {
  completedModules: Record<string, boolean>;
  onNavigate: (dest: LearningDestination) => void;
}

export function PPPMenu({ completedModules, onNavigate }: PPPMenuProps) {
  const stages = [
    {
      id: 'presentation',
      number: '01',
      stageTitle: 'Presentation',
      subtitleEn: 'Learn New Words & Hear the Zoo Story',
      duration: '35 min',
      interactionPattern: 'Listen & Repeat',
      icon: BookOpen,
      cardBorder: 'border-sky-200',
      headerBg: 'bg-sky-50',
      iconBg: 'bg-sky-500 text-white',
      btnStyle: 'bg-sky-500 hover:bg-sky-600 text-white border-b-4 border-sky-700',
      activities: [
        {
          id: 'vocab',
          title: 'Warmer & 6 Direction Words (Act. 1–3)',
          descEn:
            'Spot where Adit is going, hear native speaker voices for Turn, Left, Right, Straight, Go, Stop, and solve the signpost check!',
          duration: '20 min',
          cta: 'Open Words Studio',
        },
        {
          id: 'story',
          title: 'Zoo Audio Story Lab (Pre / Main / Post)',
          descEn:
            'Join Otis, Adit, and Mr. Policeman on their race to the 10 AM Walrus Show with fun listening challenges.',
          duration: '15 min',
          cta: 'Open Zoo Story',
        },
      ],
    },
    {
      id: 'practice',
      number: '02',
      stageTitle: 'Practice',
      subtitleEn: 'Explore the Town Map & Play Team Quizzes',
      duration: '25 min',
      interactionPattern: 'Pair & Team Play',
      icon: Compass,
      cardBorder: 'border-emerald-200',
      headerBg: 'bg-emerald-50',
      iconBg: 'bg-emerald-500 text-white',
      btnStyle:
        'bg-emerald-500 hover:bg-emerald-600 text-white border-b-4 border-emerald-700',
      activities: [
        {
          id: 'map',
          title: 'Interactive Town Map Navigator (Act. 6–7)',
          descEn:
            'Guide Adit to the Fish Market, Candy Shop, Supermarket, and City Zoo, then switch roles as Navigator & Explorer!',
          duration: '15 min',
          cta: 'Open City Map',
        },
        {
          id: 'quiz',
          title: '3D Tug-of-War Quiz Battle (10 Qs Each)',
          descEn:
            'Team Adit vs Team Otis! Pull the rope with 3D characters across 10 direction questions per team—play 2-Team Class Battle or Solo vs Otis Bot!',
          duration: '10 min',
          cta: 'Enter Tug-of-War Quiz',
        },
      ],
    },
    {
      id: 'production',
      number: '03',
      stageTitle: 'Production',
      subtitleEn: 'Create & Share Your Own Route',
      duration: '30 min',
      interactionPattern: 'Create & Present',
      icon: PenTool,
      cardBorder: 'border-amber-200',
      headerBg: 'bg-amber-50',
      iconBg: 'bg-amber-500 text-white',
      btnStyle:
        'bg-amber-500 hover:bg-amber-600 text-white border-b-4 border-amber-700',
      activities: [
        {
          id: 'builder',
          title: 'My Neighbourhood Route Builder (Act. 8–9)',
          descEn:
            'Pick your starting point and favourite spot, add fun landmarks, write your own directions, and hear a native voice read it!',
          duration: '30 min',
          cta: 'Open Route Builder',
        },
      ],
    },
  ] as const;

  return (
    <div className="space-y-8">
      {/* Playful Hero & 3D Cast Showcase */}
      <section className="rounded-3xl border-2 border-sky-200 bg-white p-6 md:p-8 shadow-sm">
        <div className="grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="text-xs font-bold text-sky-700 tracking-wide">
              PPP Adventure Map · Presentation · Practice · Production
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Welcome to Your 90-Minute Directions Adventure!
            </h2>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              Follow the three exciting steps below—<strong className="text-sky-700">Presentation</strong>,{' '}
              <strong className="text-emerald-700">Practice</strong>, and{' '}
              <strong className="text-amber-700">Production</strong>—to master English directions, earn XP points, and unlock Navigator stars!
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('vocab')}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-500 border-b-4 border-sky-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-600 active:translate-y-0.5 transition-all whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4" />
                Start Stage 1: Presentation
              </button>
              <button
                type="button"
                onClick={() => onNavigate('rules')}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-900 hover:bg-emerald-100 transition-colors whitespace-nowrap"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Check Class Rules First
              </button>
            </div>
          </div>

          {/* 3D Real-Life Characters Cast Strip */}
          <div className="lg:col-span-5 rounded-2xl border-2 border-amber-200 bg-amber-50/70 p-5 space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-amber-950">Meet Your 3D Story Friends</span>
              <span className="font-medium text-amber-800">Ready to explore!</span>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              {(
                [
                  { id: 'adit', name: 'Adit', role: 'Map Explorer', bg: 'bg-sky-50 border-sky-200' },
                  { id: 'otis', name: 'Otis', role: 'Time Keeper', bg: 'bg-amber-50 border-amber-200' },
                  { id: 'policeman', name: 'Mr. Policeman', role: 'City Guide', bg: 'bg-indigo-50 border-indigo-200' },
                ] as const
              ).map((c) => (
                <div
                  key={c.id}
                  className={`rounded-2xl border-2 p-3 flex flex-col items-center gap-2 bg-white ${c.bg}`}
                >
                  <CharacterAvatar3D character={c.id} size="md" />
                  <div>
                    <div className="text-xs font-bold text-slate-900">{c.name}</div>
                    <div className="text-[11px] font-medium text-slate-600">{c.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3 Colorful PPP Stage Columns */}
      <section aria-label="PPP Learning Stages" className="grid gap-6 lg:grid-cols-3">
        {stages.map((stage) => {
          const Icon = stage.icon;
          return (
            <div
              key={stage.id}
              className={`rounded-3xl border-2 ${stage.cardBorder} bg-white overflow-hidden flex flex-col justify-between shadow-sm`}
            >
              <div>
                <div className={`${stage.headerBg} p-6 border-b border-slate-200/70 flex items-start justify-between gap-3`}>
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-slate-600">
                      {stage.number}. {stage.interactionPattern}
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900">
                      {stage.stageTitle}
                    </h3>
                    <p className="text-xs font-semibold text-slate-700">
                      {stage.subtitleEn}
                    </p>
                  </div>

                  <div
                    className={`w-11 h-11 rounded-2xl ${stage.iconBg} flex items-center justify-center shrink-0 shadow-sm`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  {stage.activities.map((act) => {
                    const isDone = Boolean(completedModules[act.id]);
                    return (
                      <div
                        key={act.id}
                        className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1 font-mono font-semibold tabular-nums text-slate-700">
                            <Clock className="w-3.5 h-3.5" />
                            {act.duration}
                          </span>
                          <span
                            className={`font-bold ${
                              isDone ? 'text-emerald-700' : 'text-slate-500'
                            }`}
                          >
                            {isDone ? 'Visited ✓' : 'Ready to Play'}
                          </span>
                        </div>

                        <div>
                          <h4 className="text-sm font-bold text-slate-900">
                            {act.title}
                          </h4>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            {act.descEn}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onNavigate(act.id)}
                          className={`w-full inline-flex items-center justify-between rounded-xl px-4 py-2.5 text-xs font-bold transition-all active:translate-y-0.5 ${stage.btnStyle}`}
                        >
                          <span>{act.cta}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200/70 text-xs font-mono tabular-nums text-slate-600 flex items-center justify-between">
                <span>Stage Time</span>
                <span className="font-bold text-slate-900">{stage.duration}</span>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
