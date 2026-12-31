import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Info, Mail } from 'lucide-react';
import SEO from '../components/SEO';
import { Button } from '../components/Button';
import { useLanguage } from '../i18n/LanguageContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const RESEND_COOLDOWN_SECONDS = 60;

const ForgotPassword: React.FC = () => {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((prev) => prev - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const handleSubmit = async (event?: React.FormEvent) => {
    event?.preventDefault();
    setError('');

    if (!supabase || busy || cooldown > 0) return;

    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError(t('auth.login.errInvalidEmail', 'Please enter a valid email address.'));
      return;
    }

    setBusy(true);
    try {
      // Always send recovery links to the production reset route. Using
      // window.location.origin can point to a preview/custom host, causing
      // Supabase to fall back to its configured Site URL (the homepage).
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: 'https://rivocity.com/reset-password',
      });
      if (resetError) {
        if (/rate limit|too many/i.test(resetError.message)) {
          throw new Error('Too many requests. Please wait a minute before trying again.');
        }
        if (/failed to fetch|network/i.test(resetError.message)) {
          throw new Error(t('auth.login.errNetwork', 'Network error. Please check your internet connection and try again.'));
        }
      }
      // Always show a generic non-enumerating success state so attackers cannot probe account existence.
      setSent(true);
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to process your password reset request right now. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-74px)] bg-[#FAF9F7] py-12 md:py-20">
      <SEO
        title={t('auth.forgot.seoTitle', 'Forgot Password — RivoCity')}
        description={t(
          'auth.forgot.subtitle',
          "Enter your registered email address. We'll send you a secure link to reset your password.",
        )}
        canonical="/forgot-password"
        robots="noindex,follow"
      />

      <div className="container-custom">
        <div className="mx-auto max-w-md">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-extrabold tracking-[-0.035em] text-[#0D0D0D] sm:text-4xl">
              {t('auth.forgot.title', 'Forgot Password')}
            </h1>
            <p className="mt-3 text-sm leading-6 text-[#5C5C66]">
              {t(
                'auth.forgot.subtitle',
                "Enter your registered email address. We'll send you a secure link to reset your password.",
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
            ) : sent ? (
              <div className="space-y-5">
                <div className="flex items-start gap-3 rounded-2xl border border-[#2ECC71]/30 bg-[#2ECC71]/10 p-4 text-sm text-[#16864A]">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-bold">{t('auth.forgot.sentTitle', 'Email Sent')}</p>
                    <p className="mt-1 text-xs leading-5 text-[#0D0D0D]/80">
                      {t(
                        'auth.forgot.sentBody',
                        "If an account exists for these details, you'll receive a password reset email.",
                      )}
                    </p>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  disabled={busy || cooldown > 0}
                  onClick={() => void handleSubmit()}
                  className="w-full"
                >
                  {cooldown > 0
                    ? t('auth.login.resendIn', 'Resend code in {seconds}s', { seconds: cooldown })
                    : t('auth.forgot.resend', 'Send reset link again')}
                </Button>

                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setError('');
                  }}
                  className="w-full text-center text-xs font-semibold text-[#5C5C66] hover:text-[#0D0D0D]"
                >
                  {t('auth.login.changeEmail', 'Use a different email')}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <label htmlFor="forgot-email" className="mb-1.5 block text-xs font-bold text-[#0D0D0D]">
                    {t('auth.login.email', 'Email address')}
                  </label>
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C5C66]"
                      aria-hidden="true"
                    />
                    <input
                      id="forgot-email"
                      type="email"
                      autoComplete="email"
                      required
                      disabled={busy}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t('auth.login.emailPlaceholder', 'you@example.com')}
                      className="w-full rounded-xl border border-[#DCDCD6] bg-white py-3 pl-10 pr-4 text-sm text-[#0D0D0D] placeholder-[#9A9AA2] outline-none transition-colors focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/12 disabled:opacity-60"
                    />
                  </div>
                </div>

                <Button type="submit" variant="primary" size="lg" disabled={busy} className="w-full">
                  {busy
                    ? t('auth.forgot.sending', 'Sending link…')
                    : t('auth.forgot.submit', 'Send reset link')}
                  {!busy && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                </Button>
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

            <div className="mt-6 border-t border-[#F0F0EB] pt-5 text-center">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D0D0D] hover:text-[#16864A]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                {t('auth.forgot.backToLogin', 'Back to sign in')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
