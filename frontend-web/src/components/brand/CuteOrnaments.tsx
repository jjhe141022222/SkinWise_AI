import React from 'react';

export const FloatingSparkles: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    width="56"
    height="40"
    viewBox="0 0 56 40"
    fill="none"
    aria-hidden="true"
    className={`lumi-float pointer-events-none select-none ${className}`}
  >
    <path d="M16 4L18.4 11.6L26 14L18.4 16.4L16 24L13.6 16.4L6 14L13.6 11.6L16 4Z" fill="#63D6CE" />
    <path d="M40 16L41.6 21.4L47 23L41.6 24.6L40 30L38.4 24.6L33 23L38.4 21.4L40 16Z" fill="#FFB6E1" />
    <circle cx="34" cy="9" r="2.2" fill="#A5A9F5" />
    <circle cx="10" cy="31" r="1.8" fill="#BFF7E6" opacity="0.9" />
  </svg>
);

export const CuteBubbles: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    width="68"
    height="52"
    viewBox="0 0 68 52"
    fill="none"
    aria-hidden="true"
    className={`lumi-float pointer-events-none select-none ${className}`}
  >
    <circle cx="19" cy="30" r="12" fill="#63D6CE" fillOpacity="0.22" stroke="#35BDB5" strokeOpacity="0.55" strokeWidth="1.3" />
    <path d="M13.5 25C14.7 22.3 17.2 21.2 19.2 21.2" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="1.7" strokeLinecap="round" />
    <circle cx="44" cy="18" r="9" fill="#A5A9F5" fillOpacity="0.22" stroke="#A5A9F5" strokeOpacity="0.55" strokeWidth="1.2" />
    <path d="M40 14.5C40.8 13 42.3 12.3 43.8 12.3" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="1.3" strokeLinecap="round" />
    <circle cx="55" cy="36" r="5.5" fill="#FFB6E1" fillOpacity="0.28" stroke="#FFB6E1" strokeOpacity="0.65" strokeWidth="1.1" />
  </svg>
);

export const GlossyJellyBubble: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 56,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 56 56"
    fill="none"
    aria-hidden="true"
    className={`lumi-float pointer-events-none select-none ${className}`}
  >
    <defs>
      <radialGradient id="oj-bubble" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
        <stop offset="45%" stopColor="#63D6CE" stopOpacity="0.32" />
        <stop offset="80%" stopColor="#A5A9F5" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#FFB6E1" stopOpacity="0.38" />
      </radialGradient>
    </defs>
    <circle cx="28" cy="28" r="24" fill="url(#oj-bubble)" stroke="#63D6CE" strokeOpacity="0.6" strokeWidth="1.4" />
    <ellipse cx="20" cy="18" rx="6" ry="3.2" transform="rotate(-25 20 18)" fill="#FFFFFF" fillOpacity="0.8" />
    <circle cx="38" cy="39" r="2.2" fill="#FFFFFF" fillOpacity="0.65" />
  </svg>
);

export const FloatingCloud: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    width="86"
    height="44"
    viewBox="0 0 86 44"
    fill="none"
    aria-hidden="true"
    className={`lumi-float pointer-events-none select-none ${className}`}
  >
    <path
      d="M22 36H64C71.7 36 78 30.2 78 23C78 16.4 72.7 11 66 10.2C63.4 5.2 58 2 51.8 2C44.5 2 38.3 6.5 35.8 12.8C33.8 11.7 31.5 11 29 11C21.8 11 16 16.6 16 23.5C16 24 16 24.5 16.1 25C11.5 26 8 29.8 8 34.4C8 35.3 14.3 36 22 36Z"
      fill="#F2FCFF"
      fillOpacity="0.82"
      stroke="#A5A9F5"
      strokeOpacity="0.45"
      strokeWidth="1.2"
    />
  </svg>
);

export const JellyDroplet: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    width="32"
    height="40"
    viewBox="0 0 32 40"
    fill="none"
    aria-hidden="true"
    className={`lumi-sway pointer-events-none select-none ${className}`}
  >
    <path
      d="M16 3C16 3 5 16.5 5 24.5C5 31.1 9.9 36.5 16 36.5C22.1 36.5 27 31.1 27 24.5C27 16.5 16 3 16 3Z"
      fill="#63D6CE"
      fillOpacity="0.35"
      stroke="#35BDB5"
      strokeWidth="1.4"
    />
    <path d="M11 23.5C11 20.5 13 17 14.5 14.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
  </svg>
);

export const OceanWaveDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 1200 56"
    preserveAspectRatio="none"
    fill="none"
    aria-hidden="true"
    className={`w-full h-7 sm:h-10 pointer-events-none select-none ${className}`}
  >
    <path
      d="M0 28C180 4 360 52 540 28C720 4 900 52 1080 28C1140 20 1175 18 1200 22V56H0V28Z"
      fill="#63D6CE"
      fillOpacity="0.14"
    />
    <path
      d="M0 36C210 14 410 54 630 32C850 10 1020 46 1200 30V56H0V36Z"
      fill="#A5A9F5"
      fillOpacity="0.14"
    />
  </svg>
);

