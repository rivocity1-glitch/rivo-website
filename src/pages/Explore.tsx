import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Compass,
  Info,
  MapPin,
  Store,
  User,
} from 'lucide-react';
import SEO from '../components/SEO';
import { Button } from '../components/Button';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface PublicStore {
  id: string;
  shop_name: string;
  status: string;
  avatar_url: string | null;
}

interface PublicCategory {
  id: string;
  name: string;
  parent_id: string | null;
  slug?: string;
}

const CITIES = [
  { id: 'baramati', label: 'Baramati', active: true },
  { id: 'pune', label: 'Pune', active: false },
  { id: 'satara', label: 'Satara', active: false },
  { id: 'solapur', label: 'Solapur', active: false },
  { id: 'kolhapur', label: 'Kolhapur', active: false },
];

/**
 * Fallback structural categories used only when Supabase env vars are absent.
 * Never invents store counts, prices, ratings, or availability claims.
 */
const STRUCTURAL_CATEGORIES = [
  { id: 'grocery', name: 'Grocery & Staples', hasLiveItems: true },
  { id: 'dairy', name: 'Dairy, Eggs & Bakery', hasLiveItems: true },
  { id: 'snacks', name: 'Snacks & Packaged Foods', hasLiveItems: true },
  { id: 'beauty', name: 'Beauty & Personal Care', hasLiveItems: true },
  { id: 'stationery', name: 'Books, Stationery & Office', hasLiveItems: true },
  { id: 'home', name: 'Home & Living', hasLiveItems: true },
  { id: 'household', name: 'Household & Cleaning', hasLiveItems: true },
  { id: 'pharmacy', name: 'Health, Wellness & Pharmacy', hasLiveItems: false },
  { id: 'fashion', name: 'Fashion & Footwear', hasLiveItems: false },
  { id: 'electronics', name: 'Electronics & Appliances', hasLiveItems: false },
  { id: 'pet', name: 'Pet Supplies', hasLiveItems: false },
];

