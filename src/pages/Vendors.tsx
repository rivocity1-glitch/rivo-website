import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Clock,
  CreditCard,
  ExternalLink,
  Headphones,
  Layers,
  Package,
  Settings,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
  Users,
} from 'lucide-react';
import SEO from '../components/SEO';
import { Button } from '../components/Button';
import { AccordionItem } from '../components/AccordionItem';
import { useLanguage } from '../i18n/LanguageContext';
import { VENDOR_PORTAL_URL } from '../lib/supabase';

const Vendors: React.FC = () => {
  const { t } = useLanguage();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const registerUrl = `${VENDOR_PORTAL_URL}/login?view=register`;
  const portalUrl = `${VENDOR_PORTAL_URL}/login`;

  const advantages = [
    { icon: Users, title: 'Reach nearby customers', desc: 'Connect with residents discovering stores in your city.' },
    { icon: Smartphone, title: 'Simple store control', desc: 'Manage products, prices and stock from one portal.' },
    { icon: Clock, title: 'Real-time orders', desc: 'Accept, pack and track incoming orders as they arrive.' },
    { icon: CreditCard, title: 'Transparent settlements', desc: 'Track store earnings and payout status clearly.' },
    { icon: BarChart3, title: 'Store insights', desc: 'Follow order trends and catalogue performance.' },
    { icon: Headphones, title: 'Dedicated support', desc: 'Direct support while onboarding and growing.' },
  ];

  const tools = [
    { icon: Package, title: 'Products', desc: 'Add, update and organise your full store catalogue.' },
    { icon: Layers, title: 'Inventory', desc: 'Keep stock accurate and avoid unavailable orders.' },
    { icon: ShoppingBag, title: 'Orders', desc: 'Handle confirmation, packing and rider handover.' },
    { icon: BarChart3, title: 'Analytics', desc: 'Understand sales activity and customer demand.' },
    { icon: CreditCard, title: 'Finance', desc: 'Review earnings, commissions and settlements.' },
    { icon: Settings, title: 'Store profile', desc: 'Control business info, hours and availability.' },
  ];

  const steps = [
    { num: '01', title: 'Register your store', desc: 'Submit basic store and contact details in the Vendor Portal.' },
    { num: '02', title: 'Complete verification', desc: 'Our team reviews your store details before activation.' },
    { num: '03', title: 'Add your catalogue', desc: 'Configure products, pricing, inventory and store hours.' },
    { num: '04', title: 'Start receiving orders', desc: 'Go live and serve local customers across your city.' },
  ];

  const faqs = [
    {
      q: 'How do I register my business?',
      a: 'Click "Register your store" to open the RivoCity Vendor Portal and submit your store details.',
    },
    {
      q: 'What are the pricing plans?',
      a: 'Start on the Free plan (₹0/month with 5% commission on completed orders) or switch to Basic (₹499/month with 0% commission). Visit the Pricing page for full details.',
    },
    {
      q: 'Can I manage my own products and prices?',
      a: 'Yes. Once approved, you have full control over products, prices, inventory and operating hours inside the Vendor Portal.',
    },
    {
      q: 'Which types of businesses can join?',
      a: 'RivoCity welcomes local stores across grocery, beauty, stationery, home essentials, pharmacy, fashion, electronics, pet care and more.',
    },
  ];

  return (
    <div className="min-h-screen bg-white text-[#0D0D0D]">
      <SEO
        title={t('vendors.seoTitle', 'For Vendors — RivoCity')}
        description={t(
          'vendors.subtitle',
          'Reach nearby customers, manage your catalogue, inventory and orders from the RivoCity Vendor Portal.',
        )}
        canonical="/vendors"
      />

      {/* Hero */}
      <section className="border-b border-[#E6E6E1] bg-[#FAF9F7] py-16 md:py-24">
        <div className="container-custom">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#16864A]">
                {t('vendors.eyebrow', 'For Local Businesses')}
              </span>
              <h1 className="mt-4 text-balance text-4xl font-extrabold leading-[1.06] tracking-[-0.04em] sm:text-6xl">
                {t('vendors.title', 'Bring your neighbourhood store online with RivoCity.')}
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-[#5C5C66] sm:text-lg">
                {t(
                  'vendors.subtitle',
                  'Reach nearby customers, manage your catalogue, inventory and orders from the RivoCity Vendor Portal, and keep your business rooted in your city.',
                )}
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <a href={registerUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="primary" size="lg" className="w-full sm:w-auto">
                    {t('common.registerStore', 'Register your store')}
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </a>
                <Link to="/pricing">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    {t('common.viewPricing', 'View pricing')}
                  </Button>
                </Link>
              </div>
            </div>

            {/* Clean Vendor Portal Preview Panel */}
            <div className="lg:col-span-5">
              <div className="rounded-[2rem] border border-[#E6E6E1] bg-[#0D0D0D] p-7 text-white">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-white">
                    <Store className="h-4 w-4 text-[#2ECC71]" aria-hidden="true" />
                    RivoCity Vendor Portal
                  </span>
                  <span className="rounded-full bg-[#2ECC71]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#A8E63A]">
                    Live
                  </span>
                </div>
                <div className="mt-6 space-y-3">
                  {[
                    ['Free Plan', '₹0/mo · 5% commission'],
                    ['Basic Plan', '₹499/mo · 0% commission'],
                    ['Products & Stock', 'Unlimited catalogue items'],
                    ['Launch City', 'Baramati, Maharashtra'],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm"
                    >
                      <span className="text-neutral-400">{label}</span>
                      <span className="font-bold text-white">{value}</span>
                    </div>
                  ))}
                </div>
                <a
                  href={portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-full border border-white/20 py-3 text-xs font-bold text-white transition-colors hover:border-[#2ECC71] hover:text-[#A8E63A]"
                >
                  {t('common.openVendorPortal', 'Open vendor portal')}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Initial Launch Partners */}
      <section className="border-b border-[#E6E6E1] py-20 md:py-24">
        <div className="container-custom">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              {t('vendors.launchTitle', 'Onboarding founding businesses for our launch.')}
            </h2>
            <p className="mt-3 text-base leading-7 text-[#5C5C66]">
              {t('vendors.launchSubtitle', 'Early local partners in Baramati can start with transparent launch benefits.')}
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                title: t('vendors.trialTitle', '60-Day Free Trial'),
                desc: t(
                  'vendors.trialDescription',
                  'Every newly onboarded vendor gets two months to set up their store, build their catalogue and start serving local customers.',
                ),
              },
              {
                title: t('vendors.afterTrialTitle', 'After Your Trial'),
                desc: t(
                  'vendors.afterTrialDescription',
                  'Continue on the Free plan at ₹0/month with 5% commission, or choose Basic at ₹499/month with 0% commission.',
                ),
              },
              {
                title: t('vendors.localBusinessTitle', 'Built for Local Business'),
                desc: t(
                  'vendors.localBusinessDescription',
                  'Manage products, inventory and orders through the RivoCity Vendor Portal.',
                ),
              },
            ].map((item) => (
              <div key={item.title} className="border-t-2 border-[#2ECC71] pt-5">
                <Sparkles className="h-5 w-5 text-[#16864A]" aria-hidden="true" />
                <h3 className="mt-3 text-lg font-bold text-[#0D0D0D]">{item.title}</h3>
                <p className="mt-2 text-sm leading-7 text-[#5C5C66]">{item.desc}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-xs text-[#5C5C66]">
            {t(
              'vendors.trialNote',
              'The 60-day trial begins when your vendor account is activated. Plan terms apply after the trial ends.',
            )}
          </p>
        </div>
      </section>

      {/* Advantages */}
      <section className="border-b border-[#E6E6E1] bg-[#FAF9F7] py-20 md:py-24">
        <div className="container-custom">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t('vendors.whyTitle', 'Built around how real stores work.')}
          </h2>
          <div className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {advantages.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="border-t border-[#DCDCD6] pt-6">
                <Icon className="h-5 w-5 text-[#16864A]" aria-hidden="true" />
                <h3 className="mt-4 text-lg font-bold text-[#0D0D0D]">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-[#5C5C66]">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tools */}
      <section className="border-b border-[#E6E6E1] py-20 md:py-24">
        <div className="container-custom">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t('vendors.toolsTitle', 'One portal to run your store.')}
          </h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-2xl border border-[#E6E6E1] bg-[#FAF9F7] p-6">
                <Icon className="h-5 w-5 text-[#16864A]" aria-hidden="true" />
                <h3 className="mt-4 text-base font-bold text-[#0D0D0D]">{title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-[#5C5C66]">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Onboarding Steps */}
      <section className="border-b border-[#E6E6E1] bg-[#FAF9F7] py-20 md:py-24">
        <div className="container-custom">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t('vendors.stepsTitle', 'Go live in four straightforward steps.')}
          </h2>
          <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => (
              <div key={s.num} className="border-t-2 border-[#0D0D0D] pt-5">
                <span className="text-xs font-extrabold tracking-widest text-[#16864A]">{s.num}</span>
                <h3 className="mt-3 text-lg font-bold text-[#0D0D0D]">{s.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#5C5C66]">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 md:py-24">
        <div className="container-custom max-w-3xl">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t('vendors.faqTitle', 'Vendor questions')}
          </h2>
          <div className="mt-8 border-t border-[#E6E6E1]">
            {faqs.map((f, idx) => (
              <AccordionItem
                key={f.q}
                question={f.q}
                answer={f.a}
                isOpen={openFaq === idx}
                onToggle={() => setOpenFaq(openFaq === idx ? null : idx)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#0D0D0D] py-20 text-white">
        <div className="container-custom flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-xl">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              {t('vendors.ctaTitle', 'Ready to bring your store to RivoCity?')}
            </h2>
            <p className="mt-3 text-sm leading-7 text-neutral-400">
              {t(
                'vendors.ctaBody',
                'Register your business through the Vendor Portal or compare our transparent pricing plans.',
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={registerUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="primary" size="lg">
                {t('common.registerStore', 'Register your store')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </a>
            <Link to="/pricing">
              <Button
                variant="outline"
                size="lg"
                className="border-white/25 bg-white/5 text-white hover:bg-white/10"
              >
                {t('common.viewPricing', 'View pricing')}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Vendors;
