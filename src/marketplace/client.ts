const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const SESSION_KEY = 'rivo_web_session_v1';

export interface AuthUser { id: string; email?: string; phone?: string; }
export interface AuthSession { access_token: string; refresh_token: string; expires_at?: number; user: AuthUser; }

function configured() { return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY); }
function readSession(): AuthSession | null {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null') as AuthSession | null; }
  catch { return null; }
}
function saveSession(session: AuthSession | null) {
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else localStorage.removeItem(SESSION_KEY);
}
let refreshPromise: Promise<AuthSession | null> | null = null;

async function freshSession(): Promise<AuthSession | null> {
  const session = readSession();
  if (!session) return null;
  if (!session.expires_at || session.expires_at * 1000 > Date.now() + 60_000) return session;
  if (!session.refresh_token) { saveSession(null); return null; }
  if (!refreshPromise) {
    refreshPromise = fetch(SUPABASE_URL + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      headers: { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: session.refresh_token }),
    }).then(async response => {
      if (!response.ok) throw new Error('Your session has expired. Please sign in again.');
      const data = await response.json();
      const next: AuthSession = { ...data, expires_at: Math.floor(Date.now() / 1000) + Number(data.expires_in || 3600) };
      saveSession(next);
      return next;
    }).catch(() => { saveSession(null); return null; }).finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}

async function request<T>(path: string, init: RequestInit = {}, authenticated = false): Promise<T> {
  if (!configured()) throw new Error('Marketplace connection is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to the website environment.');
  const session = authenticated ? await freshSession() : readSession();
  const headers = new Headers(init.headers);
  headers.set('apikey', SUPABASE_ANON_KEY);
  headers.set('Authorization', 'Bearer ' + (session?.access_token || SUPABASE_ANON_KEY));
  if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  const response = await fetch(SUPABASE_URL + path, { ...init, headers });
  const body = await response.text();
  let data: unknown = null;
  try { data = body ? JSON.parse(body) : null; } catch { data = body; }
  if (!response.ok) {
    const message = typeof data === 'object' && data && 'message' in data ? String((data as {message: unknown}).message) : 'Request failed (' + response.status + ')';
    throw new Error(message);
  }
  return data as T;
}

export const supabaseWeb = {
  isConfigured: configured,
  session: readSession,
  async getUser(): Promise<AuthUser | null> {
    const session = await freshSession();
    if (!session) return null;
    return request<AuthUser>('/auth/v1/user', {}, true);
  },
  async signIn(email: string, password: string): Promise<AuthSession> {
    const data = await request<Omit<AuthSession, 'expires_at'> & { expires_in?: number }>('/auth/v1/token?grant_type=password', {
      method: 'POST', body: JSON.stringify({ email, password }),
    });
    const session: AuthSession = { ...data, expires_at: Math.floor(Date.now() / 1000) + Number(data.expires_in || 3600) };
    saveSession(session);
    return session;
  },
  async signUp(email: string, password: string, name: string): Promise<{ session: AuthSession | null; needsConfirmation: boolean }> {
    const data = await request<{ access_token?: string; refresh_token?: string; expires_in?: number; user: AuthUser }>('/auth/v1/signup', {
      method: 'POST', body: JSON.stringify({ email, password, data: { full_name: name } }),
    });
    if (!data.access_token || !data.refresh_token) return { session: null, needsConfirmation: true };
    const session: AuthSession = { ...data, access_token: data.access_token, refresh_token: data.refresh_token, expires_at: Math.floor(Date.now() / 1000) + Number(data.expires_in || 3600) };
    saveSession(session);
    return { session, needsConfirmation: false };
  },
  async signOut() {
    const session = await freshSession();
    if (session) await request('/auth/v1/logout', { method: 'POST' }, true).catch(() => undefined);
    saveSession(null);
  },
  async get<T>(table: string, query: string, authenticated = false): Promise<T> {
    return request<T>('/rest/v1/' + table + '?' + query, {}, authenticated);
  },
  async insert<T>(table: string, value: unknown, authenticated = true): Promise<T> {
    return request<T>('/rest/v1/' + table, { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify(value) }, authenticated);
  },
  async patch<T>(table: string, query: string, value: unknown): Promise<T> {
    return request<T>('/rest/v1/' + table + '?' + query, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify(value) }, true);
  },
  async delete(table: string, query: string): Promise<void> {
    await request('/rest/v1/' + table + '?' + query, { method: 'DELETE' }, true);
  },
  async rpc<T>(name: string, args: unknown): Promise<T> {
    return request<T>('/rest/v1/rpc/' + name, { method: 'POST', body: JSON.stringify(args) }, true);
  },
};
