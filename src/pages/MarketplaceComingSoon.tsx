import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock3, Store } from 'lucide-react';
import SEO from '../components/SEO';

const MarketplaceComingSoon: React.FC = () => (
  <div className="relative isolate flex min-h-[calc(100vh-74px)] items-center justify-center overflow-hidden bg-[#0D0D0D] px-5 py-20 text-white">
    <SEO
      title="RivoCity Marketplace — Coming Soon"
      description="The RivoCity online marketplace is being prepared. Discover the city-wide marketplace soon."
    />
    <div className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute left-1/2 top-1/3 h-[32rem] w-[32rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#2ECC71]/10 blur-[110px]" />
      <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-[#A8E63A]/10 blur-[90px]" />
    </div>

    <div className="mx-auto w-full max-w-3xl text-center">
      <div className="mx-auto mb-8 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#2ECC71]/30 bg-[#2ECC71]/10 text-[#2ECC71]">
        <Store className="h-8 w-8" aria-hidden="true" />
      </div>

      <p className="mb-5 text-xs font-extrabold uppercase tracking-[0.32em] text-[#A8E63A]">
        One City. Infinite Possibilities.
      </p>

      <h1 className="text-balance text-4xl font-black tracking-tight sm:text-6xl">
        Your city is getting
        <span className="block text-[#2ECC71]">a new way to shop.</span>
      </h1>

      <p className="mx-auto mt-7 max-w-xl text-base leading-7 text-white/65 sm:text-lg">
        The RivoCity marketplace is being prepared. Soon, you will be able to discover local businesses and explore what your city has to offer — all in one place.
      </p>

      <div className="mx-auto mt-9 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white/75">
        <Clock3 className="h-4 w-4 text-[#A8E63A]" aria-hidden="true" />
        Marketplace coming soon
      </div>

      <div className="mt-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full bg-[#2ECC71] px-6 py-3 text-sm font-extrabold text-[#0D0D0D] transition hover:bg-[#A8E63A]"
        >
          Explore RivoCity
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  </div>
);

export default MarketplaceComingSoon;
