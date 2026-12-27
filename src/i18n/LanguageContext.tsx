import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { en } from './translations/en';
import { hi } from './translations/hi';
import { mr } from './translations/mr';

export type Language = 'en' | 'hi' | 'mr';

const translations: Record<Language, Record<string, string>> = { en, hi, mr };

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string, fallback?: string, vars?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function interpolate(text: string, vars?: Record<string, string | number>): string {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (_, k: string) => (k in vars ? String(vars[k]) : `{${k}}`));
}

export const LanguageProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window === 'undefined') return 'en';
    const saved = window.localStorage.getItem('rivo-language');
    return saved === 'hi' || saved === 'mr' || saved === 'en' ? saved : 'en';
  });

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('rivo-language', next);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang =
      language === 'hi' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : 'en-IN';
    document.documentElement.setAttribute('data-language', language);
  }, [language]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      t: (key, fallback, vars) => {
        const raw = translations[language][key] ?? translations.en[key] ?? fallback ?? key;
        return interpolate(raw, vars);
      },
    }),
    [language, setLanguage],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useLanguage = (): LanguageContextValue => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
};
