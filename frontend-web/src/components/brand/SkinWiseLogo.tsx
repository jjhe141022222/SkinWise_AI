import React from 'react';

export const SkinWiseLogo: React.FC<{
  variant?: 'dark' | 'light';
  collapsed?: boolean;
  size?: 'default' | 'lg';
}> = ({ variant = 'dark', collapsed = false, size = 'default' }) => {
  const isDarkBg = variant === 'dark';
  const isLarge = size === 'lg';

  return (
    <div className="flex items-center gap-2.5 overflow-hidden">
      <svg
        width={isLarge ? '44' : '36'}
        height={isLarge ? '44' : '36'}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-xs"
      >
        <defs>
          <linearGradient id="sw-logo-bg" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={isDarkBg ? '#1D3163' : '#5369D9'} />
            <stop offset="100%" stopColor={isDarkBg ? '#27407D' : '#35BDB5'} />
          </linearGradient>
          <linearGradient id="sw-logo-drop" x1="11" y1="8" x2="25" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#BFF7E6" />
            <stop offset="55%" stopColor="#63D6CE" />
            <stop offset="100%" stopColor="#A5A9F5" />
          </linearGradient>
        </defs>
        <rect
          width="36"
          height="36"
          rx="12"
          fill="url(#sw-logo-bg)"
          stroke="#63D6CE"
          strokeWidth="1.2"
        />
        <path
          d="M18 7C18 7 11 15.2 11 20.5C11 24.6421 14.134 28 18 28C21.866 28 25 24.6421 25 20.5C25 15.2 18 7 18 7Z"
          fill="url(#sw-logo-drop)"
        />
        <ellipse cx="15" cy="18.5" rx="1.6" ry="3.2" transform="rotate(-18 15 18.5)" fill="#FFFFFF" fillOpacity="0.7" />
        <path
          d="M25.5 8L26.6 10.4L29 11.5L26.6 12.6L25.5 15L24.4 12.6L22 11.5L24.4 10.4L25.5 8Z"
          fill="#FFB6E1"
        />
      </svg>

      {!collapsed && (
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span
              className={`truncate font-extrabold tracking-[0.03em] ${
                isLarge ? 'text-lg sm:text-xl' : 'text-[15px]'
              } ${isDarkBg ? 'text-[#FFFFFF]' : 'text-[#17234F]'}`}
            >
              SKINWISE{' '}
              <span className={isDarkBg ? 'text-[#63D6CE]' : 'text-[#5369D9]'}>AI</span>
            </span>
            <svg width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
              <path
                d="M8 1L9.6 6.4L15 8L9.6 9.6L8 15L6.4 9.6L1 8L6.4 6.4L8 1Z"
                fill={isDarkBg ? '#A5A9F5' : '#27B9B0'}
              />
            </svg>
          </div>
          <div
            className={`mt-0.5 inline-block truncate rounded-full px-2 py-0.5 font-bold uppercase tracking-[0.14em] text-[#FFFFFF] shadow-xs ${
              isLarge ? 'text-[10px]' : 'text-[9px]'
            } ${
              isDarkBg
                ? 'bg-gradient-to-r from-[#5369D9] via-[#63D6CE]/90 to-[#A5A9F5]'
                : 'bg-gradient-to-r from-[#17234F] via-[#5369D9] to-[#27B9B0]'
            }`}
          >
            BEAUTY INTELLIGENCE
          </div>
        </div>
      )}
    </div>
  );
};
