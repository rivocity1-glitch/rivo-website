import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  FileText,
  Upload,
  CheckCircle2,
  AlertCircle,
  Clock,
  ExternalLink,
  Download,
  Loader2,
  Lock,
  ArrowLeft,
  ReceiptText,
  LogOut,
  History,
  Info,
  AlertTriangle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import {
  COMPLIANCE_STATUS_LABELS,
  COMPLIANCE_STATUS_STYLES,
  VENDOR_PORTAL_URL,
  createSignedDocumentUrl,
  inferRequirementsForCategories,
  isValidGstinFormat,
  isValidPanFormat,
  redeemVendorSsoHandoff,
  requestAuthorizedGstinVerification,
  uploadComplianceDocumentFile,
  type ComplianceDocRecord,
  type ComplianceDocumentType,
  type ComplianceEventRecord,
  type ComplianceStatus,
  type DocumentRequirement,
} from '../lib/vendorCompliance';
import {
  buildGstReportCsv,
  downloadCsvFile,
  summarizeGstInvoices,
  type GstReportDraftStatus,
  type InvoiceRowForGst,
} from '../lib/gstReporting';

interface VendorRow {
  id: string;
  shop_name: string | null;
  shop_code: string | null;
  email: string | null;
  status: string | null;
}

interface VendorProfileSummary {
  store_name: string | null;
  categories: string[] | string | null;
  gst_number: string | null;
  pan_number: string | null;
  fssai_license: string | null;
  drug_license: string | null;
  drug_license_expiry: string | null;
}

type TabKey = 'verification' | 'history' | 'gst_reports';

const formatInr = (value: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value || 0);

