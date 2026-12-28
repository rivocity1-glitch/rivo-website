import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export interface CustomerProfile {
  id: string;
  auth_user_id: string | null;
  customer_name: string;
  email: string | null;
  phone: string;
  created_at: string | null;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  customer: CustomerProfile | null;
  loading: boolean;
  isAuthenticated: boolean;
  isConfigured: boolean;
  authError: string | null;
  clearAuthError: () => void;
  refreshCustomer: () => Promise<CustomerProfile | null>;
  verifyCustomerForUser: (authUser: User) => Promise<CustomerProfile>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [authError, setAuthError] = useState<string | null>(null);
  const verifyingRef = useRef<string | null>(null);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const fetchCustomerRow = useCallback(async (authUserId: string): Promise<CustomerProfile | null> => {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('customers')
      .select('id, auth_user_id, customer_name, email, phone, created_at')
      .eq('auth_user_id', authUserId)
      .maybeSingle();

    if (error) {
      throw new Error(error.message || 'Unable to verify your RivoCity customer account.');
    }
    return (data as CustomerProfile | null) ?? null;
  }, []);

  const verifyCustomerForUser = useCallback(
    async (authUser: User): Promise<CustomerProfile> => {
      if (!supabase) {
        throw new Error('Authentication service is not configured.');
      }
      const existing = await fetchCustomerRow(authUser.id);
      if (!existing) {
        await supabase.auth.signOut();
        setSession(null);
        setUser(null);
        setCustomer(null);
        throw new Error('This account is not registered as a RivoCity customer.');
      }
      setUser(authUser);
      setCustomer(existing);
      setAuthError(null);
      return existing;
    },
    [fetchCustomerRow],
  );

  const refreshCustomer = useCallback(async (): Promise<CustomerProfile | null> => {
    if (!supabase) return null;
    const {
      data: { user: currentUser },
      error,
    } = await supabase.auth.getUser();

    if (error || !currentUser) {
      setSession(null);
      setUser(null);
      setCustomer(null);
      return null;
    }

    const row = await fetchCustomerRow(currentUser.id);
    if (!row) {
      return null;
    }
    setUser(currentUser);
    setCustomer(row);
    return row;
  }, [fetchCustomerRow]);

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUser(null);
    setCustomer(null);
    setAuthError(null);
  }, []);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    let mounted = true;

    const validateSession = async (currentSession: Session | null, allowMissingDuringSignup = false) => {
      if (!currentSession?.user) {
        if (!mounted) return;
        setSession(null);
        setUser(null);
        setCustomer(null);
        setLoading(false);
        return;
      }

      if (verifyingRef.current === currentSession.user.id) {
        return;
      }
      verifyingRef.current = currentSession.user.id;

      try {
        // Confirm the token is still valid with Supabase Auth server
        const {
          data: { user: verifiedUser },
          error: userError,
        } = await supabase!.auth.getUser();

        if (userError || !verifiedUser) {
          await supabase!.auth.signOut();
          if (!mounted) return;
          setSession(null);
          setUser(null);
          setCustomer(null);
          setAuthError('Your session expired. Please sign in again.');
          setLoading(false);
          return;
        }

        const row = await fetchCustomerRow(verifiedUser.id);
        if (!mounted) return;

        if (!row) {
          if (allowMissingDuringSignup) {
            setSession(currentSession);
            setUser(verifiedUser);
            setCustomer(null);
            setLoading(false);
            return;
          }
          // Non-customer auth account (matching Android Customer app behavior)
          await supabase!.auth.signOut();
          setSession(null);
          setUser(null);
          setCustomer(null);
          setAuthError('This account is not registered as a RivoCity customer.');
          setLoading(false);
          return;
        }

        setSession(currentSession);
        setUser(verifiedUser);
        setCustomer(row);
        setAuthError(null);
        setLoading(false);
      } catch (err) {
        console.error('Customer session validation failed:', err);
        if (!mounted) return;
        setSession(null);
        setUser(null);
        setCustomer(null);
        setAuthError('Unable to restore your session right now. Please sign in again.');
        setLoading(false);
      } finally {
        verifyingRef.current = null;
      }
    };

    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      const path = window.location.pathname;
      if (path === '/reset-password' || path.startsWith('/vendor')) {
        if (mounted) setLoading(false);
        return;
      }
      validateSession(initialSession, path === '/signup');
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === 'SIGNED_OUT') {
        if (!mounted) return;
        setSession(null);
        setUser(null);
        setCustomer(null);
        setLoading(false);
        return;
      }

      if (event === 'TOKEN_REFRESHED' && nextSession) {
        if (!mounted) return;
        setSession(nextSession);
        setUser(nextSession.user);
        return;
      }

      if (event === 'SIGNED_IN' || event === 'USER_UPDATED') {
        const path = window.location.pathname;
        if (path === '/reset-password' || path.startsWith('/vendor')) {
          if (mounted) setLoading(false);
          return;
        }
        const isSignupRoute = path === '/signup';
        // Avoid deadlocks by deferring async Supabase queries outside the auth callback
        window.setTimeout(() => {
          if (mounted) {
            validateSession(nextSession, isSignupRoute);
          }
        }, 0);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchCustomerRow]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user,
      customer,
      loading,
      isAuthenticated: Boolean(session && user && customer),
      isConfigured: isSupabaseConfigured,
      authError,
      clearAuthError,
      refreshCustomer,
      verifyCustomerForUser,
      signOut,
    }),
    [session, user, customer, loading, authError, clearAuthError, refreshCustomer, verifyCustomerForUser, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
