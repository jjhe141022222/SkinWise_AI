import React from 'react';

export type LumiPose =
  | 'welcome'
  | 'explaining'
  | 'thinking'
  | 'excited'
  | 'success'
  | 'warning'
  | 'confused'
  | 'encouraging'
  | 'happy'
  | 'curious'
  | 'celebrating'
  | 'resting';

export interface LumiMascotProps {
  size?: 'sm' | 'inline' | 'md' | 'lg' | 'feature' | 'hero';
  mood?: LumiPose;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<LumiMascotProps['size']>, string> = {
  sm: 'w-16 sm:w-[72px]',
  inline: 'w-24 sm:w-[104px]',
  md: 'w-28 sm:w-[132px]',
  lg: 'w-[136px] sm:w-[164px] lg:w-[184px]',
  feature: 'w-[140px] sm:w-[176px] lg:w-[210px]',
  hero: 'w-[168px] sm:w-[212px] lg:w-[244px]',
};

const normalizePose = (mood: LumiPose): Exclude<LumiPose, 'happy' | 'curious' | 'celebrating' | 'resting'> => {
  if (mood === 'happy') return 'welcome';
  if (mood === 'curious') return 'thinking';
  if (mood === 'celebrating') return 'excited';
  if (mood === 'resting') return 'encouraging';
  return mood;
};

export const LumiMascot: React.FC<LumiMascotProps> = ({
  size = 'md',
  mood = 'welcome',
  className = '',
}) => {
  const pose = normalizePose(mood);
  const armsUp = pose === 'excited' || pose === 'success' || pose === 'welcome';

  return (
    <svg
      viewBox="0 0 180 180"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`Lumi skincare mascot (${pose})`}
      className={`lumi-float aspect-square h-auto shrink-0 select-none ${SIZE_CLASSES[size]} ${className}`}
    >
      {/* Layered Muted Burgundy / Wine Berry / Soft Lavender aura */}
      <path
        d="M32 98C22 68 48 34 86 30C124 26 154 54 152 94C150 134 120 158 84 156C48 154 42 128 32 98Z"
        fill="#493044"
        opacity="0.85"
      />
      <ellipse cx="132" cy="56" rx="22" ry="18" fill="#593448" opacity="0.85" />
      <ellipse cx="48" cy="134" rx="18" ry="14" fill="#C9B8DF" opacity="0.2" />

      {/* Curved dotted trail & rose/lavender ornaments */}
      <path
        d="M16 122C12 96 22 72 34 58"
        stroke="#D58AA6"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="2.5 5"
        opacity="0.75"
      />
      <path
        d="M34 42L37 49.5L44.5 52.5L37 55.5L34 63L31 55.5L23.5 52.5L31 49.5L34 42Z"
        fill="#E9B7C7"
      />
      <path
        d="M148 74L150.2 79.5L155.5 81.5L150.2 83.5L148 89L145.8 83.5L140.5 81.5L145.8 79.5L148 74Z"
        fill="#C9B8DF"
      />
      <path
        d="M142 43C142 43 137 39.8 137 36.6C137 35 138.2 33.8 139.8 33.8C140.8 33.8 141.6 34.4 142 35.1C142.4 34.4 143.2 33.8 144.2 33.8C145.8 33.8 147 35 147 36.6C147 39.8 142 43 142 43Z"
        fill="#D58AA6"
      />

      {/* Pose badge (thinking / confused / warning / success) */}
      {(pose === 'thinking' || pose === 'confused') && (
        <g transform="translate(132, 24)">
          <circle cx="12" cy="12" r="11" fill="#593448" stroke="#E9B7C7" strokeWidth="1.5" />
          <text x="12" y="16.5" textAnchor="middle" fill="#F8EFF5" fontSize="13" fontWeight="bold">
            ?
          </text>
        </g>
      )}
      {pose === 'warning' && (
        <g transform="translate(132, 24)">
          <circle cx="12" cy="12" r="11" fill="#79445F" stroke="#E9B7C7" strokeWidth="1.5" />
          <text x="12" y="16.5" textAnchor="middle" fill="#F8EFF5" fontSize="13" fontWeight="bold">
            !
          </text>
        </g>
      )}
      {pose === 'success' && (
        <g transform="translate(132, 24)">
          <circle cx="12" cy="12" r="11" fill="#A85F7C" stroke="#E9B7C7" strokeWidth="1.5" />
          <path d="M7.5 12.5L10.5 15.5L16.5 9" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {/* Tiny feet */}
      <ellipse cx="72" cy="153" rx="10" ry="6" fill="#A85F7C" />
      <ellipse cx="108" cy="153" rx="10" ry="6" fill="#A85F7C" />

      {/* Tiny arms */}
      <path
        d={
          armsUp
            ? 'M49 102C37 92 33 82 38 74'
            : pose === 'explaining'
            ? 'M49 105C38 110 35 120 42 124'
            : 'M49 105C38 108 36 117 43 121'
        }
        stroke="#D58AA6"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d={
          armsUp
            ? 'M131 102C143 92 147 82 142 74'
            : pose === 'explaining'
            ? 'M131 99C145 94 152 88 154 81'
            : 'M131 105C142 108 144 117 137 121'
        }
        stroke="#D58AA6"
        strokeWidth="5"
        strokeLinecap="round"
      />

      {/* Dropper rubber bulb (Berry Rose + Soft Lavender highlight) */}
      <path
        d="M77 24C77 16.268 82.82 11 90 11C97.18 11 103 16.268 103 24V40H77V24Z"
        fill="#79445F"
        stroke="#E9B7C7"
        strokeWidth="1.5"
      />
      <ellipse cx="85" cy="22" rx="3.5" ry="7" fill="#C9B8DF" opacity="0.55" />

      {/* Dropper collar */}
      <rect x="69" y="38" width="42" height="14" rx="6" fill="#C9B8DF" stroke="#593448" strokeWidth="2.5" />
      <line x1="77" y1="42" x2="77" y2="48" stroke="#79445F" strokeWidth="2" strokeLinecap="round" />
      <line x1="90" y1="42" x2="90" y2="48" stroke="#79445F" strokeWidth="2" strokeLinecap="round" />
      <line x1="103" y1="42" x2="103" y2="48" stroke="#79445F" strokeWidth="2" strokeLinecap="round" />

      {/* Chubby powder-pink frosted glass bottle body */}
      <rect
        x="48"
        y="52"
        width="84"
        height="98"
        rx="34"
        fill="#E9B7C7"
        stroke="#79445F"
        strokeWidth="3"
      />

      {/* Inner rose serum level */}
      <path
        d="M52 104C66 98 78 108 92 103C106 98 118 106 128 102V118C128 134 114 146 98 146H82C66 146 52 134 52 118V104Z"
        fill="#D58AA6"
        opacity="0.6"
      />

      {/* Glass highlight */}
      <path
        d="M60 72C60 65 65 61 71 61"
        stroke="#F8EFF5"
        strokeWidth="4.5"
        strokeLinecap="round"
        opacity="0.9"
      />
      <circle cx="60" cy="82" r="2.5" fill="#F8EFF5" opacity="0.85" />

      {/* Minimal label badge */}
      <rect x="66" y="72" width="48" height="58" rx="16" fill="#F8EFF5" opacity="0.92" />

      {/* Soft blush cheeks */}
      <ellipse cx="72" cy="103" rx="6.5" ry="4" fill="#D58AA6" opacity="0.72" />
      <ellipse cx="108" cy="103" rx="6.5" ry="4" fill="#D58AA6" opacity="0.72" />

      {/* Expressive eyes */}
      {pose === 'excited' || pose === 'success' ? (
        <>
          <path d="M72 95C74.5 91.5 78.5 91.5 81 95" stroke="#211923" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M99 95C101.5 91.5 105.5 91.5 108 95" stroke="#211923" strokeWidth="2.8" strokeLinecap="round" />
        </>
      ) : pose === 'encouraging' ? (
        <>
          <circle cx="76.5" cy="93.5" r="4.2" fill="#211923" />
          <circle cx="75.2" cy="92" r="1.4" fill="#FFFFFF" />
          <path d="M99 95C101.5 91.5 105.5 91.5 108 95" stroke="#211923" strokeWidth="2.8" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="76.5" cy="93.5" r="4.2" fill="#211923" />
          <circle cx="75.2" cy="92" r="1.4" fill="#FFFFFF" />
          <circle cx="103.5" cy="93.5" r="4.2" fill="#211923" />
          <circle cx="102.2" cy="92" r="1.4" fill="#FFFFFF" />
        </>
      )}

      {/* Expressive mouth */}
      {pose === 'thinking' || pose === 'confused' ? (
        <circle cx="90" cy="104" r="2.8" stroke="#211923" strokeWidth="2.3" />
      ) : pose === 'warning' ? (
        <path d="M84 106C86.5 102.5 93.5 102.5 96 106" stroke="#211923" strokeWidth="2.5" strokeLinecap="round" />
      ) : (
        <path
          d="M84 102C86.5 106 93.5 106 96 102"
          stroke="#211923"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
};
