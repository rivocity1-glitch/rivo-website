import React, { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Clock3, Mail, Shield, UserRound } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

const SUPPORT_EMAIL = 'support@rivocity.com';
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

type AccountType = 'auto' | 'customer' | 'rider' | 'vendor';
type Stage = 'email' | 'otp' | 'submitted';

const validType = (value: string | null): value is AccountType =>
  value === 'auto' || value === 'customer' || value === 'rider' || value === 'vendor';

const DeleteAccount: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialType = validType(searchParams.get('type')) ? searchParams.get('type') as AccountType : 'auto';
  const [accountType, setAccountType] = useState<AccountType>(initialType);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [stage, setStage] = useState<Stage>('email');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [request, setRequest] = useState<{ id: string; account_type: string; target_completion_at: string; acknowledgement_email_sent: boolean } | null>(null);

  const policy = useMemo(() => {
    if (accountType === 'auto') return { title: 'Timing depends on account type', detail: 'We will detect your account after email verification: customers are normally processed within 24 hours; riders and vendors within 1–2 days.' };
    if (accountType === 'customer') return { title: 'Within 24 hours', detail: 'Customer account requests are normally completed within 24 hours.' };
    if (accountType === 'rider') return { title: 'Within 1–2 days', detail: 'Rider requests may take 1–2 days while pending earnings, settlements and verification checks are reviewed.' };
    return { title: 'Within 1–2 days', detail: 'Vendor requests may take 1–2 days while pending payments and settlements are reconciled.' };
  }, [accountType]);

  const requestOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      setError('The account deletion service is temporarily unavailable. Please contact support@rivocity.com.');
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
      if (!response.ok) throw new Error(payload.msg || payload.message || payload.error_description || 'Could not send a verification code. Check the email linked to your RivoCity account.');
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
      setError('The account deletion service is temporarily unavailable. Please contact support@rivocity.com.');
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
        throw new Error(session.msg || session.message || session.error_description || 'The verification code is invalid or expired.');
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
      if (!response.ok || !payload.success) throw new Error(payload.error || 'Could not submit your deletion request.');
      setRequest({ ...payload.request, acknowledgement_email_sent: !!payload.acknowledgement_email_sent });
      setStage('submitted');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not submit your deletion request.');
    } finally {
      setBusy(false);
    }
  };

  const changeType = (value: AccountType) => {
    setAccountType(value);
    setSearchParams(value === 'customer' ? {} : { type: value });
    setStage('email');
    setOtp('');
    setError('');
    setRequest(null);
  };

  return (
    <div className="min-h-screen bg-white text-brand-black selection:bg-brand-primary selection:text-brand-black">
      <section className="relative overflow-hidden border-b border-neutral-100 pt-16 pb-16 md:pt-24 md:pb-24">
        <div className="absolute inset-x-0 top-0 -z-0 h-72 bg-gradient-to-b from-[#2ECC71]/10 via-[#2ECC71]/[0.03] to-transparent" />
        <div className="container-custom relative z-10 mx-auto max-w-5xl px-5 text-center">
          <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-[#2ECC71]/20 bg-[#2ECC71]/10 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-brand-primary">
            Account & Privacy
          </div>
          <motion.h1 initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="text-4xl font-black tracking-tight sm:text-6xl">
            Delete your RivoCity account
          </motion.h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-brand-gray-muted sm:text-lg">
            Submit a secure deletion request for your customer, rider or vendor account. We verify ownership using the email address registered to your account.
          </p>
        </div>
      </section>

      <section className="py-12 md:py-20">
        <div className="container-custom mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-neutral-200 bg-[#FAF9FA] p-6 shadow-sm sm:p-8">
              <div className="mb-8 flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#2ECC71]/10 text-brand-primary"><UserRound className="h-6 w-6" /></div>
                <div>
                  <h2 className="text-2xl font-black tracking-tight">{stage === 'submitted' ? 'Request submitted' : 'Request account deletion'}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-brand-gray-muted">Your request is linked to your signed-in RivoCity account.</p>
                </div>
              </div>

              {stage === 'submitted' && request ? (
                <div className="space-y-5">
                  <div className="flex items-start gap-3 rounded-2xl border border-[#2ECC71]/20 bg-[#2ECC71]/10 p-5 text-sm">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-primary" />
                    <div><strong>We received your request.</strong><p className="mt-1">{request.acknowledgement_email_sent ? `An acknowledgement email has been sent to ${email}.` : `Your request is recorded. The acknowledgement email could not be sent; contact ${SUPPORT_EMAIL} if you need confirmation.`} We will send a separate email only after deletion is completed.</p></div>
                  </div>
                  <div className="rounded-2xl border border-neutral-200 bg-white p-4 text-sm">
                    <p><strong>Account type:</strong> {request.account_type}</p><p className="mt-2"><strong>Request reference:</strong> {request.id}</p>
                    <p className="mt-2"><strong>Expected completion:</strong> {new Date(request.target_completion_at).toLocaleString()}</p>
                  </div>
                  <button type="button" onClick={() => { setStage('email'); setRequest(null); setOtp(''); }} className="text-sm font-bold text-brand-primary hover:underline">Submit another request</button>
                </div>
              ) : stage === 'email' ? (
                <form onSubmit={requestOtp} className="space-y-5">
                  <div>
                    <label htmlFor="accountType" className="mb-2 block text-sm font-bold">Account type</label>
                    <select id="accountType" value={accountType} onChange={e => changeType(e.target.value as AccountType)} className="w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3.5 text-sm outline-none focus:border-[#2ECC71]">
                      <option value="auto">Detect automatically</option><option value="customer">Customer</option><option value="rider">Rider</option><option value="vendor">Vendor / Store</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="email" className="mb-2 block text-sm font-bold">Email registered to your account</label>
                    <input id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" className="w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3.5 text-sm outline-none focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/10" />
                  </div>
                  <div className="rounded-2xl border border-neutral-200 bg-white p-4 text-sm"><div className="flex items-center gap-2 font-bold"><Clock3 className="h-4 w-4 text-brand-primary" />{policy.title}</div><p className="mt-1 text-brand-gray-muted">{policy.detail}</p></div>
                  <button disabled={busy} type="submit" className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2ECC71] px-6 py-4 text-base font-bold text-black disabled:opacity-60">{busy ? 'Sending code…' : 'Verify account email'}<ArrowRight className="h-5 w-5" /></button>
                </form>
              ) : (
                <form onSubmit={submitRequest} className="space-y-5">
                  <div className="rounded-2xl border border-neutral-200 bg-white p-4 text-sm"><p>A 6-digit code was sent to <strong>{email}</strong>. Enter it to confirm that you own this account.</p></div>
                  <div>
                    <label htmlFor="otp" className="mb-2 block text-sm font-bold">Email verification code</label>
                    <input id="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" className="w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3.5 text-center text-xl tracking-[0.5em] outline-none focus:border-[#2ECC71]" />
                  </div>
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Submitting this request does not delete your account immediately. Your request will be reviewed and processed within the stated timeframe, subject to pending payments and checks.</div>
                  <button disabled={busy} type="submit" className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2ECC71] px-6 py-4 text-base font-bold text-black disabled:opacity-60">{busy ? 'Submitting…' : 'Confirm deletion request'}<ArrowRight className="h-5 w-5" /></button>
                  <button type="button" onClick={() => { setStage('email'); setOtp(''); setError(''); }} className="w-full text-sm font-semibold text-brand-gray-muted hover:text-black">Use a different email</button>
                </form>
              )}

              {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            </div>
          </div>

          <aside className="space-y-5 lg:col-span-5">
            <div className="rounded-3xl border border-neutral-200 bg-white p-6 sm:p-8">
              <Shield className="mb-4 h-7 w-7 text-brand-primary" />
              <h2 className="text-xl font-black">What happens next?</h2>
              <ul className="mt-5 space-y-4 text-sm leading-relaxed text-brand-gray-muted">
                <li>• We verify account ownership using a one-time email code.</li>
                <li>• Customers: normally completed within 24 hours.</li>
                <li>• Riders and vendors: normally completed within 1–2 days while pending earnings, payments, settlements and verification checks are reviewed.</li>
                <li>• We retain only records required for accounting, security, fraud prevention, transactions, disputes or legal obligations.</li>
                <li>• You receive one email when the request is received and another only after deletion is completed.</li>
              </ul>
            </div>
            <div className="rounded-3xl border border-neutral-200 bg-[#FAF9FA] p-6 sm:p-8">
              <Mail className="mb-4 h-7 w-7 text-brand-primary" />
              <h2 className="text-xl font-black">Need help?</h2>
              <p className="mt-2 text-sm leading-relaxed text-brand-gray-muted">If you cannot access your registered email or have a pending settlement question, contact Rivo Support.</p>
              <a href={`mailto:${SUPPORT_EMAIL}`} className="mt-4 inline-block font-bold text-brand-primary hover:underline">{SUPPORT_EMAIL}</a>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};

export default DeleteAccount;
