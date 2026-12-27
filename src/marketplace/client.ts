import { isSupabaseConfigured, SUPABASE_ANON_KEY, SUPABASE_URL, supabase } from '../lib/supabase';

const CLEAN_URL = SUPABASE_URL.replace(/\/$/, '');

export interface AuthUser {
  id: string;
  email?: string;
  phone?: string;
}

export interface AuthSession {
  access_token: string;
  refresh_token: string;
  expires_at?: number;
  user: AuthUser;
}

async function request<T>(path: string, init: RequestInit = {}, authenticated = false): Promise<T> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Marketplace connection is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to the website environment.',
    );
  }

  let bearerToken = SUPABASE_ANON_KEY;
  if (authenticated) {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.access_token) {
      throw new Error('Your session has expired. Please sign in again.');
    }
    bearerToken = session.access_token;
  }

  const headers = new Headers(init.headers);
  headers.set('apikey', SUPABASE_ANON_KEY);
  headers.set('Authorization', `Bearer ${bearerToken}`);
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${CLEAN_URL}${path}`, { ...init, headers });
  const body = await response.text();
  let data: unknown;
  try {
    data = body ? JSON.parse(body) : null;
  } catch {
    data = body;
  }
  if (!response.ok) {
    const message =
      typeof data === 'object' && data && 'message' in data
        ? String((data as { message: unknown }).message)
        : `Request failed (${response.status})`;
    throw new Error(message);
  }
  return data as T;
}

/**
 * Unified Supabase REST helper for marketplace pages.
 * Shares the exact same Supabase Auth session (PKCE) as AuthContext, Login, Signup,
 * ForgotPassword, ResetPassword, and the RivoCity Customer Android app.
 */
export const supabaseWeb = {
  isConfigured: () => isSupabaseConfigured,
  async getUser(): Promise<AuthUser | null> {
    if (!supabase) return null;
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return null;
    return { id: user.id, email: user.email, phone: user.phone };
  },
  async signOut() {
    if (supabase) await supabase.auth.signOut();
  },
  async get<T>(table: string, query: string, authenticated = false): Promise<T> {
    return request<T>(`/rest/v1/${table}?${query}`, {}, authenticated);
  },
  async insert<T>(table: string, value: unknown, authenticated = true): Promise<T> {
    return request<T>(
      `/rest/v1/${table}`,
      {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify(value),
      },
      authenticated,
    );
  },
  async patch<T>(table: string, query: string, value: unknown): Promise<T> {
    return request<T>(
      `/rest/v1/${table}?${query}`,
      {
        method: 'PATCH',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify(value),
      },
      true,
    );
  },
  async delete(table: string, query: string): Promise<void> {
    await request(`/rest/v1/${table}?${query}`, { method: 'DELETE' }, true);
  },
  async rpc<T>(name: string, args: unknown = {}, authenticated = false): Promise<T> {
    return request<T>(
      `/rest/v1/rpc/${name}`,
      {
        method: 'POST',
        body: JSON.stringify(args),
      },
      authenticated,
    );
  },
};
