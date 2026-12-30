import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Bike,
  Briefcase,
  CheckCircle2,
  Compass,
  HeartPulse,
  Home as HomeIcon,
  Layers,
  MapPin,
  PackageCheck,
  PawPrint,
  BookOpen,
  Search,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
  User,
  Users,
} from 'lucide-react';
import SEO from '../components/SEO';
import { Button } from '../components/Button';
import { CityEcosystemVisual } from '../components/CityEcosystemVisual';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';

type EcoSide = 'customer' | 'vendor' | 'rider';

const easeOutExpo = [0.16, 1, 0.3, 1] as const;

const Home: React.FC = () => {
  const { t } = useLanguage();
  const { isAuthenticated } = useAuth();
  const prefersReducedMotion = useReducedMotion();

  const [activeSide, setActiveSide] = useState<EcoSide>('customer');
  const [activeStep, setActiveStep] = useState<number>(0);
  const [stepPaused, setStepPaused] = useState<boolean>(false);

  const journeySteps = [
    {
      num: '01',
      icon: Search,
      title: t('home.how.s1.title', 'Discover a local store'),
      desc: t('home.how.s1.desc', 'Browse trusted businesses operating in your city.'),
    },
    {
      num: '02',
      icon: ShoppingBag,
      title: t('home.how.s2.title', 'Select products'),
      desc: t('home.how.s2.desc', 'Pick the exact items available from that store’s catalogue.'),
    },
    {
      num: '03',
      icon: CheckCircle2,
      title: t('home.how.s3.title', 'Place an order'),
      desc: t('home.how.s3.desc', 'Confirm your delivery address and place the order in minutes.'),
    },
    {
      num: '04',
      icon: Store,
      title: t('home.how.s4.title', 'Store prepares it'),
      desc: t('home.how.s4.desc', 'The local shop receives the order, verifies stock and packs it carefully.'),
    },
    {
      num: '05',
      icon: Bike,
      title: t('home.how.s5.title', 'Rider picks it up'),
      desc: t('home.how.s5.desc', 'A nearby delivery partner collects the packed order from the store.'),
    },
    {
      num: '06',
      icon: PackageCheck,
      title: t('home.how.s6.title', 'Customer receives it'),
      desc: t('home.how.s6.desc', 'Handed over safely at your door with OTP confirmation.'),
    },
  ];

  useEffect(() => {
    if (prefersReducedMotion || stepPaused) return;
    const id = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % journeySteps.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, [prefersReducedMotion, stepPaused, journeySteps.length]);

  const ecosystemData: Record<
    EcoSide,
    {
      label: string;
      tagline: string;
      desc: string;
      points: string[];
      cta: string;
      to: string;
      icon: React.ComponentType<{ className?: string }>;
    }
  > = {
    customer: {
      label: t('home.eco.customer.label', 'Customer'),
      tagline: t('home.eco.customer.tagline', 'Discover & order close to home'),
      desc: t('home.eco.customer.desc', 'Discover verified local businesses in your city, explore available products, place orders in minutes and track every delivery right to your door.'),
      points: [
        t('home.eco.customer.p1', 'Browse neighbourhood stores & categories'),
        t('home.eco.customer.p2', 'Simple ordering with Cash on Delivery at launch'),
        t('home.eco.customer.p3', 'Order tracking & OTP-verified handoff'),
        t('home.eco.customer.p4', 'One account across app and website'),
      ],
      cta: t('home.eco.customer.cta', 'For customers'),
      to: '/customers',
      icon: Users,
    },
    vendor: {
      label: t('home.eco.vendor.label', 'Vendor'),
      tagline: t('home.eco.vendor.tagline', 'Run your digital storefront'),
      desc: t('home.eco.vendor.desc', 'Manage your store profile, product catalogue, pricing, inventory, incoming orders, offers and settlements from one dedicated vendor portal.'),
      points: [
        t('home.eco.vendor.p1', 'Full control over products, prices & stock'),
        t('home.eco.vendor.p2', 'Real-time order acceptance & packing workflow'),
        t('home.eco.vendor.p3', 'Transparent Free (5%) or Basic (₹499/mo, 0%) plans'),
        t('home.eco.vendor.p4', 'Track settlements & store analytics'),
      ],
      cta: t('home.eco.vendor.cta', 'For vendors'),
      to: '/vendors',
      icon: Store,
    },
    rider: {
      label: t('home.eco.rider.label', 'Rider'),
      tagline: t('home.eco.rider.tagline', 'Move the city locally'),
      desc: t('home.eco.rider.desc', 'Receive local delivery assignments, pick up packed orders from nearby stores, complete OTP-confirmed deliveries and track earnings flexibly.'),
      points: [
        t('home.eco.rider.p1', 'Flexible shift-based availability'),
        t('home.eco.rider.p2', 'Short local routes within the city'),
        t('home.eco.rider.p3', 'Simple pickup & OTP delivery verification'),
        t('home.eco.rider.p4', 'Transparent earnings tracking'),
      ],
      cta: t('home.eco.rider.cta', 'For riders'),
      to: '/riders',
      icon: Bike,
    },
  };

  const currentSide = ecosystemData[activeSide];
  const CurrentSideIcon = currentSide.icon;

  const categories = [
    {
      icon: ShoppingBag,
      title: t('home.cat.grocery', 'Grocery & Daily Essentials'),
      desc: t('home.cat.groceryDesc', 'Staples, fresh produce, dairy, snacks and household necessities from neighbourhood stores.'),
      status: 'active' as const,
      to: '/explore',
    },
    {
      icon: Sparkles,
      title: t('home.cat.beauty', 'Beauty & Personal Care'),
      desc: t('home.cat.beautyDesc', 'Skincare, grooming, cosmetics and everyday personal care.'),
      status: 'active' as const,
      to: '/explore',
    },
    {
      icon: BookOpen,
      title: t('home.cat.stationery', 'Stationery & Office'),
      desc: t('home.cat.stationeryDesc', 'Books, notebooks, school supplies and workspace essentials.'),
      status: 'active' as const,
      to: '/explore',
    },
    {
      icon: HomeIcon,
      title: t('home.cat.home', 'Home & Lifestyle'),
      desc: t('home.cat.homeDesc', 'Kitchen, cleaning, decor and useful everyday goods for the home.'),
      status: 'active' as const,
      to: '/explore',
    },
    {
      icon: HeartPulse,
      title: t('home.cat.pharmacy', 'Pharmacy & Healthcare'),
      desc: t('home.cat.pharmacyDesc', 'Local pharmacies, wellness essentials and everyday healthcare.'),
      status: 'future' as const,
      to: '/vendors',
    },
    {
      icon: Shirt,
      title: t('home.cat.fashion', 'Fashion & Footwear'),
      desc: t('home.cat.fashionDesc', 'Local clothing stores, boutiques, footwear, bags and accessories.'),
      status: 'future' as const,
      to: '/fashion',
    },
    {
      icon: Smartphone,
      title: t('home.cat.electronics', 'Electronics & Accessories'),
      desc: t('home.cat.electronicsDesc', 'Mobile accessories, gadgets and electronics from city dealers.'),
      status: 'future' as const,
      to: '/vendors',
    },
    {
      icon: PawPrint,
      title: t('home.cat.pet', 'Pet Care'),
      desc: t('home.cat.petDesc', 'Pet food, supplies and everyday essentials for local pet owners.'),
      status: 'future' as const,
      to: '/vendors',
    },
    {
      icon: Briefcase,
      title: t('home.cat.other', 'More Local Businesses & Services'),
      desc: t('home.cat.otherDesc', 'Real estate, gifts, flowers, specialty shops and future city services.'),
      status: 'future' as const,
      to: '/real-estate',
    },
  ];

  const valuePillars = [
    {
      num: '01',
      title: t('home.why.customers.title', 'For Customers'),
      desc: t('home.why.customers.desc', 'Discover what is already nearby, receive orders faster from local shelves and buy from stores you already know and trust.'),
    },
    {
      num: '02',
      title: t('home.why.vendors.title', 'For Local Shopkeepers'),
      desc: t('home.why.vendors.desc', 'Gain digital visibility without losing ownership of your brand, inventory or customer relationships.'),
    },
    {
      num: '03',
      title: t('home.why.riders.title', 'For Delivery Partners'),
      desc: t('home.why.riders.desc', 'Flexible, city-local delivery opportunities with straightforward routes and transparent earnings tracking.'),
    },
    {
      num: '04',
      title: t('home.why.city.title', 'For Cities & Communities'),
      desc: t('home.why.city.desc', 'More commerce circulates inside the local economy — strengthening independent streets, jobs and neighbourhood resilience.'),
    },
  ];

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-[#0D0D0D]">
      <SEO
        title={t('home.seo.title', 'RivoCity — One City. Infinite Possibilities.')}
        description={t(
          'home.seo.description',
          'RivoCity is a hyperlocal city commerce platform connecting customers, local businesses and delivery partners. Starting in Baramati.',
        )}
        canonical="/"
      />

      {/* ================= A. HERO SECTION ================= */}
      <section className="relative overflow-hidden border-b border-[#E6E6E1] pb-16 pt-10 md:pb-24 md:pt-14 lg:pb-28 lg:pt-16">
        <div className="rivo-dot-bg pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
        <div
          className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[#2ECC71]/[0.06] blur-3xl"
          aria-hidden="true"
        />

        <div className="container-custom relative z-10">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: easeOutExpo }}
                className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.18em] text-[#16864A]"
              >
                <span className="h-2 w-2 rounded-full bg-[#2ECC71]" aria-hidden="true" />
                {t('home.hero.eyebrow', 'Hyperlocal city commerce · Starting in Baramati')}
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.05, ease: easeOutExpo }}
                className="mt-6 text-balance text-[2.85rem] font-extrabold uppercase leading-[0.99] tracking-[-0.045em] text-[#0D0D0D] sm:text-6xl xl:text-[4.5rem]"
              >
                {t('home.hero.titleLine1', 'One City.')}
                <br />
                <span className="text-[#16864A]">
                  {t('home.hero.titleLine2', 'Infinite Possibilities.')}
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.12, ease: easeOutExpo }}
                className="mt-7 max-w-xl text-base leading-8 text-[#5C5C66] sm:text-lg"
              >
                {t(
                  'home.hero.body',
                  'RivoCity connects a city’s customers, local businesses and delivery partners through one unified commerce platform — making neighbourhood supply visible, accessible and delivered close to home.',
                )}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.18, ease: easeOutExpo }}
                className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
              >
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() =>
                    document
                      .getElementById('what-is-rivocity')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                >
                  {t('home.hero.primary', 'Explore RivoCity')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Link to="/vendors" className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    {t('home.hero.secondary', 'Partner with RivoCity')}
                  </Button>
                </Link>
              </motion.div>

              <div className="mt-8 hidden flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-[#5C5C66] sm:flex">
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-1.5 text-[#0D0D0D] underline decoration-[#2ECC71] decoration-2 underline-offset-4 transition-colors hover:text-[#16864A]"
                >
                  <Compass className="h-3.5 w-3.5 text-[#2ECC71]" aria-hidden="true" />
                  {t('home.hero.exploreLink', 'Explore your city')}
                </Link>
                <Link
                  to={isAuthenticated ? '/account' : '/login'}
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-[#0D0D0D]"
                >
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  {isAuthenticated
                    ? t('common.myAccount', 'My account')
                    : t('common.signIn', 'Sign in')}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <CityEcosystemVisual />
            </div>
          </div>
        </div>
      </section>

      {/* ================= B. WHAT IS RIVOCITY? ================= */}
      <section
        id="what-is-rivocity"
        className="scroll-mt-24 border-b border-[#E6E6E1] bg-white py-20 md:py-28"
        aria-labelledby="what-heading"
      >
        <div className="container-custom">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#16864A]">
                {t('home.what.eyebrow', 'What is RivoCity?')}
              </p>
              <h2
                id="what-heading"
                className="mt-4 text-balance text-3xl font-extrabold leading-[1.1] tracking-[-0.035em] sm:text-4xl lg:text-[2.75rem]"
              >
                {t(
                  'home.what.title',
                  'Not just another delivery app. The digital layer for your city’s commerce.',
                )}
              </h2>
              <p className="mt-6 text-base leading-8 text-[#5C5C66]">
                {t(
                  'home.what.body',
                  'Most platforms treat a city like a warehouse and replace neighbourhood shops. RivoCity is built the other way around: it gives local businesses digital reach, gives customers a single trusted place to discover nearby supply, and creates local delivery opportunities for riders.',
                )}
              </p>
            </div>

            <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:col-span-7">
              {[
                {
                  label: t('home.what.q1.label', 'What it does'),
                  body: t('home.what.q1.body', 'Brings local stores, products, orders and deliveries together into one coordinated city network.'),
                },
                {
                  label: t('home.what.q2.label', 'Who it serves'),
                  body: t('home.what.q2.body', 'Everyday customers, independent local shopkeepers and city-based delivery partners.'),
                },
                {
                  label: t('home.what.q3.label', 'Why it exists'),
                  body: t('home.what.q3.body', 'So great neighbourhood stores don’t stay invisible online — and residents don’t wait days for things already in town.'),
                },
                {
                  label: t('home.what.q4.label', 'How it differs'),
                  body: t('home.what.q4.body', 'Built around existing local businesses across multiple categories, not a single dark-store or food-only catalogue.'),
                },
              ].map((item, idx) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.05, ease: easeOutExpo }}
                  className="border-t border-[#0D0D0D]/15 pt-5"
                >
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#16864A]">
                    0{idx + 1} · {item.label}
                  </p>
                  <p className="mt-3 text-[15px] leading-7 text-[#0D0D0D]/85">{item.body}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================= C. THE CONNECTED ECOSYSTEM ================= */}
      <section
        className="border-b border-[#E6E6E1] bg-[#FAF9F7] py-20 md:py-28"
        aria-labelledby="ecosystem-heading"
      >
        <div className="container-custom">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#16864A]">
              {t('home.eco.eyebrow', 'The Connected Ecosystem')}
            </p>
            <h2
              id="ecosystem-heading"
              className="mt-3 text-3xl font-extrabold tracking-[-0.035em] sm:text-5xl"
            >
              {t('home.eco.title', 'Three sides. One city loop.')}
            </h2>
            <p className="mt-4 text-base leading-7 text-[#5C5C66]">
              {t(
                'home.eco.body',
                'Customers, vendors and riders are not separate silos on RivoCity. Every order connects all three in real time on a single shared platform.',
              )}
            </p>
          </div>

          {/* Connected Side Selector Tabs */}
          <div
            role="tablist"
            aria-label={t('home.eco.eyebrow', 'The Connected Ecosystem')}
            className="mt-10 inline-flex flex-wrap items-center gap-2 rounded-full border border-[#E6E6E1] bg-white p-1.5"
          >
            {(['customer', 'vendor', 'rider'] as EcoSide[]).map((side) => {
              const Icon = ecosystemData[side].icon;
              const selected = activeSide === side;
              return (
                <button
                  key={side}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => setActiveSide(side)}
                  className={`relative inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${
                    selected ? 'text-white' : 'text-[#5C5C66] hover:text-[#0D0D0D]'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="eco-pill"
                      className="absolute inset-0 rounded-full bg-[#0D0D0D]"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <Icon
                    className={`relative z-10 h-4 w-4 ${selected ? 'text-[#A8E63A]' : ''}`}
                    aria-hidden="true"
                  />
                  <span className="relative z-10">{ecosystemData[side].label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Ecosystem Panel */}
          <div className="mt-10 grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSide}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: easeOutExpo }}
                >
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2ECC71]/14 text-[#16864A]">
                    <CurrentSideIcon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-[#16864A]">
                    {currentSide.tagline}
                  </p>
                  <h3 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0D0D0D] sm:text-4xl">
                    {currentSide.label}
                  </h3>
                  <p className="mt-4 max-w-xl text-base leading-8 text-[#5C5C66]">
                    {currentSide.desc}
                  </p>

                  <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                    {currentSide.points.map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-sm font-medium text-[#0D0D0D]">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#2ECC71]"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8">
                    <Link to={currentSide.to}>
                      <Button variant="dark">
                        {currentSide.cta}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Visual Connection Loop Card */}
            <div className="lg:col-span-5">
              <div className="rounded-[2rem] border border-[#E6E6E1] bg-white p-7 sm:p-8">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#5C5C66]">
                  {t('home.eco.eyebrow', 'The Connected Ecosystem')}
                </p>

                <div className="relative mt-6 space-y-3">
                  {(['customer', 'vendor', 'rider'] as EcoSide[]).map((side, i) => {
                    const item = ecosystemData[side];
                    const Icon = item.icon;
                    const selected = activeSide === side;
                    return (
                      <button
                        key={side}
                        type="button"
                        onClick={() => setActiveSide(side)}
                        className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all ${
                          selected
                            ? 'border-[#2ECC71] bg-[#2ECC71]/[0.07]'
                            : 'border-[#E6E6E1] bg-[#FAF9F7] hover:border-[#0D0D0D]/25'
                        }`}
                      >
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                            selected ? 'bg-[#0D0D0D] text-[#A8E63A]' : 'bg-white text-[#5C5C66]'
                          }`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-bold text-[#0D0D0D]">
                            0{i + 1} · {item.label}
                          </span>
                          <span className="block truncate text-xs text-[#5C5C66]">
                            {item.tagline}
                          </span>
                        </span>
                        <ArrowUpRight
                          className={`h-4 w-4 shrink-0 ${selected ? 'text-[#16864A]' : 'text-[#5C5C66]/60'}`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>

                <p className="mt-6 flex items-start gap-2.5 border-t border-[#F0F0EB] pt-5 text-xs leading-6 text-[#5C5C66]">
                  <Layers className="mt-0.5 h-4 w-4 shrink-0 text-[#2ECC71]" aria-hidden="true" />
                  <span>
                    {t(
                      'home.eco.sharedNote',
                      'One shared backend powers orders, inventory, delivery status and customer identity across every touchpoint.',
                    )}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= D. BEYOND GROCERY ================= */}
      <section className="border-b border-[#E6E6E1] bg-white py-20 md:py-28" aria-labelledby="categories-heading">
        <div className="container-custom">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#16864A]">
                {t('home.cat.eyebrow', 'Beyond Grocery')}
              </p>
              <h2
                id="categories-heading"
                className="mt-3 text-3xl font-extrabold tracking-[-0.035em] sm:text-5xl"
              >
                {t('home.cat.title', 'Built for an entire city’s commerce — not just one aisle.')}
              </h2>
              <p className="mt-4 text-base leading-7 text-[#5C5C66]">
                {t(
                  'home.cat.body',
                  'RivoCity is designed as multi-category city infrastructure. We label clearly what is active during onboarding and what is planned as more local businesses join.',
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#5C5C66]">
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#2ECC71]" aria-hidden="true" />
                {t('home.cat.legendActive', 'Live / active categories')}
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#D1D1CA]" aria-hidden="true" />
                {t('home.cat.legendFuture', 'Expanding as partners join')}
              </span>
            </div>
          </div>

          <div className="mt-14 grid divide-y divide-[#E6E6E1] border-y border-[#E6E6E1] md:grid-cols-2 md:divide-y-0 lg:grid-cols-3">
            {categories.map((cat, idx) => {
              const Icon = cat.icon;
              const isActive = cat.status === 'active';
              return (
                <Link
                  key={cat.title}
                  to={cat.to}
                  className="group flex flex-col justify-between border-[#E6E6E1] p-7 transition-colors hover:bg-[#FAF9F7] md:border-b lg:border-r lg:[&:nth-child(3n)]:border-r-0 lg:[&:nth-last-child(-n+3)]:border-b-0"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                          isActive
                            ? 'bg-[#2ECC71]/12 text-[#16864A]'
                            : 'bg-[#F4F4F1] text-[#5C5C66]'
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${
                          isActive ? 'text-[#16864A]' : 'text-[#5C5C66]'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isActive ? 'bg-[#2ECC71]' : 'bg-[#C4C4BC]'
                          }`}
                          aria-hidden="true"
                        />
                        {isActive
                          ? t('common.available', 'Active')
                          : t('common.expanding', 'Future possibility')}
                      </span>
                    </div>
                    <h3 className="mt-6 text-lg font-extrabold tracking-tight text-[#0D0D0D]">
                      {cat.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[#5C5C66]">{cat.desc}</p>
                  </div>
                  <div className="mt-6 flex items-center gap-1.5 text-xs font-bold text-[#0D0D0D] opacity-75 transition-opacity group-hover:opacity-100">
                    <span>
                      {String(idx + 1).padStart(2, '0')} · {t('common.learnMore', 'Learn more')}
                    </span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <p className="text-xs text-[#5C5C66]">
              {t('home.cat.availabilityNote', 'Availability varies by city and participating local businesses.')}
            </p>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0D0D0D] underline decoration-[#2ECC71] decoration-2 underline-offset-4 hover:text-[#16864A]"
            >
              {t('home.cat.exploreCta', 'Explore city categories')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* ================= E. HOW RIVOCITY WORKS (6 STEPS) ================= */}
      <section
        id="how-it-works"
        className="scroll-mt-24 border-b border-[#E6E6E1] bg-[#FAF9F7] py-20 md:py-28"
        aria-labelledby="how-heading"
        onMouseEnter={() => setStepPaused(true)}
        onMouseLeave={() => setStepPaused(false)}
      >
        <div className="container-custom">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#16864A]">
              {t('home.how.eyebrow', 'How RivoCity Works')}
            </p>
            <h2
              id="how-heading"
              className="mt-3 text-3xl font-extrabold tracking-[-0.035em] sm:text-5xl"
            >
              {t('home.how.title', 'From local shelf to your doorstep — clearly coordinated.')}
            </h2>
            <p className="mt-4 text-base leading-7 text-[#5C5C66]">
              {t('home.how.body', 'Six calm, transparent steps connecting customer, store and rider.')}
            </p>
          </div>

          <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            {journeySteps.map((step, index) => {
              const Icon = step.icon;
              const isActive = index === activeStep;
              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => {
                    setActiveStep(index);
                    setStepPaused(true);
                  }}
                  aria-pressed={isActive}
                  className={`flex flex-col justify-between rounded-2xl border p-5 text-left transition-all ${
                    isActive
                      ? 'border-[#0D0D0D] bg-[#0D0D0D] text-white'
                      : 'border-[#E6E6E1] bg-white text-[#0D0D0D] hover:border-[#2ECC71]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-extrabold tracking-widest ${
                        isActive ? 'text-[#A8E63A]' : 'text-[#5C5C66]'
                      }`}
                    >
                      {step.num}
                    </span>
                    <Icon
                      className={`h-4 w-4 ${isActive ? 'text-[#2ECC71]' : 'text-[#5C5C66]'}`}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-6">
                    <h3 className="text-sm font-bold leading-snug">{step.title}</h3>
                    <div
                      className={`mt-4 h-[2px] w-full rounded-full ${
                        isActive ? 'bg-[#2ECC71]' : 'bg-[#EAEAE5]'
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-6 rounded-2xl border border-[#E6E6E1] bg-white p-6 sm:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStep}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2ECC71]/15 text-sm font-extrabold text-[#16864A]">
                    {journeySteps[activeStep].num}
                  </span>
                  <div>
                    <h3 className="text-lg font-extrabold text-[#0D0D0D]">
                      {journeySteps[activeStep].title}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-[#5C5C66]">
                      {journeySteps[activeStep].desc}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-[#FAF9F7] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#5C5C66]">
                  {t('common.step', 'Step')} {journeySteps[activeStep].num} / 06
                </span>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ================= F. WHY LOCAL COMMERCE MATTERS (DARK BAND) ================= */}
      <section className="relative overflow-hidden bg-[#0D0D0D] py-20 text-white md:py-28" aria-labelledby="why-heading">
        <div className="rivo-grid-bg-dark pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
        <div className="container-custom relative z-10">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A8E63A]">
              {t('home.why.eyebrow', 'Why Local Commerce Matters')}
            </p>
            <h2
              id="why-heading"
              className="mt-4 text-balance text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] sm:text-5xl"
            >
              {t('home.why.title', 'When a city trades locally, everybody keeps more value.')}
            </h2>
          </div>

          <div className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {valuePillars.map((pillar) => (
              <div key={pillar.num} className="border-t border-white/15 pt-6">
                <span className="text-xs font-extrabold tracking-widest text-[#2ECC71]">
                  {pillar.num}
                </span>
                <h3 className="mt-3 text-lg font-bold text-white">{pillar.title}</h3>
                <p className="mt-3 text-sm leading-7 text-neutral-400">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= G. CITY-FIRST VISION ================= */}
      <section className="border-b border-[#E6E6E1] bg-white py-20 md:py-28" aria-labelledby="vision-heading">
        <div className="container-custom">
          <div className="grid items-start gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#16864A]">
                {t('home.vision.eyebrow', 'City-First Vision')}
              </p>
              <h2
                id="vision-heading"
                className="mt-3 text-3xl font-extrabold leading-[1.1] tracking-[-0.035em] sm:text-5xl"
              >
                {t('home.vision.title', 'Starting deeply in one city before expanding to the next.')}
              </h2>
              <p className="mt-5 max-w-xl text-base leading-8 text-[#5C5C66]">
                {t(
                  'home.vision.body',
                  'We chose to start in Baramati, Maharashtra — getting the local merchant relationships, delivery flow and platform reliability right for one real community before scaling outward.',
                )}
              </p>
              <div className="mt-8">
                <Link to="/cities">
                  <Button variant="outline">
                    {t('home.vision.cta', 'See city roadmap')}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-6">
              <div className="rounded-3xl border border-[#2ECC71]/40 bg-[#2ECC71]/[0.06] p-7">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#16864A]">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                    {t('home.vision.activeLabel', 'Active launch city')}
                  </span>
                  <span className="rounded-full bg-[#2ECC71] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0D0D0D]">
                    {t('common.live', 'Live')}
                  </span>
                </div>
                <h3 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0D0D0D]">
                  {t('common.baramati', 'Baramati')}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#5C5C66]">
                  {t(
                    'home.vision.activeDesc',
                    'Onboarding local stores, riders and early customers on the live RivoCity platform.',
                  )}
                </p>
              </div>

              <div className="rounded-3xl border border-[#E6E6E1] bg-[#FAF9F7] p-7">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#5C5C66]">
                    {t('home.vision.nextLabel', 'Future roadmap')}
                  </span>
                  <span className="rounded-full border border-[#DCDCD6] bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#5C5C66]">
                    {t('common.roadmap', 'Roadmap')}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {['Pune', 'Satara', 'Solapur', 'Kolhapur'].map((city) => (
                    <span
                      key={city}
                      className="rounded-full border border-[#DCDCD6] bg-white px-4 py-1.5 text-sm font-semibold text-[#0D0D0D]"
                    >
                      {city}
                    </span>
                  ))}
                </div>
                <p className="mt-4 text-sm leading-6 text-[#5C5C66]">
                  {t(
                    'home.vision.nextDesc',
                    'Cities like Pune, Satara, Solapur and Kolhapur are on our radar as we validate demand and partnerships.',
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= H. FINAL CTA ================= */}
      <section className="bg-white py-20 md:py-28" aria-labelledby="final-cta-heading">
        <div className="container-custom">
          <div className="relative overflow-hidden rounded-[2.25rem] bg-[#0D0D0D] px-7 py-16 text-white sm:px-14 md:py-20">
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#2ECC71]/25 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative z-10 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A8E63A]">
                {t('home.cta.eyebrow', 'Ready when you are')}
              </p>
              <h2
                id="final-cta-heading"
                className="mt-4 text-balance text-3xl font-extrabold leading-[1.06] tracking-[-0.035em] sm:text-5xl"
              >
                {t('home.cta.title', 'Step into your city’s commerce network.')}
              </h2>
              <p className="mt-5 text-base leading-7 text-neutral-300">
                {t(
                  'home.cta.body',
                  'Explore local categories, sign in with your existing RivoCity customer account, or bring your business onto the platform.',
                )}
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link to="/explore">
                  <Button variant="primary" size="lg" className="w-full sm:w-auto">
                    {t('home.cta.primary', 'Explore your city')}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
                <Link to="/vendors">
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full border-white/25 bg-white/5 text-white hover:border-white/50 hover:bg-white/10 sm:w-auto"
                  >
                    {t('home.cta.secondary', 'Partner with RivoCity')}
                  </Button>
                </Link>
                <Link
                  to={isAuthenticated ? '/account' : '/login'}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-3.5 text-sm font-semibold text-[#A8E63A] transition-colors hover:text-[#2ECC71]"
                >
                  {isAuthenticated
                    ? t('common.myAccount', 'My account')
                    : t('home.cta.account', 'Customer sign in')}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
