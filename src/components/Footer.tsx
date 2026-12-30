import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { INSTAGRAM_URL, SUPPORT_EMAIL } from '../lib/supabase';
import { RivoLogo } from './RivoLogo';
import { useAuth } from '../context/AuthContext';

export const Footer: React.FC = () => {
  const { t } = useLanguage();
  const { isAuthenticated, loading: authLoading } = useAuth();

  const platformLinks = [
    [t('nav.home', 'Home'), '/'],
    [t('nav.exploreCity', 'Explore your city'), '/explore'],
    ['Marketplace', '/marketplace'],
    ['Shop', '/shop'],
    ['Stores', '/stores'],
    ['Cart', '/cart'],
    [t('nav.customers', 'Customers'), '/customers'],
    [t('nav.vendors', 'Vendors'), '/vendors'],
    [t('nav.riders', 'Riders'), '/riders'],
    [t('nav.cities', 'Cities'), '/cities'],
    [t('nav.pricing', 'Pricing'), '/pricing'],
  ] as const;

  const companyLinks = [
    [t('nav.about', 'About'), '/about'],
    ['Vendor Verification', '/vendor/verification'],
    [t('nav.fashion', 'Fashion'), '/fashion'],
    [t('nav.realEstate', 'Real Estate'), '/real-estate'],
    [t('nav.help', 'Help'), '/help'],
    [t('nav.contact', 'Contact'), '/contact'],
  ] as const;

  const legalLinks = [
    [t('footer.terms', 'Terms & Conditions'), '/legal/terms'],
    [t('footer.privacy', 'Privacy Policy'), '/legal/privacy'],
    [t('footer.refund', 'Refund & Cancellation'), '/legal/refund-policy'],
    [t('footer.delete', 'Delete Account'), '/delete-account'],
  ] as const;

  return (
    <footer className="mt-auto bg-[#0D0D0D] text-white">
      <div className="container-custom py-16 md:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex">
              <RivoLogo tone="light" />
            </Link>
            <p className="mt-4 text-xs font-bold uppercase tracking-[0.18em] text-[#A8E63A]">
              {t('footer.tagline', 'One City. Infinite Possibilities.')}
            </p>
            <p className="mt-4 max-w-sm text-sm leading-7 text-neutral-400">
              {t(
                'footer.description',
                'RivoCity is a hyperlocal city commerce platform connecting customers, local businesses and delivery partners into one unified local ecosystem.',
              )}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-8">
            <div>
              <h2 className="mb-4 text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-400">
                {t('footer.platform', 'Platform')}
              </h2>
              <ul className="space-y-2.5">
                {platformLinks.map(([label, path]) => (
                  <li key={path}>
                    <Link
                      to={path}
                      className="text-sm text-neutral-300 transition-colors hover:text-[#2ECC71]"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="mb-4 text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-400">
                {t('footer.company', 'Company')}
              </h2>
              <ul className="space-y-2.5">
                {companyLinks.map(([label, path]) => (
                  <li key={path}>
                    <Link
                      to={path}
                      className="text-sm text-neutral-300 transition-colors hover:text-[#2ECC71]"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="mb-4 text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-400">
                {t('footer.legal', 'Legal')}
              </h2>
              <ul className="space-y-2.5">
                {legalLinks.map(([label, path]) => (
                  <li key={path}>
                    <Link
                      to={path}
                      className="text-sm text-neutral-300 transition-colors hover:text-[#2ECC71]"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="mb-4 text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-400">
                {t('footer.connect', 'Connect')}
              </h2>
              <ul className="space-y-3">
                <li>
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="break-all text-sm text-neutral-300 transition-colors hover:text-[#2ECC71]"
                  >
                    {SUPPORT_EMAIL}
                  </a>
                </li>
                <li>
                  <a
                    href={INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-neutral-300 transition-colors hover:text-[#2ECC71]"
                  >
                    @rivocity.1
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
                {!authLoading && (
                  <li className="pt-2">
                    <Link
                      to={isAuthenticated ? '/account' : '/login'}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A8E63A] transition-colors hover:text-[#2ECC71]"
                    >
                      {isAuthenticated
                        ? t('common.myAccount', 'My account')
                        : t('common.signIn', 'Sign in')}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-7 text-xs text-neutral-500 sm:flex-row sm:items-center">
          <p>{t('common.rights', '© 2026 RivoCity. All rights reserved.')}</p>
          <p>{t('common.baramati', 'Baramati')} · {t('common.maharashtra', 'Maharashtra, India')}</p>
        </div>
      </div>
    </footer>
  );
};
