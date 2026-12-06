import React from 'react';

export const FloatingBubble: React.FC<{
  size?: number;
  tone?: 'powder' | 'blush' | 'lavender';
  className?: string;
}> = ({ size = 40, tone = 'blush', className = '' }) => {
  const bg =
    tone === 'blush'
      ? 'bg-[#35BDB5]/15'
      : tone === 'lavender'
      ? 'bg-[#C9B8DF]/15'
      : 'bg-[#5369D9]/25';

  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={`pointer-events-none inline-block rounded-full ${bg} ${className}`}
    />
  );
};
