import React, { useId, useState } from 'react';
import { playSparkleChime } from '@/services/sound-effects';
import type { LumiPose } from './LumiMascot';

export interface LumoMascotProps {
  size?: 'sm' | 'inline' | 'md' | 'lg' | 'feature' | 'hero';
  mood?: LumiPose;
  className?: string;
  interactive?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<LumoMascotProps['size']>, string> = {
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

export const LumoMascot: React.FC<LumoMascotProps> = ({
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
    playSparkleChime();
    window.setTimeout(() => setClickedBounce(false), 1150);
  };

  const auraId = `lumo-aura-${uid}`;
  const bodyGradId = `lumo-body-${uid}`;
  const liquidGradId = `lumo-liquid-${uid}`;
  const crestGradId = `lumo-crest-${uid}`;
  const visorGradId = `lumo-visor-${uid}`;
  const rimGradId = `lumo-rim-${uid}`;

  return (
    <svg
      viewBox="0 0 180 180"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`Lumo skincare companion (${pose})`}
      onClick={handleReact}
      className={`${motionClass} ${interactive ? 'cursor-pointer transition-transform hover:scale-[1.04] active:scale-[0.96]' : ''} aspect-square h-auto shrink-0 select-none ${SIZE_CLASSES[size]} ${className}`}
    >
      <defs>
        <radialGradient id={auraId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#5369D9" stopOpacity="0.34" />
          <stop offset="60%" stopColor="#63D6CE" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#202A65" stopOpacity="0" />
        </radialGradient>

        {/* Broader 3D Translucent Cobalt-Icy Jelly Shell */}
        <linearGradient id={bodyGradId} x1="38" y1="48" x2="142" y2="148" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EAF7FF" stopOpacity="0.96" />
          <stop offset="30%" stopColor="#8D96F5" stopOpacity="0.88" />
          <stop offset="72%" stopColor="#5369D9" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#202A65" stopOpacity="0.94" />
        </linearGradient>

        {/* Cool Internal Aqua-Indigo Liquid Wave */}
        <linearGradient id={liquidGradId} x1="42" y1="100" x2="138" y2="146" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#63D6CE" stopOpacity="0.58" />
          <stop offset="55%" stopColor="#303E91" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#17234F" stopOpacity="0.72" />
        </linearGradient>

        {/* Precision Flat-Top Crest Cap */}
        <linearGradient id={crestGradId} x1="64" y1="24" x2="116" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#63D6CE" />
          <stop offset="55%" stopColor="#35BDB5" />
          <stop offset="100%" stopColor="#303E91" />
        </linearGradient>

        {/* Luminous Frosted Face Visor */}
        <radialGradient id={visorGradId} cx="50%" cy="45%" r="52%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="72%" stopColor="#EAF7FF" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#C8E8FF" stopOpacity="0.84" />
        </radialGradient>

        {/* Iridescent Ice-Blue Specular Rim */}
        <linearGradient id={rimGradId} x1="38" y1="48" x2="142" y2="148" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="50%" stopColor="#63D6CE" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#8D96F5" stopOpacity="0.95" />
        </linearGradient>
      </defs>

      {/* Soft 3D Ambient Halo */}
      <circle cx="90" cy="94" r="70" fill={`url(#${auraId})`} />

      {/* Crisp Geometric Glass Ornaments */}
      <circle cx="24" cy="56" r="6" fill="#5369D9" fillOpacity="0.28" stroke="#EAF7FF" strokeOpacity="0.8" strokeWidth="1.2" />
      <circle cx="156" cy="118" r="5" fill="#63D6CE" fillOpacity="0.3" stroke="#EAF7FF" strokeOpacity="0.8" strokeWidth="1.1" />
      <path d="M148 44L150.5 50L156.5 52.5L150.5 55L148 61L145.5 55L139.5 52.5L145.5 50L148 44Z" fill="#63D6CE" />
      <path d="M30 112L32 116.5L36.5 118.5L32 120.5L30 125L28 120.5L23.5 118.5L28 116.5L30 112Z" fill="#8D96F5" />

      {/* Pose Badge */}
      {(pose === 'thinking' || pose === 'confused') && (
        <g transform="translate(136, 22)">
          <circle cx="12" cy="12" r="11" fill="#202A65" stroke="#63D6CE" strokeWidth="1.5" />
          <text x="12" y="16.5" textAnchor="middle" fill="#EAF7FF" fontSize="13" fontWeight="bold">
            ?
          </text>
        </g>
      )}
      {pose === 'listening' && (
        <g transform="translate(136, 22)">
          <circle cx="12" cy="12" r="11" fill="#202A65" stroke="#63D6CE" strokeWidth="1.5" />
          <line x1="8" y1="10" x2="8" y2="15" stroke="#63D6CE" strokeWidth="2" strokeLinecap="round" />
          <line x1="12" y1="7.5" x2="12" y2="16.5" stroke="#EAF7FF" strokeWidth="2" strokeLinecap="round" />
          <line x1="16" y1="10" x2="16" y2="15" stroke="#63D6CE" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {pose === 'warning' && (
        <g transform="translate(136, 22)">
          <circle cx="12" cy="12" r="11" fill="#303E91" stroke="#63D6CE" strokeWidth="1.5" />
          <text x="12" y="16.5" textAnchor="middle" fill="#EAF7FF" fontSize="13" fontWeight="bold">
            !
          </text>
        </g>
      )}
      {pose === 'success' && (
        <g transform="translate(136, 22)">
          <circle cx="12" cy="12" r="11" fill="#27B9B0" stroke="#EAF7FF" strokeWidth="1.5" />
          <path d="M7.5 12.5L10.5 15.5L16.5 9" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {/* Ground Shadow */}
      <ellipse cx="90" cy="161" rx="40" ry="5.5" fill="#17234F" opacity="0.2" />

      {/* Breathing Character Group */}
      <g className="lumi-breathe">
        {/* Stable Rounded Feet */}
        <ellipse cx="68" cy="153" rx="11.5" ry="6" fill="#202A65" />
        <ellipse cx="112" cy="153" rx="11.5" ry="6" fill="#202A65" />

        {/* Relaxed Confident Arms */}
        <path
          d={
            armsUp
              ? 'M39 100C26 91 22 81 28 73'
              : pose === 'explaining'
                ? 'M39 104C27 110 25 119 32 123'
                : 'M39 104C28 107 26 116 33 120'
          }
          stroke="#5369D9"
          strokeWidth="5.6"
          strokeLinecap="round"
        />
        <path
          d={
            armsUp
              ? 'M141 100C154 91 158 81 152 73'
              : pose === 'explaining'
                ? 'M141 97C155 92 162 86 164 79'
                : 'M141 104C152 107 154 116 147 120'
          }
          stroke="#5369D9"
          strokeWidth="5.6"
          strokeLinecap="round"
          className={armsUp ? 'lumi-wave' : ''}
        />

        {/* Sleek Tech-Jelly Crest Cap */}
        <rect
          x="64"
          y="26"
          width="52"
          height="22"
          rx="10"
          fill={`url(#${crestGradId})`}
          stroke="#EAF7FF"
          strokeOpacity="0.85"
          strokeWidth="1.6"
        />
        {/* Glowing Icy Cyan Crest Bar */}
        <rect x="76" y="34" width="28" height="4.5" rx="2.25" fill="#EAF7FF" opacity="0.92" />

        {/* Broader 3D Translucent Jelly Body */}
        <rect
          x="38"
          y="48"
          width="104"
          height="100"
          rx="32"
          fill={`url(#${bodyGradId})`}
          stroke={`url(#${rimGradId})`}
          strokeWidth="2.8"
        />

        {/* Internal Liquid Serum Level */}
        <path
          d="M42 103C59 97 74 107 90 102C106 97 122 105 138 101V118C138 134 125 144 109 144H71C55 144 42 134 42 118V103Z"
          fill={`url(#${liquidGradId})`}
        />

        {/* 3D Glass Highlights */}
        <path
          d="M50 68C50 60 56 56 64 56"
          stroke="#FFFFFF"
          strokeWidth="4.2"
          strokeLinecap="round"
          opacity="0.92"
        />
        <circle cx="50" cy="78" r="2.4" fill="#FFFFFF" opacity="0.88" />
        <path
          d="M130 124C130 131 124 137 115 139"
          stroke="#63D6CE"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.65"
        />

        {/* Frosted Face Visor */}
        <rect
          x="58"
          y="69"
          width="64"
          height="58"
          rx="18"
          fill={`url(#${visorGradId})`}
          stroke="#FFFFFF"
          strokeOpacity="0.75"
          strokeWidth="1.3"
        />

        {/* Subtle Cool Icy-Aqua Cheek Reflections */}
        <ellipse cx="70" cy="101" rx="5.5" ry="2.8" fill="#63D6CE" opacity="0.38" />
        <ellipse cx="110" cy="101" rx="5.5" ry="2.8" fill="#63D6CE" opacity="0.38" />

        {/* Confident Minimal Eyebrows */}
        <path
          d={pose === 'thinking' || pose === 'confused' ? 'M70 84L81 82' : 'M70 83C74 81.5 78 81.5 81 83'}
          stroke="#202A65"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d={pose === 'thinking' || pose === 'confused' ? 'M99 81L110 84' : 'M99 83C102 81.5 106 81.5 110 83'}
          stroke="#202A65"
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {/* Expressive Eyes with Natural Blink & Glance */}
        {pose === 'excited' || pose === 'success' || clickedBounce ? (
          <>
            <path d="M71 93C74 89.5 78.5 89.5 81.5 93" stroke="#17234F" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M98.5 93C101.5 89.5 106 89.5 109 93" stroke="#17234F" strokeWidth="2.8" strokeLinecap="round" />
          </>
        ) : pose === 'encouraging' ? (
          <>
            <g className="lumi-eye-glance">
              <g className="lumi-eye-blink">
                <circle cx="76" cy="92.5" r="4.1" fill="#17234F" />
                <circle cx="74.8" cy="91" r="1.4" fill="#FFFFFF" />
              </g>
            </g>
            <path d="M98.5 93C101.5 89.5 106 89.5 109 93" stroke="#17234F" strokeWidth="2.8" strokeLinecap="round" />
          </>
        ) : (
          <g className="lumi-eye-glance">
            <g className="lumi-eye-blink">
              <circle cx="76" cy="92.5" r="4.1" fill="#17234F" />
              <circle cx="74.8" cy="91" r="1.4" fill="#FFFFFF" />
              <circle cx="104" cy="92.5" r="4.1" fill="#17234F" />
              <circle cx="102.8" cy="91" r="1.4" fill="#FFFFFF" />
            </g>
          </g>
        )}

        {/* Relaxed Confident Smile / Smirk */}
        {pose === 'thinking' || pose === 'confused' ? (
          <line x1="84" y1="104" x2="96" y2="103" stroke="#17234F" strokeWidth="2.4" strokeLinecap="round" />
        ) : pose === 'warning' ? (
          <path d="M84 106C87 102.5 93 102.5 96 106" stroke="#17234F" strokeWidth="2.5" strokeLinecap="round" />
        ) : (
          <path
            d="M82 102C86.5 106.5 94.5 106 99 101"
            stroke="#17234F"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        )}
      </g>
    </svg>
  );
};
