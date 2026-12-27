import React from 'react';

interface RivoLogoProps {
  tone?: 'dark' | 'light';
  size?: 'sm' | 'md';
}

/**
 * Text-only RivoCity wordmark (no icon or graphical emblem).
 */
export const RivoLogo: React.FC<RivoLogoProps> = ({ tone = 'dark', size = 'md' }) => {
  const textSize = size === 'sm' ? 'text-lg' : 'text-[1.28rem]';
  const textColor = tone === 'light' ? 'text-white' : 'text-[#0D0D0D]';

  return (
    <span className={`inline-flex items-center select-none font-extrabold tracking-[-0.035em] ${textSize} ${textColor}`}>
      Rivo<span className="text-[#2ECC71]">City</span>
    </span>
  );
};
