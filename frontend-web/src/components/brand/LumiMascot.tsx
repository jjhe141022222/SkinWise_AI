import React, { useId, useState } from 'react';
import { playLumiCheer } from '@/services/sound-effects';

export type LumiPose =
  | 'welcome'
  | 'explaining'
  | 'thinking'
  | 'listening'
  | 'excited'
  | 'success'
  | 'warning'
  | 'confused'
  | 'sad'
  | 'encouraging'
  | 'happy'
  | 'curious'
  | 'celebrating'
  | 'resting';

export interface LumiMascotProps {
  size?: 'sm' | 'inline' | 'md' | 'lg' | 'feature' | 'hero';
  mood?: LumiPose;
  className?: string;
  interactive?: boolean;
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
  interactive = true,
}) => {
  const uid = useId().replace(/:/g, '');
  const [clickedBounce, setClickedBounce] = useState(false);
  const pose = normalizePose(mood);
  const armsUp = pose === 'excited' || pose === 'success' || pose === 'welcome';
  const motionClass =
    clickedBounce || pose === 'excited' || pose === 'success'
      ? 'lumi-joy-bounce'
      : pose === 'thinking' || pose === 'confused' || pose === 'listening'
        ? 'lumi-head-tilt'
        : 'lumi-float';

  const handleReact = () => {
    if (!interactive) return;
    setClickedBounce(true);
    playLumiCheer();
    window.setTimeout(() => setClickedBounce(false), 1150);
  };

  const auraId = `lumi-aura-${uid}`;
  const bodyGradId = `lumi-body-${uid}`;
  const serumGradId = `lumi-serum-${uid}`;
  const capGradId = `lumi-cap-${uid}`;
  const coreGlowId = `lumi-core-${uid}`;
  const rimGradId = `lumi-rim-${uid}`;

  return (
    <svg
      viewBox="0 0 180 180"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`Lumi skincare mascot (${pose})`}
      onClick={handleReact}
      className={`${motionClass} ${interactive ? 'cursor-pointer transition-transform hover:scale-[1.04] active:scale-[0.96]' : ''} aspect-square h-auto shrink-0 select-none ${SIZE_CLASSES[size]} ${className}`}
    >
      <defs>
        <radialGradient id={auraId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FDE047" stopOpacity="0.42" />
          <stop offset="60%" stopColor="#FEF08A" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FACC15" stopOpacity="0" />
        </radialGradient>

        {/* 3D Translucent Lemony Jelly Shell */}
        <linearGradient id={bodyGradId} x1="48" y1="50" x2="132" y2="152" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFDF0" stopOpacity="0.98" />
          <stop offset="32%" stopColor="#FEF08A" stopOpacity="0.94" />
          <stop offset="70%" stopColor="#FDE047" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#FACC15" stopOpacity="0.95" />
        </linearGradient>

        {/* Internal Liquid Lemony Serum Wave */}
        <linearGradient id={serumGradId} x1="52" y1="100" x2="128" y2="148" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" stopOpacity="0.72" />
          <stop offset="60%" stopColor="#FACC15" stopOpacity="0.64" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.74" />
        </linearGradient>

        {/* Soft Internal Core Luminescence */}
        <radialGradient id={coreGlowId} cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="70%" stopColor="#FFFBEB" stopOpacity="0.90" />
          <stop offset="100%" stopColor="#FEF3C7" stopOpacity="0.84" />
        </radialGradient>

        {/* Sleek Metallic-Glass Dropper Cap */}
        <linearGradient id={capGradId} x1="74" y1="11" x2="106" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#63D6CE" />
          <stop offset="50%" stopColor="#5369D9" />
          <stop offset="100%" stopColor="#303E91" />
        </linearGradient>

        {/* Iridescent Specular Rim */}
        <linearGradient id={rimGradId} x1="48" y1="52" x2="132" y2="150" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="50%" stopColor="#FDE047" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#63D6CE" stopOpacity="0.92" />
        </linearGradient>
      </defs>

      {/* Soft 3D Ambient Halo */}
      <circle cx="90" cy="95" r="68" fill={`url(#${auraId})`} />
      <ellipse cx="132" cy="56" rx="20" ry="16" fill="#A5A9F5" opacity="0.22" />
      <ellipse cx="48" cy="134" rx="16" ry="12" fill="#63D6CE" opacity="0.22" />

      {/* Minimal 3D Glass Ornaments */}
      <circle cx="26" cy="48" r="6.5" fill="#63D6CE" fillOpacity="0.26" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="1.2" />
      <circle cx="154" cy="122" r="5" fill="#A5A9F5" fillOpacity="0.3" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="1.1" />

      <path
        d="M16 122C12 96 22 72 34 58"
        stroke="#63D6CE"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeDasharray="2.5 5"
        opacity="0.7"
      />
      <path
        d="M34 42L36.8 49.2L44 52L36.8 54.8L34 62L31.2 54.8L24 52L31.2 49.2L34 42Z"
        fill="#63D6CE"
      />
      <path
        d="M148 74L150.2 79.5L155.5 81.5L150.2 83.5L148 89L145.8 83.5L140.5 81.5L145.8 79.5L148 74Z"
        fill="#A5A9F5"
      />

      {/* Pose badge (thinking / confused / listening / warning / success) */}
      {(pose === 'thinking' || pose === 'confused') && (
        <g transform="translate(132, 24)">
          <circle cx="12" cy="12" r="11" fill="#5369D9" stroke="#63D6CE" strokeWidth="1.5" />
          <text x="12" y="16.5" textAnchor="middle" fill="#F2FCFF" fontSize="13" fontWeight="bold">
            ?
          </text>
        </g>
      )}
      {pose === 'listening' && (
        <g transform="translate(132, 24)">
          <circle cx="12" cy="12" r="11" fill="#303E91" stroke="#63D6CE" strokeWidth="1.5" />
          <line x1="8" y1="10" x2="8" y2="15" stroke="#63D6CE" strokeWidth="2" strokeLinecap="round" />
          <line x1="12" y1="7.5" x2="12" y2="16.5" stroke="#BFF7E6" strokeWidth="2" strokeLinecap="round" />
          <line x1="16" y1="10" x2="16" y2="15" stroke="#63D6CE" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {pose === 'warning' && (
        <g transform="translate(132, 24)">
          <circle cx="12" cy="12" r="11" fill="#5369D9" stroke="#63D6CE" strokeWidth="1.5" />
          <text x="12" y="16.5" textAnchor="middle" fill="#F2FCFF" fontSize="13" fontWeight="bold">
            !
          </text>
        </g>
      )}
      {pose === 'success' && (
        <g transform="translate(132, 24)">
          <circle cx="12" cy="12" r="11" fill="#27B9B0" stroke="#BFF7E6" strokeWidth="1.5" />
          <path d="M7.5 12.5L10.5 15.5L16.5 9" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {/* Subtle Ground Shadow */}
      <ellipse cx="90" cy="161" rx="34" ry="5" fill="#17234F" opacity="0.18" />

      {/* Breathing Character Group */}
      <g className="lumi-breathe">
        {/* Smooth Rounded Feet */}
        <ellipse cx="72" cy="153" rx="9.5" ry="5.5" fill="#5369D9" />
        <ellipse cx="108" cy="153" rx="9.5" ry="5.5" fill="#5369D9" />

        {/* Smooth Arms */}
        <path
          d={
            armsUp
              ? 'M49 102C37 92 33 82 38 74'
              : pose === 'explaining'
                ? 'M49 105C38 110 35 120 42 124'
                : 'M49 105C38 108 36 117 43 121'
          }
          stroke="#48CFC7"
          strokeWidth="5.2"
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
          stroke="#48CFC7"
          strokeWidth="5.2"
          strokeLinecap="round"
          className={armsUp ? 'lumi-wave' : ''}
        />

        {/* 3D Dropper Bulb */}
        <path
          d="M77 24C77 16.268 82.82 11 90 11C97.18 11 103 16.268 103 24V40H77V24Z"
          fill={`url(#${capGradId})`}
          stroke="#A5A9F5"
          strokeWidth="1.4"
        />
        <ellipse cx="84.5" cy="22" rx="3.2" ry="7" fill="#EAF7FF" opacity="0.55" />

        {/* Sleek Metallic-Glass Collar */}
        <rect x="69" y="38" width="42" height="14" rx="6.5" fill="#D5DCFF" stroke="#303E91" strokeWidth="2.2" />
        <line x1="77" y1="42" x2="77" y2="48" stroke="#5369D9" strokeWidth="2" strokeLinecap="round" />
        <line x1="90" y1="42" x2="90" y2="48" stroke="#5369D9" strokeWidth="2" strokeLinecap="round" />
        <line x1="103" y1="42" x2="103" y2="48" stroke="#5369D9" strokeWidth="2" strokeLinecap="round" />

        {/* 3D Translucent Jelly Body */}
        <rect
          x="48"
          y="52"
          width="84"
          height="98"
          rx="36"
          fill={`url(#${bodyGradId})`}
          stroke={`url(#${rimGradId})`}
          strokeWidth="2.8"
        />

        {/* Internal Liquid Serum Wave */}
        <path
          d="M52 104C66 98 78 108 92 103C106 98 118 106 128 102V118C128 134 114 146 98 146H82C66 146 52 134 52 118V104Z"
          fill={`url(#${serumGradId})`}
        />

        {/* 3D Specular Glass Highlights */}
        <path
          d="M59 73C59 64.5 65 60 72 60"
          stroke="#FFFFFF"
          strokeWidth="4.2"
          strokeLinecap="round"
          opacity="0.92"
        />
        <circle cx="59" cy="83" r="2.4" fill="#FFFFFF" opacity="0.88" />
        <path
          d="M121 124C121 132 115 138 107 140"
          stroke="#EAF7FF"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.55"
        />

        {/* Luminous Frosted Face Visor */}
        <rect
          x="65"
          y="72"
          width="50"
          height="58"
          rx="18"
          fill={`url(#${coreGlowId})`}
          stroke="#FFFFFF"
          strokeOpacity="0.7"
          strokeWidth="1.2"
        />

        {/* Soft Warm Cheek Glow */}
        <ellipse cx="72" cy="103" rx="5.5" ry="3.2" fill="#FDA4AF" opacity="0.58" />
        <ellipse cx="108" cy="103" rx="5.5" ry="3.2" fill="#FDA4AF" opacity="0.58" />

        {/* Minimal Expressive Eyes with Natural Blink & Glance */}
        {pose === 'excited' || pose === 'success' || clickedBounce ? (
          <>
            <path d="M72 95C74.5 91.5 78.5 91.5 81 95" stroke="#17234F" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M99 95C101.5 91.5 105.5 91.5 108 95" stroke="#17234F" strokeWidth="2.8" strokeLinecap="round" />
          </>
        ) : pose === 'sad' ? (
          <>
            <circle cx="76.5" cy="94" r="4.1" fill="#17234F" />
            <circle cx="75.2" cy="92.3" r="1.5" fill="#FFFFFF" />
            <circle cx="79" cy="98.5" r="1.6" fill="#63D6CE" opacity="0.9" />
            <circle cx="103.5" cy="94" r="4.1" fill="#17234F" />
            <circle cx="102.2" cy="92.3" r="1.5" fill="#FFFFFF" />
            <circle cx="106" cy="98.5" r="1.6" fill="#63D6CE" opacity="0.9" />
          </>
        ) : pose === 'encouraging' ? (
          <>
            <g className="lumi-eye-glance">
              <g className="lumi-eye-blink">
                <circle cx="76.5" cy="93.5" r="4.1" fill="#17234F" />
                <circle cx="75.2" cy="92" r="1.4" fill="#FFFFFF" />
              </g>
            </g>
            <path d="M99 95C101.5 91.5 105.5 91.5 108 95" stroke="#17234F" strokeWidth="2.8" strokeLinecap="round" />
          </>
        ) : (
          <g className="lumi-eye-glance">
            <g className="lumi-eye-blink">
              <circle cx="76.5" cy="93.5" r="4.1" fill="#17234F" />
              <circle cx="75.2" cy="92" r="1.4" fill="#FFFFFF" />
              <circle cx="103.5" cy="93.5" r="4.1" fill="#17234F" />
              <circle cx="102.2" cy="92" r="1.4" fill="#FFFFFF" />
            </g>
          </g>
        )}

        {/* Clean Expressive Mouth */}
        {pose === 'thinking' || pose === 'confused' ? (
          <circle cx="90" cy="104" r="2.6" stroke="#17234F" strokeWidth="2.3" />
        ) : pose === 'warning' || pose === 'sad' ? (
          <path d="M84 106C86.5 102.5 93.5 102.5 96 106" stroke="#17234F" strokeWidth="2.5" strokeLinecap="round" />
        ) : (
          <path
            d="M84 102C86.5 106 93.5 106 96 102"
            stroke="#17234F"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        )}
      </g>
    </svg>
  );
};
