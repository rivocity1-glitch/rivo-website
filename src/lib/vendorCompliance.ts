import { supabase } from './supabase';

export type ComplianceStatus =
  | 'not_required'
  | 'not_submitted'
  | 'submitted'
  | 'under_review'
  | 'verified'
  | 'rejected'
  | 'expired'
  | 'action_required';

export type GstRegistrationStatus =
  | 'registered'
  | 'unregistered'
  | 'composition'
  | 'active'
  | 'inactive'
  | 'cancelled';

export type ComplianceDocumentType =
  | 'gstin'
  | 'fssai'
  | 'drug_license_20'
  | 'drug_license_20c'
  | 'drug_license_21'
  | 'drug_license_21c'
  | 'business_registration'
  | 'pan'
  | 'medical_certificate'
  | 'other';

/**
 * Matches public.vendor_compliance_documents in
 * 20261228170000_vendor_help_compliance_system.sql verbatim.
 */
export interface ComplianceDocRecord {
  id: string;
  vendor_id: string;
  document_type: ComplianceDocumentType;
  document_number: string | null;
  storage_path: string | null;
  original_filename: string | null;
  mime_type: string | null;
  file_size_bytes: number | null;
  is_sensitive: boolean;
  is_required: boolean;
  status: ComplianceStatus;
  gst_registration_status: GstRegistrationStatus | null;
  issue_date: string | null;
  expiry_date: string | null;
  submitted_at: string | null;
  verified_at: string | null;
  rejection_reason: string | null;
  reviewer_notes: string | null;
  verification_provider: string | null;
  updated_at: string;
}

/**
 * Matches public.vendor_compliance_events verbatim.
 */
export interface ComplianceEventRecord {
  id: string;
  document_id: string | null;
  vendor_id: string;
  document_type: string;
  previous_status: string | null;
  new_status: string;
  actor_auth_id: string | null;
  note: string | null;
  created_at: string;
}

export interface DocumentRequirement {
  type: ComplianceDocumentType;
  label: string;
  shortLabel: string;
  required: boolean;
  sensitive: boolean;
  hasExpiry: boolean;
  numberLabel: string;
  numberPlaceholder: string;
  whyRequired: string;
}

export const COMPLIANCE_BUCKET = 'vendor-compliance-documents';

export const VENDOR_PORTAL_URL: string = (
  (import.meta.env.VITE_VENDOR_PORTAL_URL as string | undefined)?.trim() ||
  'https://vendor.rivocity.com'
).replace(/\/$/, '');

export const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

export function isValidGstinFormat(value: string): boolean {
  return GSTIN_REGEX.test(value.trim().toUpperCase());
}

export function isValidPanFormat(value: string): boolean {
  return PAN_REGEX.test(value.trim().toUpperCase());
}

export const COMPLIANCE_STATUS_LABELS: Record<ComplianceStatus, string> = {
  not_required: 'Not required',
  not_submitted: 'Not submitted',
  submitted: 'Submitted',
  under_review: 'Under review',
  verified: 'Verified',
  rejected: 'Rejected',
  expired: 'Expired',
  action_required: 'Action required',
};

export const COMPLIANCE_STATUS_STYLES: Record<ComplianceStatus, string> = {
  not_required: 'bg-neutral-100 text-neutral-600 border-neutral-200',
  not_submitted: 'bg-neutral-100 text-neutral-700 border-neutral-200',
  submitted: 'bg-blue-50 text-blue-700 border-blue-200',
  under_review: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  verified: 'bg-[#2ECC71]/10 text-[#16864A] border-[#2ECC71]/30',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  expired: 'bg-rose-50 text-rose-700 border-rose-200',
  action_required: 'bg-amber-50 text-amber-800 border-amber-200',
};

