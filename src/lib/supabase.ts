import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Shared Supabase client for the RivoCity website.
 * Connects to the exact same Supabase project as the RivoCity Customer Android app
 * using only public/browser-safe credentials (never service_role keys).
 */
export const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
export const SUPABASE_ANON_KEY = (
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ||
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) ||
  ''
).trim();

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

let client: SupabaseClient | null = null;

if (isSupabaseConfigured) {
  client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: 'pkce',
      storageKey: 'rivocity-customer-auth',
    },
  });
}

export const supabase = client;

export const VENDOR_PORTAL_URL =
  ((import.meta.env.VITE_VENDOR_PORTAL_URL as string | undefined)?.trim() || 'https://vendor.rivocity.com').replace(
    /\/+$/,
    '',
  );

export const SUPPORT_EMAIL = 'support@rivocity.com';
export const INSTAGRAM_URL = 'https://www.instagram.com/rivocity.1/';
export const RIDER_INSTAGRAM_DM_URL =
  "https://ig.me/m/rivocity.1?text=Hi%20RivoCity!%20I'm%20interested%20in%20joining%20as%20a%20delivery%20rider.%20Please%20share%20the%20registration%20process%20and%20requirements.";
