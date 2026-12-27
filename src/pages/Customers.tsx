import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Compass,
  CreditCard,
  HeartHandshake,
  Home as HomeIcon,
  Navigation,
  PawPrint,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
  HeartPulse,
  Truck,
} from 'lucide-react';
import SEO from '../components/SEO';
import { Button } from '../components/Button';
import { AccordionItem } from '../components/AccordionItem';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';

const Customers: React.FC = () => {
  const { t } = useLanguage();
  const { isAuthenticated } = useAuth();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const benefits = [
    { icon: Store, title: 'Trusted local stores', desc: 'Verified businesses operating in your own city.' },
    { icon: Truck, title: 'Local delivery', desc: 'Orders come from shops nearby, not distant warehouses.' },
    { icon: Navigation, title: 'Clear order tracking', desc: 'Follow your order from confirmation to OTP-verified handoff.' },
    { icon: CreditCard, title: 'Cash on Delivery at launch', desc: 'Online payment options will be added once enabled.' },
    { icon: Compass, title: 'Multi-category discovery', desc: 'Groceries, personal care, stationery, home goods and growing.' },
    { icon: HeartHandshake, title: 'Community-first', desc: 'Every purchase supports independent local businesses.' },
  ];

  const categories = [
    { icon: ShoppingBag, name: t('home.cat.grocery', 'Grocery & Daily Essentials'), active: true },
    { icon: Sparkles, name: t('home.cat.beauty', 'Beauty & Personal Care'), active: true },
    { icon: BookOpen, name: t('home.cat.stationery', 'Stationery & Office'), active: true },
    { icon: HomeIcon, name: t('home.cat.home', 'Home & Lifestyle'), active: true },
    { icon: HeartPulse, name: t('home.cat.pharmacy', 'Pharmacy & Healthcare'), active: false },
    { icon: Shirt, name: t('home.cat.fashion', 'Fashion & Footwear'), active: false },
    { icon: Smartphone, name: t('home.cat.electronics', 'Electronics & Accessories'), active: false },
    { icon: PawPrint, name: t('home.cat.pet', 'Pet Care'), active: false },
  ];

  const steps = [
    { num: '01', title: 'Discover nearby stores', desc: 'Browse participating businesses in your city.' },
    { num: '02', title: 'Select products', desc: 'Pick available items straight from a store’s catalogue.' },
    { num: '03', title: 'Place your order', desc: 'Confirm your address and complete checkout in the app.' },
    { num: '04', title: 'Receive with OTP', desc: 'Share the delivery OTP only when your order arrives.' },
  ];

  const faqs = [
    {
      q: 'How do I sign in on the website?',
      a: 'Use the same email address and password — or Email OTP — that you use in the RivoCity Customer Android app. Your account, profile and order history stay in sync.',
    },
    {
      q: 'Which payment methods are available right now?',
      a: 'At launch, orders use Cash on Delivery (COD). Online payment options will be added after the payment service is enabled.',
    },
    {
      q: 'Can I complete checkout on the website?',
      a: 'This website introduces RivoCity, lets you discover participating stores, and manages your customer account. Full cart and checkout are completed in the RivoCity Customer Android app.',
    },
    {
      q: 'How does delivery verification work?',
      a: 'For security, a delivery confirmation code (OTP) is used at handover. Share it only with your delivery partner when you receive your order.',
    },
  ];

  return (
    <div className="min-h-screen bg-white text-[#0D0D0D]">
      <SEO
        title={t('customers.seoTitle', 'For Customers — RivoCity')}
        description={t(
          'customers.subtitle',
          'Discover trusted local businesses in your city, order everyday essentials with clarity, and track deliveries from shop counter to doorstep.',
        )}
        canonical="/customers"
      />

      {/* Hero */}
      <section className="border-b border-[#E6E6E1] bg-[#FAF9F7] py-16 md:py-24">
        <div className="container-custom">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#16864A]">
              {t('customers.eyebrow', 'For Customers')}
            </span>
            <h1 className="mt-4 text-balance text-4xl font-extrabold leading-[1.06] tracking-[-0.04em] sm:text-6xl">
              {t('customers.title', 'Everything your neighbourhood offers, closer than ever.')}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-[#5C5C66] sm:text-lg">
              {t(
                'customers.subtitle',
                'Discover trusted local businesses in your city, order everyday essentials with clarity, and track deliveries from shop counter to doorstep.',
              )}
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link to="/explore">
                <Button variant="primary" size="lg" className="w-full sm:w-auto">
                  {t('nav.exploreCity', 'Explore your city')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link to={isAuthenticated ? '/account' : '/login'}>
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  {isAuthenticated
                    ? t('common.myAccount', 'My account')
                    : t('common.signIn', 'Sign in')}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="border-b border-[#E6E6E1] py-20 md:py-24">
        <div className="container-custom">
          <h2 className="max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t('customers.benefitsTitle', 'A calmer way to shop locally.')}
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

      {/* Categories */}
      <section className="border-b border-[#E6E6E1] bg-[#FAF9F7] py-20 md:py-24">
        <div className="container-custom">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              {t('customers.categoriesTitle', 'Categories built for daily life.')}
            </h2>
            <Link to="/explore" className="text-sm font-bold text-[#16864A] hover:underline">
              {t('home.cat.exploreCta', 'Explore city categories')} →
            </Link>
          </div>
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map(({ icon: Icon, name, active }) => (
              <div
                key={name}
                className="flex flex-col justify-between rounded-2xl border border-[#E6E6E1] bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <Icon className="h-5 w-5 text-[#16864A]" aria-hidden="true" />
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider ${
                      active ? 'text-[#16864A]' : 'text-[#5C5C66]'
                    }`}
                  >
                    {active ? t('common.available', 'Active') : t('common.expanding', 'Future possibility')}
                  </span>
                </div>
                <h3 className="mt-5 text-sm font-bold text-[#0D0D0D]">{name}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Flow */}
      <section className="border-b border-[#E6E6E1] py-20 md:py-24">
        <div className="container-custom">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t('customers.flowTitle', 'From local store to your door.')}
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

      {/* FAQ */}
      <section className="py-20 md:py-24">
        <div className="container-custom max-w-3xl">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t('customers.faqTitle', 'Common questions')}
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
      <section className="border-t border-[#E6E6E1] bg-[#0D0D0D] py-20 text-white">
        <div className="container-custom flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-xl">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              {t('customers.ctaTitle', 'Start exploring your city.')}
            </h2>
            <p className="mt-3 text-sm leading-7 text-neutral-400">
              {t(
                'customers.ctaBody',
                'Use the same RivoCity customer account on web and mobile, or browse participating stores in Baramati.',
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/explore">
              <Button variant="primary" size="lg">
                {t('nav.exploreCity', 'Explore your city')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link to="/help">
              <Button
                variant="outline"
                size="lg"
                className="border-white/25 bg-white/5 text-white hover:bg-white/10"
              >
                {t('common.helpCenter', 'Help center')}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Customers;