export const ALLOWED_UPLOAD_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
];

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export function inferRequirementsForCategories(categories: string[]): DocumentRequirement[] {
  const joined = categories.join(' ').toLowerCase();
  const isFood =
    /food|grocery|bakery|dairy|fruit|vegetable|meat|seafood|beverage|sweet|restaurant|cafe|supermarket/.test(
      joined,
    );
  const isMedical = /medical|pharmacy|chemist|pharma|clinic|hospital|diagnostic|health/.test(joined);

  return [
    {
      type: 'gstin',
      label: 'GSTIN Registration',
      shortLabel: 'GSTIN',
      required: false,
      sensitive: false,
      hasExpiry: false,
      numberLabel: '15-character GSTIN',
      numberPlaceholder: 'e.g. 27AAPFU0939F1ZV',
      whyRequired:
        'Required only for GST-registered businesses. Unregistered vendors below the statutory threshold may declare themselves unregistered.',
    },
    {
      type: 'pan',
      label: 'Business / Proprietor PAN',
      shortLabel: 'PAN',
      required: false,
      sensitive: false,
      hasExpiry: false,
      numberLabel: '10-character PAN',
      numberPlaceholder: 'e.g. ABCDE1234F',
      whyRequired:
        'Supports tax identity matching for GST invoicing and settlements where applicable.',
    },
    {
      type: 'business_registration',
      label: 'Business Registration / Shop Act',
      shortLabel: 'Business Reg.',
      required: true,
      sensitive: false,
      hasExpiry: true,
      numberLabel: 'Registration / Udyam / Shop Act Number',
      numberPlaceholder: 'e.g. UDYAM-MH-00-0000000',
      whyRequired:
        'Establishes lawful business identity for payouts, invoicing, and store verification.',
    },
    {
      type: 'fssai',
      label: 'FSSAI Food License',
      shortLabel: 'FSSAI',
      required: isFood,
      sensitive: false,
      hasExpiry: true,
      numberLabel: '14-digit FSSAI License Number',
      numberPlaceholder: 'e.g. 11523000000001',
      whyRequired: isFood
        ? 'Required because your store category sells food, grocery, dairy, bakery, or beverage products.'
        : 'Not required unless your store sells packaged or fresh food items.',
    },
    {
      type: 'drug_license_20',
      label: 'Drug License — Form 20 (Retail)',
      shortLabel: 'Drug License 20',
      required: isMedical,
      sensitive: false,
      hasExpiry: true,
      numberLabel: 'Form 20 License Number',
      numberPlaceholder: 'e.g. MH-PZ5-123456',
      whyRequired: isMedical
        ? 'Legally required for pharmacies and medical stores dispensing scheduled drugs.'
        : 'Required only for pharmacy, chemist, or medical stores.',
    },
    {
      type: 'drug_license_20c',
      label: 'Drug License — Form 20C (Homoeopathic Retail)',
      shortLabel: 'Drug License 20C',
      required: false,
      sensitive: false,
      hasExpiry: true,
      numberLabel: 'Form 20C License Number',
      numberPlaceholder: 'Optional — homoeopathic retail only',
      whyRequired:
        'Required only if your store dispenses homoeopathic medicines under Form 20C.',
    },
    {
      type: 'drug_license_21',
      label: 'Drug License — Form 21 (Biologicals)',
      shortLabel: 'Drug License 21',
      required: isMedical,
      sensitive: false,
      hasExpiry: true,
      numberLabel: 'Form 21 License Number',
      numberPlaceholder: 'e.g. MH-PZ5-654321',
      whyRequired: isMedical
        ? 'Required for medical stores selling biological/specialised scheduled preparations.'
        : 'Required only for pharmacy, chemist, or medical stores.',
    },
    {
      type: 'drug_license_21c',
      label: 'Drug License — Form 21C (Restricted / Renewal)',
      shortLabel: 'Drug License 21C',
      required: false,
      sensitive: false,
      hasExpiry: true,
      numberLabel: 'Form 21C License Number',
      numberPlaceholder: 'Optional — only when applicable',
      whyRequired:
        'Required only where your pharmacy licence schedule specifies Form 21C.',
    },
    {
      type: 'medical_certificate',
      label: 'Category-Specific Medical / Practitioner Certificate',
      shortLabel: 'Medical Cert.',
      required: false,
      sensitive: true,
      hasExpiry: true,
      numberLabel: 'Certificate / Registration Number',
      numberPlaceholder: 'Optional — only when applicable',
      whyRequired: isMedical
        ? 'Always stored in encrypted private storage. Submit only if requested for your licence category.'
        : 'Not required for general retail stores. Always marked private when submitted.',
    },
    {
      type: 'other',
      label: 'Other Supporting Business Document',
      shortLabel: 'Other',
      required: false,
      sensitive: false,
      hasExpiry: true,
      numberLabel: 'Reference / Document Number',
      numberPlaceholder: 'Optional reference number',
      whyRequired:
        'Use for trade licenses, NOCs, or additional verification documents requested during review.',
    },
  ];
}

