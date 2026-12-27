import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, ExternalLink, Home, Info, KeyRound, Trees } from 'lucide-react';
import SEO from '../components/SEO';
import { Button } from '../components/Button';
import { useLanguage } from '../i18n/LanguageContext';
import { VENDOR_PORTAL_URL } from '../lib/supabase';

const RealEstate: React.FC = () => {
  const { t } = useLanguage();
  const registerUrl = `${VENDOR_PORTAL_URL}/login?view=register`;

  const propertyTypes = [
    { icon: Home, title: 'Homes & apartments', detail: 'Flats, independent houses and residential spaces.' },
    { icon: Building2, title: 'Commercial spaces', detail: 'Shops, offices, showrooms and workspaces.' },
    { icon: Trees, title: 'Plots & land', detail: 'Residential plots, agricultural land and open sites.' },
    { icon: KeyRound, title: 'Rentals', detail: 'Find a place to rent or list a property for tenants.' },
  ];

  return (
    <div className="min-h-screen bg-white text-[#0D0D0D]">
      <SEO
        title={t('realEstate.seoTitle', 'Real Estate — RivoCity')}
        description={t(
          'realEstate.subtitle',
          'A future RivoCity category concept for discovering homes, commercial spaces, plots and rentals directly from local owners, agents and developers.',
        )}
        canonical="/real-estate"
      />

      <section className="border-b border-[#E6E6E1] bg-[#FAF9F7] py-16 md:py-24">
        <div className="container-custom max-w-4xl">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#16864A]">
            <Building2 className="h-4 w-4" aria-hidden="true" />
            {t('realEstate.eyebrow', 'RivoCity · Future Category')}
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-[-0.04em] sm:text-6xl">
            {t('realEstate.title', 'Find a place to belong.')}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-[#5C5C66] sm:text-lg">
            {t(
              'realEstate.subtitle',
              'A future RivoCity category concept for discovering homes, commercial spaces, plots and rentals directly from local owners, agents and developers.',
            )}
          </p>
          <p className="mt-6 inline-flex items-start gap-2 rounded-2xl border border-[#E6E6E1] bg-white px-4 py-3 text-xs leading-5 text-[#5C5C66]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#16864A]" aria-hidden="true" />
            {t(
              'realEstate.statusBanner',
              'Planned vertical — not yet live for public listings in all cities. Businesses and owners can register early interest.',
            )}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={registerUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="primary" size="lg">
                Register early interest
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </Button>
            </a>
            <Link to="/contact">
              <Button variant="outline" size="lg">
                {t('common.contactUs', 'Contact us')}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-24">
        <div className="container-custom">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {propertyTypes.map(({ icon: Icon, title, detail }) => (
              <div key={title} className="rounded-3xl border border-[#E6E6E1] bg-white p-7">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#2ECC71]/12 text-[#16864A]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-5 text-lg font-extrabold text-[#0D0D0D]">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-[#5C5C66]">{detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-[#E6E6E1] bg-[#0D0D0D] py-16 text-white">
        <div className="container-custom flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A8E63A]">
              {t('brand.tagline', 'One City. Infinite Possibilities.')}
            </p>
            <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">Explore the wider RivoCity platform.</h2>
          </div>
          <Link to="/">
            <Button variant="primary">
              {t('common.backHome', 'Back to RivoCity')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default RealEstate;
