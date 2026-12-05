import React from 'react';

export const SkinWiseLogo: React.FC<{
  variant?: 'dark' | 'light';
  collapsed?: boolean;
}> = ({ variant = 'dark', collapsed = false }) => {
  const isDarkBg = variant === 'dark';

  return (
    <div className="flex items-center gap-2.5 overflow-hidden">
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="36"
          height="36"
          rx="11"
          fill={isDarkBg ? '#493044' : '#352432'}
          stroke="#79445F"
          strokeWidth="1.2"
        />
        <path
          d="M18 7C18 7 11 15.2 11 20.5C11 24.6421 14.134 28 18 28C21.866 28 25 24.6421 25 20.5C25 15.2 18 7 18 7Z"
          fill="#E9B7C7"
        />
        <path
          d="M25.5 8L26.6 10.4L29 11.5L26.6 12.6L25.5 15L24.4 12.6L22 11.5L24.4 10.4L25.5 8Z"
          fill="#C9B8DF"
        />
      </svg>

      {!collapsed && (
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-sm font-extrabold tracking-tight text-[var(--sw-text-primary)]">
              SkinWise AI
            </span>
            <svg width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
              <path
                d="M8 1L9.6 6.4L15 8L9.6 9.6L8 15L6.4 9.6L1 8L6.4 6.4L8 1Z"
                fill="#D58AA6"
              />
            </svg>
          </div>
          <div className="mt-0.5 inline-block truncate rounded bg-[#352432] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-[#FFFFFF]">
            BEAUTY INTELLIGENCE
          </div>
        </div>
      )}
    </div>
  );
};
