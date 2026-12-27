import React from 'react';

export interface PageLoaderProps {
  loading?: boolean;
}

export const PageLoader: React.FC<PageLoaderProps> = ({ loading = true }) => {
  if (!loading) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading"
      className="flex min-h-[60vh] flex-col items-center justify-center gap-3 bg-white select-none"
    >
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#E6E6E1] border-t-[#2ECC71]" />
      <p className="text-xs font-medium tracking-wide text-[#5C5C66]">Loading…</p>
    </div>
  );
};

export default PageLoader;
