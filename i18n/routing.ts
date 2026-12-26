import { defineRouting } from 'next-intl/routing';

export const locales = ['ku', 'ar', 'en'] as const;
export type Locale = (typeof locales)[number];

export const routing = defineRouting({
  // `ku` (Kurdish/Sorani) is the primary, RTL language.
  locales,
  defaultLocale: 'ku',
  // Always show the locale prefix (e.g. /ku, /ar, /en) for clarity.
  localePrefix: 'always'
});


