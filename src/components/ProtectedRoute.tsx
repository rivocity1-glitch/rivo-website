import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { buildLoginRedirectUrl } from '../lib/redirects';
import { useLanguage } from '../i18n/LanguageContext';

interface ProtectedRouteProps {
  children: React.ReactElement;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-6" role="status" aria-live="polite">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#E6E6E1] border-t-[#2ECC71]" />
        <p className="text-xs font-medium text-[#5C5C66]">{t('common.loading', 'Loading…')}</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={buildLoginRedirectUrl(location.pathname, location.search)} replace />;
  }

  return children;
};
