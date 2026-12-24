'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { useCart } from '@/components/providers/cart-provider';
import { LanguageSwitcher } from '@/components/language-switcher';

export function Header() {
  const t = useTranslations('nav');
  const { count } = useCart();
  const pathname = usePathname();

  const links = [
    { href: '/', label: t('home') },
    { href: '/products', label: t('products') },
    { href: '/cart', label: t('cart') }
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
        <Link href="/" className="text-xl font-bold text-teal-700">
          ☁️ Cloudy
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`text-sm font-medium transition-colors hover:text-teal-700 ${
                pathname === l.href ? 'text-teal-700' : 'text-slate-600'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <Link
            href="/cart"
            className="relative rounded-full bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-600"
          >
            🛒 {t('cart')}
            {count > 0 && (
              <span className="absolute -top-1 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
