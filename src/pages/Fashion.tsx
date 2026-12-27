import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, Gem, Glasses, Info, Shirt, ShoppingBag, Sparkles } from 'lucide-react';
import SEO from '../components/SEO';
import { Button } from '../components/Button';
import { useLanguage } from '../i18n/LanguageContext';
import { VENDOR_PORTAL_URL } from '../lib/supabase';

const Fashion: React.FC = () => {
  const { t } = useLanguage();
  const registerUrl = `${VENDOR_PORTAL_URL}/login?view=register`;

  const categories = [
    { icon: Shirt, title: 'Clothing', detail: 'Everyday wear, occasion outfits and wardrobe essentials.' },
    { icon: ShoppingBag, title: 'Footwear & bags', detail: 'Shoes, sandals, handbags, backpacks and more.' },
    { icon: Gem, title: 'Jewellery & accessories', detail: 'Finishing touches, gifts and personal accessories.' },
    { icon: Glasses, title: 'Watches & eyewear', detail: 'Watches, sunglasses and everyday essentials.' },
  ];

  return (
    <div className="min-h-screen bg-white text-[#0D0D0D]">
      <SEO
        title={t('fashion.seoTitle', 'Fashion & Footwear — RivoCity')}
        description={t(
          'fashion.subtitle',
          'A vision for bringing independent boutiques, clothing stores, footwear shops and local designers onto the RivoCity platform.',
        )}
        canonical="/fashion"
      />

      <section className="border-b border-[#E6E6E1] bg-[#FAF9F7] py-16 md:py-24">
        <div className="container-custom max-w-4xl">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#16864A]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {t('fashion.eyebrow', 'RivoCity · Growing Category')}
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-[-0.04em] sm:text-6xl">
            {t('fashion.title', 'Local style, close to home.')}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-[#5C5C66] sm:text-lg">
            {t(
              'fashion.subtitle',
              'A vision for bringing independent boutiques, clothing stores, footwear shops and local designers onto the RivoCity platform.',
            )}
          </p>
          <p className="mt-6 inline-flex items-start gap-2 rounded-2xl border border-[#E6E6E1] bg-white px-4 py-3 text-xs leading-5 text-[#5C5C66]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#16864A]" aria-hidden="true" />
            {t(
              'fashion.statusBanner',
              'Growing category — onboarding fashion partners in Baramati. Availability expands as stores join.',
            )}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={registerUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="primary" size="lg">
                Bring your store to RivoCity
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </Button>
            </a>
            <Link to="/explore">
              <Button variant="outline" size="lg">
                {t('nav.exploreCity', 'Explore your city')}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-24">
        <div className="container-custom">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map(({ icon: Icon, title, detail }) => (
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

export default Fashion;
