'use client';

import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { locales, type Locale } from '@/i18n/routing';
import { ChevronDownIcon, GlobeIcon } from '@/components/ui/icons';

const LABELS: Record<Locale, string> = {
  ku: 'کوردی',
  ar: 'العربية',
  en: 'English'
};

export function LanguageSwitcher() {
  const locale = useLocale();
  const t = useTranslations('nav');
  const router = useRouter();
  const pathname = usePathname();

  function handleChange(next: string) {
    router.replace(pathname, { locale: next as Locale });
  }

  return (
    <div className="relative">
      <GlobeIcon className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <select
        aria-label={t('language')}
        value={locale}
        onChange={(event) => handleChange(event.target.value)}
        className="h-10 appearance-none rounded-full border border-slate-200 bg-white ps-9 pe-8 text-xs font-semibold text-slate-600 outline-none transition-colors hover:border-brand-200 focus:border-brand-400"
      >
        {locales.map((item) => (
          <option key={item} value={item}>
            {LABELS[item]}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute end-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
    </div>
  );
}
