import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Bike,
  CheckCircle2,
  HeartHandshake,
  LineChart,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  Users,
} from 'lucide-react';
import SEO from '../components/SEO';
import { Button } from '../components/Button';
import { useLanguage } from '../i18n/LanguageContext';

const About: React.FC = () => {
  const { t } = useLanguage();

  const challenges = [
    {
      title: 'Hidden local inventory',
      desc: 'Residents often cannot tell which nearby shops carry what they need before stepping out.',
    },
    {
      title: 'Digital barriers for local stores',
      desc: 'Strong independent businesses struggle to compete online without complex tools.',
    },
    {
      title: 'Unnecessary shipping delays',
      desc: 'People wait days for deliveries of essentials that already exist inside their own city.',
    },
    {
      title: 'Fragmented discovery',
      desc: 'Finding verified neighbourhood stores across categories should feel simple and trustworthy.',
    },
  ];

  const values = [
    { icon: HeartHandshake, title: 'Community first', desc: 'Built to strengthen independent businesses and local neighbourhoods.' },
    { icon: ShieldCheck, title: 'Trust & transparency', desc: 'Honest status labels, clear pricing and verified order handoffs.' },
    { icon: Smartphone, title: 'Simple experience', desc: 'Calm, accessible interfaces across web and mobile.' },
    { icon: Sparkles, title: 'Practical innovation', desc: 'Technology that solves everyday local commerce problems.' },
    { icon: LineChart, title: 'Shared growth', desc: 'Designed so customers, vendors and riders win together.' },
    { icon: CheckCircle2, title: 'Reliability', desc: 'Going deep in one city before expanding to the next.' },
  ];

  return (
    <div className="min-h-screen bg-white text-[#0D0D0D]">
      <SEO
        title={t('about.seoTitle', 'About RivoCity')}
        description={t(
          'about.subtitle',
          'RivoCity started with a straightforward conviction: local businesses should thrive in the digital age, and residents should be able to discover what exists right around the corner.',
        )}
        canonical="/about"
      />

      {/* Hero */}
      <section className="border-b border-[#E6E6E1] bg-[#FAF9F7] py-16 md:py-24">
        <div className="container-custom">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#16864A]">
              {t('about.eyebrow', 'About RivoCity')}
            </span>
            <h1 className="mt-4 text-balance text-4xl font-extrabold leading-[1.06] tracking-[-0.04em] sm:text-6xl">
              {t('about.title', 'Built for the cities we call home.')}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-[#5C5C66] sm:text-lg">
              {t(
                'about.subtitle',
                'RivoCity started with a straightforward conviction: local businesses should thrive in the digital age, and residents should be able to discover what exists right around the corner.',
              )}
            </p>
          </div>
        </div>
      </section>

      {/* The Challenge */}
      <section className="border-b border-[#E6E6E1] py-20 md:py-24">
        <div className="container-custom">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                {t('about.challengeTitle', 'Why local shopping needed a better layer.')}
              </h2>
            </div>
            <div className="grid gap-8 sm:grid-cols-2 lg:col-span-8">
              {challenges.map((c) => (
                <div key={c.title} className="border-t border-[#E6E6E1] pt-5">
                  <AlertCircle className="h-4 w-4 text-[#16864A]" aria-hidden="true" />
                  <h3 className="mt-3 text-base font-bold text-[#0D0D0D]">{c.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#5C5C66]">{c.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Solution Trio */}
      <section className="border-b border-[#E6E6E1] bg-[#FAF9F7] py-20 md:py-24">
        <div className="container-custom">
          <h2 className="max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t('about.solutionTitle', 'One connected platform for an entire city.')}
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              { icon: Users, title: 'Customers', desc: 'Discover trusted neighbourhood supply and receive orders from nearby stores.', to: '/customers' },
              { icon: Store, title: 'Local Businesses', desc: 'Run a digital storefront with full control over catalogue, pricing and stock.', to: '/vendors' },
              { icon: Bike, title: 'Delivery Partners', desc: 'Coordinate short local deliveries flexibly with OTP-verified handoffs.', to: '/riders' },
            ].map(({ icon: Icon, title, desc, to }) => (
              <Link
                key={title}
                to={to}
                className="group rounded-3xl border border-[#E6E6E1] bg-white p-8 transition-colors hover:border-[#2ECC71]"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#2ECC71]/12 text-[#16864A]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-xl font-extrabold text-[#0D0D0D]">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-[#5C5C66]">{desc}</p>
                <span className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-[#16864A]">
                  {t('common.learnMore', 'Learn more')}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="border-b border-[#E6E6E1] py-20 md:py-24">
        <div className="container-custom">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-[#E6E6E1] bg-[#FAF9F7] p-8 sm:p-10">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#16864A]">
                {t('about.missionLabel', 'Our Mission')}
              </p>
              <h2 className="mt-4 text-2xl font-extrabold leading-snug tracking-tight sm:text-3xl">
                {t(
                  'about.missionBody',
                  'To help cities thrive by making local commerce faster, more visible and more connected for everyone involved.',
                )}
              </h2>
            </div>
            <div className="rounded-3xl bg-[#0D0D0D] p-8 text-white sm:p-10">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A8E63A]">
                {t('about.visionLabel', 'Our Vision')}
              </p>
              <h2 className="mt-4 text-2xl font-extrabold leading-snug tracking-tight sm:text-3xl">
                {t(
                  'about.visionBody',
                  'A future where every city runs on its own digital commerce network powered by trusted neighbourhood businesses and local delivery partners.',
                )}
              </h2>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="border-b border-[#E6E6E1] py-20 md:py-24">
        <div className="container-custom">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t('about.valuesTitle', 'Principles that guide us.')}
          </h2>
          <div className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {values.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="border-t border-[#E6E6E1] pt-6">
                <Icon className="h-5 w-5 text-[#16864A]" aria-hidden="true" />
                <h3 className="mt-4 text-lg font-bold text-[#0D0D0D]">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-[#5C5C66]">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#FAF9F7] py-20">
        <div className="container-custom flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <h2 className="max-w-xl text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t('about.ctaTitle', 'Let’s build stronger local commerce together.')}
          </h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/explore">
              <Button variant="primary" size="lg">
                {t('nav.exploreCity', 'Explore your city')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link to="/vendors">
              <Button variant="outline" size="lg">
                {t('common.becomePartner', 'Partner with RivoCity')}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
