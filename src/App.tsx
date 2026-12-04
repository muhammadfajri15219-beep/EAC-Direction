import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, Award } from 'lucide-react';
import { PPPMenu, type LearningDestination } from './components/PPPMenu';
import { VocabStudio } from './components/VocabStudio';
import { ZooStoryLab } from './components/ZooStoryLab';
import { CityMapNavigator } from './components/CityMapNavigator';
import { QuizArena } from './components/QuizArena';
import { RouteBuilder } from './components/RouteBuilder';
import { ClassRules } from './components/ClassRules';
import { setSfxMuted, stopActiveSpeech } from './utils/audioService';

type PppSection = 'ppp' | 'presentation' | 'practice' | 'production' | 'rules';
type PresentationSub = 'vocab' | 'story';
type PracticeSub = 'map' | 'quiz';

const TOP_NAV_ITEMS: { id: PppSection; label: string }[] = [
  { id: 'ppp', label: 'PPP Menu' },
  { id: 'presentation', label: 'Presentation' },
  { id: 'practice', label: 'Practice' },
  { id: 'production', label: 'Production' },
  { id: 'rules', label: 'Class Rules' },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<PppSection>('ppp');
  const [presentationSub, setPresentationSub] = useState<PresentationSub>('vocab');
  const [practiceSub, setPracticeSub] = useState<PracticeSub>('map');

  const [xp, setXp] = useState<number>(0);
  const [completedEvents, setCompletedEvents] = useState<number>(0);
  const [visitedModules, setVisitedModules] = useState<Record<string, boolean>>({});
  const [lastXpToast, setLastXpToast] = useState<string | null>(null);
  const [muted, setMuted] = useState<boolean>(false);

  const navigateToDestination = (dest: LearningDestination) => {
    stopActiveSpeech();
    setVisitedModules((prev) => ({ ...prev, [dest]: true }));
    if (dest === 'vocab' || dest === 'story') {
      setActiveSection('presentation');
      setPresentationSub(dest);
    } else if (dest === 'map' || dest === 'quiz') {
      setActiveSection('practice');
      setPracticeSub(dest);
    } else if (dest === 'builder') {
      setActiveSection('production');
    } else if (dest === 'rules') {
      setActiveSection('rules');
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'ppp') setActiveSection('ppp');
    else if (tabParam === 'presentation' || tabParam === 'vocab') {
      setActiveSection('presentation');
      setPresentationSub('vocab');
    } else if (tabParam === 'story') {
      setActiveSection('presentation');
      setPresentationSub('story');
    } else if (tabParam === 'practice' || tabParam === 'map') {
      setActiveSection('practice');
      setPracticeSub('map');
    } else if (tabParam === 'quiz') {
      setActiveSection('practice');
      setPracticeSub('quiz');
    } else if (tabParam === 'production' || tabParam === 'builder') {
      setActiveSection('production');
    } else if (tabParam === 'rules') {
      setActiveSection('rules');
    } else if (params.get('autostart') === '1') {
      setActiveSection('practice');
      setPracticeSub('map');
    }
  }, []);

  const handleSelectSection = (section: PppSection) => {
    stopActiveSpeech();
    setActiveSection(section);
    if (section === 'presentation') {
      setVisitedModules((prev) => ({ ...prev, [presentationSub]: true }));
    } else if (section === 'practice') {
      setVisitedModules((prev) => ({ ...prev, [practiceSub]: true }));
    } else if (section === 'production') {
      setVisitedModules((prev) => ({ ...prev, builder: true }));
    }
  };

  const handleAwardXp = (amount: number, reason: string) => {
    setXp((prev) => prev + amount);
    setCompletedEvents((c) => c + 1);
    setLastXpToast(`+${amount} XP · ${reason}`);
    setTimeout(() => {
      setLastXpToast((current) => (current === `+${amount} XP · ${reason}` ? null : current));
    }, 3200);
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSfxMuted(next);
    if (next) stopActiveSpeech();
  };

  const learnerLevel = xp >= 300 ? 'Master Navigator' : xp >= 120 ? 'Pathfinder' : 'Junior Explorer';

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-sky-50 via-white to-amber-50/50 text-slate-900">
      {/* Playful colorful top stripe */}
      <div className="h-1.5 w-full bg-gradient-to-r from-sky-500 via-emerald-400 to-amber-400" />

      {/* Top Bar Contract: [Brand title] — [5 single-line nav links] — [1 primary action] */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b-2 border-sky-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleSelectSection('ppp');
            }}
            className="font-display text-xl font-bold tracking-tight text-sky-700 whitespace-nowrap shrink-0"
          >
            CompassLab
          </a>

          <nav
            aria-label="PPP Learning Modules"
            className="hidden md:flex items-center gap-6 text-sm font-semibold"
          >
            {TOP_NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSection(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`py-1.5 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'border-sky-500 text-sky-700 font-bold'
                      : 'border-transparent text-slate-600 hover:text-sky-700'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => navigateToDestination('quiz')}
              className="rounded-xl bg-amber-500 border-b-4 border-amber-700 px-4 py-2 text-xs font-bold text-white hover:bg-amber-600 active:translate-y-0.5 transition-all whitespace-nowrap shrink-0"
            >
              Play Quiz
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Strip */}
      <div className="md:hidden bg-white border-b border-sky-100 px-4 py-2 overflow-x-auto">
        <div className="flex items-center gap-2">
          {TOP_NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectSection(item.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-sky-500 text-white'
                    : 'bg-sky-50 text-slate-700'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Hero & Kid-Friendly Progress Bar */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b-2 border-sky-100 pb-6">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-bold text-sky-700">
              Grade 4–5 English Adventure · Runner C Unit A Lesson 4
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
              Naming &amp; Saying Directions
            </h1>
            <p className="text-sm sm:text-base text-slate-600">
              Explore <strong className="text-amber-700">turn</strong>,{' '}
              <strong className="text-sky-700">left</strong>,{' '}
              <strong className="text-indigo-700">right</strong>,{' '}
              <strong className="text-emerald-700">straight</strong>,{' '}
              <strong className="text-teal-700">go</strong>, and{' '}
              <strong className="text-rose-700">stop</strong> with 3D friends, native voices, and fun map games!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="flex items-center gap-2.5 rounded-2xl border-2 border-amber-200 bg-amber-50 px-4 py-2.5 text-xs shadow-sm">
              <Award className="w-4 h-4 text-amber-600" />
              <span className="font-bold text-slate-900">{learnerLevel}</span>
              <span aria-hidden="true" className="text-amber-300">·</span>
              <span className="font-mono font-bold tabular-nums text-sky-700" data-testid="xp-counter">
                {xp} XP
              </span>
              <span aria-hidden="true" className="text-amber-300">·</span>
              <span className="font-mono font-semibold tabular-nums text-slate-600">
                {completedEvents} tasks
              </span>
            </div>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
              className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-sky-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-sky-50 whitespace-nowrap"
            >
              {muted ? <VolumeX className="w-4 h-4 text-slate-500" /> : <Volume2 className="w-4 h-4 text-sky-600" />}
              {muted ? 'Muted' : 'SFX On'}
            </button>
          </div>
        </section>

        {/* PPP Menu Overview */}
        {activeSection === 'ppp' && (
          <PPPMenu
            completedModules={visitedModules}
            onNavigate={navigateToDestination}
          />
        )}

        {/* Phase 1: Presentation */}
        {activeSection === 'presentation' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs font-bold text-sky-700">
                PPP Stage 01 · Presentation (35 min)
              </div>
              <div className="flex items-center gap-1.5 p-1.5 bg-sky-100/80 rounded-2xl border border-sky-200">
                <button
                  type="button"
                  onClick={() => navigateToDestination('vocab')}
                  className={`px-4 py-2 text-xs font-bold rounded-xl transition-colors whitespace-nowrap ${
                    presentationSub === 'vocab'
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-white/70'
                  }`}
                >
                  1. Warmer &amp; Vocabulary
                </button>
                <button
                  type="button"
                  onClick={() => navigateToDestination('story')}
                  className={`px-4 py-2 text-xs font-bold rounded-xl transition-colors whitespace-nowrap ${
                    presentationSub === 'story'
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-white/70'
                  }`}
                >
                  2. Zoo Audio Story Lab
                </button>
              </div>
            </div>

            {presentationSub === 'vocab' ? (
              <VocabStudio
                onAwardXp={handleAwardXp}
                onProceedToStory={() => navigateToDestination('story')}
              />
            ) : (
              <ZooStoryLab
                onAwardXp={handleAwardXp}
                onProceedToMap={() => navigateToDestination('map')}
              />
            )}
          </div>
        )}

        {/* Phase 2: Practice */}
        {activeSection === 'practice' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs font-bold text-emerald-700">
                PPP Stage 02 · Practice (25 min)
              </div>
              <div className="flex items-center gap-1.5 p-1.5 bg-emerald-100/80 rounded-2xl border border-emerald-200">
                <button
                  type="button"
                  onClick={() => navigateToDestination('map')}
                  className={`px-4 py-2 text-xs font-bold rounded-xl transition-colors whitespace-nowrap ${
                    practiceSub === 'map'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-white/70'
                  }`}
                >
                  1. Interactive City Map
                </button>
                <button
                  type="button"
                  onClick={() => navigateToDestination('quiz')}
                  className={`px-4 py-2 text-xs font-bold rounded-xl transition-colors whitespace-nowrap ${
                    practiceSub === 'quiz'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-white/70'
                  }`}
                >
                  2. Gamified Quiz Arena
                </button>
              </div>
            </div>

            {practiceSub === 'map' ? (
              <CityMapNavigator
                onAwardXp={handleAwardXp}
                onProceedToQuiz={() => navigateToDestination('quiz')}
              />
            ) : (
              <QuizArena
                onAwardXp={handleAwardXp}
                onProceedToBuilder={() => navigateToDestination('builder')}
              />
            )}
          </div>
        )}

        {/* Phase 3: Production */}
        {activeSection === 'production' && (
          <div className="space-y-6">
            <div className="text-xs font-bold text-amber-700">
              PPP Stage 03 · Production (30 min)
            </div>
            <RouteBuilder onAwardXp={handleAwardXp} />
          </div>
        )}

        {/* Classroom Rules */}
        {activeSection === 'rules' && (
          <ClassRules
            onAwardXp={handleAwardXp}
            onProceedToPpp={() => handleSelectSection('ppp')}
          />
        )}
      </main>

      {lastXpToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 rounded-2xl border-2 border-emerald-300 bg-emerald-500 px-4 py-2.5 text-xs font-bold text-white shadow-md"
        >
          {lastXpToast}
        </div>
      )}

      <footer className="border-t-2 border-sky-100 bg-white py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <span className="font-semibold">
            CompassLab · Runner C Unit A Lesson 4: To Name and Say Directions
          </span>
          <span>Presentation · Practice · Production · Class Rules</span>
        </div>
      </footer>
    </div>
  );
}