export const TinyHearts: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    width="44"
    height="28"
    viewBox="0 0 44 28"
    fill="none"
    aria-hidden="true"
    className={`lumi-sway pointer-events-none select-none ${className}`}
  >
    <path
      d="M12 20C12 20 5 15.6 5 10.5C5 8.2 6.8 6.5 9 6.5C10.4 6.5 11.4 7.2 12 8.2C12.6 7.2 13.6 6.5 15 6.5C17.2 6.5 19 8.2 19 10.5C19 15.6 12 20 12 20Z"
      fill="#FFB6E1"
    />
    <path
      d="M32 14C32 14 27.5 11.2 27.5 7.9C27.5 6.4 28.7 5.3 30.1 5.3C31 5.3 31.6 5.8 32 6.4C32.4 5.8 33 5.3 33.9 5.3C35.3 5.3 36.5 6.4 36.5 7.9C36.5 11.2 32 14 32 14Z"
      fill="#63D6CE"
      opacity="0.9"
    />
  </svg>
);

export const StarDoodles: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    width="48"
    height="36"
    viewBox="0 0 48 36"
    fill="none"
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
  >
    <path
      d="M14 5L16.3 10.8L22.5 11.4L17.8 15.5L19.2 21.6L14 18.4L8.8 21.6L10.2 15.5L5.5 11.4L11.7 10.8L14 5Z"
      stroke="#35BDB5"
      strokeWidth="1.5"
      strokeLinejoin="round"
      fill="#BFF7E6"
      fillOpacity="0.45"
    />
    <path
      d="M36 16L37.4 19.6L41.2 20L38.3 22.5L39.2 26.2L36 24.2L32.8 26.2L33.7 22.5L30.8 20L34.6 19.6L36 16Z"
      fill="#D8B4F8"
    />
  </svg>
);

export const SkincareBottleDoodles: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    width="56"
    height="40"
    viewBox="0 0 56 40"
    fill="none"
    aria-hidden="true"
    className={`lumi-sway pointer-events-none select-none ${className}`}
  >
    <rect x="11" y="5" width="6" height="5" rx="2.5" fill="#5369D9" />
    <rect x="9" y="10" width="10" height="3.5" rx="1.5" fill="#A5A9F5" />
    <rect x="6" y="13.5" width="16" height="19" rx="6" fill="#BFF7E6" stroke="#35BDB5" strokeWidth="1.5" />
    <path d="M8.5 22C11.5 20.5 16.5 23.5 19.5 21.8V27.5C19.5 29.1 18.1 30.5 16.5 30.5H11.5C9.9 30.5 8.5 29.1 8.5 27.5V22Z" fill="#63D6CE" opacity="0.65" />
    <rect x="31" y="17" width="17" height="4.5" rx="2" fill="#D8B4F8" stroke="#5369D9" strokeWidth="1.2" />
    <rect x="30" y="21.5" width="19" height="11" rx="4.5" fill="#FFB6E1" stroke="#5369D9" strokeWidth="1.4" />
    <circle cx="35" cy="26" r="1.2" fill="#F2FCFF" />
  </svg>
);

export const DecorativeFlower: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 32 32"
    fill="none"
    aria-hidden="true"
    className={`lumi-sway pointer-events-none select-none ${className}`}
  >
    <circle cx="16" cy="9" r="4.5" fill="#FFB6E1" opacity="0.88" />
    <circle cx="22.5" cy="14" r="4.5" fill="#A5A9F5" opacity="0.88" />
    <circle cx="20" cy="21.5" r="4.5" fill="#63D6CE" opacity="0.85" />
    <circle cx="12" cy="21.5" r="4.5" fill="#D8B4F8" opacity="0.88" />
    <circle cx="9.5" cy="14" r="4.5" fill="#FFD6B7" opacity="0.88" />
    <circle cx="16" cy="16" r="3.6" fill="#5369D9" />
  </svg>
);

export const FloatingStars: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    width="52"
    height="32"
    viewBox="0 0 52 32"
    fill="none"
    aria-hidden="true"
    className={`lumi-float pointer-events-none select-none ${className}`}
  >
    <path d="M12 4L13.5 9.5L19 11L13.5 12.5L12 18L10.5 12.5L5 11L10.5 9.5L12 4Z" fill="#A5A9F5" />
    <path d="M36 12L37.2 16.2L41.4 17.4L37.2 18.6L36 22.8L34.8 18.6L30.6 17.4L34.8 16.2L36 12Z" fill="#63D6CE" />
    <circle cx="25" cy="7" r="1.8" fill="#FFB6E1" />
    <circle cx="46" cy="25" r="1.5" fill="#FFD6B7" />
  </svg>
);

