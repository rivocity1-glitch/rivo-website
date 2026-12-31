import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, Info, Lock } from 'lucide-react';
import SEO from '../components/SEO';
import { Button } from '../components/Button';
import { useLanguage } from '../i18n/LanguageContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

type RecoveryState = 'checking' | 'ready' | 'invalid' | 'success';

const ResetPassword: React.FC = () => {
  const { t } = useLanguage();
  const [state, setState] = useState<RecoveryState>(isSupabaseConfigured ? 'checking' : 'invalid');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) return;

    let mounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === 'PASSWORD_RECOVERY' && session) {
        setState('ready');
      }
    });

    const resolveRecoverySession = async () => {
      try {
        const searchParams = new URLSearchParams(window.location.search);
        const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));

        const urlError = searchParams.get('error') || hashParams.get('error');
        if (urlError) {
          if (mounted) {
            setError(
              searchParams.get('error_description') ||
                hashParams.get('error_description') ||
                t('auth.reset.invalidBody', 'This password reset link is invalid or has expired. Please request a new link.'),
            );
            setState('invalid');
          }
          return;
        }

        const code = searchParams.get('code');
        if (code) {
          const { data, error: exchangeError } = await supabase!.auth.exchangeCodeForSession(code);
          // Scrub one-time code from browser address bar immediately
          window.history.replaceState({}, '', window.location.pathname);
          if (exchangeError || !data.session) {
            if (mounted) setState('invalid');
            return;
          }
          if (mounted) setState('ready');
          return;
        }

        // Supabase email templates may send either PKCE code, implicit
        // access/refresh tokens, or a token_hash. Handle all supported formats.
        const tokenHash = searchParams.get('token_hash') || hashParams.get('token_hash');
        const tokenType = searchParams.get('type') || hashParams.get('type');
        if (tokenHash && tokenType === 'recovery') {
          const { data, error: verifyError } = await supabase!.auth.verifyOtp({
            token_hash: tokenHash,
            type: 'recovery',
          });
          window.history.replaceState({}, '', window.location.pathname);
          if (verifyError || !data.session) {
            if (mounted) {
              setError(verifyError?.message || t('auth.reset.invalidBody', 'This password reset link is invalid or has expired. Please request a new link.'));
              setState('invalid');
            }
            return;
          }
          if (mounted) setState('ready');
          return;
        }

        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');
        const hashType = hashParams.get('type');
        if (accessToken && refreshToken && hashType === 'recovery') {
          const { data, error: setSessionError } = await supabase!.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          // Scrub recovery tokens from browser address bar immediately
          window.history.replaceState({}, '', window.location.pathname);
          if (setSessionError || !data.session) {
            if (mounted) setState('invalid');
            return;
          }
          if (mounted) setState('ready');
          return;
        }

        // Check if Supabase auto-detected a recovery session already
        const {
          data: { session },
        } = await supabase!.auth.getSession();

        if (!mounted) return;
        // A normal signed-in session is not proof of a password-recovery link.
        // Only accept a recovery session established by this link or its event.
        setState((prev) => (prev === 'ready' ? 'ready' : 'invalid'));
      } catch {
        if (mounted) setState('invalid');
      }
    };

    void resolveRecoverySession();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [t]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    if (!supabase || busy) return;

    if (password.length < 6) {
      setError(t('auth.signup.errPasswordLen', 'Password must be at least 6 characters.'));
      return;
    }

    if (password !== confirmPassword) {
      setError(t('auth.signup.errPasswordMatch', 'Password and confirm password do not match.'));
      return;
    }

    setBusy(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        if (/same password/i.test(updateError.message)) {
          throw new Error('Please choose a new password that is different from your previous password.');
        }
        if (/session|jwt|expired|not authenticated/i.test(updateError.message)) {
          setState('invalid');
          throw new Error(
            t('auth.reset.invalidBody', 'This password reset link is invalid or has expired. Please request a new link.'),
          );
        }
        throw updateError;
      }

      // Clear password values from memory immediately and sign out so user logs in cleanly.
      setPassword('');
      setConfirmPassword('');
      await supabase.auth.signOut();
      setState('success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update your password. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-74px)] bg-[#FAF9F7] py-12 md:py-20">
      <SEO
        title={t('auth.reset.seoTitle', 'Reset Password — RivoCity')}
        description={t('auth.reset.subtitle', 'Create a new password for your RivoCity account.')}
        canonical="/reset-password"
        robots="noindex,nofollow"
      />

      <div className="container-custom">
        <div className="mx-auto max-w-md">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-extrabold tracking-[-0.035em] text-[#0D0D0D] sm:text-4xl">
              {t('auth.reset.title', 'Reset Password')}
            </h1>
            <p className="mt-3 text-sm leading-6 text-[#5C5C66]">
              {t('auth.reset.subtitle', 'Create a new password for your RivoCity account.')}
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
            ) : state === 'checking' ? (
              <div className="flex flex-col items-center justify-center gap-3 py-10" role="status" aria-live="polite">
                <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#E6E6E1] border-t-[#2ECC71]" />
                <p className="text-xs font-medium text-[#5C5C66]">
                  {t('auth.reset.checking', 'Verifying recovery link…')}
                </p>
              </div>
            ) : state === 'success' ? (
              <div className="space-y-5 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#2ECC71]/15 text-[#16864A]">
                  <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-xl font-extrabold text-[#0D0D0D]">
                    {t('auth.reset.successTitle', 'Password Updated')}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-[#5C5C66]">
                    {t(
                      'auth.reset.successBody',
                      'Your password has been updated successfully. You can now sign in with your new password.',
                    )}
                  </p>
                </div>
                <Link to="/login" className="block">
                  <Button variant="primary" size="lg" className="w-full">
                    {t('common.signIn', 'Sign in')}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
              </div>
            ) : state === 'invalid' ? (
              <div className="space-y-5 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
                  <AlertCircle className="h-7 w-7" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-xl font-extrabold text-[#0D0D0D]">
                    {t('auth.reset.invalidTitle', 'Link invalid or expired')}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-[#5C5C66]">
                    {error ||
                      t(
                        'auth.reset.invalidBody',
                        'This password reset link is invalid or has expired. Please request a new link.',
                      )}
                  </p>
                </div>
                <div className="space-y-2.5">
                  <Link to="/forgot-password" className="block">
                    <Button variant="primary" size="lg" className="w-full">
                      {t('auth.reset.requestNew', 'Request a new reset link')}
                    </Button>
                  </Link>
                  <Link
                    to="/login"
                    className="block py-2 text-xs font-bold text-[#5C5C66] hover:text-[#0D0D0D]"
                  >
                    {t('auth.forgot.backToLogin', 'Back to sign in')}
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <label htmlFor="reset-password" className="mb-1.5 block text-xs font-bold text-[#0D0D0D]">
                    {t('auth.reset.newPassword', 'New password')}
                  </label>
                  <div className="relative">
                    <Lock
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C5C66]"
                      aria-hidden="true"
                    />
                    <input
                      id="reset-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      disabled={busy}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t('auth.signup.passwordHint', 'Minimum 6 characters')}
                      className="w-full rounded-xl border border-[#DCDCD6] bg-white py-3 pl-10 pr-12 text-sm text-[#0D0D0D] placeholder-[#9A9AA2] outline-none transition-colors focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/12 disabled:opacity-60"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword
                          ? t('auth.login.hidePassword', 'Hide')
                          : t('auth.login.showPassword', 'Show')
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#5C5C66] hover:bg-[#F4F4F1]"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="reset-confirm" className="mb-1.5 block text-xs font-bold text-[#0D0D0D]">
                    {t('auth.signup.confirmPassword', 'Confirm password')}
                  </label>
                  <div className="relative">
                    <Lock
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C5C66]"
                      aria-hidden="true"
                    />
                    <input
                      id="reset-confirm"
                      type={showConfirm ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      disabled={busy}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder={t('auth.signup.confirmPassword', 'Confirm password')}
                      className="w-full rounded-xl border border-[#DCDCD6] bg-white py-3 pl-10 pr-12 text-sm text-[#0D0D0D] placeholder-[#9A9AA2] outline-none transition-colors focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/12 disabled:opacity-60"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((prev) => !prev)}
                      aria-label={
                        showConfirm
                          ? t('auth.login.hidePassword', 'Hide')
                          : t('auth.login.showPassword', 'Show')
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#5C5C66] hover:bg-[#F4F4F1]"
                    >
                      {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <p className="text-[11px] leading-5 text-[#5C5C66]">
                  {t('auth.reset.hint', 'Use at least 6 characters. Your new password works on both the website and the RivoCity Customer Android app.')}
                </p>

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs leading-5 text-red-700"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}

                <Button type="submit" variant="primary" size="lg" disabled={busy} className="w-full">
                  {busy
                    ? t('auth.reset.updating', 'Updating password…')
                    : t('auth.reset.submit', 'Update password')}
                  {!busy && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
