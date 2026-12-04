import React, { useState } from 'react';
import {
  Ear,
  MessageSquare,
  Hand,
  Users,
  Compass,
  ShieldCheck,
  Volume2,
  CheckCircle2,
  Star,
  Plus,
} from 'lucide-react';
import { playSfx, speakNative, speakWithBrowserVoice } from '../utils/audioService';
import { VoiceStatusBanner } from './VoiceStatusBanner';

interface ClassRulesProps {
  onAwardXp: (amount: number, reason: string) => void;
  onProceedToPpp: () => void;
}

interface ClassroomRule {
  id: string;
  titleEn: string;
  descEn: string;
  icon: React.ComponentType<{ className?: string }>;
  cardTheme: string;
  iconTheme: string;
}

const CLASSROOM_RULES: ClassroomRule[] = [
  {
    id: 'rule_listen',
    titleEn: '01. Listen with Ears & Eyes',
    descEn:
      'Stay quiet during the 2-play Zoo Story audio and listen kindly when classmates share their routes.',
    icon: Ear,
    cardTheme: 'border-sky-200 bg-sky-50/60',
    iconTheme: 'bg-sky-500 text-white',
  },
  {
    id: 'rule_english',
    titleEn: '02. Speak English & Be Brave',
    descEn:
      'Say today’s direction words (turn, left, right, straight, go, stop) out loud—mistakes help us learn!',
    icon: MessageSquare,
    cardTheme: 'border-violet-200 bg-violet-50/60',
    iconTheme: 'bg-violet-500 text-white',
  },
  {
    id: 'rule_hands',
    titleEn: '03. Raise Your Hand First',
    descEn:
      'In team speed games and quiz rounds, raise your hand calmly before answering on the board.',
    icon: Hand,
    cardTheme: 'border-amber-200 bg-amber-50/60',
    iconTheme: 'bg-amber-500 text-white',
  },
  {
    id: 'rule_team',
    titleEn: '04. Help Your Partner Kindly',
    descEn:
      'In Navigator & Explorer pairs, guide your friend clearly and patiently without shouting answers.',
    icon: Users,
    cardTheme: 'border-emerald-200 bg-emerald-50/60',
    iconTheme: 'bg-emerald-500 text-white',
  },
  {
    id: 'rule_focus',
    titleEn: '05. Follow the Active PPP Stage',
    descEn:
      'Keep your map, pen, and screen focused on the active lesson stage so everyone stays together.',
    icon: Compass,
    cardTheme: 'border-cyan-200 bg-cyan-50/60',
    iconTheme: 'bg-cyan-600 text-white',
  },
  {
    id: 'rule_fair',
    titleEn: '06. Walk Safely & Play Fair',
    descEn:
      'Move carefully during classroom relay games and cheer for every team’s hard work!',
    icon: ShieldCheck,
    cardTheme: 'border-rose-200 bg-rose-50/60',
    iconTheme: 'bg-rose-500 text-white',
  },
];

const CLASS_MODES = [
  { id: 'listening', labelEn: 'Silent Listening', tipEn: 'Ears ready, voices quiet!' },
  { id: 'pair', labelEn: 'Pair Practice', tipEn: 'Help your partner politely.' },
  { id: 'relay', labelEn: 'Team Relay Game', tipEn: 'Raise hands & cheer fairly!' },
  { id: 'share', labelEn: 'Class Sharing', tipEn: 'Eyes on the presenter!' },
] as const;

