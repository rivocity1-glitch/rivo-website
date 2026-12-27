/**
 * Safely validates post-login redirect targets to prevent open-redirect attacks.
 * Only permits same-origin single-slash relative paths.
 */
export function getSafeRedirectPath(raw: string | null | undefined, fallback = '/account'): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return fallback;
  }
  if (trimmed === '/login' || trimmed === '/signup') {
    return fallback;
  }
  return trimmed;
}

export function buildLoginRedirectUrl(pathname: string, search = ''): string {
  const target = `${pathname}${search}`;
  return `/login?redirect=${encodeURIComponent(getSafeRedirectPath(target, '/account'))}`;
}
