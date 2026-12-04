import React, { useState } from 'react';

export type CharacterId = 'adit' | 'otis' | 'policeman';

export const CHARACTER_ASSETS: Record<
  CharacterId,
  {
    name: string;
    roleEn: string;
    src: string;
    initials: string;
    accentBg: string;
  }
> = {
  adit: {
    name: 'Adit',
    roleEn: 'Map Explorer',
    src: '/src/assets/images/character_adit_3d_1796392951742.jpg',
    initials: 'AD',
    accentBg: 'bg-sky-100 text-sky-900',
  },
  otis: {
    name: 'Otis',
    roleEn: 'Time Keeper',
    src: '/src/assets/images/character_otis_3d_1796392950435.jpg',
    initials: 'OT',
    accentBg: 'bg-amber-100 text-amber-900',
  },
  policeman: {
    name: 'Mr. Policeman',
    roleEn: 'City Guide',
    src: '/src/assets/images/character_policeman_3d_1796392952115.jpg',
    initials: 'MP',
    accentBg: 'bg-indigo-100 text-indigo-900',
  },
};

export const WARMER_SCENE_SRC = '/src/assets/images/scene_zoo_warmer_3d_1796392952327.jpg';
export const TUG_ADIT_SRC = '/src/assets/images/tug_adit_pulling_3d_1796394471724.jpg';
export const TUG_OTIS_SRC = '/src/assets/images/tug_otis_pulling_3d_1796394472372.jpg';

export function TugCharacter3DFigure({
  side,
  active,
  pulling,
}: {
  side: 'left' | 'right';
  active?: boolean;
  pulling?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const src = side === 'left' ? TUG_ADIT_SRC : TUG_OTIS_SRC;
  const label = side === 'left' ? '3D Adit pulling tug-of-war rope left' : '3D Otis pulling tug-of-war rope right';

  return (
    <div
      style={{
        transform: pulling
          ? side === 'left'
            ? 'perspective(700px) rotateY(8deg) rotateZ(-3deg) translateX(-10px) scale(1.05)'
            : 'perspective(700px) rotateY(-8deg) rotateZ(3deg) translateX(10px) scale(1.05)'
          : side === 'left'
          ? 'perspective(700px) rotateY(6deg)'
          : 'perspective(700px) rotateY(-6deg)',
      }}
      className={`relative overflow-hidden rounded-2xl border-2 aspect-[4/3] w-full transition-all duration-300 ${
        side === 'left'
          ? active
            ? 'border-sky-400 ring-4 ring-sky-300/70 bg-sky-50 shadow-[0_14px_26px_-8px_rgba(14,165,233,0.45)] -translate-y-0.5'
            : 'border-sky-200 bg-sky-50 shadow-[0_10px_20px_-10px_rgba(15,23,42,0.35)]'
          : active
          ? 'border-amber-400 ring-4 ring-amber-300/70 bg-amber-50 shadow-[0_14px_26px_-8px_rgba(245,158,11,0.45)] -translate-y-0.5'
          : 'border-amber-200 bg-amber-50 shadow-[0_10px_20px_-10px_rgba(15,23,42,0.35)]'
      }`}
    >
      {!failed ? (
        <img
          src={src}
          alt={label}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div
          className={`w-full h-full flex items-center justify-center font-bold text-lg ${
            side === 'left' ? 'bg-sky-100 text-sky-800' : 'bg-amber-100 text-amber-800'
          }`}
        >
          {side === 'left' ? 'Team Adit' : 'Team Otis'}
        </div>
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/10 via-transparent to-white/15"
      />
    </div>
  );
}

export function CharacterAvatar3D({
  character,
  size = 'md',
  isSpeaking = false,
  className = '',
}: {
  character: CharacterId;
  size?: 'sm' | 'md' | 'lg';
  isSpeaking?: boolean;
  className?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const meta = CHARACTER_ASSETS[character];

  const sizeClasses =
    size === 'sm'
      ? 'w-11 h-11 rounded-2xl text-xs'
      : size === 'lg'
      ? 'w-28 h-28 sm:w-32 sm:h-32 rounded-2xl text-xl'
      : 'w-16 h-16 rounded-2xl text-sm';

  return (
    <div
      className={`relative overflow-hidden shrink-0 border-2 transition-all ${sizeClasses} ${
        isSpeaking
          ? 'border-sky-500 ring-4 ring-sky-200 scale-[1.03]'
          : 'border-white shadow-sm'
      } ${className}`}
    >
      {!imgFailed ? (
        <img
          src={meta.src}
          alt={`3D real-life portrait of ${meta.name}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div
          className={`w-full h-full flex items-center justify-center font-bold ${meta.accentBg}`}
        >
          {meta.initials}
        </div>
      )}
    </div>
  );
}

export function ZooWarmerScene3D() {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <div className="aspect-video w-full rounded-2xl border-2 border-sky-200 bg-sky-50 flex flex-col items-center justify-center p-6 text-center">
        <p className="font-display text-lg font-bold text-slate-900">
          Adit Asking Mr. Policeman for Directions to the City Zoo
        </p>
        <p className="text-xs text-slate-600 mt-1">
          3D Street Scene · Activity 1
        </p>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border-2 border-sky-200 bg-sky-50 aspect-video shadow-sm">
      <img
        src={WARMER_SCENE_SRC}
        alt="3D real-life street scene showing Adit holding a map and asking Mr. Policeman for directions toward the City Zoo archway"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-4 text-white">
        <p className="text-xs font-semibold text-amber-300">
          Activity 1 · Street Adventure Scene
        </p>
        <p className="text-sm font-bold">
          “Excuse me, Mr. Policeman! How do I get to the zoo?”
        </p>
      </div>
    </div>
  );
}