export function ClassRules({ onAwardXp, onProceedToPpp }: ClassRulesProps) {
  const [agreedIds, setAgreedIds] = useState<Record<string, boolean>>({});
  const [pledgeAwarded, setPledgeAwarded] = useState(false);
  const [activeClassMode, setActiveClassMode] = useState<string>('listening');
  const [teamStars, setTeamStars] = useState<{ name: string; stars: number }[]>([
    { name: 'Team Walrus', stars: 0 },
    { name: 'Team Compass', stars: 0 },
    { name: 'Team Runner', stars: 0 },
  ]);
  const [speakingRuleId, setSpeakingRuleId] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [lastSpokenText, setLastSpokenText] = useState<string>('');

  const agreedCount = Object.values(agreedIds).filter(Boolean).length;

  const toggleRuleAgreement = (ruleId: string) => {
    setAgreedIds((prev) => {
      const next = { ...prev, [ruleId]: !prev[ruleId] };
      const count = Object.values(next).filter(Boolean).length;
      if (count === CLASSROOM_RULES.length && !pledgeAwarded) {
        setPledgeAwarded(true);
        playSfx('fanfare');
        onAwardXp(25, 'Agreed to all 6 Classroom Rules');
      } else if (next[ruleId]) {
        playSfx('correct');
      }
      return next;
    });
  };

  const handleAgreeAll = () => {
    const all: Record<string, boolean> = {};
    for (const r of CLASSROOM_RULES) {
      all[r.id] = true;
    }
    setAgreedIds(all);
    if (!pledgeAwarded) {
      setPledgeAwarded(true);
      playSfx('fanfare');
      onAwardXp(25, 'Agreed to all 6 Classroom Rules');
    }
  };

  const handleSpeakRule = async (rule: ClassroomRule) => {
    setAudioError(null);
    setSpeakingRuleId(rule.id);
    const text = `${rule.titleEn.replace(/^\d+\.\s*/, '')}. ${rule.descEn}`;
    setLastSpokenText(text);
    const res = await speakNative({
      text,
      voice: 'Kore',
      style: 'Warm, cheerful elementary English teacher explaining classroom rules to kids',
      onEnd: () => setSpeakingRuleId(null),
    });
    if (!res.ok) {
      setSpeakingRuleId(null);
      setAudioError(res.error || 'Native audio unavailable.');
    }
  };

  const handleAddTeamStar = (index: number) => {
    playSfx('correct');
    setTeamStars((prev) =>
      prev.map((t, i) => (i === index ? { ...t, stars: t.stars + 1 } : t))
    );
  };

  return (
    <div className="space-y-8">
      {/* Header & Class Pledge Summary */}
      <section className="rounded-3xl border-2 border-indigo-200 bg-white p-6 md:p-8 space-y-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-bold text-indigo-700">
              Classroom Golden Agreement · Runner C Grade 4–5
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Our Classroom Rules &amp; Star Board
            </h2>
            <p className="text-sm text-slate-600">
              Tap each rule to promise you will follow it today, or click Hear to listen to our native English teacher!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <span className="text-sm font-mono font-bold tabular-nums text-slate-700">
              {agreedCount}/6 agreed
            </span>
            <button
              type="button"
              onClick={handleAgreeAll}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 border-b-4 border-emerald-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-600 active:translate-y-0.5 transition-all whitespace-nowrap"
            >
              <CheckCircle2 className="w-4 h-4" />
              {pledgeAwarded ? 'Class Ready (+25 XP Earned)' : 'Agree All Rules (+25 XP)'}
            </button>
          </div>
        </div>

        {audioError && (
          <VoiceStatusBanner
            message={audioError}
            onPlayDeviceVoice={() =>
              speakWithBrowserVoice(
                lastSpokenText ||
                  CLASSROOM_RULES.map((r) => `${r.titleEn}. ${r.descEn}`).join(' ')
              )
            }
            onDismiss={() => setAudioError(null)}
          />
        )}

        {/* 6 Colorful Rules Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CLASSROOM_RULES.map((rule) => {
            const Icon = rule.icon;
            const agreed = Boolean(agreedIds[rule.id]);
            const isSpeaking = speakingRuleId === rule.id;

            return (
              <article
                key={rule.id}
                className={`rounded-2xl border-2 p-5 flex flex-col justify-between gap-4 transition-colors ${
                  agreed ? 'border-emerald-400 bg-emerald-50/70' : rule.cardTheme
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm ${rule.iconTheme}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    {agreed && (
                      <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" />
                        Agreed!
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-slate-900">{rule.titleEn}</h3>
                  <p className="text-xs text-slate-700 leading-relaxed">{rule.descEn}</p>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-slate-200/70">
                  <button
                    type="button"
                    onClick={() => toggleRuleAgreement(rule.id)}
                    className={`flex-1 rounded-xl px-3 py-2 text-xs font-bold transition-all whitespace-nowrap ${
                      agreed
                        ? 'bg-emerald-500 border-b-4 border-emerald-700 text-white'
                        : 'border-2 border-slate-200 bg-white text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    {agreed ? 'Agreed ✓' : 'I Promise!'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleSpeakRule(rule)}
                    aria-label={`Hear native speaker read ${rule.titleEn}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-sky-600" />
                    {isSpeaking ? 'Speaking...' : 'Hear'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Classroom Activity Mode & Team Stars */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-3xl border-2 border-sky-200 bg-white p-6 space-y-4 shadow-sm">
          <div>
            <div className="text-xs font-bold text-sky-700">
              Classroom Signal Board
            </div>
            <h3 className="text-lg font-bold text-slate-900 mt-0.5">
              Right Now in Class
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {CLASS_MODES.map((m) => {
              const active = activeClassMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveClassMode(m.id)}
                  className={`rounded-2xl border-2 p-3.5 text-left transition-all ${
                    active
                      ? 'border-sky-500 bg-sky-50 text-sky-950 shadow-sm'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className="text-sm font-bold">{m.labelEn}</div>
                  <div className="text-xs text-slate-600 mt-0.5">{m.tipEn}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-3xl border-2 border-amber-200 bg-white p-6 flex flex-col justify-between space-y-4 shadow-sm">
          <div className="space-y-4">
            <div>
              <div className="text-xs font-bold text-amber-700">
                Team Celebration Board
              </div>
              <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                Team Kindness &amp; Focus Stars
              </h3>
            </div>

            <div className="space-y-2.5">
              {teamStars.map((team, idx) => (
                <div
                  key={team.name}
                  className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50/60 px-4 py-2.5"
                >
                  <span className="text-sm font-bold text-slate-900">{team.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1 font-mono text-sm font-bold tabular-nums text-amber-700">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                      {team.stars}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAddTeamStar(idx)}
                      aria-label={`Award respect star to ${team.name}`}
                      className="inline-flex items-center gap-1 rounded-xl border-2 border-amber-300 bg-white px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Give Star
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={onProceedToPpp}
              className="rounded-xl bg-slate-900 border-b-4 border-slate-950 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800 transition-all whitespace-nowrap"
            >
              Back to PPP Adventure Map →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
