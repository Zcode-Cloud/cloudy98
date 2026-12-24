'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

export function Footer() {
  const t = useTranslations('footer');

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="text-lg font-bold text-teal-700">☁️ Cloudy Market</div>
          <p className="mt-2 text-sm text-slate-500">{t('tagline')}</p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-800">{t('shop')}</h3>
          <ul className="mt-2 space-y-1 text-sm text-slate-500">
            <li>
              <Link href="/products" className="hover:text-teal-700">
                {t('allProducts')}
              </Link>
            </li>
            <li>
              <Link href="/products?sort=cheapest" className="hover:text-teal-700">
                {t('deals')}
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-800">{t('account')}</h3>
          <ul className="mt-2 space-y-1 text-sm text-slate-500">
            <li>
              <Link href="/account" className="hover:text-teal-700">
                {t('myAccount')}
              </Link>
            </li>
            <li>
              <Link href="/orders" className="hover:text-teal-700">
                {t('orders')}
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-800">{t('contact')}</h3>
          <p className="mt-2 text-sm text-slate-500">
            Erbil, Kurdistan Region
            <br />
            support@cloudy-market.com
            <br />
            +964 750 000 0000
          </p>
        </div>
      </div>
      <div className="border-t border-slate-100 py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Cloudy Market. {t('rights')}
      </div>
    </footer>
  );
}