export const RibbonAccent: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    width="44"
    height="26"
    viewBox="0 0 44 26"
    fill="none"
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
  >
    <path
      d="M22 13C17 7 9 5 7 9C5 13 13 17 22 13ZM22 13C27 7 35 5 37 9C39 13 31 17 22 13Z"
      fill="#FFB6E1"
      fillOpacity="0.88"
      stroke="#5369D9"
      strokeWidth="1.2"
    />
    <path d="M22 14L17 23M22 14L27 23" stroke="#35BDB5" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="22" cy="13" r="2.6" fill="#A5A9F5" stroke="#5369D9" strokeWidth="1" />
  </svg>
);

export const SoftGlowParticles: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    width="68"
    height="44"
    viewBox="0 0 68 44"
    fill="none"
    aria-hidden="true"
    className={`lumi-float pointer-events-none select-none ${className}`}
  >
    <circle cx="14" cy="16" r="8" fill="#63D6CE" fillOpacity="0.22" />
    <circle cx="14" cy="16" r="3" fill="#35BDB5" fillOpacity="0.75" />
    <circle cx="46" cy="12" r="6" fill="#A5A9F5" fillOpacity="0.24" />
    <circle cx="46" cy="12" r="2.2" fill="#D8B4F8" fillOpacity="0.85" />
    <circle cx="34" cy="34" r="5" fill="#FFB6E1" fillOpacity="0.24" />
    <circle cx="34" cy="34" r="1.8" fill="#F2FCFF" fillOpacity="0.85" />
  </svg>
);

export const DottedTrailAccent: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    width="96"
    height="32"
    viewBox="0 0 96 32"
    fill="none"
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
  >
    <path
      d="M4 24C24 6 48 28 72 12C80 7 88 8 92 12"
      stroke="#63D6CE"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeDasharray="2.5 5"
      opacity="0.8"
    />
    <circle cx="92" cy="12" r="2.6" fill="#FFB6E1" />
  </svg>
);

export const JellyfishDecoration: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 64,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className={`jelly-wobble pointer-events-none select-none ${className}`}
  >
    <defs>
      <linearGradient id="oj-jellyfish" x1="16" y1="10" x2="48" y2="36" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFB6E1" stopOpacity="0.88" />
        <stop offset="55%" stopColor="#D8B4F8" stopOpacity="0.82" />
        <stop offset="100%" stopColor="#63D6CE" stopOpacity="0.85" />
      </linearGradient>
    </defs>
    <path
      d="M14 30C14 18 22 10 32 10C42 10 50 18 50 30C44 33 38 30 32 33C26 30 20 33 14 30Z"
      fill="url(#oj-jellyfish)"
      stroke="#FFFFFF"
      strokeOpacity="0.8"
      strokeWidth="1.4"
    />
    <ellipse cx="25" cy="19" rx="5" ry="2.4" transform="rotate(-22 25 19)" fill="#FFFFFF" fillOpacity="0.7" />
    <path d="M22 33C20 40 23 46 20 53" stroke="#63D6CE" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
    <path d="M32 34C34 41 30 47 33 55" stroke="#A5A9F5" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
    <path d="M42 33C44 40 40 46 43 53" stroke="#FFB6E1" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
  </svg>
);

export const OceanBackground: React.FC = () => (
  <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none">
    {/* Strong Midnight Navy, Cobalt, Periwinkle & Lavender atmospheric light pools */}
    <div className="absolute -left-28 -top-28 h-[420px] w-[420px] rounded-full bg-[#5369D9]/45 blur-3xl" />
    <div className="absolute -right-24 top-10 h-[440px] w-[440px] rounded-full bg-[#A5A9F5]/38 blur-3xl" />
    <div className="absolute left-1/3 top-1/3 h-80 w-80 rounded-full bg-[#D8B4F8]/28 blur-3xl" />
    <div className="absolute -bottom-20 left-1/4 h-96 w-96 rounded-full bg-[#63D6CE]/30 blur-3xl" />
    <div className="absolute bottom-10 right-1/4 h-72 w-72 rounded-full bg-[#35BDB5]/22 blur-3xl" />

    {/* Prominent 3D & Ocean Jelly decorations */}
    <FloatingCloud className="absolute right-8 top-20 hidden opacity-90 lg:block" />
    <GlossyJellyBubble size={78} className="absolute bottom-20 right-10 hidden opacity-95 sm:block" />
    <GlossyJellyBubble size={52} className="absolute left-72 top-24 hidden opacity-85 lg:block" />
    <JellyfishDecoration size={82} className="absolute right-6 top-1/2 hidden opacity-90 xl:block" />
    <SkincareBottleDoodles className="absolute bottom-16 left-72 hidden opacity-90 lg:block" />
    <CuteBubbles className="absolute bottom-24 left-12 opacity-85 lg:left-80" />
    <FloatingSparkles className="star-twinkle absolute left-1/2 top-20 hidden opacity-90 md:block" />
    <FloatingStars className="absolute right-1/3 bottom-12 hidden opacity-85 md:block" />
  </div>
);
