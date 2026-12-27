import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bike,
  ChevronDown,
  Compass,
  Languages,
  LogOut,
  MapPin,
  Menu,
  Package,
  ShoppingBag,
  ShoppingCart,
  Store,
  Tag,
  User,
  Users,
  Workflow,
  X,
} from 'lucide-react';
import { useLanguage, type Language } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { readCart } from '../marketplace/cart';
import { RivoLogo } from './RivoLogo';

const languageOptions: { value: Language; label: string; short: string }[] = [
  { value: 'en', label: 'English', short: 'EN' },
  { value: 'hi', label: 'हिन्दी', short: 'हिं' },
  { value: 'mr', label: 'मराठी', short: 'मरा' },
];

function getInitials(name?: string | null, email?: string | null): string {
  const source = name?.trim() || email?.trim() || 'R';
  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();
  const { isAuthenticated, customer, user, signOut, loading: authLoading } = useAuth();

  const routeKey = `${location.pathname}${location.hash}`;
  const [mobileMenuKey, setMobileMenuKey] = useState<string | null>(null);
  const [platformMenuKey, setPlatformMenuKey] = useState<string | null>(null);
  const [accountMenuKey, setAccountMenuKey] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [cartCount, setCartCount] = useState(() =>
    readCart().reduce((sum, item) => sum + item.quantity, 0),
  );

  const mobileOpen = mobileMenuKey === routeKey;
  const platformOpen = platformMenuKey === routeKey;
  const accountOpen = accountMenuKey === routeKey;
  const setMobileOpen = (updater: boolean | ((prev: boolean) => boolean)) =>
    setMobileMenuKey((prev) => {
      const next = typeof updater === 'function' ? updater(prev === routeKey) : updater;
      return next ? routeKey : null;
    });
  const setPlatformOpen = (updater: boolean | ((prev: boolean) => boolean)) =>
    setPlatformMenuKey((prev) => {
      const next = typeof updater === 'function' ? updater(prev === routeKey) : updater;
      return next ? routeKey : null;
    });
  const setAccountOpen = (updater: boolean | ((prev: boolean) => boolean)) =>
    setAccountMenuKey((prev) => {
      const next = typeof updater === 'function' ? updater(prev === routeKey) : updater;
      return next ? routeKey : null;
    });

  const platformRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const platformMenuId = useId();
  const accountMenuId = useId();

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setScrolled(window.scrollY > 12));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    const updateCartCount = () =>
      setCartCount(readCart().reduce((sum, item) => sum + item.quantity, 0));
    window.addEventListener('rivo-cart-change', updateCartCount);
    return () => window.removeEventListener('rivo-cart-change', updateCartCount);
  }, []);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (platformRef.current && !platformRef.current.contains(event.target as Node)) {
        setPlatformMenuKey(null);
      }
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setAccountMenuKey(null);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPlatformMenuKey(null);
        setAccountMenuKey(null);
        setMobileMenuKey(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const handleSignOut = async () => {
    setAccountOpen(false);
    setMobileOpen(false);
    await signOut();
    navigate('/');
  };

  const platformLinks = [
    {
      label: t('nav.howItWorks', 'How it works'),
      desc: t('nav.platformDesc.howItWorks', 'From local discovery to OTP-verified doorstep delivery.'),
      to: '/#how-it-works',
      icon: Workflow,
    },
    {
      label: t('nav.exploreCity', 'Explore your city'),
      desc: t('nav.platformDesc.explore', 'Browse active categories and approved stores in your city.'),
      to: '/explore',
      icon: Compass,
    },
    {
      label: 'Marketplace',
      desc: 'Browse local stores, products and categories across Baramati.',
      to: '/marketplace',
      icon: ShoppingBag,
    },
    {
      label: 'Shop',
      desc: 'Search active products listed by RivoCity partner stores.',
      to: '/shop',
      icon: ShoppingCart,
    },
    {
      label: 'Stores',
      desc: 'Explore approved local partner storefronts.',
      to: '/stores',
      icon: Store,
    },
    {
      label: t('nav.customers', 'Customers'),
      desc: t('nav.platformDesc.customers', 'Discover trusted local businesses near you.'),
      to: '/customers',
      icon: Users,
    },
    {
      label: t('nav.vendors', 'Vendors'),
      desc: t('nav.platformDesc.vendors', 'Bring your store online and manage orders easily.'),
      to: '/vendors',
      icon: Store,
    },
    {
      label: t('nav.riders', 'Riders'),
      desc: t('nav.platformDesc.riders', 'Flexible local delivery opportunities.'),
      to: '/riders',
      icon: Bike,
    },
    {
      label: t('nav.cities', 'Cities'),
      desc: t('nav.platformDesc.cities', 'Starting in Baramati, growing thoughtfully.'),
      to: '/cities',
      icon: MapPin,
    },
    {
      label: t('nav.pricing', 'Pricing'),
      desc: t('nav.platformDesc.pricing', 'Simple plans built for local shopkeepers.'),
      to: '/pricing',
      icon: Tag,
    },
  ];

  const isPlatformActive = [
    '/explore',
    '/marketplace',
    '/shop',
    '/stores',
    '/customers',
    '/vendors',
    '/riders',
    '/cities',
    '/pricing',
  ].includes(location.pathname);

  const primaryLinks = [
    { label: t('nav.home', 'Home'), to: '/' },
    { label: t('nav.about', 'About'), to: '/about' },
    { label: t('nav.help', 'Help'), to: '/help' },
    { label: t('nav.contact', 'Contact'), to: '/contact' },
  ];

  const handleHowItWorksClick = (to: string, e: React.MouseEvent) => {
    if (to === '/#how-it-works') {
      e.preventDefault();
      setPlatformOpen(false);
      setMobileOpen(false);
      if (location.pathname === '/') {
        document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        navigate('/');
        window.setTimeout(() => {
          document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 220);
      }
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-200 ${
        scrolled
          ? 'border-[#E6E6E1] bg-white/95 backdrop-blur-xl'
          : 'border-transparent bg-white/85 backdrop-blur-md'
      }`}
    >
      <a href="#main-content" className="skip-link">
        {t('common.skipToContent', 'Skip to main content')}
      </a>

      <nav aria-label={t('nav.mainNav', 'Main navigation')} className="container-custom">
        <div className="flex h-[74px] items-center justify-between gap-4">
          <Link to="/" aria-label="RivoCity Home" className="rounded-xl py-1">
            <RivoLogo />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-1 lg:flex">
            <Link
              to="/"
              className={`relative rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors ${
                location.pathname === '/' ? 'text-[#0D0D0D]' : 'text-[#5C5C66] hover:text-[#0D0D0D]'
              }`}
            >
              {t('nav.home', 'Home')}
              {location.pathname === '/' && (
                <motion.span
                  layoutId="nav-underline"
                  className="absolute inset-x-3.5 -bottom-0.5 h-[2px] rounded-full bg-[#2ECC71]"
                  transition={{ type: 'spring', stiffness: 450, damping: 36 }}
                />
              )}
            </Link>

            {/* Platform & Marketplace Dropdown */}
            <div ref={platformRef} className="relative">
              <button
                type="button"
                aria-expanded={platformOpen}
                aria-controls={platformMenuId}
                onClick={() => {
                  setPlatformOpen((open) => !open);
                  setAccountOpen(false);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors ${
                  isPlatformActive || platformOpen
                    ? 'text-[#0D0D0D]'
                    : 'text-[#5C5C66] hover:text-[#0D0D0D]'
                }`}
              >
                <span>{t('nav.platform', 'Platform')}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${platformOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence>
                {platformOpen && (
                  <motion.div
                    id={platformMenuId}
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute left-1/2 top-full mt-3 w-[560px] -translate-x-1/2 rounded-2xl border border-[#E6E6E1] bg-white p-3 shadow-[0_24px_60px_-24px_rgba(13,13,13,0.18)]"
                  >
                    <div className="grid grid-cols-2 gap-1">
                      {platformLinks.map((item) => {
                        const Icon = item.icon;
                        const active = location.pathname === item.to;
                        return (
                          <Link
                            key={item.to}
                            to={item.to}
                            onClick={(e) => handleHowItWorksClick(item.to, e)}
                            className={`flex items-start gap-3 rounded-xl p-3 transition-colors ${
                              active ? 'bg-[#FAF9F7] text-[#0D0D0D]' : 'hover:bg-[#FAF9F7]'
                            }`}
                          >
                            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2ECC71]/12 text-[#16864A]">
                              <Icon className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <span className="min-w-0">
                              <span className="block text-[13px] font-bold text-[#0D0D0D]">{item.label}</span>
                              <span className="mt-0.5 block text-[11px] leading-4 text-[#5C5C66]">
                                {item.desc}
                              </span>
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {primaryLinks.slice(1).map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors ${
                    active ? 'text-[#0D0D0D]' : 'text-[#5C5C66] hover:text-[#0D0D0D]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute inset-x-3.5 -bottom-0.5 h-[2px] rounded-full bg-[#2ECC71]"
                      transition={{ type: 'spring', stiffness: 450, damping: 36 }}
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right Controls: Language + Cart + Account */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <div className="relative flex items-center gap-1.5 rounded-full border border-[#E6E6E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0D0D0D] transition-colors hover:border-[#0D0D0D]/30">
              <Languages className="h-3.5 w-3.5 text-[#5C5C66]" aria-hidden="true" />
              <label className="sr-only" htmlFor="language-select-desktop">
                {t('nav.language', 'Language')}
              </label>
              <select
                id="language-select-desktop"
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="cursor-pointer bg-transparent pr-1 text-xs font-semibold outline-none"
                aria-label={t('nav.language', 'Language')}
              >
                {languageOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <Link
              to="/cart"
              aria-label={`Cart, ${cartCount} items`}
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#E6E6E1] bg-white text-[#0D0D0D] transition-colors hover:border-[#2ECC71]"
            >
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#2ECC71] px-1 text-[10px] font-extrabold text-[#0D0D0D]">
                  {cartCount}
                </span>
              )}
            </Link>

            {authLoading ? (
              <div className="h-9 w-24 animate-pulse rounded-full bg-[#F4F4F1]" aria-hidden="true" />
            ) : isAuthenticated && customer ? (
              <div ref={accountRef} className="relative">
                <button
                  type="button"
                  aria-expanded={accountOpen}
                  aria-controls={accountMenuId}
                  onClick={() => {
                    setAccountOpen((open) => !open);
                    setPlatformOpen(false);
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-[#E6E6E1] bg-white py-1 pl-1.5 pr-3 text-xs font-bold text-[#0D0D0D] transition-colors hover:border-[#2ECC71]"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0D0D0D] text-[11px] font-extrabold text-[#A8E63A]">
                    {getInitials(customer.customer_name, user?.email)}
                  </span>
                  <span className="max-w-[110px] truncate">{customer.customer_name.split(' ')[0]}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-[#5C5C66] transition-transform ${accountOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence>
                  {accountOpen && (
                    <motion.div
                      id={accountMenuId}
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute right-0 top-full mt-3 w-64 rounded-2xl border border-[#E6E6E1] bg-white p-2 shadow-[0_24px_60px_-24px_rgba(13,13,13,0.18)]"
                    >
                      <div className="border-b border-[#F0F0EB] px-3 py-2.5">
                        <p className="truncate text-sm font-bold text-[#0D0D0D]">{customer.customer_name}</p>
                        <p className="truncate text-xs text-[#5C5C66]">{customer.email || user?.email}</p>
                      </div>
                      <div className="py-1.5">
                        <Link
                          to="/account"
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#0D0D0D] hover:bg-[#FAF9F7]"
                        >
                          <User className="h-4 w-4 text-[#5C5C66]" aria-hidden="true" />
                          {t('common.myAccount', 'My account')}
                        </Link>
                        <Link
                          to="/account/addresses"
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#0D0D0D] hover:bg-[#FAF9F7]"
                        >
                          <MapPin className="h-4 w-4 text-[#5C5C66]" aria-hidden="true" />
                          Saved addresses
                        </Link>
                        <Link
                          to="/orders"
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#0D0D0D] hover:bg-[#FAF9F7]"
                        >
                          <Package className="h-4 w-4 text-[#5C5C66]" aria-hidden="true" />
                          {t('common.myOrders', 'My orders')}
                        </Link>
                        <Link
                          to="/shop"
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#0D0D0D] hover:bg-[#FAF9F7]"
                        >
                          <ShoppingBag className="h-4 w-4 text-[#5C5C66]" aria-hidden="true" />
                          Shop local
                        </Link>
                      </div>
                      <div className="border-t border-[#F0F0EB] pt-1.5">
                        <button
                          type="button"
                          onClick={handleSignOut}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          <LogOut className="h-4 w-4" aria-hidden="true" />
                          {t('common.signOut', 'Sign out')}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0D0D0D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#232326]"
              >
                <User className="h-3.5 w-3.5 text-[#A8E63A]" aria-hidden="true" />
                <span>{t('common.signIn', 'Sign in')}</span>
              </Link>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <Link
              to="/cart"
              aria-label={`Cart, ${cartCount} items`}
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#E6E6E1] bg-white text-[#0D0D0D]"
            >
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#2ECC71] px-1 text-[10px] font-extrabold text-[#0D0D0D]">
                  {cartCount}
                </span>
              )}
            </Link>
            <Link
              to={isAuthenticated ? '/account' : '/login'}
              aria-label={isAuthenticated ? t('common.myAccount', 'My account') : t('common.signIn', 'Sign in')}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6E6E1] bg-white text-[#0D0D0D]"
            >
              {isAuthenticated && customer ? (
                <span className="text-[11px] font-extrabold">
                  {getInitials(customer.customer_name, user?.email)}
                </span>
              ) : (
                <User className="h-4 w-4" aria-hidden="true" />
              )}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6E6E1] bg-white text-[#0D0D0D] hover:bg-[#FAF9F7]"
              aria-label={
                mobileOpen
                  ? t('nav.menuClose', 'Close navigation menu')
                  : t('nav.menuOpen', 'Open navigation menu')
              }
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="max-h-[calc(100vh-74px)] overflow-y-auto border-t border-[#E6E6E1] bg-white lg:hidden"
          >
            <div className="container-custom py-5">
              <div className="space-y-1">
                <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#5C5C66]">
                  {t('nav.platform', 'Platform')}
                </p>
                <Link
                  to="/"
                  className={`block rounded-xl px-3 py-2.5 text-sm font-semibold ${
                    location.pathname === '/' ? 'bg-[#FAF9F7] text-[#0D0D0D]' : 'text-[#5C5C66]'
                  }`}
                >
                  {t('nav.home', 'Home')}
                </Link>
                {platformLinks.map((item) => {
                  const Icon = item.icon;
                  const active = location.pathname === item.to;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={(e) => handleHowItWorksClick(item.to, e)}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                        active ? 'bg-[#FAF9F7] text-[#0D0D0D]' : 'text-[#5C5C66]'
                      }`}
                    >
                      <Icon className="h-4 w-4 text-[#2ECC71]" aria-hidden="true" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>

              <div className="mt-5 border-t border-[#F0F0EB] pt-4">
                <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#5C5C66]">
                  {t('footer.company', 'Company')}
                </p>
                <div className="grid grid-cols-2 gap-1">
                  {[
                    { label: t('nav.about', 'About'), to: '/about' },
                    { label: t('nav.help', 'Help'), to: '/help' },
                    { label: t('nav.contact', 'Contact'), to: '/contact' },
                    { label: t('nav.fashion', 'Fashion'), to: '/fashion' },
                    { label: t('nav.realEstate', 'Real Estate'), to: '/real-estate' },
                    { label: 'My orders', to: '/orders' },
                  ].map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="rounded-xl px-3 py-2 text-sm font-medium text-[#5C5C66] hover:bg-[#FAF9F7] hover:text-[#0D0D0D]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="mt-5 border-t border-[#F0F0EB] pt-4">
                <div className="flex items-center justify-between px-3">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0D0D0D]">
                    <Languages className="h-4 w-4 text-[#5C5C66]" aria-hidden="true" />
                    {t('nav.language', 'Language')}
                  </span>
                  <div className="flex gap-1">
                    {languageOptions.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setLanguage(opt.value)}
                        className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                          language === opt.value
                            ? 'bg-[#0D0D0D] text-[#A8E63A]'
                            : 'bg-[#F4F4F1] text-[#5C5C66]'
                        }`}
                      >
                        {opt.short}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-2 border-t border-[#F0F0EB] pt-4">
                {isAuthenticated && customer ? (
                  <>
                    <Link
                      to="/account"
                      className="flex items-center justify-center gap-2 rounded-full bg-[#0D0D0D] px-5 py-3 text-sm font-semibold text-white"
                    >
                      <User className="h-4 w-4 text-[#A8E63A]" aria-hidden="true" />
                      {t('common.myAccount', 'My account')}
                    </Link>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="rounded-full border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-semibold text-red-700"
                    >
                      {t('common.signOut', 'Sign out')}
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to="/login"
                      className="rounded-full bg-[#0D0D0D] px-4 py-3 text-center text-sm font-semibold text-white"
                    >
                      {t('common.signIn', 'Sign in')}
                    </Link>
                    <Link
                      to="/signup"
                      className="rounded-full border border-[#DCDCD6] bg-white px-4 py-3 text-center text-sm font-semibold text-[#0D0D0D]"
                    >
                      {t('common.createAccount', 'Create account')}
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
