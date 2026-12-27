import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ExternalLink } from 'lucide-react';
import SEO from '../components/SEO';
import { Button } from '../components/Button';
import { AccordionItem } from '../components/AccordionItem';
import { useLanguage } from '../i18n/LanguageContext';
import { VENDOR_PORTAL_URL } from '../lib/supabase';

const Pricing: React.FC = () => {
  const { t } = useLanguage();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const registerUrl = `${VENDOR_PORTAL_URL}/login?view=register`;

  const comparison = [
    ['Monthly fee', '₹0', '₹499'],
    ['Order commission', '5%', '0%'],
    ['Products', 'Unlimited', 'Unlimited'],
    ['Orders', 'Unlimited', 'Unlimited'],
    ['Weekly settlements', 'Yes', 'Yes'],
    ['Settlement requests / cycle', 'Up to 3', 'Up to 5'],
    ['Support', 'Standard', 'Priority'],
  ];

  const faqs = [
    {
      q: 'Why does the Free plan have a 5% commission?',
      a: 'The Free plan removes fixed monthly cost so any local shop can start on RivoCity immediately. A 5% commission applies only on completed orders.',
    },
    {
      q: 'Why does the Basic plan have 0% commission?',
      a: 'Basic replaces per-order commission with a predictable ₹499 monthly subscription.',
    },
    {
      q: 'How often are settlements handled?',
      a: 'Settlements are processed according to the cycle and policies visible inside the Vendor Portal. Current Terms & Conditions also explain reconciliation and timing details.',
    },
    {
      q: 'Can I switch plans later?',
      a: 'Yes, you can upgrade or change plans as available inside the Vendor Portal.',
    },
  ];

  return (
    <div className="min-h-screen bg-white text-[#0D0D0D]">
      <SEO
        title={t('pricing.seoTitle', 'Pricing — RivoCity')}
        description={t(
          'pricing.subtitle',
          'Start with zero monthly fee or remove order commission with a flat monthly plan.',
        )}
        canonical="/pricing"
      />

      {/* Hero */}
      <section className="border-b border-[#E6E6E1] bg-[#FAF9F7] py-16 md:py-24">
        <div className="container-custom">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#16864A]">
              {t('pricing.eyebrow', 'Vendor Pricing')}
            </span>
            <h1 className="mt-4 text-balance text-4xl font-extrabold leading-[1.06] tracking-[-0.04em] sm:text-6xl">
              {t('pricing.title', 'Simple, transparent pricing for local businesses.')}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-[#5C5C66] sm:text-lg">
              {t(
                'pricing.subtitle',
                'Start with zero monthly fee or remove order commission with a flat monthly plan.',
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Plans */}
      <section className="border-b border-[#E6E6E1] py-20 md:py-24">
        <div className="container-custom max-w-5xl">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Free Plan */}
            <div className="flex flex-col justify-between rounded-[2rem] border border-[#E6E6E1] bg-white p-8 sm:p-10">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#5C5C66]">Free</p>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-5xl font-extrabold tracking-tight">₹0</span>
                  <span className="text-sm text-[#5C5C66]">/month</span>
                </div>
                <p className="mt-3 text-sm leading-6 text-[#5C5C66]">
                  Ideal for local businesses getting started without fixed monthly cost.
                </p>
                <ul className="mt-8 space-y-3 text-sm">
                  {[
                    'Unlimited products & orders',
                    'Weekly settlements (up to 3 requests/cycle)',
                    'Standard support',
                    '5% commission on completed orders',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2ECC71]" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <a href={registerUrl} target="_blank" rel="noopener noreferrer" className="mt-10">
                <Button variant="outline" size="lg" className="w-full">
                  {t('common.registerStore', 'Register your store')}
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </Button>
              </a>
            </div>

            {/* Basic Plan */}
            <div className="flex flex-col justify-between rounded-[2rem] border border-[#0D0D0D] bg-[#0D0D0D] p-8 text-white sm:p-10">
              <div>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A8E63A]">Basic</p>
                  <span className="rounded-full bg-[#2ECC71] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0D0D0D]">
                    0% Commission
                  </span>
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-5xl font-extrabold tracking-tight">₹499</span>
                  <span className="text-sm text-neutral-400">/month</span>
                </div>
                <p className="mt-3 text-sm leading-6 text-neutral-400">
                  Best for active stores that prefer a predictable flat fee with zero order commission.
                </p>
                <ul className="mt-8 space-y-3 text-sm">
                  {[
                    '0% commission on completed orders',
                    'Unlimited products & orders',
                    'Weekly settlements (up to 5 requests/cycle)',
                    'Priority support',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#A8E63A]" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <a href={registerUrl} target="_blank" rel="noopener noreferrer" className="mt-10">
                <Button variant="primary" size="lg" className="w-full">
                  {t('common.registerStore', 'Register your store')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </a>
            </div>
          </div>

          <p className="mt-8 text-center text-xs text-[#5C5C66]">
            {t(
              'pricing.note',
              'Pricing and subscription terms may evolve as RivoCity grows. Confirm current terms in the Vendor Portal.',
            )}
          </p>
        </div>
      </section>

      {/* Comparison */}
      <section className="border-b border-[#E6E6E1] bg-[#FAF9F7] py-20 md:py-24">
        <div className="container-custom max-w-4xl">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t('pricing.compareTitle', 'Side-by-side comparison')}
          </h2>
          <div className="mt-8 overflow-x-auto rounded-2xl border border-[#E6E6E1] bg-white">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E6E6E1] bg-[#FAF9F7]">
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-[#5C5C66]">
                    Feature
                  </th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-[#0D0D0D]">
                    Free
                  </th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-[#16864A]">
                    Basic
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F0EB]">
                {comparison.map(([feat, freeVal, basicVal]) => (
                  <tr key={feat}>
                    <td className="px-6 py-4 font-semibold text-[#0D0D0D]">{feat}</td>
                    <td className="px-6 py-4 text-[#5C5C66]">{freeVal}</td>
                    <td className="bg-[#2ECC71]/[0.04] px-6 py-4 font-semibold text-[#0D0D0D]">
                      {basicVal}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 md:py-24">
        <div className="container-custom max-w-3xl">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t('pricing.faqTitle', 'Pricing questions')}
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
      <section className="border-t border-[#E6E6E1] bg-[#FAF9F7] py-16">
        <div className="container-custom flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {t('pricing.ctaTitle', 'Choose the plan that fits your store.')}
            </h2>
            <p className="mt-2 text-sm text-[#5C5C66]">
              {t('pricing.ctaBody', 'Register your business on the Vendor Portal or ask our team any questions.')}
            </p>
          </div>
          <Link to="/contact">
            <Button variant="dark">
              {t('common.contactUs', 'Contact us')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Pricing;
