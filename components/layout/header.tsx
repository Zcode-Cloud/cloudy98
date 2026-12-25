'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { useCart } from '@/components/providers/cart-provider';
import { LanguageSwitcher } from '@/components/language-switcher';
import { Logo } from '@/components/ui/logo';
import {
  CloseIcon,
  MenuIcon,
  ShoppingBagIcon,
  SparklesIcon,
  UserIcon
} from '@/components/ui/icons';
import { cn } from '@/lib/utils';

export function Header() {
  const t = useTranslations('nav');
  const { count } = useCart();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { href: '/', label: t('home') },
    { href: '/products', label: t('products') },
    { href: '/account', label: t('account') },
    { href: '/admin', label: t('admin') }
  ];

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <>
      <div className="bg-ink-950 text-white">
        <div className="site-container flex min-h-9 items-center justify-between gap-4 py-2 text-xs">
          <span className="inline-flex items-center gap-2 text-slate-300">
            <SparklesIcon className="h-4 w-4 text-brand-300" />
            {t('announcement')}
          </span>
          <Link
            href="/account"
            className="hidden items-center gap-1.5 font-medium text-slate-300 transition-colors hover:text-white sm:inline-flex"
          >
            <UserIcon className="h-4 w-4" />
            {t('account')}
          </Link>
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="site-container flex h-20 items-center justify-between gap-4">
          <Link
            href="/"
            className="header-logo"
            aria-label="Cloudy Market home"
            onClick={() => setMenuOpen(false)}
          >
            <Logo />
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'rounded-full px-4 py-2 text-sm font-semibold transition-colors',
                  isActive(link.href)
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>
            <Link
              href="/account"
              className="hidden h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 sm:flex"
              aria-label={t('account')}
            >
              <UserIcon className="h-5 w-5" />
            </Link>
            <Link
              href="/cart"
              className="btn-primary relative h-11"
              aria-label={t('cart')}
            >
              <ShoppingBagIcon className="h-5 w-5" />
              <span className="hidden sm:inline">{t('cart')}</span>
              {count > 0 && (
                <span className="absolute -end-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-amber-400 px-1 text-[10px] font-extrabold text-ink-950">
                  {count}
                </span>
              )}
            </Link>
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-700 transition-colors hover:bg-slate-50 md:hidden"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-label="Menu"
            >
              {menuOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="border-t border-slate-100 bg-white md:hidden" aria-label="Mobile navigation">
            <div className="site-container grid gap-1 py-3">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    'rounded-xl px-4 py-3 text-sm font-semibold',
                    isActive(link.href)
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-slate-600 hover:bg-slate-50'
                  )}
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-1 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 sm:hidden">
                <span className="text-sm font-semibold text-slate-600">{t('language')}</span>
                <LanguageSwitcher />
              </div>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
