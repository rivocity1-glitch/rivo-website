import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, CheckCircle2, Clock, Copy, Mail } from 'lucide-react';
import SEO from '../components/SEO';
import { Button } from '../components/Button';
import { useLanguage } from '../i18n/LanguageContext';
import { INSTAGRAM_URL, SUPPORT_EMAIL } from '../lib/supabase';

export const Contact: React.FC = () => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setSubmitted(false);

    const name = formData.name.trim();
    const email = formData.email.trim();
    const subject = formData.subject.trim();
    const message = formData.message.trim();

    if (!name || !email || !subject || !message) {
      setError('Please complete all fields before opening the email draft.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    const mailSubject = encodeURIComponent(`[RivoCity Website] ${subject}`);
    const mailBody = encodeURIComponent(`From: ${name} <${email}>\n\n${message}`);
    setSubmitted(true);
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${mailSubject}&body=${mailBody}`;
  };

  return (
    <div className="min-h-screen bg-white text-[#0D0D0D]">
      <SEO
        title={t('contact.seoTitle', 'Contact — RivoCity')}
        description={t(
          'contact.subtitle',
          'Questions about RivoCity, vendor onboarding, rider opportunities or your account? Reach us directly.',
        )}
        canonical="/contact"
      />

      {/* Hero */}
      <section className="border-b border-[#E6E6E1] bg-[#FAF9F7] py-16 md:py-24">
        <div className="container-custom max-w-5xl">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#16864A]">
            {t('contact.eyebrow', 'Contact RivoCity')}
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-[-0.04em] sm:text-6xl">
            {t('contact.title', 'We’re here to help.')}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-[#5C5C66] sm:text-lg">
            {t(
              'contact.subtitle',
              'Questions about RivoCity, vendor onboarding, rider opportunities or your account? Reach us directly.',
            )}
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container-custom max-w-5xl">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Channels */}
            <aside className="space-y-6 lg:col-span-5">
              <div className="rounded-3xl border border-[#E6E6E1] bg-[#FAF9F7] p-7">
                <Mail className="h-5 w-5 text-[#16864A]" aria-hidden="true" />
                <h2 className="mt-4 text-base font-extrabold text-[#0D0D0D]">
                  {t('common.emailSupport', 'Email support')}
                </h2>
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="mt-1 block break-all text-sm font-semibold text-[#16864A] hover:underline"
                >
                  {SUPPORT_EMAIL}
                </a>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#DCDCD6] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0D0D0D] hover:border-[#2ECC71]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#2ECC71]" aria-hidden="true" />
                      {t('common.copied', 'Copied')}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('common.copyEmail', 'Copy email')}
                    </>
                  )}
                </button>
              </div>

              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-3xl border border-[#E6E6E1] bg-white p-7 transition-colors hover:border-[#2ECC71]"
              >
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#5C5C66]">Instagram</p>
                  <p className="mt-1 text-base font-extrabold text-[#0D0D0D]">@rivocity.1</p>
                  <p className="mt-1 text-xs text-[#5C5C66]">Updates, launches & rider enquiries</p>
                </div>
                <ArrowUpRight className="h-5 w-5 text-[#16864A]" aria-hidden="true" />
              </a>

              <div className="rounded-3xl border border-[#E6E6E1] bg-white p-7">
                <Clock className="h-5 w-5 text-[#16864A]" aria-hidden="true" />
                <h2 className="mt-4 text-base font-extrabold text-[#0D0D0D]">
                  {t('help.supportHoursTitle', 'Support hours')}
                </h2>
                <p className="mt-1 text-sm text-[#5C5C66]">
                  {t('common.hoursDays', 'Monday – Saturday')}
                </p>
                <p className="text-xs text-[#5C5C66]">{t('common.hoursTime', '9:00 AM – 6:00 PM IST')}</p>
              </div>
            </aside>

            {/* Compose Form (honest mailto draft — never silently discarded) */}
            <div className="lg:col-span-7">
              <div className="rounded-3xl border border-[#E6E6E1] bg-white p-6 sm:p-8">
                <h2 className="text-2xl font-extrabold tracking-tight text-[#0D0D0D]">
                  {t('contact.formTitle', 'Compose a message')}
                </h2>
                <p className="mt-2 text-xs leading-5 text-[#5C5C66]">
                  {t(
                    'contact.formNote',
                    'To ensure your message is never silently lost, submitting prepares a pre-filled email addressed to support@rivocity.com in your email app.',
                  )}
                </p>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="c-name" className="mb-1.5 block text-xs font-bold text-[#0D0D0D]">
                        {t('contact.name', 'Full name')}
                      </label>
                      <input
                        id="c-name"
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                        placeholder="Your name"
                        className="w-full rounded-xl border border-[#DCDCD6] bg-white px-4 py-3 text-sm outline-none focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/12"
                      />
                    </div>
                    <div>
                      <label htmlFor="c-email" className="mb-1.5 block text-xs font-bold text-[#0D0D0D]">
                        {t('contact.email', 'Email address')}
                      </label>
                      <input
                        id="c-email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-[#DCDCD6] bg-white px-4 py-3 text-sm outline-none focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/12"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="c-subject" className="mb-1.5 block text-xs font-bold text-[#0D0D0D]">
                      {t('contact.subject', 'Subject')}
                    </label>
                    <input
                      id="c-subject"
                      type="text"
                      required
                      value={formData.subject}
                      onChange={(e) => setFormData((p) => ({ ...p, subject: e.target.value }))}
                      placeholder="How can we help?"
                      className="w-full rounded-xl border border-[#DCDCD6] bg-white px-4 py-3 text-sm outline-none focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/12"
                    />
                  </div>

                  <div>
                    <label htmlFor="c-message" className="mb-1.5 block text-xs font-bold text-[#0D0D0D]">
                      {t('contact.message', 'Message')}
                    </label>
                    <textarea
                      id="c-message"
                      rows={5}
                      required
                      value={formData.message}
                      onChange={(e) => setFormData((p) => ({ ...p, message: e.target.value }))}
                      placeholder="Write your message…"
                      className="w-full resize-none rounded-xl border border-[#DCDCD6] bg-white px-4 py-3 text-sm outline-none focus:border-[#2ECC71] focus:ring-4 focus:ring-[#2ECC71]/12"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                      {error}
                    </p>
                  )}

                  {submitted && (
                    <div className="rounded-xl border border-[#2ECC71]/30 bg-[#2ECC71]/10 p-4 text-xs leading-5 text-[#16864A]">
                      <p className="flex items-center gap-2 font-bold">
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {t('contact.submittedTitle', 'Email draft prepared')}
                      </p>
                      <p className="mt-1">
                        {t(
                          'contact.submittedBody',
                          'Your default email app should open with your message to support@rivocity.com. You can also copy the email address below.',
                        )}
                      </p>
                    </div>
                  )}

                  <Button type="submit" variant="primary" size="lg" className="w-full">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    {t('contact.submit', 'Open email draft')}
                  </Button>
                </form>

                <p className="mt-5 text-center text-xs text-[#5C5C66]">
                  Looking for quick answers?{' '}
                  <Link to="/help" className="font-bold text-[#0D0D0D] underline decoration-[#2ECC71] underline-offset-4">
                    {t('common.helpCenter', 'Help center')}
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
