import React, { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowRight, CheckCircle2, Clock3, Mail, Shield, UserRound } from 'lucide-react';
import SEO from '../components/SEO';
import { Button } from '../components/Button';
import { useLanguage } from '../i18n/LanguageContext';
import { SUPABASE_ANON_KEY, SUPABASE_URL, SUPPORT_EMAIL } from '../lib/supabase';

type AccountType = 'auto' | 'customer' | 'rider' | 'vendor';
type Stage = 'email' | 'otp' | 'submitted';

const validType = (value: string | null): value is AccountType =>
  value === 'auto' || value === 'customer' || value === 'rider' || value === 'vendor';

const DeleteAccount: React.FC = () => {
  const { t } = useLanguage();
  const initialParam =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('type') : null;
  const initialType: AccountType = validType(initialParam) ? initialParam : 'auto';

  const [accountType, setAccountType] = useState<AccountType>(initialType);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [stage, setStage] = useState<Stage>('email');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [request, setRequest] = useState<{
    id: string;
    account_type: string;
    target_completion_at: string;
    acknowledgement_email_sent: boolean;
  } | null>(null);

  const policy = useMemo(() => {
    if (accountType === 'auto')
      return {
        title: 'Timing depends on account type',
        detail:
          'We detect your account after email verification: customers are normally processed within 24 hours; riders and vendors within 1–2 days.',
      };
    if (accountType === 'customer')
      return {
        title: 'Within 24 hours',
        detail: 'Customer account requests are normally completed within 24 hours.',
      };
    if (accountType === 'rider')
      return {
        title: 'Within 1–2 days',
        detail:
          'Rider requests may take 1–2 days while pending earnings, settlements and verification checks are reviewed.',
      };
    return {
      title: 'Within 1–2 days',
      detail:
        'Vendor requests may take 1–2 days while pending payments and settlements are reconciled.',
    };
  }, [accountType]);

  const requestOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      setError(`The account deletion service is temporarily unavailable. Please contact ${SUPPORT_EMAIL}.`);
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(`${SUPABASE_URL}/auth/v1/otp`, {
        method: 'POST',
        headers: { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), create_user: false }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          payload.msg ||
            payload.message ||
            payload.error_description ||
            'Could not send a verification code. Check the email linked to your RivoCity account.',
        );
      }
      setStage('otp');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not send the verification code.');
    } finally {
      setBusy(false);
    }
  };

  const submitRequest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      setError(`The account deletion service is temporarily unavailable. Please contact ${SUPPORT_EMAIL}.`);
      return;
    }
    if (!/^\d{6}$/.test(otp.trim())) {
      setError('Enter the 6-digit verification code sent to your email.');
      return;
    }
    setBusy(true);
    try {
      const verifyResponse = await fetch(`${SUPABASE_URL}/auth/v1/verify`, {
        method: 'POST',
        headers: { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), token: otp.trim(), type: 'email' }),
      });
      const session = await verifyResponse.json().catch(() => ({}));
      if (!verifyResponse.ok || !session.access_token) {
        throw new Error(
          session.msg || session.message || session.error_description || 'The verification code is invalid or expired.',
        );
      }
      const response = await fetch(`${SUPABASE_URL}/functions/v1/request-account-deletion`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ account_type: accountType, source: 'website' }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.success) {
        throw new Error(payload.error || 'Could not submit your deletion request.');
      }
      setRequest({
        ...payload.request,
        acknowledgement_email_sent: Boolean(payload.acknowledgement_email_sent),
      });
      setOtp('');
      setStage('submitted');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not submit your deletion request.');
    } finally {
      setBusy(false);
    }
  };

  const changeType = (value: AccountType) => {
    setAccountType(value);
    setStage('email');
    setOtp('');
    setError('');
    setRequest(null);
  };

  return (
    <div className="min-h-screen bg-white text-[#0D0D0D]">
      <SEO
        title={t('delete.seoTitle', 'Delete Account — RivoCity')}
        description={t(
          'delete.subtitle',
          'Submit a verified deletion request for your customer, rider or vendor account using your registered email address.',
        )}
        canonical="/delete-account"
      />

      <section className="border-b border-[#E6E6E1] bg-[#FAF9F7] py-16 md:py-20">
        <div className="container-custom max-w-5xl">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#16864A]">
            {t('delete.eyebrow', 'Account & Privacy')}
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-[-0.04em] sm:text-5xl">
            {t('delete.title', 'Delete your RivoCity account.')}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-[#5C5C66]">
            {t(
              'delete.subtitle',
              'Submit a verified deletion request for your customer, rider or vendor account using your registered email address.',
            )}
          </p>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="container-custom grid max-w-5xl grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[#E6E6E1] bg-[#FAF9F7] p-6 sm:p-8">
              <div className="mb-7 flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#2ECC71]/15 text-[#16864A]">
                  <UserRound className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-xl font-extrabold tracking-tight">
                    {stage === 'submitted' ? 'Request submitted' : 'Request account deletion'}
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-[#5C5C66]">
                    Ownership is verified using a one-time code sent to your account email.
                  </p>
                </div>
              </div>

              {stage === 'submitted' && request ? (
                <div className="space-y-5">
                  <div className="flex items-start gap-3 rounded-2xl border border-[#2ECC71]/30 bg-[#2ECC71]/10 p-5 text-sm">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#16864A]" aria-hidden="true" />
                    <div>
                      <strong>We received your request.</strong>
                      <p className="mt-1 text-xs leading-5 text-[#0D0D0D]/80">
                        {request.acknowledgement_email_sent
                          ? `An acknowledgement email has been sent to ${email}.`
                          : `Your request is recorded. The acknowledgement email could not be sent; contact ${SUPPORT_EMAIL} if you need confirmation.`}{' '}
                        We will send a separate email only after deletion is completed.
                      </p>
                    </div>
                  </div>
                  <div className="space-y-1.5 rounded-2xl border border-[#E6E6E1] bg-white p-4 text-xs">
                    <p>
                      <strong>Account type:</strong> {request.account_type}
                    </p>
                    <p>
                      <strong>Request reference:</strong> {request.id}
                    </p>
                    <p>
                      <strong>Expected completion:</strong>{' '}
                      {new Date(request.target_completion_at).toLocaleString()}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setStage('email');
                      setRequest(null);
                      setOtp('');
                    }}
                    className="text-xs font-bold text-[#16864A] hover:underline"
                  >
                    Submit another request
                  </button>
                </div>
              ) : stage === 'email' ? (
                <form onSubmit={requestOtp} className="space-y-4">
                  <div>
                    <label htmlFor="accountType" className="mb-1.5 block text-xs font-bold">
                      Account type
                    </label>
                    <select
                      id="accountType"
                      value={accountType}
                      onChange={(e) => changeType(e.target.value as AccountType)}
                      className="w-full rounded-xl border border-[#DCDCD6] bg-white px-4 py-3 text-sm outline-none focus:border-[#2ECC71]"
                    >
                      <option value="auto">Detect automatically</option>
                      <option value="customer">Customer</option>
                      <option value="rider">Rider</option>
                      <option value="vendor">Vendor / Store</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="delete-email" className="mb-1.5 block text-xs font-bold">
                      Email registered to your account
                    </label>
                    <input
                      id="delete-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[#DCDCD6] bg-white px-4 py-3 text-sm outline-none focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/12"
                    />
                  </div>
                  <div className="rounded-2xl border border-[#E6E6E1] bg-white p-4 text-xs leading-5">
                    <p className="flex items-center gap-2 font-bold text-[#0D0D0D]">
                      <Clock3 className="h-4 w-4 text-[#16864A]" aria-hidden="true" />
                      {policy.title}
                    </p>
                    <p className="mt-1 text-[#5C5C66]">{policy.detail}</p>
                  </div>
                  <Button type="submit" variant="primary" size="lg" disabled={busy} className="w-full">
                    {busy ? 'Sending code…' : 'Verify account email'}
                    {!busy && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                  </Button>
                </form>
              ) : (
                <form onSubmit={submitRequest} className="space-y-4">
                  <p className="rounded-2xl border border-[#E6E6E1] bg-white p-4 text-xs leading-5 text-[#5C5C66]">
                    A 6-digit code was sent to <strong className="text-[#0D0D0D]">{email}</strong>. Enter it to confirm ownership.
                  </p>
                  <div>
                    <label htmlFor="delete-otp" className="mb-1.5 block text-xs font-bold">
                      Email verification code
                    </label>
                    <input
                      id="delete-otp"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      required
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="000000"
                      className="w-full rounded-xl border border-[#DCDCD6] bg-white px-4 py-3 text-center text-xl font-extrabold tracking-[0.45em] outline-none focus:border-[#2ECC71]"
                    />
                  </div>
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">
                    Submitting this request does not delete your account immediately. It will be reviewed within the stated timeframe subject to pending settlements and checks.
                  </div>
                  <Button type="submit" variant="primary" size="lg" disabled={busy} className="w-full">
                    {busy ? 'Submitting…' : 'Confirm deletion request'}
                    {!busy && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                  </Button>
                  <button
                    type="button"
                    onClick={() => {
                      setStage('email');
                      setOtp('');
                      setError('');
                    }}
                    className="w-full text-xs font-semibold text-[#5C5C66] hover:text-[#0D0D0D]"
                  >
                    Use a different email
                  </button>
                </form>
              )}

              {error && (
                <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  {error}
                </p>
              )}
            </div>
          </div>

          <aside className="space-y-5 lg:col-span-5">
            <div className="rounded-3xl border border-[#E6E6E1] bg-white p-7">
              <Shield className="h-6 w-6 text-[#16864A]" aria-hidden="true" />
              <h2 className="mt-4 text-lg font-extrabold">What happens next?</h2>
              <ul className="mt-4 space-y-3 text-xs leading-6 text-[#5C5C66]">
                <li>• Ownership is verified with a one-time email code.</li>
                <li>• Customers: normally completed within 24 hours.</li>
                <li>• Riders and vendors: normally completed within 1–2 days while pending settlements and checks are reviewed.</li>
                <li>• Required accounting, security and transaction records may be retained per law.</li>
              </ul>
            </div>
            <div className="rounded-3xl border border-[#E6E6E1] bg-[#FAF9F7] p-7">
              <Mail className="h-6 w-6 text-[#16864A]" aria-hidden="true" />
              <h2 className="mt-4 text-lg font-extrabold">Need help?</h2>
              <p className="mt-2 text-xs leading-6 text-[#5C5C66]">
                If you cannot access your registered email or have a settlement question, contact RivoCity Support.
              </p>
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="mt-3 inline-block text-sm font-bold text-[#16864A] hover:underline"
              >
                {SUPPORT_EMAIL}
              </a>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};

export default DeleteAccount;