const VendorVerification: React.FC = () => {
  const [authLoading, setAuthLoading] = useState(true);
  const [authUserId, setAuthUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [vendor, setVendor] = useState<VendorRow | null>(null);
  const [profile, setProfile] = useState<VendorProfileSummary | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  // Inline vendor sign-in state (same Supabase Auth account as Vendor Portal)
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  // Central compliance state
  const [activeTab, setActiveTab] = useState<TabKey>('verification');
  const [migrationReady, setMigrationReady] = useState(true);
  const [docs, setDocs] = useState<ComplianceDocRecord[]>([]);
  const [events, setEvents] = useState<ComplianceEventRecord[]>([]);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err' | 'info'; text: string } | null>(null);

  // Per-document draft form inputs
  const [draftNumbers, setDraftNumbers] = useState<Partial<Record<ComplianceDocumentType, string>>>({});
  const [draftExpiry, setDraftExpiry] = useState<Partial<Record<ComplianceDocumentType, string>>>({});
  const [unregisteredGst, setUnregisteredGst] = useState(false);
  const [submittingType, setSubmittingType] = useState<ComplianceDocumentType | null>(null);
  const [checkingGstin, setCheckingGstin] = useState(false);
  const [gstinCheckNote, setGstinCheckNote] = useState<string | null>(null);

  // GST reports state
  const [invoices, setInvoices] = useState<InvoiceRowForGst[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [reportDraftStatus, setReportDraftStatus] = useState<GstReportDraftStatus>('draft');
  const [savingReport, setSavingReport] = useState(false);
  const [invoicesLoading, setInvoicesLoading] = useState(false);

  const loadComplianceData = useCallback(async (vendorId: string) => {
    if (!supabase) return;

    const { data: docRows, error: docErr } = await supabase
      .from('vendor_compliance_documents')
      .select(
        'id, vendor_id, document_type, document_number, storage_path, original_filename, mime_type, file_size_bytes, is_sensitive, is_required, status, gst_registration_status, issue_date, expiry_date, submitted_at, verified_at, rejection_reason, reviewer_notes, verification_provider, updated_at',
      )
      .eq('vendor_id', vendorId)
      .order('updated_at', { ascending: false });

    if (docErr) {
      setMigrationReady(false);
      setDocs([]);
      setEvents([]);
      return;
    }

    setMigrationReady(true);
    setDocs((docRows || []) as ComplianceDocRecord[]);

    const { data: eventRows } = await supabase
      .from('vendor_compliance_events')
      .select('id, document_id, vendor_id, document_type, previous_status, new_status, actor_auth_id, note, created_at')
      .eq('vendor_id', vendorId)
      .order('created_at', { ascending: false })
      .limit(50);

    setEvents((eventRows || []) as ComplianceEventRecord[]);
  }, []);

  const loadInvoices = useCallback(async (vendorId: string) => {
    if (!supabase) return;
    setInvoicesLoading(true);
    try {
      const { data, error } = await supabase
        .from('invoices')
        .select(
          'id, order_id, invoice_number, invoice_type, subtotal, discount_amount, taxable_amount, cgst_amount, sgst_amount, igst_amount, gst_amount, total_amount, status, created_at',
        )
        .eq('vendor_id', vendorId)
        .order('created_at', { ascending: false })
        .limit(500);

      if (!error && data) {
        setInvoices(data as InvoiceRowForGst[]);
      }
    } finally {
      setInvoicesLoading(false);
    }
  }, []);

  const checkVendorSession = useCallback(
    async (expectedVendorId?: string) => {
      if (!supabase) {
        setAuthError('Supabase is not configured in this environment.');
        setAuthLoading(false);
        return;
      }

      setAuthLoading(true);
      setAuthError(null);
      try {
        const {
          data: { user },
          error: userErr,
        } = await supabase.auth.getUser();

        if (userErr || !user) {
          setAuthUserId(null);
          setUserEmail(null);
          setVendor(null);
          setProfile(null);
          return;
        }

        setAuthUserId(user.id);
        setUserEmail(user.email || null);

        const { data: vendorRow, error: vErr } = await supabase
          .from('vendors')
          .select('id, shop_name, shop_code, email, status')
          .eq('auth_user_id', user.id)
          .maybeSingle();

        if (vErr) {
          setAuthError(vErr.message);
          return;
        }

        if (!vendorRow) {
          setVendor(null);
          setProfile(null);
          setAuthError(
            'This signed-in account is not linked to a RivoCity vendor profile. Sign out and sign in with your Vendor Portal account.',
          );
          return;
        }

        const v = vendorRow as VendorRow;
        if (expectedVendorId && v.id !== expectedVendorId) {
          await supabase.auth.signOut();
          setVendor(null);
          setProfile(null);
          setAuthError('Vendor handoff mismatch detected. Please sign in manually.');
          return;
        }

        setVendor(v);

        const { data: pRow } = await supabase
          .from('vendor_profiles')
          .select('store_name, categories, gst_number, pan_number, fssai_license, drug_license, drug_license_expiry')
          .eq('vendor_id', v.id)
          .maybeSingle();

        const p = (pRow || null) as VendorProfileSummary | null;
        setProfile(p);

        if (p) {
          setDraftNumbers((prev) => ({
            gstin: prev.gstin ?? p.gst_number ?? '',
            pan: prev.pan ?? p.pan_number ?? '',
            fssai: prev.fssai ?? p.fssai_license ?? '',
            drug_license_20: prev.drug_license_20 ?? p.drug_license ?? '',
            ...prev,
          }));
          if (p.drug_license_expiry) {
            setDraftExpiry((prev) => ({
              drug_license_20: prev.drug_license_20 ?? p.drug_license_expiry ?? '',
              ...prev,
            }));
          }
        }

        await Promise.all([loadComplianceData(v.id), loadInvoices(v.id)]);
      } finally {
        setAuthLoading(false);
      }
    },
    [loadComplianceData, loadInvoices],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void (async () => {
        // Consume single-use SSO handoff code from URL hash fragment (#handoff=...)
        // and immediately scrub it from browser history before network exchange.
        const hash = window.location.hash || '';
        const match = hash.match(/(?:^#|&)handoff=([0-9a-f]{64})(?:&|$)/i);
        if (match) {
          const code = match[1];
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
          const result = await redeemVendorSsoHandoff(code);
          if (!result.ok) {
            setAuthError(result.error || 'SSO handoff failed.');
            setAuthLoading(false);
            return;
          }
          await checkVendorSession(result.vendorId);
          return;
        }
        await checkVendorSession();
      })();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [checkVendorSession]);

  const handleVendorLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoginBusy(true);
    setAuthError(null);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      if (error) {
        setAuthError(error.message);
        return;
      }
      await checkVendorSession();
    } finally {
      setLoginBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setVendor(null);
    setProfile(null);
    setAuthUserId(null);
    setUserEmail(null);
    setDocs([]);
    setEvents([]);
    setInvoices([]);
  };

  const categories = useMemo(() => {
    if (!profile?.categories) return [];
    return Array.isArray(profile.categories) ? profile.categories : [profile.categories];
  }, [profile]);

  const requirements = useMemo(() => inferRequirementsForCategories(categories), [categories]);

  const getDocForType = (type: ComplianceDocumentType): ComplianceDocRecord | undefined =>
    docs.find((d) => d.document_type === type);

  const getEffectiveStatus = (req: DocumentRequirement): ComplianceStatus => {
    if (req.type === 'gstin' && unregisteredGst) return 'not_required';
    const doc = getDocForType(req.type);
    if (doc) {
      if (doc.expiry_date && new Date(doc.expiry_date) < new Date() && doc.status === 'verified') {
        return 'expired';
      }
      return doc.status;
    }
    if (!req.required) {
      if (req.type === 'gstin' && profile?.gst_number) return 'submitted';
      if (req.type === 'pan' && profile?.pan_number) return 'submitted';
      if (req.type === 'fssai' && profile?.fssai_license) return 'submitted';
      if (req.type === 'drug_license_20' && profile?.drug_license) return 'submitted';
      return 'not_required';
    }
    return 'not_submitted';
  };

  const handleCheckGstinFormatAndGsp = async () => {
    const value = (draftNumbers.gstin || profile?.gst_number || '').trim().toUpperCase();
    setCheckingGstin(true);
    setGstinCheckNote(null);
    try {
      const result = await requestAuthorizedGstinVerification(value);
      setGstinCheckNote(result.message);
    } finally {
      setCheckingGstin(false);
    }
  };

  const handleSubmitDocument = async (
    req: DocumentRequirement,
    file: File | null,
  ) => {
    if (!supabase || !vendor) return;
    setFeedback(null);

    if (!migrationReady) {
      setFeedback({
        kind: 'info',
        text: 'Document submission will go live once the vendor compliance migration (20261228170000_vendor_help_compliance_system.sql) is applied to Supabase.',
      });
      return;
    }

    const docNumber = (draftNumbers[req.type] ?? '').trim();
    const expiry = (draftExpiry[req.type] ?? '').trim() || null;

    if (req.type === 'gstin' && docNumber && !isValidGstinFormat(docNumber)) {
      setFeedback({
        kind: 'err',
        text: 'Enter a valid 15-character GSTIN (for example 27AAPFU0939F1ZV) or mark your store as unregistered.',
      });
      return;
    }

    if (req.type === 'pan' && docNumber && !isValidPanFormat(docNumber)) {
      setFeedback({
        kind: 'err',
        text: 'Enter a valid 10-character PAN (for example ABCDE1234F).',
      });
      return;
    }

    if (!docNumber && !file) {
      setFeedback({
        kind: 'err',
        text: `Provide a ${req.shortLabel} number or upload a supporting document before submitting.`,
      });
      return;
    }

    setSubmittingType(req.type);
    try {
      let uploaded: {
        storagePath: string;
        originalFilename: string;
        mimeType: string;
        sizeBytes: number;
      } | null = null;
      if (file) {
        uploaded = await uploadComplianceDocumentFile(vendor.id, req.type, file);
      }

      const existing = getDocForType(req.type);
      // Payload uses ONLY canonical migration columns; server trigger enforces
      // verified_at = null, verified_by = null, verification_provider = null, and
      // is_sensitive = true for medical_certificate.
      const payload = {
        vendor_id: vendor.id,
        document_type: req.type,
        document_number: docNumber || existing?.document_number || null,
        storage_path: uploaded?.storagePath ?? existing?.storage_path ?? null,
        original_filename: uploaded?.originalFilename ?? existing?.original_filename ?? null,
        mime_type: uploaded?.mimeType ?? existing?.mime_type ?? null,
        file_size_bytes: uploaded?.sizeBytes ?? existing?.file_size_bytes ?? null,
        is_sensitive: req.sensitive,
        is_required: req.required,
        status: 'submitted' as ComplianceStatus,
        gst_registration_status:
          req.type === 'gstin'
            ? unregisteredGst
              ? 'unregistered'
              : 'registered'
            : existing?.gst_registration_status ?? null,
        expiry_date: req.hasExpiry ? expiry || existing?.expiry_date || null : null,
        rejection_reason: null,
        submitted_at: new Date().toISOString(),
      };

      const { error } = existing
        ? await supabase
            .from('vendor_compliance_documents')
            .update(payload)
            .eq('id', existing.id)
        : await supabase.from('vendor_compliance_documents').insert(payload);

      if (error) throw error;

      setFeedback({
        kind: 'ok',
        text: `${req.shortLabel} submitted for review. Uploading a document never marks it verified automatically.`,
      });
      await loadComplianceData(vendor.id);
    } catch (err) {
      setFeedback({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Submission failed. Please try again.',
      });
    } finally {
      setSubmittingType(null);
    }
  };

  const handleOpenSignedFile = async (storagePath: string) => {
    const url = await createSignedDocumentUrl(storagePath);
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      setFeedback({
        kind: 'err',
        text: 'Unable to open secure document link right now. Please try again.',
      });
    }
  };

  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    invoices.forEach((inv) => {
      if (inv.created_at) set.add(inv.created_at.slice(0, 7));
    });
    return Array.from(set).sort().reverse();
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    if (selectedMonth === 'all') return invoices;
    return invoices.filter((inv) => inv.created_at?.startsWith(selectedMonth));
  }, [invoices, selectedMonth]);

  const gstSummary = useMemo(
    () => summarizeGstInvoices(filteredInvoices, profile?.gst_number),
    [filteredInvoices, profile?.gst_number],
  );

  const persistGstReportSnapshot = async (status: GstReportDraftStatus) => {
    if (!supabase || !vendor || !migrationReady) return;
    setSavingReport(true);
    try {
      const dates = filteredInvoices
        .map((i) => i.created_at?.slice(0, 10))
        .filter((d): d is string => Boolean(d))
        .sort();
      const periodStart =
        selectedMonth !== 'all' ? `${selectedMonth}-01` : dates[0] || new Date().toISOString().slice(0, 10);
      const periodEnd = dates[dates.length - 1] || new Date().toISOString().slice(0, 10);

      const { error } = await supabase.from('vendor_gst_reports').insert({
        vendor_id: vendor.id,
        report_type: 'sales_summary',
        period_start: periodStart,
        period_end: periodEnd,
        filing_status: status,
        summary_totals: {
          invoice_count: gstSummary.invoiceCount,
          product_taxable: gstSummary.productTaxable,
          cgst: gstSummary.cgstTotal,
          sgst: gstSummary.sgstTotal,
          igst: gstSummary.igstTotal,
          gst_total: gstSummary.gstTotal,
          platform_fee_invoices: gstSummary.platformFeeInvoiceCount,
          platform_fee_total: gstSummary.platformFeeTotal,
          cancelled_excluded: gstSummary.cancelledCount,
          duplicates_excluded: gstSummary.duplicateCount,
          missing_tax_breakdown: gstSummary.missingTaxBreakdownCount,
        },
        created_by: authUserId,
      });

      if (error) {
        setFeedback({ kind: 'err', text: `Could not save report snapshot: ${error.message}` });
      } else {
        setReportDraftStatus(status);
        setFeedback({
          kind: 'ok',
          text: `GST preparation report recorded as "${status.replace(/_/g, ' ')}" (not filed with GST portal).`,
        });
      }
    } finally {
      setSavingReport(false);
    }
  };

  const handleDownloadGstCsv = () => {
    const label = selectedMonth === 'all' ? 'All Stored Invoices' : selectedMonth;
    const csv = buildGstReportCsv(filteredInvoices, label, 'exported');
    downloadCsvFile(`rivocity-gst-draft-${selectedMonth}.csv`, csv);
    setReportDraftStatus('exported');
    if (migrationReady) {
      void persistGstReportSnapshot('exported');
    }
  };

  if (authLoading) {
    return (
      <div className="container-custom flex min-h-[60vh] items-center justify-center py-20">
        <Loader2 className="h-7 w-7 animate-spin text-[#2ECC71]" />
      </div>
    );
  }

  return (
    <div className="bg-white py-12 md:py-16">
      <div className="container-custom max-w-5xl space-y-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-neutral-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#2ECC71]/30 bg-[#2ECC71]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#16864A]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Central Compliance Centre
            </div>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0D0D0D]">
              Vendor Verification & GST Prep
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-neutral-600">
              Submit GSTIN, PAN, FSSAI, drug licenses, and category-specific business documents
              outside the daily Vendor Portal. Documents remain in private storage and are verified
              only after review.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={VENDOR_PORTAL_URL}
              className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 px-4 py-2 text-xs font-bold text-[#0D0D0D] transition hover:border-[#0D0D0D]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Return to Vendor Portal
            </a>
            {vendor && (
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 px-3.5 py-2 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            )}
          </div>
        </div>

        {/* Auth Gate */}
        {!vendor ? (
          <div className="mx-auto max-w-md rounded-2xl border border-neutral-200 bg-neutral-50/60 p-6 sm:p-8">
            <h2 className="text-lg font-bold text-[#0D0D0D]">Sign in with your Vendor account</h2>
            <p className="mt-1.5 text-sm text-neutral-600">
              Use the same email and password as your RivoCity Vendor Portal. No credentials or
              document numbers are passed through URLs.
            </p>

            {authError && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={(e) => void handleVendorLogin(e)} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-600">
                  Registered Email
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="vendor@example.com"
                  className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-[#0D0D0D] outline-none focus:border-[#2ECC71] focus:ring-2 focus:ring-[#2ECC71]/20"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-600">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-[#0D0D0D] outline-none focus:border-[#2ECC71] focus:ring-2 focus:ring-[#2ECC71]/20"
                />
              </div>
              <button
                type="submit"
                disabled={loginBusy}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0D0D0D] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#2ECC71] hover:text-[#0D0D0D] disabled:opacity-60"
              >
                {loginBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                Continue to Verification Centre
              </button>
            </form>

            <div className="mt-4 flex items-center justify-between text-xs text-neutral-500">
              <Link to="/forgot-password" className="font-semibold text-[#16864A] hover:underline">
                Forgot password?
              </Link>
              <a
                href={VENDOR_PORTAL_URL}
                className="inline-flex items-center gap-1 hover:text-[#0D0D0D]"
              >
                Vendor Portal <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        ) : (
          <>
            {/* Store Summary Strip */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-neutral-50 px-5 py-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                  {vendor.shop_code || 'VENDOR'} · {userEmail}
                </p>
                <p className="mt-0.5 text-lg font-extrabold text-[#0D0D0D]">
                  {profile?.store_name || vendor.shop_name || 'Your RivoCity Store'}
                </p>
                {categories.length > 0 && (
                  <p className="mt-0.5 text-xs text-neutral-600">
                    Categories: {categories.join(', ')}
                  </p>
                )}
              </div>
              <span className="rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-bold capitalize text-[#0D0D0D]">
                Store Status: {vendor.status || 'pending'}
              </span>
            </div>

            {!migrationReady && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs text-blue-900">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <div>
                  <p className="font-bold">Compliance storage migration pending approval</p>
                  <p className="mt-0.5">
                    This page is displaying existing values from your vendor profile. Apply{' '}
                    <code className="rounded bg-blue-100 px-1 py-0.5 font-mono">
                      20261228170000_vendor_help_compliance_system.sql
                    </code>{' '}
                    to activate private document uploads and verification history.
                  </p>
                </div>
              </div>
            )}

            {feedback && (
              <div
                className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium ${
                  feedback.kind === 'ok'
                    ? 'border-[#2ECC71]/30 bg-[#2ECC71]/10 text-[#16864A]'
                    : feedback.kind === 'err'
                      ? 'border-rose-200 bg-rose-50 text-rose-700'
                      : 'border-blue-200 bg-blue-50 text-blue-800'
                }`}
              >
                {feedback.kind === 'ok' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            {/* Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-neutral-200 pb-3">
              {[
                { key: 'verification' as const, label: 'Documents & Verification', icon: ShieldCheck },
                { key: 'history' as const, label: 'Verification History', icon: History },
                { key: 'gst_reports' as const, label: 'GST Reports (Draft Prep)', icon: ReceiptText },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
                      active
                        ? 'bg-[#0D0D0D] text-white'
                        : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tab 1: Verification */}
            {activeTab === 'verification' && (
              <div className="space-y-4">
                {requirements.map((req) => {
                  const existing = getDocForType(req.type);
                  const status = getEffectiveStatus(req);
                  const isBusy = submittingType === req.type;
                  const value = draftNumbers[req.type] ?? existing?.document_number ?? '';
                  const expiry = draftExpiry[req.type] ?? existing?.expiry_date ?? '';

                  return (
                    <DocumentRow
                      key={req.type}
                      req={req}
                      status={status}
                      existing={existing}
                      numberValue={value}
                      expiryValue={expiry}
                      busy={isBusy}
                      unregisteredGst={req.type === 'gstin' ? unregisteredGst : false}
                      onToggleUnregistered={
                        req.type === 'gstin' ? () => setUnregisteredGst((v) => !v) : undefined
                      }
                      onNumberChange={(v) =>
                        setDraftNumbers((prev) => ({
                          ...prev,
                          [req.type]:
                            req.type === 'gstin' || req.type === 'pan' ? v.toUpperCase() : v,
                        }))
                      }
                      onExpiryChange={(v) =>
                        setDraftExpiry((prev) => ({ ...prev, [req.type]: v }))
                      }
                      onSubmit={(file) => void handleSubmitDocument(req, file)}
                      onOpenFile={
                        existing?.storage_path
                          ? () => void handleOpenSignedFile(existing.storage_path!)
                          : undefined
                      }
                      extraGstinActions={
                        req.type === 'gstin' && !unregisteredGst ? (
                          <div className="mt-2 space-y-1.5">
                            <button
                              type="button"
                              onClick={() => void handleCheckGstinFormatAndGsp()}
                              disabled={checkingGstin}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-[11px] font-bold text-[#0D0D0D] hover:border-[#2ECC71]"
                            >
                              {checkingGstin && <Loader2 className="h-3 w-3 animate-spin" />}
                              Validate GSTIN Format & GSP Check
                            </button>
                            {gstinCheckNote && (
                              <p className="text-[11px] text-neutral-600">{gstinCheckNote}</p>
                            )}
                          </div>
                        ) : null
                      }
                    />
                  );
                })}
              </div>
            )}

            {/* Tab 2: Audit History */}
            {activeTab === 'history' && (
              <div className="rounded-2xl border border-neutral-200 bg-white p-5">
                <h2 className="text-sm font-bold text-[#0D0D0D]">Verification Audit Trail</h2>
                {events.length === 0 ? (
                  <p className="mt-3 text-xs text-neutral-500">
                    No verification events recorded yet. Status changes appear here whenever you
                    submit or a reviewer updates a document.
                  </p>
                ) : (
                  <ol className="mt-4 divide-y divide-neutral-100">
                    {events.map((ev) => (
                      <li key={ev.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs">
                        <div>
                          <p className="font-semibold text-[#0D0D0D]">
                            <span className="mr-2 rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-[10px] uppercase text-neutral-600">
                              {ev.document_type}
                            </span>
                            {ev.previous_status ? `${ev.previous_status} → ` : ''}
                            {ev.new_status}
                          </p>
                          {ev.note && <p className="mt-0.5 text-neutral-600">{ev.note}</p>}
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11px] text-neutral-500">
                          <Clock className="h-3 w-3" />
                          {new Date(ev.created_at).toLocaleString()} ·{' '}
                          {ev.actor_auth_id && ev.actor_auth_id === authUserId
                            ? 'You'
                            : 'Reviewer / System'}
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            )}

            {/* Tab 3: GST Reports (Draft Preparation & CSV Export) */}
            {activeTab === 'gst_reports' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <p>
                      <strong>Preparation Only — Current Status: {reportDraftStatus.replace(/_/g, ' ').toUpperCase()}.</strong>{' '}
                      This report summarizes stored <code>public.invoices</code> records to help you
                      and your CA prepare filings. It does <strong>not</strong> file GSTR-1 or
                      GSTR-3B returns directly.
                    </p>
                  </div>
                </div>

                {gstSummary.warnings.length > 0 && (
                  <div className="space-y-1.5 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 text-xs text-orange-900">
                    {gstSummary.warnings.map((w, idx) => (
                      <p key={idx} className="flex items-start gap-2">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-600" />
                        <span>{w}</span>
                      </p>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0D0D0D]"
                  >
                    <option value="all">All stored invoices</option>
                    {availableMonths.map((month) => (
                      <option key={month} value={month}>
                        {month}
                      </option>
                    ))}
                  </select>

                  <div className="flex flex-wrap items-center gap-2">
                    {migrationReady && (
                      <button
                        type="button"
                        disabled={savingReport || filteredInvoices.length === 0}
                        onClick={() => void persistGstReportSnapshot('ready_for_ca')}
                        className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-bold text-[#0D0D0D] transition hover:border-[#2ECC71] disabled:opacity-50"
                      >
                        {savingReport && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                        Save Snapshot (Ready for CA)
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={filteredInvoices.length === 0}
                      onClick={handleDownloadGstCsv}
                      className="inline-flex items-center gap-2 rounded-full bg-[#0D0D0D] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#2ECC71] hover:text-[#0D0D0D] disabled:opacity-50"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Export CA-Ready CSV
                    </button>
                  </div>
                </div>

                {invoicesLoading ? (
                  <div className="flex items-center justify-center py-10">
                    <Loader2 className="h-5 w-5 animate-spin text-[#2ECC71]" />
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <SummaryTile label="Product Invoices" value={String(gstSummary.invoiceCount)} />
                      <SummaryTile label="Taxable Value" value={formatInr(gstSummary.productTaxable)} />
                      <SummaryTile label="CGST + SGST" value={formatInr(gstSummary.cgstTotal + gstSummary.sgstTotal)} />
                      <SummaryTile label="Total GST (IGST incl.)" value={formatInr(gstSummary.gstTotal)} accent />
                    </div>

                    <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-xs text-neutral-700">
                      Platform commission & subscription invoices are tracked separately (
                      <strong>{gstSummary.platformFeeInvoiceCount}</strong> invoices ·{' '}
                      <strong>{formatInr(gstSummary.platformFeeTotal)}</strong>) so your vendor
                      product GST totals stay clean.
                    </div>

                    <div className="overflow-x-auto rounded-2xl border border-neutral-200">
                      <table className="w-full min-w-[640px] text-left text-xs">
                        <thead className="bg-neutral-50 text-[11px] uppercase tracking-wider text-neutral-500">
                          <tr>
                            <th className="px-4 py-3">Invoice #</th>
                            <th className="px-4 py-3">Date</th>
                            <th className="px-4 py-3">Type</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">Taxable</th>
                            <th className="px-4 py-3 text-right">GST</th>
                            <th className="px-4 py-3 text-right">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                          {filteredInvoices.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="px-4 py-8 text-center text-neutral-500">
                                No invoices found for the selected period.
                              </td>
                            </tr>
                          ) : (
                            filteredInvoices.slice(0, 50).map((inv) => (
                              <tr key={inv.id} className="hover:bg-neutral-50">
                                <td className="px-4 py-2.5 font-mono font-semibold text-[#0D0D0D]">
                                  {inv.invoice_number || inv.id.slice(0, 8)}
                                </td>
                                <td className="px-4 py-2.5 text-neutral-600">
                                  {inv.created_at ? inv.created_at.slice(0, 10) : '—'}
                                </td>
                                <td className="px-4 py-2.5 capitalize text-neutral-600">
                                  {inv.invoice_type || 'vendor'}
                                </td>
                                <td className="px-4 py-2.5 capitalize text-neutral-600">
                                  {inv.status || '—'}
                                </td>
                                <td className="px-4 py-2.5 text-right text-neutral-700">
                                  {inv.taxable_amount === null ? 'Missing' : formatInr(Number(inv.taxable_amount))}
                                </td>
                                <td className="px-4 py-2.5 text-right text-neutral-700">
                                  {inv.gst_amount === null ? 'Missing' : formatInr(Number(inv.gst_amount))}
                                </td>
                                <td className="px-4 py-2.5 text-right font-semibold text-[#0D0D0D]">
                                  {formatInr(Number(inv.total_amount || 0))}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

interface DocumentRowProps {
  req: DocumentRequirement;
  status: ComplianceStatus;
  existing?: ComplianceDocRecord;
  numberValue: string;
  expiryValue: string;
  busy: boolean;
  unregisteredGst: boolean;
  onToggleUnregistered?: () => void;
  onNumberChange: (value: string) => void;
  onExpiryChange: (value: string) => void;
  onSubmit: (file: File | null) => void;
  onOpenFile?: () => void;
  extraGstinActions?: React.ReactNode;
}

const DocumentRow: React.FC<DocumentRowProps> = ({
  req,
  status,
  existing,
  numberValue,
  expiryValue,
  busy,
  unregisteredGst,
  onToggleUnregistered,
  onNumberChange,
  onExpiryChange,
  onSubmit,
  onOpenFile,
  extraGstinActions,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-[#0D0D0D]">{req.label}</h3>
            {req.required && (
              <span className="rounded-md bg-[#0D0D0D] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                Required
              </span>
            )}
            {req.sensitive && (
              <span className="inline-flex items-center gap-1 rounded-md bg-neutral-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-neutral-600">
                <Lock className="h-2.5 w-2.5" /> Private
              </span>
            )}
          </div>
          <p className="max-w-2xl text-xs text-neutral-600">{req.whyRequired}</p>
        </div>

        <span
          className={`rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${COMPLIANCE_STATUS_STYLES[status]}`}
        >
          {COMPLIANCE_STATUS_LABELS[status]}
        </span>
      </div>

      {existing?.rejection_reason && (
        <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
          <strong>Rejection reason:</strong> {existing.rejection_reason}
        </div>
      )}

      {existing?.reviewer_notes && (
        <div className="mt-2 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs text-neutral-700">
          <strong>Reviewer note:</strong> {existing.reviewer_notes}
        </div>
      )}

      {onToggleUnregistered && (
        <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral-700">
          <input
            type="checkbox"
            checked={unregisteredGst}
            onChange={onToggleUnregistered}
            className="rounded border-neutral-300 text-[#2ECC71] focus:ring-[#2ECC71]"
          />
          My business is not GST-registered (below threshold / exempt)
        </label>
      )}

      {!unregisteredGst && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              {req.numberLabel}
            </label>
            <input
              type="text"
              value={numberValue}
              onChange={(e) => onNumberChange(e.target.value)}
              placeholder={req.numberPlaceholder}
              className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-xs text-[#0D0D0D] outline-none focus:border-[#2ECC71] focus:ring-2 focus:ring-[#2ECC71]/20"
            />
            {extraGstinActions}
          </div>

          {req.hasExpiry && (
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                Expiry Date
              </label>
              <input
                type="date"
                value={expiryValue}
                onChange={(e) => onExpiryChange(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-xs text-[#0D0D0D] outline-none focus:border-[#2ECC71] focus:ring-2 focus:ring-[#2ECC71]/20"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              Upload Document (PDF / JPG / PNG / WEBP)
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-3 py-2 text-xs text-neutral-700 hover:border-[#2ECC71]">
              <Upload className="h-3.5 w-3.5 shrink-0 text-[#16864A]" />
              <span className="truncate">
                {selectedFile
                  ? selectedFile.name
                  : existing?.original_filename || 'Choose file (max 10 MB)'}
              </span>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                className="hidden"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-3">
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-neutral-500">
          {existing?.submitted_at && (
            <span>Submitted {new Date(existing.submitted_at).toLocaleDateString()}</span>
          )}
          {existing?.verification_provider && (
            <span>Verified via {existing.verification_provider}</span>
          )}
          {onOpenFile && (
            <button
              type="button"
              onClick={onOpenFile}
              className="inline-flex items-center gap-1 font-semibold text-[#16864A] hover:underline"
            >
              <FileText className="h-3.5 w-3.5" />
              View uploaded file
            </button>
          )}
        </div>

        {!unregisteredGst && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onSubmit(selectedFile)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0D0D0D] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#2ECC71] hover:text-[#0D0D0D] disabled:opacity-60"
          >
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {existing ? 'Resubmit for Review' : 'Submit for Verification'}
          </button>
        )}
      </div>
    </div>
  );
};

const SummaryTile: React.FC<{ label: string; value: string; accent?: boolean }> = ({
  label,
  value,
  accent,
}) => (
  <div className="rounded-2xl border border-neutral-200 bg-white p-4">
    <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">{label}</p>
    <p className={`mt-1 text-lg font-extrabold ${accent ? 'text-[#16864A]' : 'text-[#0D0D0D]'}`}>
      {value}
    </p>
  </div>
);

export default VendorVerification;
