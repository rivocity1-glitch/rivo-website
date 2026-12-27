import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, Eye, EyeOff, Info, KeyRound, Mail, Smartphone } from 'lucide-react';
import SEO from '../components/SEO';
import { Button } from '../components/Button';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { getSafeRedirectPath } from '../lib/redirects';

type LoginMethod = 'password' | 'otp';

const Login: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isAuthenticated, authError, clearAuthError, verifyCustomerForUser } = useAuth();

  const redirectTarget = getSafeRedirectPath(searchParams.get('redirect'), '/account');

  const [method, setMethod] = useState<LoginMethod>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotNotice, setShowForgotNotice] = useState(false);

  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [resendTimer, setResendTimer] = useState(60);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTarget, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTarget]);

  useEffect(() => {
    if (method !== 'otp' || !otpSent || resendTimer <= 0) return;
    const timer = window.setTimeout(() => setResendTimer((prev) => prev - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [method, otpSent, resendTimer]);

  const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const formatAuthError = (err: unknown, fallback: string) => {
    const message = err instanceof Error ? err.message : '';
    if (/failed to fetch|network|fetcherror/i.test(message)) {
      return t('auth.login.errNetwork', 'Network error. Please check your internet connection and try again.');
    }
    if (/email not confirmed/i.test(message)) {
      return 'Please verify your email address before signing in.';
    }
    if (/invalid login credentials/i.test(message)) {
      return 'Invalid email or password. Try again or use Email OTP.';
    }
    return message || fallback;
  };

  const handlePasswordLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    clearAuthError();

    if (!supabase) return;

    const cleanEmail = email.trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      setError(t('auth.login.errInvalidEmail', 'Please enter a valid email address.'));
      return;
    }
    if (!password) {
      setError(t('auth.login.errMissingPassword', 'Please enter your password.'));
      return;
    }

    setBusy(true);
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (signInError) throw signInError;
      if (!data.user) throw new Error('Unable to sign in to your RivoCity account.');

      await verifyCustomerForUser(data.user);
      setPassword('');
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      setError(formatAuthError(err, 'Unable to sign in. Please check your credentials.'));
    } finally {
      setBusy(false);
    }
  };

  const handleSendOtp = async (event?: React.FormEvent) => {
    event?.preventDefault();
    setError('');
    clearAuthError();

    if (!supabase) return;

    const cleanEmail = email.trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      setError(t('auth.login.errInvalidEmail', 'Please enter a valid email address.'));
      return;
    }

    setBusy(true);
    try {
      // Matches the Customer Android app's Email OTP flow without calling ungranted SECURITY DEFINER RPCs.
      // shouldCreateUser: false ensures non-existent accounts are never silently created here.
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email: cleanEmail,
        options: {
          shouldCreateUser: false,
        },
      });

      if (otpError) {
        if (/signups not allowed/i.test(otpError.message)) {
          throw new Error(
            'No RivoCity customer account was found for this email address. Please create an account first.',
          );
        }
        throw otpError;
      }

      setOtpSent(true);
      setOtpCode('');
      setResendTimer(60);
    } catch (err) {
      setError(formatAuthError(err, 'Could not send verification code. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    clearAuthError();

    if (!supabase) return;

    const cleanEmail = email.trim().toLowerCase();
    const cleanOtp = otpCode.trim();
    if (cleanOtp.length !== 6) {
      setError(t('auth.login.errOtpLength', 'Please enter the 6-digit code from your email.'));
      return;
    }

    setBusy(true);
    try {
      const { data, error: verifyError } = await supabase.auth.verifyOtp({
        email: cleanEmail,
        token: cleanOtp,
        type: 'email',
      });
      if (verifyError) throw verifyError;
      if (!data.user) throw new Error('Unable to verify your customer account.');

      await verifyCustomerForUser(data.user);
      setOtpCode('');
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      setError(formatAuthError(err, 'Invalid or expired verification code.'));
    } finally {
      setBusy(false);
    }
  };

  const switchMethod = (next: LoginMethod) => {
    if (busy) return;
    setMethod(next);
    setError('');
    setShowForgotNotice(false);
    setOtpSent(false);
    setOtpCode('');
    setResendTimer(60);
  };

  const displayError = error || authError || '';

  return (
    <div className="min-h-[calc(100vh-74px)] bg-[#FAF9F7] py-12 md:py-20">
      <SEO
        title={t('auth.login.seoTitle', 'Customer Sign In — RivoCity')}
        description={t(
          'auth.login.subtitle',
          'Sign in with the same email account you use in the RivoCity Customer Android app.',
        )}
        canonical="/login"
        robots="noindex,follow"
      />

      <div className="container-custom">
        <div className="mx-auto max-w-md">
          <div className="mb-8 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2ECC71]/30 bg-[#2ECC71]/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#16864A]">
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              {t('auth.sharedBadge', 'Same account as the RivoCity Android app')}
            </span>
            <h1 className="mt-5 text-3xl font-extrabold tracking-[-0.035em] text-[#0D0D0D] sm:text-4xl">
              {t('auth.login.title', 'Welcome back.')}
            </h1>
            <p className="mt-3 text-sm leading-6 text-[#5C5C66]">
              {t(
                'auth.login.subtitle',
                'Sign in with the same email account you use in the RivoCity Customer Android app.',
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
            ) : (
              <>
                {/* Login Method Toggle — mirrors Android Customer App */}
                <div
                  role="tablist"
                  aria-label="Login method"
                  className="mb-6 grid grid-cols-2 rounded-full border border-[#E6E6E1] bg-[#FAF9F7] p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={method === 'password'}
                    onClick={() => switchMethod('password')}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-bold transition-colors ${
                      method === 'password'
                        ? 'bg-[#0D0D0D] text-white'
                        : 'text-[#5C5C66] hover:text-[#0D0D0D]'
                    }`}
                  >
                    <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('auth.login.tabPassword', 'Password')}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={method === 'otp'}
                    onClick={() => switchMethod('otp')}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-bold transition-colors ${
                      method === 'otp'
                        ? 'bg-[#0D0D0D] text-white'
                        : 'text-[#5C5C66] hover:text-[#0D0D0D]'
                    }`}
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('auth.login.tabOtp', 'Email OTP')}
                  </button>
                </div>

                {method === 'password' ? (
                  <form onSubmit={handlePasswordLogin} className="space-y-4" noValidate>
                    <div>
                      <label htmlFor="login-email" className="mb-1.5 block text-xs font-bold text-[#0D0D0D]">
                        {t('auth.login.email', 'Email address')}
                      </label>
                      <input
                        id="login-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t('auth.login.emailPlaceholder', 'you@example.com')}
                        className="w-full rounded-xl border border-[#DCDCD6] bg-white px-4 py-3 text-sm text-[#0D0D0D] placeholder-[#9A9AA2] outline-none transition-colors focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/12"
                      />
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center justify-between">
                        <label htmlFor="login-password" className="text-xs font-bold text-[#0D0D0D]">
                          {t('auth.login.password', 'Password')}
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowForgotNotice((v) => !v)}
                          className="text-xs font-semibold text-[#16864A] hover:underline"
                        >
                          {t('auth.login.forgot', 'Forgot password?')}
                        </button>
                      </div>
                      <div className="relative">
                        <input
                          id="login-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder={t('auth.login.passwordPlaceholder', 'Enter your password')}
                          className="w-full rounded-xl border border-[#DCDCD6] bg-white px-4 py-3 pr-12 text-sm text-[#0D0D0D] placeholder-[#9A9AA2] outline-none transition-colors focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/12"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={
                            showPassword
                              ? t('auth.login.hidePassword', 'Hide')
                              : t('auth.login.showPassword', 'Show')
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#5C5C66] hover:bg-[#F4F4F1] hover:text-[#0D0D0D]"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    {showForgotNotice && (
                      <div className="rounded-xl border border-[#E6E6E1] bg-[#FAF9F7] p-3.5 text-xs leading-5 text-[#5C5C66]">
                        <p>
                          {t(
                            'auth.login.forgotNotice',
                            'Password reset links are not yet configured for web self-service. Use the Email OTP tab to sign in instantly with your registered email address.',
                          )}
                        </p>
                        <button
                          type="button"
                          onClick={() => switchMethod('otp')}
                          className="mt-2 font-bold text-[#16864A] hover:underline"
                        >
                          {t('auth.login.switchToOtp', 'Sign in with Email OTP instead')} →
                        </button>
                      </div>
                    )}

                    <Button type="submit" variant="primary" size="lg" disabled={busy} className="w-full">
                      {busy
                        ? t('auth.login.signingIn', 'Signing in…')
                        : t('auth.login.submitPassword', 'Sign in')}
                      {!busy && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                    </Button>
                  </form>
                ) : !otpSent ? (
                  <form onSubmit={handleSendOtp} className="space-y-4" noValidate>
                    <div>
                      <label htmlFor="otp-email" className="mb-1.5 block text-xs font-bold text-[#0D0D0D]">
                        {t('auth.login.email', 'Email address')}
                      </label>
                      <input
                        id="otp-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t('auth.login.emailPlaceholder', 'you@example.com')}
                        className="w-full rounded-xl border border-[#DCDCD6] bg-white px-4 py-3 text-sm text-[#0D0D0D] placeholder-[#9A9AA2] outline-none transition-colors focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/12"
                      />
                    </div>
                    <Button type="submit" variant="primary" size="lg" disabled={busy} className="w-full">
                      {busy
                        ? t('auth.login.sendingOtp', 'Sending OTP…')
                        : t('auth.login.sendOtp', 'Send 6-digit OTP')}
                      {!busy && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                    </Button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-4" noValidate>
                    <p className="rounded-xl border border-[#E6E6E1] bg-[#FAF9F7] p-3.5 text-xs leading-5 text-[#5C5C66]">
                      {t(
                        'auth.login.otpSentInfo',
                        'We sent a 6-digit code to {email}. Enter it below to continue.',
                        { email: email.trim().toLowerCase() },
                      )}
                    </p>
                    <div>
                      <label htmlFor="otp-code" className="mb-1.5 block text-xs font-bold text-[#0D0D0D]">
                        {t('auth.login.otpLabel', '6-digit verification code')}
                      </label>
                      <input
                        id="otp-code"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        required
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="000000"
                        className="w-full rounded-xl border border-[#DCDCD6] bg-white px-4 py-3 text-center text-xl font-extrabold tracking-[0.45em] text-[#0D0D0D] placeholder-[#C4C4BC] outline-none transition-colors focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/12"
                      />
                    </div>
                    <Button type="submit" variant="primary" size="lg" disabled={busy} className="w-full">
                      {busy
                        ? t('auth.login.verifying', 'Verifying…')
                        : t('auth.login.verifyOtp', 'Verify & sign in')}
                      {!busy && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                    </Button>
                    <div className="flex items-center justify-between pt-1 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setOtpSent(false);
                          setOtpCode('');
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
                        className="font-bold text-[#16864A] disabled:cursor-not-allowed disabled:text-[#9A9AA2]"
                      >
                        {resendTimer > 0
                          ? t('auth.login.resendIn', 'Resend code in {seconds}s', { seconds: resendTimer })
                          : t('auth.login.resendNow', 'Resend OTP')}
                      </button>
                    </div>
                  </form>
                )}

                {displayError && (
                  <div
                    role="alert"
                    className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs leading-5 text-red-700"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{displayError}</span>
                  </div>
                )}

                <p className="mt-6 border-t border-[#F0F0EB] pt-5 text-center text-xs text-[#5C5C66]">
                  {t('auth.login.noAccount', 'New to RivoCity?')}{' '}
                  <Link
                    to={`/signup?redirect=${encodeURIComponent(redirectTarget)}`}
                    className="font-bold text-[#0D0D0D] underline decoration-[#2ECC71] decoration-2 underline-offset-4 hover:text-[#16864A]"
                  >
                    {t('auth.login.signupLink', 'Create a customer account')}
                  </Link>
                </p>
              </>
            )}
          </div>

          <p className="mt-5 text-center text-[11px] leading-5 text-[#5C5C66]">
            {t(
              'auth.login.phoneNote',
              'Note: The RivoCity Customer Android app uses Email + Password and Email OTP authentication (phone OTP is not enabled on the backend).',
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
