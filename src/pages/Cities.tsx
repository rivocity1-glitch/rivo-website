import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bike, CheckCircle2, Mail, MapPin, Store, Users } from 'lucide-react';
import SEO from '../components/SEO';
import { Button } from '../components/Button';
import { AccordionItem } from '../components/AccordionItem';
import { useLanguage } from '../i18n/LanguageContext';
import { SUPPORT_EMAIL } from '../lib/supabase';

const Cities: React.FC = () => {
  const { t } = useLanguage();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [formData, setFormData] = useState({ name: '', email: '', city: '' });
  const [submittedCity, setSubmittedCity] = useState('');
  const [formError, setFormError] = useState('');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setFormError('');
    setSubmittedCity('');

    const name = formData.name.trim();
    const email = formData.email.trim();
    const city = formData.city.trim();

    if (!name || !email || !city) {
      setFormError('Please fill in your name, email address and city.');
      return;
    }

    const subject = encodeURIComponent(`RivoCity City Request: ${city}`);
    const body = encodeURIComponent(
      `Hi RivoCity team,\n\nI would love to see RivoCity launch in ${city}.\n\nName: ${name}\nEmail: ${email}\nCity: ${city}\n`,
    );

    setSubmittedCity(city);
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
    setFormData({ name: '', email: '', city: '' });
  };

  const roadmapCities = ['Pune', 'Mumbai', 'Satara', 'Solapur', 'Kolhapur'];

  const faqs = [
    {
      q: 'Where is RivoCity currently launching?',
      a: 'RivoCity’s first launch city is Baramati, Maharashtra. We focus on getting local store partnerships, delivery reliability and the user experience right before expanding.',
    },
    {
      q: 'How do you choose the next city?',
      a: 'We look at local customer demand, participating business readiness and our ability to maintain dependable local delivery.',
    },
    {
      q: 'Can businesses or riders register interest before launch?',
      a: 'Yes. Reach out through the city request form or Contact page and we will note your interest for future expansion.',
    },
  ];

  return (
    <div className="min-h-screen bg-white text-[#0D0D0D]">
      <SEO
        title={t('cities.seoTitle', 'Cities — RivoCity')}
        description={t(
          'cities.subtitle',
          'We focus deeply on building reliable local commerce in one community before expanding to the next.',
        )}
        canonical="/cities"
      />

      {/* Hero */}
      <section className="border-b border-[#E6E6E1] bg-[#FAF9F7] py-16 md:py-24">
        <div className="container-custom">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#16864A]">
              {t('cities.eyebrow', 'Cities & Vision')}
            </span>
            <h1 className="mt-4 text-balance text-4xl font-extrabold leading-[1.06] tracking-[-0.04em] sm:text-6xl">
              {t('cities.title', 'Starting with Baramati. Growing one city at a time.')}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-[#5C5C66] sm:text-lg">
              {t(
                'cities.subtitle',
                'We focus deeply on building reliable local commerce in one community before expanding to the next.',
              )}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/explore">
                <Button variant="primary" size="lg">
                  {t('nav.exploreCity', 'Explore your city')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
              <Button
                variant="outline"
                size="lg"
                onClick={() =>
                  document.getElementById('request-city')?.scrollIntoView({ behavior: 'smooth' })
                }
              >
                {t('explore.requestCityCta', 'Request this city')}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* First Launch City */}
      <section className="border-b border-[#E6E6E1] py-20 md:py-24">
        <div className="container-custom">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#16864A]">
            {t('cities.launchTitle', 'First launch city')}
          </p>
          <div className="mt-6 rounded-[2rem] border border-[#2ECC71]/35 bg-[#2ECC71]/[0.05] p-8 md:p-12">
            <div className="flex flex-col justify-between gap-6 border-b border-[#0D0D0D]/10 pb-8 lg:flex-row lg:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2ECC71] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#0D0D0D]">
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                  {t('common.live', 'Live')}
                </span>
                <h2 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
                  {t('common.baramati', 'Baramati')}
                </h2>
                <p className="mt-1 text-sm font-medium text-[#5C5C66]">
                  {t('common.maharashtra', 'Maharashtra, India')}
                </p>
              </div>
              <p className="max-w-xl text-sm leading-7 text-[#5C5C66]">
                Baramati is where RivoCity begins — bringing local businesses, delivery partners and
                customers together on one unified city commerce platform before scaling to more communities.
              </p>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {[
                { icon: Users, title: 'Customers', desc: 'Discover nearby participating stores and order locally.' },
                { icon: Store, title: 'Local Businesses', desc: 'Onboarding merchants onto the RivoCity Vendor Portal.' },
                { icon: Bike, title: 'Riders', desc: 'Coordinating local pickups and OTP-verified deliveries.' },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#16864A]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#0D0D0D]">{title}</h3>
                    <p className="mt-1 text-xs leading-5 text-[#5C5C66]">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy & Roadmap */}
      <section className="border-b border-[#E6E6E1] bg-[#FAF9F7] py-20 md:py-24">
        <div className="container-custom">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t('cities.roadmapTitle', 'Future roadmap')}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#5C5C66]">
            {t('cities.philosophyTitle', 'Quality before expansion.')} These cities are being considered
            for future rollout — not yet launched.
          </p>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {roadmapCities.map((city) => (
              <div key={city} className="rounded-2xl border border-[#E6E6E1] bg-white p-5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#5C5C66]">
                  {t('common.roadmap', 'Roadmap')}
                </span>
                <p className="mt-4 text-lg font-extrabold text-[#0D0D0D]">{city}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* City Request Form (honest mailto draft — zero fake alerts) */}
      <section id="request-city" className="scroll-mt-24 border-b border-[#E6E6E1] py-20 md:py-24">
        <div className="container-custom">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                {t('cities.requestTitle', 'Want RivoCity in your city?')}
              </h2>
              <p className="mt-4 text-sm leading-7 text-[#5C5C66]">
                {t(
                  'cities.requestBody',
                  'Draft your city request below. We open it in your email app to send directly to support@rivocity.com — no silent form drops.',
                )}
              </p>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleSubmit}
                className="space-y-4 rounded-3xl border border-[#E6E6E1] bg-[#FAF9F7] p-6 sm:p-8"
                noValidate
              >
                <div>
                  <label htmlFor="city-name" className="mb-1.5 block text-xs font-bold text-[#0D0D0D]">
                    {t('cities.formName', 'Your name')}
                  </label>
                  <input
                    id="city-name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter your name"
                    className="w-full rounded-xl border border-[#DCDCD6] bg-white px-4 py-3 text-sm outline-none focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/12"
                  />
                </div>
                <div>
                  <label htmlFor="city-email" className="mb-1.5 block text-xs font-bold text-[#0D0D0D]">
                    {t('cities.formEmail', 'Email address')}
                  </label>
                  <input
                    id="city-email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#DCDCD6] bg-white px-4 py-3 text-sm outline-none focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/12"
                  />
                </div>
                <div>
                  <label htmlFor="city-target" className="mb-1.5 block text-xs font-bold text-[#0D0D0D]">
                    {t('cities.formCity', 'City name')}
                  </label>
                  <input
                    id="city-target"
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData((prev) => ({ ...prev, city: e.target.value }))}
                    placeholder="e.g. Pune"
                    className="w-full rounded-xl border border-[#DCDCD6] bg-white px-4 py-3 text-sm outline-none focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/12"
                  />
                </div>

                {formError && (
                  <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                    {formError}
                  </p>
                )}

                {submittedCity && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-[#2ECC71]/30 bg-[#2ECC71]/10 p-4 text-xs leading-5 text-[#16864A]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <p>
                      {t(
                        'cities.formSuccess',
                        'Your email draft for {city} is ready! If your email client did not open, email support@rivocity.com with your city name.',
                        { city: submittedCity },
                      )}
                    </p>
                  </div>
                )}

                <Button type="submit" variant="primary" size="lg" className="w-full">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  {t('cities.formSubmit', 'Send city request via email')}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 md:py-24">
        <div className="container-custom max-w-3xl">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t('cities.faqTitle', 'City expansion questions')}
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
    </div>
  );
};

export default Cities;