const Explore: React.FC = () => {
  const { t } = useLanguage();
  const { isAuthenticated } = useAuth();

  const [selectedCity, setSelectedCity] = useState('baramati');
  const [filter, setFilter] = useState<'all' | 'active' | 'planned'>('all');
  const [stores, setStores] = useState<PublicStore[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string; hasLiveItems: boolean }[]>(
    STRUCTURAL_CATEGORIES,
  );
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [error, setError] = useState<string>('');

  const cityObj = CITIES.find((c) => c.id === selectedCity) || CITIES[0];

  useEffect(() => {
    if (!supabase) {
      return;
    }

    let active = true;

    const loadPublicDiscovery = async () => {
      setError('');
      try {
        const [storesRes, catRes, activeProdRes] = await Promise.all([
          supabase!.rpc('get_customer_stores'),
          supabase!
            .from('product_categories')
            .select('id, name, parent_id, slug')
            .eq('status', 'active')
            .order('display_order', { ascending: true }),
          // Only read category_id of publicly readable active products to determine which root categories are live.
          // Does NOT dump a product catalogue or prices onto the public website.
          supabase!.from('products').select('category_id').eq('status', 'active').limit(1000),
        ]);

        if (!active) return;

        if (storesRes.error) {
          throw new Error(storesRes.error.message);
        }

        const safeStores = ((storesRes.data || []) as PublicStore[]).filter(
          (s) => s.status === 'approved',
        );
        setStores(safeStores);

        if (!catRes.error && catRes.data) {
          const allCats = catRes.data as PublicCategory[];
          const byId = new Map(allCats.map((c) => [c.id, c]));
          const activeRootIds = new Set<string>();

          if (!activeProdRes.error && activeProdRes.data) {
            for (const row of activeProdRes.data as { category_id: string | null }[]) {
              if (!row.category_id) continue;
              const node = byId.get(row.category_id);
              if (!node) continue;
              activeRootIds.add(node.parent_id || node.id);
            }
          }

          const roots = allCats
            .filter((c) => !c.parent_id)
            .map((c) => ({
              id: c.id,
              name: c.name,
              hasLiveItems: activeRootIds.has(c.id),
            }));

          if (roots.length > 0) {
            setCategories(roots);
          }
        }
      } catch (err) {
        if (!active) return;
        console.error('Public city discovery failed:', err);
        setError(t('explore.noStoresError', 'Unable to load participating stores right now. Please try again.'));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadPublicDiscovery();
    return () => {
      active = false;
    };
  }, [t]);

  const filteredCategories = useMemo(() => {
    if (filter === 'active') return categories.filter((c) => c.hasLiveItems);
    if (filter === 'planned') return categories.filter((c) => !c.hasLiveItems);
    return categories;
  }, [categories, filter]);

  return (
    <div className="min-h-screen bg-white text-[#0D0D0D]">
      <SEO
        title={t('explore.seoTitle', 'Explore Your City — RivoCity')}
        description={t(
          'explore.subtitle',
          'Choose a city to see active local categories and participating stores on RivoCity.',
        )}
        canonical="/explore"
      />

      {/* Hero */}
      <section className="border-b border-[#E6E6E1] bg-[#FAF9F7] py-16 md:py-24">
        <div className="container-custom">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#16864A]">
              <Compass className="h-4 w-4" aria-hidden="true" />
              {t('explore.eyebrow', 'City Discovery')}
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-[-0.04em] sm:text-6xl">
              {t('explore.title', 'Explore your city.')}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-[#5C5C66] sm:text-lg">
              {t(
                'explore.subtitle',
                'Choose a city to see active local categories and participating stores on RivoCity. Full cart and checkout currently live in the RivoCity Customer Android app.',
              )}
            </p>
          </div>

          {/* City Selector */}
          <div className="mt-10">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[#5C5C66]">
              {t('explore.cityLabel', 'Selected city')}
            </p>
            <div className="flex flex-wrap gap-2" role="group" aria-label={t('explore.cityLabel', 'Selected city')}>
              {CITIES.map((city) => {
                const selected = city.id === selectedCity;
                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => setSelectedCity(city.id)}
                    aria-pressed={selected}
                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                      selected
                        ? 'border-[#0D0D0D] bg-[#0D0D0D] text-white'
                        : 'border-[#DCDCD6] bg-white text-[#0D0D0D] hover:border-[#2ECC71]'
                    }`}
                  >
                    <MapPin
                      className={`h-3.5 w-3.5 ${
                        selected ? 'text-[#A8E63A]' : city.active ? 'text-[#2ECC71]' : 'text-[#9A9AA2]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{city.label}</span>
                    {!city.active && (
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider ${
                          selected ? 'text-neutral-300' : 'text-[#5C5C66]'
                        }`}
                      >
                        · {t('common.roadmap', 'Roadmap')}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Participating Stores */}
      <section className="border-b border-[#E6E6E1] py-16 md:py-20">
        <div className="container-custom">
          {!cityObj.active ? (
            <div className="rounded-3xl border border-[#E6E6E1] bg-[#FAF9F7] p-8 md:p-12">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#5C5C66]">
                {t('common.roadmap', 'Roadmap')}
              </p>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {t('explore.cityUpcomingTitle', '{city} is on the RivoCity roadmap.', {
                  city: cityObj.label,
                })}
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-[#5C5C66]">
                {t(
                  'explore.cityUpcomingBody',
                  'We are not yet live in {city}. Express your interest on the Cities page so we know where to expand next.',
                  { city: cityObj.label },
                )}
              </p>
              <div className="mt-6">
                <Link to="/cities">
                  <Button variant="dark">
                    {t('explore.requestCityCta', 'Request this city')}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
                    {t('explore.storesTitle', 'Participating local businesses')}
                  </h2>
                  <p className="mt-2 text-sm text-[#5C5C66]">
                    {t(
                      'explore.storesSubtitle',
                      'Approved stores currently visible through RivoCity’s public discovery directory.',
                    )}
                  </p>
                </div>
                {!isAuthenticated && (
                  <Link
                    to="/login?redirect=%2Fexplore"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#16864A] hover:underline"
                  >
                    <User className="h-4 w-4" aria-hidden="true" />
                    {t('explore.signInPrompt', 'Already a customer? Sign in with your app account')}
                  </Link>
                )}
              </div>

              <div className="mt-10">
                {!isSupabaseConfigured ? (
                  <div className="flex items-start gap-3 rounded-2xl border border-[#E6E6E1] bg-[#FAF9F7] p-6 text-sm text-[#5C5C66]">
                    <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#16864A]" aria-hidden="true" />
                    <p>
                      {t(
                        'explore.noStoresConfigured',
                        'Connect Supabase environment variables to view live participating stores from the backend.',
                      )}
                    </p>
                  </div>
                ) : loading ? (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {[1, 2].map((i) => (
                      <div key={i} className="h-28 animate-pulse rounded-2xl bg-[#F4F4F1]" />
                    ))}
                  </div>
                ) : error ? (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
                  >
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                    <p>{error}</p>
                  </div>
                ) : stores.length === 0 ? (
                  <p className="rounded-2xl border border-[#E6E6E1] bg-[#FAF9F7] p-6 text-sm text-[#5C5C66]">
                    {t('explore.noStoresEmpty', 'No approved stores are listed for this city yet.')}
                  </p>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {stores.map((store) => (
                      <div
                        key={store.id}
                        className="flex items-center gap-4 rounded-2xl border border-[#E6E6E1] bg-white p-5 transition-colors hover:border-[#2ECC71]"
                      >
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E6E6E1] bg-[#FAF9F7]">
                          {store.avatar_url ? (
                            <img
                              src={store.avatar_url}
                              alt={store.shop_name}
                              className="h-full w-full object-cover"
                              loading="lazy"
                            />
                          ) : (
                            <Store className="h-6 w-6 text-[#16864A]" aria-hidden="true" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate text-base font-extrabold text-[#0D0D0D]">
                            {store.shop_name}
                          </h3>
                          <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#16864A]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#2ECC71]" aria-hidden="true" />
                            {t('explore.approvedStore', 'Approved local store')}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#5C5C66]">{t('common.baramati', 'Baramati')}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Honest Categories Directory */}
      <section className="border-b border-[#E6E6E1] bg-[#FAF9F7] py-16 md:py-20">
        <div className="container-custom">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
                {t('explore.categoriesTitle', 'Categories across RivoCity')}
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#5C5C66]">
                {t(
                  'explore.categoriesSubtitle',
                  'Showing live catalogue categories alongside categories planned as more local businesses join.',
                )}
              </p>
            </div>

            <div className="inline-flex rounded-full border border-[#E6E6E1] bg-white p-1">
              {(
                [
                  ['all', t('explore.filterAll', 'All')],
                  ['active', t('explore.filterActive', 'With active items')],
                  ['planned', t('explore.filterPlanned', 'Growing')],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  aria-pressed={filter === key}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    filter === key
                      ? 'bg-[#0D0D0D] text-white'
                      : 'text-[#5C5C66] hover:text-[#0D0D0D]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCategories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-[#E6E6E1] bg-white px-5 py-4"
              >
                <span className="text-sm font-bold text-[#0D0D0D]">{cat.name}</span>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    cat.hasLiveItems
                      ? 'bg-[#2ECC71]/15 text-[#16864A]'
                      : 'bg-[#F4F4F1] text-[#5C5C66]'
                  }`}
                >
                  {cat.hasLiveItems
                    ? t('common.available', 'Active')
                    : t('common.expanding', 'Future possibility')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Honest Web vs Android App Shopping Entry */}
      <section className="py-16 md:py-20">
        <div className="container-custom">
          <div className="rounded-3xl border border-[#E6E6E1] bg-white p-8 md:p-10">
            <h2 className="text-xl font-extrabold tracking-tight text-[#0D0D0D]">
              {t('explore.appNoticeTitle', 'How shopping works right now')}
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-[#5C5C66]">
              {t(
                'explore.appNoticeBody',
                'This website introduces RivoCity and lets you manage your shared customer account and discover participating stores. Cart, address selection and Cash on Delivery checkout are completed inside the RivoCity Customer Android app.',
              )}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to={isAuthenticated ? '/account' : '/login?redirect=%2Faccount'}>
                <Button variant="primary">
                  {isAuthenticated
                    ? t('common.myAccount', 'My account')
                    : t('common.signIn', 'Sign in')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link to="/vendors">
                <Button variant="outline">{t('common.becomePartner', 'Partner with RivoCity')}</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Explore;
