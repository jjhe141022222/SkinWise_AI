import React from 'react';

export const SparkleDecoration: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    width="56"
    height="32"
    viewBox="0 0 56 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
  >
    <path d="M14 4L16.2 9.8L22 12L16.2 14.2L14 20L11.8 14.2L6 12L11.8 9.8L14 4Z" fill="#C9B8DF" opacity="0.85" />
    <path d="M38 14L39.4 17.6L43 19L39.4 20.4L38 24L36.6 20.4L33 19L36.6 17.6L38 14Z" fill="#E9B7C7" />
    <path d="M48 5C48 3.9 48.9 3 50 3C50.6 3 51.1 3.3 51.5 3.7C51.9 3.3 52.4 3 53 3C54.1 3 55 3.9 55 5C55 6.8 51.5 9.2 51.5 9.2C51.5 9.2 48 6.8 48 5Z" fill="#D58AA6" opacity="0.9" />
    <path d="M23 24C26 22 29 22 32 24" stroke="#E9B7C7" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 3" />
  </svg>
);
