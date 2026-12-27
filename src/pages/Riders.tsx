import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bike,
  Clock,
  ExternalLink,
  FileText,
  Headphones,
  Layers,
  ShieldCheck,
  Smartphone,
  Smile,
  Wallet,
} from 'lucide-react';
import SEO from '../components/SEO';
import { Button } from '../components/Button';
import { AccordionItem } from '../components/AccordionItem';
import { useLanguage } from '../i18n/LanguageContext';
import { RIDER_INSTAGRAM_DM_URL } from '../lib/supabase';

const Riders: React.FC = () => {
  const { t } = useLanguage();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const benefits = [
    { icon: Clock, title: 'Flexible schedule', desc: 'Go online or offline based on your availability.' },
    { icon: Layers, title: 'Simple delivery flow', desc: 'Straightforward local pickups and drop-offs.' },
    { icon: Wallet, title: 'Transparent earnings', desc: 'Track completed deliveries and payout status clearly.' },
    { icon: ShieldCheck, title: 'OTP-verified handoff', desc: 'Protected confirmation on every completed order.' },
    { icon: Headphones, title: 'Local support', desc: 'Reach the RivoCity team when you need assistance.' },
    { icon: Bike, title: 'Short city routes', desc: 'Deliver within your own city neighbourhoods.' },
  ];

  const steps = [
    { num: '01', title: 'Reach out', desc: 'Message us on Instagram or via Contact to start onboarding.' },
    { num: '02', title: 'Complete KYC', desc: 'Submit required identity, vehicle and licence documents.' },
    { num: '03', title: 'Start your shift', desc: 'Go online when ready to accept local delivery requests.' },
    { num: '04', title: 'Deliver & earn', desc: 'Pick up packed orders and complete OTP-verified drops.' },
  ];

  const requirements = [
    { icon: Clock, title: '18+ years old', desc: 'Meet minimum legal age criteria.' },
    { icon: FileText, title: 'Valid driving licence', desc: 'Required to complete deliveries legally.' },
    { icon: Bike, title: 'Two-wheeler', desc: 'Your own scooter or motorcycle.' },
    { icon: Smartphone, title: 'Smartphone', desc: 'To receive assignments and manage deliveries.' },
    { icon: ShieldCheck, title: 'KYC documents', desc: 'Standard identification and vehicle records.' },
    { icon: Smile, title: 'Reliable attitude', desc: 'Polite, careful handling of customer orders.' },
  ];

  const faqs = [
    {
      q: 'How do I apply to become a RivoCity rider?',
      a: 'Use the "Message on Instagram" button on this page to message @rivocity.1 directly, or contact support@rivocity.com. Our team will share the current onboarding process.',
    },
    {
      q: 'Can I choose my working hours?',
      a: 'Yes. Riders choose their shifts and availability based on what fits their routine.',
    },
    {
      q: 'Do I need my own two-wheeler?',
      a: 'Yes, you need a registered scooter or motorcycle along with a valid driving licence.',
    },
    {
      q: 'Are settlements transparent?',
      a: 'Yes. Completed deliveries and settlement status are tracked clearly inside the rider workflow.',
    },
  ];

  return (
    <div className="min-h-screen bg-white text-[#0D0D0D]">
      <SEO
        title={t('riders.seoTitle', 'For Riders — RivoCity')}
        description={t(
          'riders.subtitle',
          'Help connect local businesses and neighbours across your city with short local trips, clear pickups and OTP-verified handoffs.',
        )}
        canonical="/riders"
      />

      {/* Hero */}
      <section className="border-b border-[#E6E6E1] bg-[#FAF9F7] py-16 md:py-24">
        <div className="container-custom">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#16864A]">
              {t('riders.eyebrow', 'For Delivery Partners')}
            </span>
            <h1 className="mt-4 text-balance text-4xl font-extrabold leading-[1.06] tracking-[-0.04em] sm:text-6xl">
              {t('riders.title', 'Deliver locally. Work on your own schedule.')}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-[#5C5C66] sm:text-lg">
              {t(
                'riders.subtitle',
                'Help connect local businesses and neighbours across your city with short local trips, clear pickups and OTP-verified handoffs.',
              )}
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a href={RIDER_INSTAGRAM_DM_URL} target="_blank" rel="noopener noreferrer">
                <Button variant="primary" size="lg" className="w-full sm:w-auto">
                  {t('common.messageInstagram', 'Message on Instagram')}
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </Button>
              </a>
              <Link to="/contact">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  {t('common.contactUs', 'Contact us')}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="border-b border-[#E6E6E1] py-20 md:py-24">
        <div className="container-custom">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t('riders.benefitsTitle', 'Designed around practical local delivery.')}
          </h2>
          <div className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="border-t border-[#E6E6E1] pt-6">
                <Icon className="h-5 w-5 text-[#16864A]" aria-hidden="true" />
                <h3 className="mt-4 text-lg font-bold text-[#0D0D0D]">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-[#5C5C66]">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Onboarding Steps */}
      <section className="border-b border-[#E6E6E1] bg-[#FAF9F7] py-20 md:py-24">
        <div className="container-custom">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t('riders.stepsTitle', 'How to start delivering.')}
          </h2>
          <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => (
              <div key={s.num} className="border-t-2 border-[#2ECC71] pt-5">
                <span className="text-xs font-extrabold tracking-widest text-[#16864A]">{s.num}</span>
                <h3 className="mt-3 text-lg font-bold text-[#0D0D0D]">{s.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#5C5C66]">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Requirements */}
      <section className="border-b border-[#E6E6E1] py-20 md:py-24">
        <div className="container-custom">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t('riders.reqTitle', 'Basic requirements')}
          </h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {requirements.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-2xl border border-[#E6E6E1] bg-[#FAF9F7] p-6">
                <Icon className="h-5 w-5 text-[#16864A]" aria-hidden="true" />
                <h3 className="mt-4 text-base font-bold text-[#0D0D0D]">{title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-[#5C5C66]">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 md:py-24">
        <div className="container-custom max-w-3xl">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t('riders.faqTitle', 'Rider questions')}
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
              {t('riders.ctaTitle', 'Interested in delivering in your city?')}
            </h2>
            <p className="mt-3 text-sm leading-7 text-neutral-400">
              {t(
                'riders.ctaBody',
                'Message us on Instagram or reach out via our Contact page to learn about current onboarding.',
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={RIDER_INSTAGRAM_DM_URL} target="_blank" rel="noopener noreferrer">
              <Button variant="primary" size="lg">
                {t('common.messageInstagram', 'Message on Instagram')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </a>
            <Link to="/contact">
              <Button
                variant="outline"
                size="lg"
                className="border-white/25 bg-white/5 text-white hover:bg-white/10"
              >
                {t('common.contactUs', 'Contact us')}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Riders;
