import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Compass,
  LogOut,
  MapPin,
  Package,
  Trash2,
} from 'lucide-react';
import SEO from '../components/SEO';
import { Button } from '../components/Button';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

interface CustomerAddress {
  id: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  pin_code: string;
  landmark: string | null;
  address_type: string | null;
  is_default: boolean | null;
}

const Account: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { customer, user, refreshCustomer, signOut } = useAuth();

  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [phoneDraft, setPhoneDraft] = useState<string | null>(null);
  const name = nameDraft ?? customer?.customer_name ?? '';
  const phone = phoneDraft ?? customer?.phone ?? '';
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');

  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [loadingAddresses, setLoadingAddresses] = useState(Boolean(supabase && customer?.id));

  useEffect(() => {
    if (!supabase || !customer?.id) {
      return;
    }

    let active = true;
    const loadAddresses = async () => {
      const { data, error } = await supabase!
        .from('customer_addresses')
        .select('id, address_line1, address_line2, city, state, pin_code, landmark, address_type, is_default')
        .eq('customer_id', customer.id)
        .order('is_default', { ascending: false });

      if (!active) return;
      if (!error && data) {
        setAddresses(data as CustomerAddress[]);
      }
      setLoadingAddresses(false);
    };

    loadAddresses();
    return () => {
      active = false;
    };
  }, [customer?.id]);

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaveMessage('');
    setSaveError('');
    if (!supabase || !customer) return;

    const cleanName = name.trim();
    const cleanPhone = phone.replace(/\D/g, '');
    if (!cleanName) {
      setSaveError(t('auth.signup.errName', 'Please enter your full name.'));
      return;
    }
    if (cleanPhone.length !== 10) {
      setSaveError(t('auth.signup.errPhone', 'Please enter a valid 10-digit mobile number.'));
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from('customers')
        .update({
          customer_name: cleanName,
          phone: cleanPhone,
        })
        .eq('id', customer.id);

      if (error) throw error;
      await refreshCustomer();
      setNameDraft(null);
      setPhoneDraft(null);
      setSaveMessage(t('account.savedSuccess', 'Your profile details were updated.'));
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save profile changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="min-h-[calc(100vh-74px)] bg-[#FAF9F7] py-12 md:py-16">
      <SEO title={t('account.seoTitle', 'My Account — RivoCity')} canonical="/account" robots="noindex,nofollow" />

      <div className="container-custom max-w-5xl">
        {/* Header Band */}
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-[#0D0D0D] p-7 text-white sm:flex-row sm:items-center sm:p-10">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2ECC71]/15 px-3 py-1 text-[11px] font-bold text-[#A8E63A]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {t('account.verifiedBadge', 'Verified RivoCity Customer')}
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              {t('account.greeting', 'Hello')}, {customer?.customer_name?.split(' ')[0] || 'Customer'}.
            </h1>
            <p className="mt-2 max-w-xl text-sm text-neutral-400">
              {t(
                'account.subtitle',
                'Manage your shared customer profile used on both the RivoCity website and Android app.',
              )}
            </p>
          </div>
          <Button
            variant="outline"
            onClick={handleLogout}
            className="border-white/20 bg-white/5 text-white hover:border-white/40 hover:bg-white/10"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {t('common.signOut', 'Sign out')}
          </Button>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Profile Form */}
          <section className="rounded-3xl border border-[#E6E6E1] bg-white p-6 sm:p-8 lg:col-span-7">
            <h2 className="text-lg font-extrabold text-[#0D0D0D]">
              {t('account.profileTitle', 'Personal details')}
            </h2>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div>
                <label htmlFor="acc-name" className="mb-1.5 block text-xs font-bold text-[#0D0D0D]">
                  {t('auth.signup.name', 'Full name')}
                </label>
                <input
                  id="acc-name"
                  type="text"
                  value={name}
                  onChange={(e) => setNameDraft(e.target.value)}
                  className="w-full rounded-xl border border-[#DCDCD6] bg-white px-4 py-3 text-sm outline-none focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/12"
                />
              </div>

              <div>
                <label htmlFor="acc-email" className="mb-1.5 block text-xs font-bold text-[#0D0D0D]">
                  {t('auth.login.email', 'Email address')}
                </label>
                <input
                  id="acc-email"
                  type="email"
                  disabled
                  value={customer?.email || user?.email || ''}
                  className="w-full cursor-not-allowed rounded-xl border border-[#E6E6E1] bg-[#FAF9F7] px-4 py-3 text-sm text-[#5C5C66]"
                />
              </div>

              <div>
                <label htmlFor="acc-phone" className="mb-1.5 block text-xs font-bold text-[#0D0D0D]">
                  {t('auth.signup.phone', '10-digit mobile number')}
                </label>
                <input
                  id="acc-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhoneDraft(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  className="w-full rounded-xl border border-[#DCDCD6] bg-white px-4 py-3 text-sm outline-none focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/12"
                />
              </div>

              {saveMessage && (
                <p className="flex items-center gap-2 rounded-xl border border-[#2ECC71]/30 bg-[#2ECC71]/10 px-3.5 py-2.5 text-xs font-semibold text-[#16864A]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {saveMessage}
                </p>
              )}
              {saveError && (
                <p
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {saveError}
                </p>
              )}

              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? t('common.saving', 'Saving…') : t('common.save', 'Save changes')}
              </Button>
            </form>
          </section>

          {/* Actions & Addresses */}
          <div className="space-y-6 lg:col-span-5">
            <section className="rounded-3xl border border-[#E6E6E1] bg-white p-6">
              <h2 className="text-lg font-extrabold text-[#0D0D0D]">
                {t('account.actionsTitle', 'Account actions')}
              </h2>
              <div className="mt-4 space-y-2">
                <Link
                  to="/account/orders"
                  className="flex items-center justify-between rounded-xl border border-[#E6E6E1] bg-[#FAF9F7] px-4 py-3 text-sm font-semibold text-[#0D0D0D] transition-colors hover:border-[#2ECC71]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Package className="h-4 w-4 text-[#16864A]" aria-hidden="true" />
                    {t('account.viewOrders', 'View my orders')}
                  </span>
                </Link>
                <Link
                  to="/account/addresses"
                  className="flex items-center justify-between rounded-xl border border-[#E6E6E1] bg-[#FAF9F7] px-4 py-3 text-sm font-semibold text-[#0D0D0D] transition-colors hover:border-[#2ECC71]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <MapPin className="h-4 w-4 text-[#16864A]" aria-hidden="true" />
                    Saved addresses
                  </span>
                </Link>
                <Link
                  to="/shop"
                  className="flex items-center justify-between rounded-xl border border-[#E6E6E1] bg-[#FAF9F7] px-4 py-3 text-sm font-semibold text-[#0D0D0D] transition-colors hover:border-[#2ECC71]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Compass className="h-4 w-4 text-[#16864A]" aria-hidden="true" />
                    Shop local
                  </span>
                </Link>
                <Link
                  to="/explore"
                  className="flex items-center justify-between rounded-xl border border-[#E6E6E1] bg-[#FAF9F7] px-4 py-3 text-sm font-semibold text-[#0D0D0D] transition-colors hover:border-[#2ECC71]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Compass className="h-4 w-4 text-[#16864A]" aria-hidden="true" />
                    {t('account.exploreStores', 'Explore your city')}
                  </span>
                </Link>
                <Link
                  to="/delete-account?type=customer"
                  className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50/70 px-4 py-3 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    {t('account.deleteAccount', 'Delete account')}
                  </span>
                </Link>
              </div>
            </section>

            <section className="rounded-3xl border border-[#E6E6E1] bg-white p-6">
              <h2 className="text-lg font-extrabold text-[#0D0D0D]">
                {t('account.addressesTitle', 'Saved delivery addresses')}
              </h2>
              {loadingAddresses ? (
                <div className="mt-4 h-20 animate-pulse rounded-xl bg-[#F4F4F1]" />
              ) : addresses.length === 0 ? (
                <p className="mt-3 text-xs leading-6 text-[#5C5C66]">
                  {t(
                    'account.noAddresses',
                    'No saved delivery addresses yet. Add one when you place your first order in the RivoCity Customer app.',
                  )}
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {addresses.map((addr) => (
                    <li
                      key={addr.id}
                      className="rounded-2xl border border-[#E6E6E1] bg-[#FAF9F7] p-4 text-xs leading-5"
                    >
                      <div className="mb-1 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#0D0D0D]">
                          <MapPin className="h-3.5 w-3.5 text-[#2ECC71]" aria-hidden="true" />
                          {addr.address_type || 'Address'}
                        </span>
                        {addr.is_default && (
                          <span className="rounded-full bg-[#2ECC71]/15 px-2 py-0.5 text-[10px] font-bold text-[#16864A]">
                            {t('account.defaultBadge', 'Default')}
                          </span>
                        )}
                      </div>
                      <p className="text-[#0D0D0D]">
                        {addr.address_line1}
                        {addr.address_line2 ? `, ${addr.address_line2}` : ''}
                      </p>
                      {addr.landmark && <p className="text-[#5C5C66]">{addr.landmark}</p>}
                      <p className="text-[#5C5C66]">
                        {addr.city}, {addr.state} — {addr.pin_code}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Account;
