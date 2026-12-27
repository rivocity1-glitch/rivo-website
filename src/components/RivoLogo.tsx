import React from 'react';

interface RivoLogoProps {
  tone?: 'dark' | 'light';
  size?: 'sm' | 'md';
}

/**
 * Minimal geometric brand emblem + Manrope wordmark for RivoCity.
 * Represents three connected city-commerce nodes forming a unified loop.
 */
export const RivoLogo: React.FC<RivoLogoProps> = ({ tone = 'dark', size = 'md' }) => {
  const iconSize = size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-lg' : 'text-[1.2rem]';
  const textColor = tone === 'light' ? 'text-white' : 'text-[#0D0D0D]';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        className={`${iconSize} shrink-0`}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          width="36"
          height="36"
          rx="10"
          fill={tone === 'light' ? '#FFFFFF' : '#0D0D0D'}
        />
        <path
          d="M11 23.5L18 11.5L25 23.5H11Z"
          stroke="#2ECC71"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="11.5" r="2.7" fill="#A8E63A" />
        <circle cx="11" cy="23.5" r="2.7" fill="#2ECC71" />
        <circle cx="25" cy="23.5" r="2.7" fill="#2ECC71" />
      </svg>
      <span className={`${textSize} font-extrabold tracking-[-0.03em] ${textColor}`}>
        Rivo<span className="text-[#2ECC71]">City</span>
      </span>
    </span>
  );
};
