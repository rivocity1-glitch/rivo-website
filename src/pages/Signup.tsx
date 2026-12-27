import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Info, Smartphone } from 'lucide-react';
import SEO from '../components/SEO';
import { Button } from '../components/Button';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { getSafeRedirectPath } from '../lib/redirects';

const Signup: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isAuthenticated, refreshCustomer } = useAuth();

  const redirectTarget = getSafeRedirectPath(searchParams.get('redirect'), '/account');

  const [step, setStep] = useState<'details' | 'otp' | 'done'>('details');
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [addressLine1, setAddressLine1] = useState('');
  const [city, setCity] = useState('Baramati');
  const [stateName, setStateName] = useState('Maharashtra');
  const [pinCode, setPinCode] = useState('');

  const [termsAgreed, setTermsAgreed] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [resendTimer, setResendTimer] = useState(60);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated && step === 'details') {
      navigate(redirectTarget, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTarget, step]);

  useEffect(() => {
    if (step !== 'otp' || resendTimer <= 0) return;
    const timer = window.setTimeout(() => setResendTimer((prev) => prev - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [step, resendTimer]);

  const validateDetails = () => {
    const cleanName = customerName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.replace(/\D/g, '');
    const cleanPin = pinCode.trim();

    if (!cleanName) return t('auth.signup.errName', 'Please enter your full name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return t('auth.login.errInvalidEmail', 'Please enter a valid email address.');
    }
    if (cleanPhone.length !== 10) {
      return t('auth.signup.errPhone', 'Please enter a valid 10-digit mobile number.');
    }
    if (password.length < 6) {
      return t('auth.signup.errPasswordLen', 'Password must be at least 6 characters.');
    }
    if (password !== confirmPassword) {
      return t('auth.signup.errPasswordMatch', 'Password and confirm password do not match.');
    }
    if (cleanPin && !/^\d{6}$/.test(cleanPin)) {
      return 'PIN code must be 6 digits.';
    }
    if (!termsAgreed) {
      return t('auth.signup.errTerms', 'Please accept the Terms & Conditions and Privacy Policy.');
    }
    return '';
  };

  const handleSendOtp = async (event?: React.FormEvent) => {
    event?.preventDefault();
    setError('');

    if (!supabase) return;

    const validationError = validateDetails();
    if (validationError) {
      setError(validationError);
      return;
    }

    setBusy(true);
    try {
      // Exact parity with rivocustomer/src/app/register.tsx:
      // Email OTP verifies ownership and creates the Supabase Auth user.
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email: email.trim().toLowerCase(),
        options: {
          shouldCreateUser: true,
        },
      });
      if (otpError) throw otpError;

      setOtpCode('');
      setResendTimer(60);
      setStep('otp');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not send verification code. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyAndCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    if (!supabase) return;

    const cleanOtp = otpCode.trim();
    if (cleanOtp.length !== 6) {
      setError(t('auth.login.errOtpLength', 'Please enter the 6-digit code from your email.'));
      return;
    }

    const cleanName = customerName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.replace(/\D/g, '');
    const cleanAddress = addressLine1.trim();
    const cleanCity = city.trim();
    const cleanState = stateName.trim();
    const cleanPin = pinCode.trim();

    setBusy(true);
    try {
      // 1. Verify Email OTP
      const { data: authData, error: verifyError } = await supabase.auth.verifyOtp({
        email: cleanEmail,
        token: cleanOtp,
        type: 'email',
      });
      if (verifyError) throw verifyError;
      const user = authData.user;
      if (!user) throw new Error('Account verification failed.');

      // 2. Save password in Supabase Auth only (never stored in customers table or localStorage)
      const { error: pwError } = await supabase.auth.updateUser({ password });
      if (pwError) throw pwError;

      // 3. Upsert customer profile idempotently (matching Android Customer app)
      const { data: existingCustomer, error: lookupError } = await supabase
        .from('customers')
        .select('id')
        .eq('auth_user_id', user.id)
        .maybeSingle();

      if (lookupError) throw lookupError;

      let customerId: string;

      if (existingCustomer) {
        customerId = existingCustomer.id;
        const { error: updateError } = await supabase
          .from('customers')
          .update({
            customer_name: cleanName,
            email: cleanEmail,
            phone: cleanPhone,
          })
          .eq('id', customerId);
        if (updateError) throw updateError;
      } else {
        const { data: inserted, error: insertError } = await supabase
          .from('customers')
          .insert({
            auth_user_id: user.id,
            customer_name: cleanName,
            email: cleanEmail,
            phone: cleanPhone,
          })
          .select('id')
          .single();

        if (insertError) {
          if (insertError.code === '23505') {
            throw new Error('An account with this email or mobile number already exists.');
          }
          throw insertError;
        }
        customerId = inserted.id;
      }

      // 4. Optional default delivery address (if user filled address fields)
      if (cleanAddress && cleanCity && cleanState && /^\d{6}$/.test(cleanPin)) {
        const { error: addrError } = await supabase.from('customer_addresses').insert({
          customer_id: customerId,
          address_line1: cleanAddress,
          city: cleanCity,
          state: cleanState,
          pin_code: cleanPin,
          address_type: 'home',
          is_default: true,
        });
        if (addrError) {
          console.warn('Optional default address could not be saved:', addrError.message);
        }
      }

      // Clear sensitive fields from memory immediately
      setPassword('');
      setConfirmPassword('');
      setOtpCode('');

      await refreshCustomer();
      setStep('done');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not complete account registration. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-74px)] bg-[#FAF9F7] py-12 md:py-20">
      <SEO
        title={t('auth.signup.seoTitle', 'Create Customer Account — RivoCity')}
        description={t(
          'auth.signup.subtitle',
          'Your account works seamlessly across both this website and the RivoCity Customer Android app.',
        )}
        canonical="/signup"
        robots="noindex,follow"
      />

      <div className="container-custom">
        <div className="mx-auto max-w-xl">
          <div className="mb-8 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2ECC71]/30 bg-[#2ECC71]/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#16864A]">
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              {t('auth.sharedBadge', 'Same account as the RivoCity Android app')}
            </span>
            <h1 className="mt-5 text-3xl font-extrabold tracking-[-0.035em] text-[#0D0D0D] sm:text-4xl">
              {t('auth.signup.title', 'Create your customer account.')}
            </h1>
            <p className="mt-3 text-sm leading-6 text-[#5C5C66]">
              {t(
                'auth.signup.subtitle',
                'Your account works seamlessly across both this website and the RivoCity Customer Android app.',
              )}
            </p>
          </div>

          <div className="rounded-3xl border border-[#E6E6E1] bg-white p-6 shadow-[0_20px_50px_-32px_rgba(13,13,13,0.16)] sm:p-8">
            {!isSupabaseConfigured ? (
              <div className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
                <p className="flex items-center gap-2 font-bold">
                  <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {t('auth.login.unconfiguredTitle', 'Authentication not configured in this preview')}
                </p>
                <p className="leading-6">
                  {t(
                    'auth.login.unconfiguredBody',
                    'Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to connect directly to the live RivoCity Supabase Auth project used by the Customer Android app.',
                  )}
                </p>
              </div>
            ) : step === 'done' ? (
              <div className="space-y-5 py-4 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#2ECC71]/15 text-[#16864A]">
                  <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                </span>
                <h2 className="text-2xl font-extrabold text-[#0D0D0D]">
                  {t('auth.signup.successTitle', 'Account ready')}
                </h2>
                <p className="mx-auto max-w-sm text-sm leading-6 text-[#5C5C66]">
                  {t(
                    'auth.signup.successBody',
                    'Your RivoCity customer account has been verified and saved.',
                  )}
                </p>
                <div className="pt-2">
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={() => navigate(redirectTarget, { replace: true })}
                  >
                    {t('common.myAccount', 'My account')}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            ) : step === 'details' ? (
              <form onSubmit={handleSendOtp} className="space-y-5" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="signup-name" className="mb-1.5 block text-xs font-bold text-[#0D0D0D]">
                      {t('auth.signup.name', 'Full name')} *
                    </label>
                    <input
                      id="signup-name"
                      type="text"
                      autoComplete="name"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={t('auth.signup.namePlaceholder', 'Your full name')}
                      className="w-full rounded-xl border border-[#DCDCD6] bg-white px-4 py-3 text-sm outline-none focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/12"
                    />
                  </div>
                  <div>
                    <label htmlFor="signup-email" className="mb-1.5 block text-xs font-bold text-[#0D0D0D]">
                      {t('auth.login.email', 'Email address')} *
                    </label>
                    <input
                      id="signup-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t('auth.login.emailPlaceholder', 'you@example.com')}
                      className="w-full rounded-xl border border-[#DCDCD6] bg-white px-4 py-3 text-sm outline-none focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/12"
                    />
                  </div>
                  <div>
                    <label htmlFor="signup-phone" className="mb-1.5 block text-xs font-bold text-[#0D0D0D]">
                      {t('auth.signup.phone', '10-digit mobile number')} *
                    </label>
                    <input
                      id="signup-phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      maxLength={10}
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder={t('auth.signup.phonePlaceholder', '9876543210')}
                      className="w-full rounded-xl border border-[#DCDCD6] bg-white px-4 py-3 text-sm outline-none focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/12"
                    />
                  </div>
                  <div>
                    <label htmlFor="signup-password" className="mb-1.5 block text-xs font-bold text-[#0D0D0D]">
                      {t('auth.login.password', 'Password')} *
                    </label>
                    <input
                      id="signup-password"
                      type="password"
                      autoComplete="new-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t('auth.signup.passwordHint', 'Minimum 6 characters')}
                      className="w-full rounded-xl border border-[#DCDCD6] bg-white px-4 py-3 text-sm outline-none focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/12"
                    />
                  </div>
                  <div>
                    <label htmlFor="signup-confirm" className="mb-1.5 block text-xs font-bold text-[#0D0D0D]">
                      {t('auth.signup.confirmPassword', 'Confirm password')} *
                    </label>
                    <input
                      id="signup-confirm"
                      type="password"
                      autoComplete="new-password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder={t('auth.signup.confirmPassword', 'Confirm password')}
                      className="w-full rounded-xl border border-[#DCDCD6] bg-white px-4 py-3 text-sm outline-none focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/12"
                    />
                  </div>
                </div>

                {/* Optional default address */}
                <div className="space-y-3 border-t border-[#F0F0EB] pt-5">
                  <p className="text-xs font-semibold text-[#5C5C66]">
                    {t(
                      'auth.signup.addressOptional',
                      'Default delivery address (optional now, required when ordering in the app)',
                    )}
                  </p>
                  <input
                    type="text"
                    value={addressLine1}
                    onChange={(e) => setAddressLine1(e.target.value)}
                    placeholder={t('auth.signup.addressLine1', 'Address line 1')}
                    aria-label={t('auth.signup.addressLine1', 'Address line 1')}
                    className="w-full rounded-xl border border-[#DCDCD6] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/12"
                  />
                  <div className="grid grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder={t('auth.signup.city', 'City')}
                      aria-label={t('auth.signup.city', 'City')}
                      className="rounded-xl border border-[#DCDCD6] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#2ECC71]"
                    />
                    <input
                      type="text"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      placeholder={t('auth.signup.state', 'State')}
                      aria-label={t('auth.signup.state', 'State')}
                      className="rounded-xl border border-[#DCDCD6] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#2ECC71]"
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder={t('auth.signup.pinCode', '6-digit PIN code')}
                      aria-label={t('auth.signup.pinCode', '6-digit PIN code')}
                      className="rounded-xl border border-[#DCDCD6] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#2ECC71]"
                    />
                  </div>
                </div>

                <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-5 text-[#5C5C66]">
                  <input
                    type="checkbox"
                    checked={termsAgreed}
                    onChange={(e) => setTermsAgreed(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-[#DCDCD6] accent-[#2ECC71]"
                  />
                  <span>
                    {t(
                      'auth.signup.termsAgree',
                      'I agree to the RivoCity Terms & Conditions and Privacy Policy.',
                    )}{' '}
                    <Link to="/legal/terms" className="font-semibold text-[#0D0D0D] underline">
                      {t('footer.terms', 'Terms & Conditions')}
                    </Link>{' '}
                    ·{' '}
                    <Link to="/legal/privacy" className="font-semibold text-[#0D0D0D] underline">
                      {t('footer.privacy', 'Privacy Policy')}
                    </Link>
                  </span>
                </label>

                <Button type="submit" variant="primary" size="lg" disabled={busy} className="w-full">
                  {busy
                    ? t('auth.login.sendingOtp', 'Sending OTP…')
                    : t('auth.signup.sendCode', 'Verify email & continue')}
                  {!busy && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleVerifyAndCreate} className="space-y-4" noValidate>
                <p className="rounded-xl border border-[#E6E6E1] bg-[#FAF9F7] p-3.5 text-xs leading-5 text-[#5C5C66]">
                  {t(
                    'auth.login.otpSentInfo',
                    'We sent a 6-digit code to {email}. Enter it below to continue.',
                    { email: email.trim().toLowerCase() },
                  )}
                </p>
                <div>
                  <label htmlFor="signup-otp" className="mb-1.5 block text-xs font-bold text-[#0D0D0D]">
                    {t('auth.login.otpLabel', '6-digit verification code')}
                  </label>
                  <input
                    id="signup-otp"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="w-full rounded-xl border border-[#DCDCD6] bg-white px-4 py-3 text-center text-xl font-extrabold tracking-[0.45em] outline-none focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/12"
                  />
                </div>
                <Button type="submit" variant="primary" size="lg" disabled={busy} className="w-full">
                  {busy
                    ? t('auth.login.verifying', 'Verifying…')
                    : t('auth.signup.createBtn', 'Verify & create account')}
                  {!busy && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                </Button>
                <div className="flex items-center justify-between pt-1 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setStep('details');
                      setError('');
                    }}
                    className="font-semibold text-[#5C5C66] hover:text-[#0D0D0D]"
                  >
                    {t('auth.login.changeEmail', 'Use a different email')}
                  </button>
                  <button
                    type="button"
                    disabled={resendTimer > 0 || busy}
                    onClick={() => handleSendOtp()}
                    className="font-bold text-[#16864A] disabled:text-[#9A9AA2]"
                  >
                    {resendTimer > 0
                      ? t('auth.login.resendIn', 'Resend code in {seconds}s', { seconds: resendTimer })
                      : t('auth.login.resendNow', 'Resend OTP')}
                  </button>
                </div>
              </form>
            )}

            {error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs leading-5 text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {step !== 'done' && (
              <p className="mt-6 border-t border-[#F0F0EB] pt-5 text-center text-xs text-[#5C5C66]">
                {t('auth.signup.haveAccount', 'Already have a RivoCity customer account?')}{' '}
                <Link
                  to={`/login?redirect=${encodeURIComponent(redirectTarget)}`}
                  className="font-bold text-[#0D0D0D] underline decoration-[#2ECC71] decoration-2 underline-offset-4 hover:text-[#16864A]"
                >
                  {t('auth.signup.loginLink', 'Sign in')}
                </Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
