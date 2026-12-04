import React, { useState } from 'react';
import { Volume2, Sparkles, MapPin, RotateCcw, CheckCircle2 } from 'lucide-react';
import { PRODUCTION_SAMPLE } from '../data/lessonData';
import { speakNative, speakWithBrowserVoice } from '../utils/audioService';
import { VoiceStatusBanner } from './VoiceStatusBanner';

interface RouteBuilderProps {
  onAwardXp: (amount: number, reason: string) => void;
}

const STARTING_POINTS = ['School', 'Home', 'Bus Stop'];
const FAVOURITE_PLACES = ['The Park', 'Playground', 'Library', 'Ice Cream Shop', 'Swimming Pool'];
const LANDMARK_CHIPS = [
  'a playground with swings',
  'a tall fountain',
  'a yellow bakery',
  'a pedestrian crosswalk',
  'the main gate',
];

export function RouteBuilder({ onAwardXp }: RouteBuilderProps) {
  const [startingPoint, setStartingPoint] = useState('School');
  const [favouritePlace, setFavouritePlace] = useState('The Park');
  const [selectedLandmarks, setSelectedLandmarks] = useState<string[]>([
    'a playground with swings',
  ]);
  const [directionText, setDirectionText] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [hasEarnedWritingXp, setHasEarnedWritingXp] = useState(false);

  const toggleLandmark = (lm: string) => {
    setSelectedLandmarks((prev) =>
      prev.includes(lm) ? prev.filter((item) => item !== lm) : [...prev, lm]
    );
  };

  const handleLoadSample = () => {
    setStartingPoint(PRODUCTION_SAMPLE.startingPoint);
    setFavouritePlace(PRODUCTION_SAMPLE.favouritePlace);
    setSelectedLandmarks(['a playground with swings']);
    setDirectionText(PRODUCTION_SAMPLE.text);
  };

  const handleDraftHelper = () => {
    const lmPhrase =
      selectedLandmarks.length > 0
        ? `Then, you'll see ${selectedLandmarks.join(' and ')}.`
        : 'Then, keep walking past the corner.';
    setDirectionText(
      `From ${startingPoint}, turn left and walk straight. ${lmPhrase} Follow the path on the right leading to ${favouritePlace}.`
    );
  };

  const handleHearStory = async () => {
    const clean = directionText.trim();
    if (!clean) return;
    setAudioError(null);
    setIsSpeaking(true);

    if (!hasEarnedWritingXp) {
      setHasEarnedWritingXp(true);
      onAwardXp(40, 'Created custom neighbourhood directions');
    }

    const res = await speakNative({
      text: clean,
      voice: 'Zephyr',
      style: 'Cheerful 4th grade student presenting their neighbourhood directions to friends',
      onEnd: () => setIsSpeaking(false),
    });
    if (!res.ok) {
      setIsSpeaking(false);
      setAudioError(res.error || 'Native audio unavailable.');
    }
  };

  const wordCount = directionText
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-bold text-amber-700 mb-1">
            Stage 7 · Production Project (30 min) · Activity 8 &amp; 9
          </div>
          <h2 className="text-2xl font-bold text-slate-900">
            My Neighbourhood Route Builder
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Pick your favourite spot, add fun landmarks, write clear English directions, and hear a native speaker read your story!
          </p>
        </div>

        <button
          type="button"
          onClick={handleLoadSample}
          className="inline-flex items-center gap-2 rounded-xl border-2 border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 whitespace-nowrap shrink-0"
        >
          <Sparkles className="w-4 h-4 text-amber-600" />
          Load Sample (School → Park)
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Left: Visual Neighbourhood Planner */}
        <div className="lg:col-span-5 rounded-3xl border-2 border-amber-200 bg-white p-6 space-y-5 shadow-sm">
          <div className="space-y-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-slate-700">1. Starting Point</span>
              <select
                value={startingPoint}
                onChange={(e) => setStartingPoint(e.target.value)}
                className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900"
              >
                {STARTING_POINTS.map((sp) => (
                  <option key={sp} value={sp}>
                    {sp}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-slate-700">2. Favourite Place</span>
              <select
                value={favouritePlace}
                onChange={(e) => setFavouritePlace(e.target.value)}
                className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900"
              >
                {FAVOURITE_PLACES.map((fp) => (
                  <option key={fp} value={fp}>
                    {fp}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-700">
              3. Pick Cool Landmarks
            </span>
            <div className="flex flex-wrap gap-2">
              {LANDMARK_CHIPS.map((lm) => {
                const active = selectedLandmarks.includes(lm);
                return (
                  <button
                    key={lm}
                    type="button"
                    onClick={() => toggleLandmark(lm)}
                    className={`rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? 'border-sky-500 bg-sky-500 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-sky-50'
                    }`}
                  >
                    {lm}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mini SVG Route Diagram Preview */}
          <svg
            viewBox="0 0 360 170"
            className="w-full h-auto rounded-2xl border-2 border-emerald-200 bg-emerald-50"
            role="img"
            aria-label="Visual sketch of route from starting point past landmarks to favourite place"
          >
            <path
              d="M55 130 V65 H200 V45 H305"
              fill="none"
              stroke="#0284C7"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="8 6"
            />
            <circle cx="55" cy="130" r="11" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2.5" />
            <text x="55" y="156" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="800">
              {startingPoint}
            </text>

            <rect
              x="146"
              y="84"
              width="116"
              height="32"
              rx="10"
              fill="#FFFFFF"
              stroke="#D97706"
              strokeWidth="2"
            />
            <text x="204" y="104" textAnchor="middle" fill="#92400E" fontSize="9.5" fontWeight="700">
              {selectedLandmarks[0] || 'Landmark'}
            </text>

            <circle cx="305" cy="45" r="12" fill="#059669" stroke="#FFFFFF" strokeWidth="2.5" />
            <text x="305" y="75" textAnchor="middle" fill="#065F46" fontSize="11" fontWeight="800">
              {favouritePlace}
            </text>
          </svg>
        </div>

        {/* Right: Writing & Native Speaker Presentation */}
        <div className="lg:col-span-7 rounded-3xl border-2 border-sky-200 bg-white p-6 space-y-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Write Your Directions Story
              </h3>
              <p className="text-xs text-slate-600">
                Use direction words: turn, left, right, straight, go, stop.
              </p>
            </div>
            <span className="text-xs font-mono font-bold tabular-nums text-sky-700">
              {wordCount} words
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {['turn left', 'turn right', 'walk straight', 'go straight', 'stop at'].map((phrase) => (
              <button
                key={phrase}
                type="button"
                onClick={() =>
                  setDirectionText((prev) =>
                    prev ? `${prev.trim()} ${phrase}` : `From ${startingPoint}, ${phrase}`
                  )
                }
                className="rounded-xl border-2 border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-900 hover:bg-sky-100"
              >
                + {phrase}
              </button>
            ))}
          </div>

          <textarea
            aria-label="Directions writing editor"
            rows={5}
            value={directionText}
            onChange={(e) => setDirectionText(e.target.value)}
            placeholder={`Example: From ${startingPoint}, turn left and walk straight...`}
            className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50/50 p-4 text-sm text-slate-900 leading-relaxed focus:bg-white focus:border-sky-500 focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDraftHelper}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <MapPin className="w-3.5 h-3.5 text-sky-600" />
                Auto-Draft From Selections
              </button>
              <button
                type="button"
                onClick={() => setDirectionText('')}
                aria-label="Clear written directions"
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Clear
              </button>
            </div>

            <button
              type="button"
              disabled={!directionText.trim() || isSpeaking}
              onClick={() => void handleHearStory()}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-500 border-b-4 border-sky-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-600 disabled:opacity-40 active:translate-y-0.5 transition-all whitespace-nowrap"
            >
              <Volume2 className="w-4 h-4" />
              {isSpeaking ? 'Reading Your Story...' : 'Hear Native Speaker Read My Route'}
            </button>
          </div>

          {audioError && (
            <VoiceStatusBanner
              message={audioError}
              onPlayDeviceVoice={() => speakWithBrowserVoice(directionText)}
              onDismiss={() => setAudioError(null)}
            />
          )}

          {hasEarnedWritingXp && (
            <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Awesome presentation! Share your route with the class and see if your friends can follow your landmarks!
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
