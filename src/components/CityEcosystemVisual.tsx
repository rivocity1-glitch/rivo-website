import React from 'react';
import { motion } from 'framer-motion';
import { Bike, MapPin, Store, Users } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

/**
 * Signature visual for the RivoCity hero:
 * An interconnected city commerce network connecting Customers, Local Stores,
 * and Delivery Partners around one unified city layer — NOT a product grid or shopping banner.
 */
export const CityEcosystemVisual: React.FC = () => {
  const { t } = useLanguage();

  return (
    <div
      className="relative mx-auto w-full max-w-[500px] overflow-hidden rounded-[2rem] border border-[#E6E6E1] bg-[#0D0D0D] p-6 text-white sm:p-8"
      aria-label={t('home.hero.canvasLabel', 'Baramati · Connected Ecosystem')}
    >
      {/* Subtle coordinate grid backdrop */}
      <div className="rivo-grid-bg-dark pointer-events-none absolute inset-0 opacity-60" />
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#2ECC71]/18 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-[#A8E63A]/10 blur-3xl"
        aria-hidden="true"
      />

      {/* Header metadata bar */}
      <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-4">
        <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-300">
          <MapPin className="h-3.5 w-3.5 text-[#A8E63A]" aria-hidden="true" />
          <span>{t('home.hero.canvasLabel', 'Baramati · Connected Ecosystem')}</span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2ECC71]/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#2ECC71]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2ECC71]" />
          {t('common.live', 'Live')}
        </span>
      </div>

      {/* Connected network canvas */}
      <div className="relative z-10 mx-auto my-6 aspect-[1/0.98] w-full max-w-[420px]">
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 420 400"
          fill="none"
          aria-hidden="true"
        >
          {/* Ambient orbital rings */}
          <circle cx="210" cy="196" r="152" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          <circle cx="210" cy="196" r="106" stroke="rgba(46,204,113,0.18)" strokeWidth="1" strokeDasharray="3 7" />

          {/* Connecting triangle edges with gentle flowing dashes */}
          <path
            d="M210 56 L332 292 L88 292 Z"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1.25"
          />
          <path
            d="M210 56 L332 292 L88 292 Z"
            stroke="#2ECC71"
            strokeWidth="1.5"
            strokeDasharray="6 8"
            className="rivo-dash-flow"
            opacity="0.7"
          />

          {/* Spokes from center hub to each ecosystem side */}
          <line x1="210" y1="196" x2="210" y2="62" stroke="#A8E63A" strokeWidth="1.4" opacity="0.55" />
          <line x1="210" y1="196" x2="326" y2="286" stroke="#2ECC71" strokeWidth="1.4" opacity="0.55" />
          <line x1="210" y1="196" x2="94" y2="286" stroke="#2ECC71" strokeWidth="1.4" opacity="0.55" />
        </svg>

        {/* Center RivoCity Core Node */}
        <div className="absolute left-1/2 top-[49%] -translate-x-1/2 -translate-y-1/2">
          <div className="rivo-pulse-ring absolute inset-0 rounded-full border border-[#2ECC71]/50" />
          <div className="relative flex h-24 w-24 flex-col items-center justify-center rounded-full border border-[#2ECC71]/50 bg-[#141414] text-center shadow-[0_0_40px_-8px_rgba(46,204,113,0.45)]">
            <span className="text-sm font-extrabold tracking-tight text-white">
              Rivo<span className="text-[#2ECC71]">City</span>
            </span>
            <span className="mt-0.5 max-w-[74px] text-[9px] font-medium leading-tight text-neutral-400">
              {t('home.hero.centerSub', 'One shared city layer')}
            </span>
          </div>
        </div>

        {/* Top Node — Customers */}
        <motion.div
          initial={{ opacity: 0.9, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="absolute left-1/2 top-0 w-fit max-w-[240px] -translate-x-1/2 rounded-2xl border border-white/12 bg-[#161616]/95 px-3.5 py-2.5 backdrop-blur-sm"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#A8E63A]/15 text-[#A8E63A]">
              <Users className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold leading-tight text-white">
                {t('home.hero.nodeCustomer', 'Customers')}
              </p>
              <p className="mt-0.5 text-[9px] leading-[1.2] text-neutral-400">
                {t('home.hero.nodeCustomerSub', 'Discover & order locally')}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Bottom Left Node — Local Stores */}
        <motion.div
          initial={{ opacity: 0.9, x: -4 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="absolute bottom-2 left-0 flex h-[88px] w-[47.5%] items-center rounded-2xl border border-white/12 bg-[#161616]/95 px-2.5 py-2 backdrop-blur-sm sm:px-3.5"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#2ECC71]/15 text-[#2ECC71]">
              <Store className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold leading-tight text-white">
                {t('home.hero.nodeVendor', 'Local Stores')}
              </p>
              <p className="mt-0.5 text-[9px] leading-[1.2] text-neutral-400">
                {t('home.hero.nodeVendorSub', 'Manage inventory & orders')}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Bottom Right Node — Delivery Partners */}
        <motion.div
          initial={{ opacity: 0.9, x: 4 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="absolute bottom-2 right-0 flex h-[88px] w-[47.5%] items-center rounded-2xl border border-white/12 bg-[#161616]/95 px-2.5 py-2 backdrop-blur-sm sm:px-3.5"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#2ECC71]/15 text-[#2ECC71]">
              <Bike className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold leading-tight text-white">
                {t('home.hero.nodeRider', 'Delivery Partners')}
              </p>
              <p className="mt-0.5 text-[9px] leading-[1.2] text-neutral-400">
                {t('home.hero.nodeRiderSub', 'Pickup & OTP handoff')}
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom factual caption strip */}
      <div className="relative z-10 grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 pt-4 text-center">
        <div>
          <p className="text-[11px] font-bold text-white">{t('common.baramati', 'Baramati')}</p>
          <p className="mt-0.5 text-[10px] text-neutral-400">{t('common.firstLaunchCity', 'First launch city')}</p>
        </div>
        <div>
          <p className="text-[11px] font-bold text-white">3-in-1</p>
          <p className="mt-0.5 text-[10px] text-neutral-400">{t('nav.platform', 'Platform')}</p>
        </div>
        <div>
          <p className="text-[11px] font-bold text-[#A8E63A]">EN · हिं · मरा</p>
          <p className="mt-0.5 text-[10px] text-neutral-400">{t('nav.language', 'Language')}</p>
        </div>
      </div>
    </div>
  );
};
