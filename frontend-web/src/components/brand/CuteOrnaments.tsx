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
    <path d="M16 4L18.4 11.6L26 14L18.4 16.4L16 24L13.6 16.4L6 14L13.6 11.6L16 4Z" fill="#E9B7C7" />
    <path d="M40 16L41.6 21.4L47 23L41.6 24.6L40 30L38.4 24.6L33 23L38.4 21.4L40 16Z" fill="#C9B8DF" />
    <circle cx="34" cy="9" r="2.2" fill="#D58AA6" />
    <circle cx="10" cy="31" r="1.8" fill="#E9B7C7" opacity="0.85" />
  </svg>
);

export const CuteBubbles: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    width="64"
    height="48"
    viewBox="0 0 64 48"
    fill="none"
    aria-hidden="true"
    className={`lumi-float pointer-events-none select-none ${className}`}
  >
    <circle cx="18" cy="28" r="11" fill="#D58AA6" fillOpacity="0.18" stroke="#E9B7C7" strokeOpacity="0.45" strokeWidth="1.2" />
    <path d="M13 24C14 21.5 16.2 20.5 18 20.5" stroke="#F8EFF5" strokeOpacity="0.7" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="42" cy="18" r="8" fill="#C9B8DF" fillOpacity="0.18" stroke="#C9B8DF" strokeOpacity="0.45" strokeWidth="1.2" />
    <circle cx="52" cy="34" r="5" fill="#E9B7C7" fillOpacity="0.22" stroke="#E9B7C7" strokeOpacity="0.45" strokeWidth="1" />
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
      fill="#E9B7C7"
    />
    <path
      d="M32 14C32 14 27.5 11.2 27.5 7.9C27.5 6.4 28.7 5.3 30.1 5.3C31 5.3 31.6 5.8 32 6.4C32.4 5.8 33 5.3 33.9 5.3C35.3 5.3 36.5 6.4 36.5 7.9C36.5 11.2 32 14 32 14Z"
      fill="#D58AA6"
      opacity="0.85"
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
      stroke="#E9B7C7"
      strokeWidth="1.5"
      strokeLinejoin="round"
      fill="#D58AA6"
      fillOpacity="0.25"
    />
    <path
      d="M36 16L37.4 19.6L41.2 20L38.3 22.5L39.2 26.2L36 24.2L32.8 26.2L33.7 22.5L30.8 20L34.6 19.6L36 16Z"
      fill="#C9B8DF"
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
    {/* Mini serum dropper */}
    <rect x="11" y="5" width="6" height="5" rx="2.5" fill="#79445F" />
    <rect x="9" y="10" width="10" height="3.5" rx="1.5" fill="#C9B8DF" />
    <rect x="6" y="13.5" width="16" height="19" rx="6" fill="#E9B7C7" stroke="#79445F" strokeWidth="1.5" />
    <path d="M8.5 22C11.5 20.5 16.5 23.5 19.5 21.8V27.5C19.5 29.1 18.1 30.5 16.5 30.5H11.5C9.9 30.5 8.5 29.1 8.5 27.5V22Z" fill="#D58AA6" opacity="0.65" />
    {/* Mini cream jar */}
    <rect x="31" y="17" width="17" height="4.5" rx="2" fill="#C9B8DF" stroke="#593448" strokeWidth="1.2" />
    <rect x="30" y="21.5" width="19" height="11" rx="4.5" fill="#D58AA6" stroke="#79445F" strokeWidth="1.4" />
    <circle cx="35" cy="26" r="1.2" fill="#F8EFF5" />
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
    <circle cx="16" cy="9" r="4.5" fill="#E9B7C7" opacity="0.85" />
    <circle cx="22.5" cy="14" r="4.5" fill="#C9B8DF" opacity="0.85" />
    <circle cx="20" cy="21.5" r="4.5" fill="#E9B7C7" opacity="0.85" />
    <circle cx="12" cy="21.5" r="4.5" fill="#C9B8DF" opacity="0.85" />
    <circle cx="9.5" cy="14" r="4.5" fill="#E9B7C7" opacity="0.85" />
    <circle cx="16" cy="16" r="3.6" fill="#D58AA6" />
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
    <path d="M12 4L13.5 9.5L19 11L13.5 12.5L12 18L10.5 12.5L5 11L10.5 9.5L12 4Z" fill="#C9B8DF" />
    <path d="M36 12L37.2 16.2L41.4 17.4L37.2 18.6L36 22.8L34.8 18.6L30.6 17.4L34.8 16.2L36 12Z" fill="#E9B7C7" />
    <circle cx="25" cy="7" r="1.8" fill="#E9B7C7" />
    <circle cx="46" cy="25" r="1.5" fill="#D58AA6" />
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
      fill="#E9B7C7"
      fillOpacity="0.85"
      stroke="#79445F"
      strokeWidth="1.2"
    />
    <path d="M22 14L17 23M22 14L27 23" stroke="#D58AA6" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="22" cy="13" r="2.6" fill="#C9B8DF" stroke="#79445F" strokeWidth="1" />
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
    <circle cx="14" cy="16" r="8" fill="#D58AA6" fillOpacity="0.18" />
    <circle cx="14" cy="16" r="3" fill="#E9B7C7" fillOpacity="0.7" />
    <circle cx="46" cy="12" r="6" fill="#C9B8DF" fillOpacity="0.2" />
    <circle cx="46" cy="12" r="2.2" fill="#C9B8DF" fillOpacity="0.8" />
    <circle cx="34" cy="34" r="5" fill="#E9B7C7" fillOpacity="0.18" />
    <circle cx="34" cy="34" r="1.8" fill="#F8EFF5" fillOpacity="0.75" />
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
      stroke="#D58AA6"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeDasharray="2.5 5"
      opacity="0.7"
    />
    <circle cx="92" cy="12" r="2.6" fill="#C9B8DF" />
  </svg>
);
