'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Logo } from '@/components/ui/logo';
import { HeadphonesIcon, ShieldIcon, TruckIcon } from '@/components/ui/icons';

export function Footer() {
  const t = useTranslations('footer');

  return (
    <footer className="mt-16 bg-ink-950 text-white">
      <div className="site-container py-12 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" aria-label="Cloudy Market home">
              <Logo inverted />
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-6 text-slate-400">{t('tagline')}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs text-slate-300">
                <TruckIcon className="h-4 w-4 text-brand-300" />
                {t('delivery')}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs text-slate-300">
                <ShieldIcon className="h-4 w-4 text-brand-300" />
                {t('secure')}
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white">{t('shop')}</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li>
                <Link href="/products" className="transition-colors hover:text-white">
                  {t('allProducts')}
                </Link>
              </li>
              <li>
                <Link href="/products?sort=cheapest" className="transition-colors hover:text-white">
                  {t('deals')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white">{t('account')}</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li>
                <Link href="/account" className="transition-colors hover:text-white">
                  {t('myAccount')}
                </Link>
              </li>
              <li>
                <Link href="/orders" className="transition-colors hover:text-white">
                  {t('orders')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white">{t('contact')}</h3>
            <div className="mt-4 flex items-start gap-2 text-sm leading-6 text-slate-400">
              <HeadphonesIcon className="mt-1 h-4 w-4 shrink-0 text-brand-300" />
              <p>
                Erbil, Kurdistan Region
                <br />
                <a href="mailto:support@cloudy-market.com" className="hover:text-white">
                  support@cloudy-market.com
                </a>
                <br />
                +964 750 000 0000
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="site-container flex flex-col gap-2 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Cloudy Market. {t('rights')}</span>
          <span className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {t('madeWithCare')}
          </span>
        </div>
      </div>
    </footer>
  );
}