export async function uploadComplianceDocumentFile(
  vendorId: string,
  docType: ComplianceDocumentType,
  file: File,
): Promise<{ storagePath: string; originalFilename: string; mimeType: string; sizeBytes: number }> {
  if (!supabase) {
    throw new Error('Supabase is not configured in this environment.');
  }
  if (!ALLOWED_UPLOAD_MIME_TYPES.includes(file.type)) {
    throw new Error('Unsupported file format. Upload a PDF, JPG, PNG, or WEBP file.');
  }
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new Error('File must be between 1 byte and 10 MB.');
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'pdf';
  const safeExt = ['pdf', 'jpg', 'jpeg', 'png', 'webp'].includes(ext) ? ext : 'pdf';
  // Single-level folder (<vendor_id>/<file>) matching storage.foldername(name) RLS cardinality = 1
  const storagePath = `${vendorId}/${docType}-${Date.now()}.${safeExt}`;

  const { error } = await supabase.storage.from(COMPLIANCE_BUCKET).upload(storagePath, file, {
    contentType: file.type,
    upsert: false,
  });

  if (error) {
    throw new Error(error.message || 'Unable to upload document to secure storage.');
  }

  return {
    storagePath,
    originalFilename: file.name.slice(0, 180),
    mimeType: file.type,
    sizeBytes: file.size,
  };
}

export async function createSignedDocumentUrl(storagePath: string): Promise<string | null> {
  if (!supabase || !storagePath) return null;
  const { data, error } = await supabase.storage
    .from(COMPLIANCE_BUCKET)
    .createSignedUrl(storagePath, 60 * 5);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}

export interface GstinVerificationResult {
  configured: boolean;
  validFormat: boolean;
  status: 'verified' | 'format_only' | 'not_configured' | 'error';
  message: string;
}

/**
 * Authorized GSP verification boundary.
 * Calls the `verify-gstin` Edge Function if deployed and configured.
 * Never fabricates verification results or scrapes government portals.
 */
export async function requestAuthorizedGstinVerification(
  gstin: string,
): Promise<GstinVerificationResult> {
  const normalized = gstin.trim().toUpperCase();
  if (!isValidGstinFormat(normalized)) {
    return {
      configured: false,
      validFormat: false,
      status: 'error',
      message: 'GSTIN format is invalid. Expected 15 characters (e.g. 27AAPFU0939F1ZV).',
    };
  }

  if (!supabase) {
    return {
      configured: false,
      validFormat: true,
      status: 'not_configured',
      message: 'Live GSTIN verification is unavailable because Supabase is not configured.',
    };
  }

  try {
    const { data, error } = await supabase.functions.invoke('verify-gstin', {
      body: { gstin: normalized },
    });

    if (error) {
      return {
        configured: false,
        validFormat: true,
        status: 'not_configured',
        message:
          'Format is valid. Authorized GSP live verification service (`verify-gstin` Edge Function) is not configured yet — submit your GST certificate for manual review.',
      };
    }

    if (data && data.verified === true) {
      return {
        configured: true,
        validFormat: true,
        status: 'verified',
        message: String(data.message || 'GSTIN verified via authorized provider.'),
      };
    }

    return {
      configured: Boolean(data?.configured),
      validFormat: true,
      status: 'format_only',
      message: String(
        data?.message ||
          'GSTIN format is valid, awaiting authorized provider or manual compliance review.',
      ),
    };
  } catch {
    return {
      configured: false,
      validFormat: true,
      status: 'not_configured',
      message:
        'Format is valid. Live GSP verification is not configured yet — you can submit for manual compliance review.',
    };
  }
}

export interface SsoRedeemResult {
  ok: boolean;
  vendorId?: string;
  error?: string;
}

/**
 * Redeems a single-use, 2-minute handoff code from the URL hash fragment via
 * `redeem-vendor-sso-handoff` Edge Function and establishes the Supabase Auth session.
 */
export async function redeemVendorSsoHandoff(code: string): Promise<SsoRedeemResult> {
  if (!supabase) {
    return { ok: false, error: 'Supabase is not configured.' };
  }
  const normalized = code.trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(normalized)) {
    return { ok: false, error: 'Invalid handoff code format.' };
  }

  try {
    const { data, error } = await supabase.functions.invoke('redeem-vendor-sso-handoff', {
      body: { code: normalized },
    });

    if (error || !data?.token_hash) {
      return {
        ok: false,
        error:
          'SSO handoff link is expired, already used, or the handoff service is not deployed yet. Sign in with your Vendor Portal email and password below.',
      };
    }

    const { error: verifyErr } = await supabase.auth.verifyOtp({
      token_hash: String(data.token_hash),
      type: 'magiclink',
    });

    if (verifyErr) {
      return {
        ok: false,
        error: verifyErr.message || 'Could not establish vendor session from handoff.',
      };
    }

    return {
      ok: true,
      vendorId: typeof data.vendor_id === 'string' ? data.vendor_id : undefined,
    };
  } catch {
    return {
      ok: false,
      error: 'Unable to redeem SSO handoff right now. Please sign in manually.',
    };
  }
}
