import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowRight, FileText, Info, RefreshCcw, Shield } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { Button } from './Button';

export interface LegalLayoutProps {
  title: string;
  lastUpdated: string;
  children: React.ReactNode;
  activePage: 'terms' | 'privacy' | 'refund';
}

export const LegalLayout: React.FC<LegalLayoutProps> = ({
  title,
  lastUpdated,
  children,
  activePage,
}) => {
  const { language, t } = useLanguage();

  const navigationItems = [
    { id: 'terms', name: t('footer.terms', 'Terms & Conditions'), icon: FileText, href: '/legal/terms' },
    { id: 'privacy', name: t('footer.privacy', 'Privacy Policy'), icon: Shield, href: '/legal/privacy' },
    { id: 'refund', name: t('footer.refund', 'Refund & Cancellation'), icon: RefreshCcw, href: '/legal/refund-policy' },
  ];

  return (
    <div className="min-h-screen bg-white text-[#0D0D0D]">
      <section className="border-b border-[#E6E6E1] bg-[#FAF9F7] py-16 md:py-20">
        <div className="container-custom max-w-5xl">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#16864A]">
            {t('legal.eyebrow', 'Legal Center')}
          </span>
          <h1 className="mt-3 text-4xl font-extrabold tracking-[-0.035em] sm:text-5xl">
            {t('legal.title', 'Policies & Terms')}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-[#5C5C66]">
            {t('legal.subtitle', 'Transparent information about using RivoCity, how your data is handled and how cancellations work.')}
          </p>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="container-custom max-w-6xl">
          <div className="grid gap-12 lg:grid-cols-12">
            <aside className="lg:col-span-3 lg:sticky lg:top-28 self-start">
              <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[#5C5C66]">
                {t('footer.legal', 'Legal')}
              </p>
              <nav aria-label="Legal navigation" className="space-y-1">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePage === item.id;
                  return (
                    <NavLink
                      key={item.id}
                      to={item.href}
                      className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                        isActive
                          ? 'bg-[#0D0D0D] text-white'
                          : 'text-[#5C5C66] hover:bg-[#FAF9F7] hover:text-[#0D0D0D]'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#A8E63A]' : 'text-[#5C5C66]'}`}
                        aria-hidden="true"
                      />
                      <span>{item.name}</span>
                    </NavLink>
                  );
                })}
                <NavLink
                  to="/delete-account"
                  className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#5C5C66] transition-colors hover:bg-[#FAF9F7] hover:text-[#0D0D0D]"
                >
                  <Shield className="h-4 w-4 shrink-0 text-[#5C5C66]" aria-hidden="true" />
                  <span>{t('footer.delete', 'Delete Account')}</span>
                </NavLink>
              </nav>
            </aside>

            <article className="lg:col-span-9">
              <div className="border-b border-[#E6E6E1] pb-6">
                <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">{title}</h2>
                <p className="mt-2 text-xs font-medium text-[#5C5C66]">
                  {t('legal.lastUpdated', 'Last updated')}: {lastUpdated}
                </p>
                {language !== 'en' && (
                  <p className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#E6E6E1] bg-[#FAF9F7] px-3.5 py-2 text-xs text-[#5C5C66]">
                    <Info className="h-3.5 w-3.5 shrink-0 text-[#16864A]" aria-hidden="true" />
                    {t(
                      'legal.englishNotice',
                      'Official legal policies are maintained in English for accuracy and legal clarity.',
                    )}
                  </p>
                )}
              </div>

              <div className="mt-8 max-w-3xl">{children}</div>
            </article>
          </div>
        </div>
      </section>

      <section className="border-t border-[#E6E6E1] bg-[#FAF9F7] py-16 md:py-20">
        <div className="container-custom flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {t('legal.ctaTitle', 'Need help understanding a policy?')}
            </h2>
            <p className="mt-2 text-sm text-[#5C5C66]">
              {t('legal.ctaBody', 'Reach out to our support team and we will be glad to clarify.')}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/contact">
              <Button variant="dark">
                {t('common.contactUs', 'Contact us')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link to="/help">
              <Button variant="outline">{t('common.helpCenter', 'Help center')}</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
