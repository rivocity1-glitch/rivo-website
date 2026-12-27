import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Mail, Search, X } from 'lucide-react';
import SEO from '../components/SEO';
import { Button } from '../components/Button';
import { AccordionItem } from '../components/AccordionItem';
import { useLanguage } from '../i18n/LanguageContext';
import { SUPPORT_EMAIL } from '../lib/supabase';

type Topic = 'all' | 'customer' | 'vendor' | 'rider' | 'account';

interface HelpEntry {
  topic: Exclude<Topic, 'all'>;
  q: string;
  a: string;
  keywords: string;
}

const HELP_ENTRIES: HelpEntry[] = [
  {
    topic: 'customer',
    q: 'How do I place an order on RivoCity?',
    a: 'Browse approved local stores in your city, add items to your cart and complete checkout inside the RivoCity Customer Android app.',
    keywords: 'order shop buy cart app checkout',
  },
  {
    topic: 'customer',
    q: 'Which payment methods are currently supported?',
    a: 'At launch, orders are paid via Cash on Delivery (COD). Online payment options will be introduced once the payment service is enabled.',
    keywords: 'payment cod cash online upi card',
  },
  {
    topic: 'customer',
    q: 'How does OTP delivery confirmation work?',
    a: 'A delivery OTP is used to confirm safe handover at your doorstep. Share the OTP only with the assigned delivery partner after receiving your order.',
    keywords: 'otp delivery verify security handover',
  },
  {
    topic: 'customer',
    q: 'How do cancellations and refunds work?',
    a: 'Eligibility depends on the order stage and cancellation reason. Read the full Refund & Cancellation Policy in the Legal Center for exact rules.',
    keywords: 'refund cancel policy return',
  },
  {
    topic: 'vendor',
    q: 'How do I register my local store?',
    a: 'Visit the Vendors page and click "Register your store" to open the RivoCity Vendor Portal and submit your business details for verification.',
    keywords: 'vendor store register onboard business shop',
  },
  {
    topic: 'vendor',
    q: 'What are the vendor pricing plans?',
    a: 'Free Plan: ₹0/month with 5% commission on completed orders. Basic Plan: ₹499/month with 0% commission. Both support unlimited products and orders.',
    keywords: 'pricing fee commission subscription free basic 499',
  },
  {
    topic: 'vendor',
    q: 'How do vendor settlements work?',
    a: 'Settlement status and payout history are tracked directly inside the RivoCity Vendor Portal and adjusted for refunds or applicable fees per the Terms.',
    keywords: 'settlement payout earning bank vendor',
  },
  {
    topic: 'rider',
    q: 'How do I become a RivoCity rider?',
    a: 'Visit the Riders page and message @rivocity.1 on Instagram or email support@rivocity.com. After KYC verification is completed, you can start accepting local deliveries.',
    keywords: 'rider delivery partner apply kyc join bike',
  },
  {
    topic: 'rider',
    q: 'What documents are needed for rider KYC?',
    a: 'You need to be 18+, hold a valid driving licence, have your own scooter or motorcycle, a smartphone and standard ID/vehicle documents.',
    keywords: 'documents licence kyc vehicle 18 scooter',
  },
  {
    topic: 'account',
    q: 'Can I use my Android Customer app account on this website?',
    a: 'Yes. The website connects to the exact same RivoCity Supabase Auth backend and customer records. Sign in with your registered email and password, or use a 6-digit Email OTP.',
    keywords: 'login account password otp mobile android sync web',
  },
  {
    topic: 'account',
    q: 'I forgot my password. How do I reset it?',
    a: 'Select "Forgot password?" on the Sign In page, enter your registered email address, and open the secure reset link sent to your email. You can also sign in immediately using the "Email OTP" tab.',
    keywords: 'forgot password reset otp login email',
  },
  {
    topic: 'account',
    q: 'How do I delete my RivoCity account?',
    a: 'Visit the Delete Account page, verify ownership using a 6-digit email OTP, and submit your request. Customer requests are normally completed within 24 hours; rider and vendor requests within 1–2 days.',
    keywords: 'delete remove account privacy data otp',
  },
];

