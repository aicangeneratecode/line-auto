import createMiddleware from 'next-intl/middleware';
import { locales, defaultLocale } from './i18n/config';

export default createMiddleware({
  locales,
  defaultLocale,
  alternateLinks: false, // Page metadata supplies matching canonical hreflang URLs.
  localePrefix: 'always', // или 'as-needed' – лучше 'always' для чёткой структуры
});

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};