import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { useLanguage } from '../i18n/LanguageContext';

const NotFound: React.FC = () => {
  const { t } = useLanguage();

  return (
    <section className="flex min-h-[70vh] flex-col items-center justify-center bg-white px-6 text-center">
      <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#16864A]">
        {t('notFound.eyebrow', '404 Error')}
      </span>
      <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[#0D0D0D] sm:text-5xl">
        {t('notFound.title', 'Page not found.')}
      </h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-[#5C5C66]">
        {t('notFound.body', 'The page you are looking for does not exist or may have moved.')}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/">
          <Button variant="primary">{t('notFound.home', 'Go home')}</Button>
        </Link>
        <Link to="/contact">
          <Button variant="outline">{t('notFound.support', 'Contact support')}</Button>
        </Link>
      </div>
    </section>
  );
};

export default NotFound;