export const HelpCenter: React.FC = () => {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState<Topic>('all');
  const [openKey, setOpenKey] = useState<string | null>(HELP_ENTRIES[0].q);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HELP_ENTRIES.filter((item) => {
      if (topic !== 'all' && item.topic !== topic) return false;
      if (!q) return true;
      return (
        item.q.toLowerCase().includes(q) ||
        item.a.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
      );
    });
  }, [query, topic]);

  const topics: { id: Topic; label: string }[] = [
    { id: 'all', label: t('help.allTopics', 'All topics') },
    { id: 'customer', label: t('help.topicCustomer', 'Customers') },
    { id: 'vendor', label: t('help.topicVendor', 'Vendors') },
    { id: 'rider', label: t('help.topicRider', 'Riders') },
    { id: 'account', label: t('help.topicAccount', 'Account') },
  ];

  return (
    <div className="min-h-screen bg-white text-[#0D0D0D]">
      <SEO
        title={t('help.seoTitle', 'Help Center — RivoCity')}
        description={t(
          'help.subtitle',
          'Search real answers about shopping, orders, vendor accounts, riders and your RivoCity account.',
        )}
        canonical="/help"
      />

      {/* Hero + Working Search */}
      <section className="border-b border-[#E6E6E1] bg-[#FAF9F7] py-16 md:py-24">
        <div className="container-custom max-w-4xl">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#16864A]">
            {t('help.eyebrow', 'Help Center')}
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-[-0.04em] sm:text-6xl">
            {t('help.title', 'How can we help?')}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-[#5C5C66]">
            {t(
              'help.subtitle',
              'Search real answers about shopping, orders, vendor accounts, riders and your RivoCity account.',
            )}
          </p>

          <div className="relative mt-8 max-w-2xl">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#5C5C66]"
              aria-hidden="true"
            />
            <input
              type="text"
              role="searchbox"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(
                'help.searchPlaceholder',
                'Search topics (e.g. OTP, COD, pricing, KYC, delete)…',
              )}
              aria-label={t('help.searchPlaceholder', 'Search help topics')}
              className="w-full rounded-2xl border border-[#DCDCD6] bg-white py-4 pl-12 pr-11 text-sm text-[#0D0D0D] outline-none transition-colors focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/12"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={t('help.clearSearch', 'Clear search')}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-[#5C5C66] hover:bg-[#F4F4F1]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {topics.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTopic(item.id)}
                aria-pressed={topic === item.id}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                  topic === item.id
                    ? 'bg-[#0D0D0D] text-white'
                    : 'border border-[#DCDCD6] bg-white text-[#5C5C66] hover:text-[#0D0D0D]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="py-16 md:py-20">
        <div className="container-custom max-w-4xl">
          {filtered.length === 0 ? (
            <div className="rounded-3xl border border-[#E6E6E1] bg-[#FAF9F7] p-8 text-center">
              <p className="text-sm text-[#5C5C66]">
                {t(
                  'help.noResults',
                  'No help articles matched your search. Try another keyword or email support@rivocity.com.',
                )}
              </p>
              <div className="mt-5 flex justify-center gap-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setQuery('');
                    setTopic('all');
                  }}
                >
                  {t('help.clearSearch', 'Clear search')}
                </Button>
                <a href={`mailto:${SUPPORT_EMAIL}`}>
                  <Button variant="primary">{t('common.emailSupport', 'Email support')}</Button>
                </a>
              </div>
            </div>
          ) : (
            <div className="border-t border-[#E6E6E1]">
              {filtered.map((item) => (
                <AccordionItem
                  key={item.q}
                  question={item.q}
                  answer={item.a}
                  isOpen={openKey === item.q}
                  onToggle={() => setOpenKey(openKey === item.q ? null : item.q)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Support Hours + Actions */}
      <section className="border-t border-[#E6E6E1] bg-[#FAF9F7] py-16 md:py-20">
        <div className="container-custom max-w-4xl">
          <div className="grid gap-8 rounded-3xl border border-[#E6E6E1] bg-white p-8 md:grid-cols-2 md:items-center md:p-10">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-[#0D0D0D]">
                {t('help.ctaTitle', 'Still need a hand?')}
              </h2>
              <div className="mt-5 space-y-3 text-sm text-[#5C5C66]">
                <p className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-[#16864A]" aria-hidden="true" />
                  <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-[#0D0D0D] hover:underline">
                    {SUPPORT_EMAIL}
                  </a>
                </p>
                <p className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-[#16864A]" aria-hidden="true" />
                  <span>
                    {t('common.hoursDays', 'Monday – Saturday')} · {t('common.hoursTime', '9:00 AM – 6:00 PM IST')}
                  </span>
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <a href={`mailto:${SUPPORT_EMAIL}`}>
                <Button variant="primary">
                  {t('common.emailSupport', 'Email support')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </a>
              <Link to="/contact">
                <Button variant="outline">{t('common.contactUs', 'Contact us')}</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HelpCenter;
