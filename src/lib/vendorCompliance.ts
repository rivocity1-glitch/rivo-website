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

export type ComplianceDocumentType =
  | 'gstin'
  | 'fssai'
  | 'drug_license_20'
  | 'drug_license_20c'
  | 'drug_license_21'
  | 'drug_license_21c'
  | 'business_registration'
  | 'medical_certificate'
  | 'other';

export interface ComplianceDocRecord {
  id: string;
  vendor_id: string;
  document_type: ComplianceDocumentType;
  document_number: string | null;
  file_path: string | null;
  mime_type: string | null;
  file_size_bytes: number | null;
  is_sensitive: boolean;
  status: ComplianceStatus;
  expiry_date: string | null;
  rejection_reason: string | null;
  verification_method: string | null;
  verified_at: string | null;
  submitted_at: string | null;
  updated_at: string;
}

export interface ComplianceEventRecord {
  id: string;
  document_id: string;
  previous_status: string | null;
  new_status: string;
  note: string | null;
  actor_role: string;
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

export function isValidGstinFormat(value: string): boolean {
  return GSTIN_REGEX.test(value.trim().toUpperCase());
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
      type: 'business_registration',
      label: 'Business Registration / Shop Act',
      shortLabel: 'Business Reg.',
      required: true,
      sensitive: false,
      hasExpiry: true,
      numberLabel: 'Registration / Udyam / Shop Act Number',
      numberPlaceholder: 'e.g. UDYAM-MH-00-0000000',
      whyRequired:
        'Helps establish lawful business identity for payouts, invoicing, and store verification.',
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
        ? 'Optional supplementary certificate stored in encrypted private storage. Submit only if requested for your licence category.'
        : 'Not required for general retail stores. Stored privately only when legally or operationally required.',
    },
  ];
}

export async function uploadComplianceDocumentFile(
  vendorId: string,
  docType: ComplianceDocumentType,
  file: File,
): Promise<{ path: string; mimeType: string; sizeBytes: number }> {
  if (!supabase) {
    throw new Error('Supabase is not configured in this environment.');
  }
  if (!ALLOWED_UPLOAD_MIME_TYPES.includes(file.type)) {
    throw new Error('Unsupported file format. Upload a PDF, JPG, PNG, or WEBP file.');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('File must be 10 MB or smaller.');
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'pdf';
  const safeExt = ['pdf', 'jpg', 'jpeg', 'png', 'webp'].includes(ext) ? ext : 'pdf';
  const path = `${vendorId}/${docType}-${Date.now()}.${safeExt}`;

  const { error } = await supabase.storage.from(COMPLIANCE_BUCKET).upload(path, file, {
    contentType: file.type,
    upsert: false,
  });

  if (error) {
    throw new Error(error.message || 'Unable to upload document to secure storage.');
  }

  return {
    path,
    mimeType: file.type,
    sizeBytes: file.size,
  };
}

export async function createSignedDocumentUrl(filePath: string): Promise<string | null> {
  if (!supabase || !filePath) return null;
  const { data, error } = await supabase.storage
    .from(COMPLIANCE_BUCKET)
    .createSignedUrl(filePath, 60 * 5);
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
