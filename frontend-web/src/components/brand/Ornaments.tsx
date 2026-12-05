import React from 'react';

export const SparkleCluster: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg width="44" height="32" viewBox="0 0 44 32" fill="none" aria-hidden="true" className={className}>
    <path d="M14 2L16.2 9.8L24 12L16.2 14.2L14 22L11.8 14.2L4 12L11.8 9.8L14 2Z" fill="#E9B7C7" />
    <path d="M33 14L34.4 18.6L39 20L34.4 21.4L33 26L31.6 21.4L27 20L31.6 18.6L33 14Z" fill="#C9B8DF" />
    <circle cx="29" cy="7" r="2.2" fill="#D58AA6" />
    <circle cx="8" cy="26" r="1.6" fill="#E9B7C7" />
  </svg>
);

export const SoftHeartOrnament: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
    <path
      d="M10 17C10 17 3 12.6 3 7.5C3 5.2 4.8 3.5 7 3.5C8.4 3.5 9.4 4.2 10 5.2C10.6 4.2 11.6 3.5 13 3.5C15.2 3.5 17 5.2 17 7.5C17 12.6 10 17 10 17Z"
      fill="#E9B7C7"
    />
  </svg>
);

export const MiniSerumDoodle: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg width="26" height="32" viewBox="0 0 26 32" fill="none" aria-hidden="true" className={className}>
    <rect x="10" y="3" width="6" height="5" rx="2.5" fill="#79445F" />
    <rect x="8" y="8" width="10" height="3.5" rx="1.5" fill="#C9B8DF" stroke="#593448" strokeWidth="1.2" />
    <rect x="5" y="11.5" width="16" height="17" rx="6" fill="#E9B7C7" stroke="#79445F" strokeWidth="1.5" />
    <path d="M7.5 19C10.5 17.5 15.5 20.5 18.5 18.8V24C18.5 25.6 17.1 27 15.5 27H10.5C8.9 27 7.5 25.6 7.5 24V19Z" fill="#D58AA6" opacity="0.6" />
    <circle cx="11" cy="15.5" r="1" fill="#F8EFF5" />
  </svg>
);

export const DottedTrail: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg width="120" height="46" viewBox="0 0 120 46" fill="none" aria-hidden="true" className={className}>
    <path
      d="M4 36C28 10 56 42 84 18C98 6 110 10 116 14"
      stroke="#D58AA6"
      strokeWidth="2"
      strokeLinecap="round"
      strokeDasharray="3 6"
      opacity="0.7"
    />
    <circle cx="116" cy="14" r="3" fill="#C9B8DF" />
  </svg>
);
