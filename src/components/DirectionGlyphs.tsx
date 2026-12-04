import React from 'react';

export function DirectionSignGlyph({
  kind,
  className = 'w-16 h-16',
}: {
  kind: 'turn' | 'left' | 'right' | 'straight' | 'go' | 'stop';
  className?: string;
}) {
  if (kind === 'stop') {
    return (
      <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
        <polygon
          points="26,8 54,8 72,26 72,54 54,72 26,72 8,54 8,26"
          fill="#DC2626"
          stroke="#FFFFFF"
          strokeWidth="4"
        />
        <polygon
          points="28,12 52,12 68,28 68,52 52,68 28,68 12,52 12,28"
          fill="none"
          stroke="#FCA5A5"
          strokeWidth="1.5"
        />
        <text
          x="40"
          y="45"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="15"
          fontWeight="800"
          fontFamily="Plus Jakarta Sans, sans-serif"
          letterSpacing="1"
        >
          STOP
        </text>
      </svg>
    );
  }

  if (kind === 'go') {
    return (
      <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
        <rect x="22" y="8" width="36" height="64" rx="10" fill="#0F172A" />
        <circle cx="40" cy="24" r="7" fill="#334155" />
        <circle cx="40" cy="40" r="7" fill="#334155" />
        <circle cx="40" cy="56" r="9" fill="#10B981" />
        <path
          d="M36 56 L44 56 M41 52 L45 56 L41 60"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    );
  }

  if (kind === 'left') {
    return (
      <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
        <rect x="8" y="8" width="64" height="64" rx="14" fill="#0284C7" />
        <rect
          x="12"
          y="12"
          width="56"
          height="56"
          rx="10"
          fill="none"
          stroke="#BAE6FD"
          strokeWidth="1.5"
        />
        <path
          d="M52 56 V36 C52 31.6 48.4 28 44 28 H24"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path
          d="M32 19 L21 28 L32 37"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (kind === 'right') {
    return (
      <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
        <rect x="8" y="8" width="64" height="64" rx="14" fill="#0284C7" />
        <rect
          x="12"
          y="12"
          width="56"
          height="56"
          rx="10"
          fill="none"
          stroke="#BAE6FD"
          strokeWidth="1.5"
        />
        <path
          d="M28 56 V36 C28 31.6 31.6 28 36 28 H56"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path
          d="M48 19 L59 28 L48 37"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (kind === 'straight') {
    return (
      <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
        <rect x="8" y="8" width="64" height="64" rx="14" fill="#059669" />
        <rect
          x="12"
          y="12"
          width="56"
          height="56"
          rx="10"
          fill="none"
          stroke="#A7F3D0"
          strokeWidth="1.5"
        />
        <path
          d="M40 58 V22"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path
          d="M28 32 L40 20 L52 32"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // turn
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <rect x="8" y="8" width="64" height="64" rx="14" fill="#D97706" />
      <rect
        x="12"
        y="12"
        width="56"
        height="56"
        rx="10"
        fill="none"
        stroke="#FDE68A"
        strokeWidth="1.5"
      />
      <path
        d="M24 54 V34 C24 26 30 22 38 22 C46 22 52 27 52 35 V44"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M43 38 L52 47 L61 38"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function WarmerZooIllustration() {
  return (
    <svg
      viewBox="0 0 560 250"
      className="w-full h-auto rounded-xl border border-slate-200 bg-sky-50"
      role="img"
      aria-label="Illustration of Adit holding a map asking a local for directions to the zoo"
    >
      {/* Sky & Clouds */}
      <rect width="560" height="175" fill="#E0F2FE" />
      <ellipse cx="110" cy="48" rx="44" ry="16" fill="#FFFFFF" />
      <ellipse cx="136" cy="44" rx="30" ry="14" fill="#FFFFFF" />
      <ellipse cx="430" cy="56" rx="52" ry="18" fill="#FFFFFF" />

      {/* Distant Zoo Archway on Left */}
      <rect x="26" y="86" width="136" height="89" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
      <path d="M22 88 L94 56 L166 88 Z" fill="#059669" />
      <rect x="64" y="114" width="60" height="61" rx="30" fill="#78350F" opacity="0.2" />
      <rect x="52" y="72" width="84" height="22" rx="4" fill="#FFFFFF" stroke="#059669" strokeWidth="2" />
      <text
        x="94"
        y="87"
        textAnchor="middle"
        fill="#065F46"
        fontSize="12"
        fontWeight="700"
        fontFamily="Bricolage Grotesque, sans-serif"
      >
        CITY ZOO
      </text>

      {/* Road & Sidewalk */}
      <rect x="0" y="175" width="560" height="75" fill="#CBD5E1" />
      <rect x="0" y="192" width="560" height="58" fill="#334155" />
      <line x1="20" y1="221" x2="540" y2="221" stroke="#F8FAFC" strokeWidth="4" strokeDasharray="24 18" />

      {/* Signpost */}
      <rect x="208" y="96" width="8" height="82" fill="#475569" />
      <polygon points="168,112 178,102 248,102 248,122 178,122" fill="#0284C7" />
      <text x="211" y="116" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700">
        ← ZOO
      </text>

      {/* Adit holding a paper map */}
      <g transform="translate(275, 102)">
        {/* Speech bubble */}
        <rect x="-64" y="-74" width="168" height="34" rx="10" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
        <text x="20" y="-53" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="600">
          Excuse me, where is the zoo?
        </text>
        {/* Body */}
        <rect x="14" y="34" width="28" height="34" rx="8" fill="#0284C7" />
        <rect x="16" y="66" width="10" height="16" rx="3" fill="#1E293B" />
        <rect x="30" y="66" width="10" height="16" rx="3" fill="#1E293B" />
        {/* Head */}
        <circle cx="28" cy="18" r="14" fill="#FDBA74" />
        <path d="M14 15 C16 4, 40 4, 42 15 Z" fill="#1E293B" />
        <circle cx="24" cy="18" r="1.8" fill="#0F172A" />
        <circle cx="33" cy="18" r="1.8" fill="#0F172A" />
        {/* Paper Map */}
        <polygon points="40,42 64,36 68,56 44,62" fill="#FEF9C3" stroke="#CA8A04" strokeWidth="1.5" />
        <path d="M46 50 L56 45 L62 51" stroke="#DC2626" strokeWidth="1.5" fill="none" />
      </g>

      {/* Friendly Policeman pointing left toward the Zoo */}
      <g transform="translate(422, 96)">
        <rect x="-26" y="-44" width="148" height="34" rx="10" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.5" />
        <text x="48" y="-23" textAnchor="middle" fill="#0369A1" fontSize="10.5" fontWeight="700">
          Go straight &amp; turn left!
        </text>
        {/* Uniform */}
        <rect x="16" y="36" width="32" height="38" rx="8" fill="#1E3A8A" />
        <rect x="18" y="72" width="11" height="16" rx="3" fill="#0F172A" />
        <rect x="35" y="72" width="11" height="16" rx="3" fill="#0F172A" />
        {/* Pointing arm */}
        <path d="M16 44 L-12 38" stroke="#1E3A8A" strokeWidth="8" strokeLinecap="round" />
        <circle cx="-14" cy="38" r="4.5" fill="#FDBA74" />
        {/* Head & Cap */}
        <circle cx="32" cy="18" r="14" fill="#FDBA74" />
        <rect x="17" y="4" width="30" height="9" rx="4" fill="#1E3A8A" />
        <rect x="14" y="11" width="34" height="4" rx="2" fill="#0F172A" />
        <circle cx="28" cy="19" r="1.8" fill="#0F172A" />
        <circle cx="36" cy="19" r="1.8" fill="#0F172A" />
      </g>
    </svg>
  );
}
