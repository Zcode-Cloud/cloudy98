import type { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { signOutAdmin } from '@/app/[locale]/admin/actions';
import {
  HomeIcon,
  PackageIcon,
  ShieldIcon,
  ShoppingBagIcon,
  UserIcon,
  ArrowIcon
} from '@/components/ui/icons';

type AdminSection = 'dashboard' | 'products' | 'orders' | 'users' | 'shipping';

export async function AdminShell({
  locale,
  active,
  title,
  description,
  actions,
  children
}: {
  locale: string;
  active: AdminSection;
  title: string;
  description: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const t = await getTranslations('admin');
  const items = [
    { key: 'dashboard' as const, href: '/admin', label: t('dashboard'), icon: HomeIcon },
    { key: 'products' as const, href: '/admin/products', label: t('products'), icon: PackageIcon },
    { key: 'orders' as const, href: '/admin/orders', label: t('orders'), icon: ShoppingBagIcon },
    { key: 'users' as const, href: '/admin/users', label: t('usersNav'), icon: UserIcon },
    { key: 'shipping' as const, href: '/admin/shipping', label: t('shipping'), icon: ArrowIcon }
  ];

  return (
    <div className="bg-[#f5f7fb]">
      <section className="relative overflow-hidden bg-ink-950 text-white">
        <div className="hero-glow absolute inset-0 opacity-60" />
        <div className="site-container relative py-8 sm:py-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <div className="section-kicker !text-brand-300">
                <ShieldIcon className="h-4 w-4" />
                {t('administration')}
              </div>
              <h1 className="mt-3 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">
                {title}
              </h1>
              <p className="mt-3 text-sm leading-6 text-slate-300 sm:text-base">{description}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {actions}
              <form action={signOutAdmin}>
                <input type="hidden" name="locale" value={locale} />
                <button
                  type="submit"
                  className="rounded-full px-4 py-2.5 text-sm font-bold text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
                >
                  {t('signOut')}
                </button>
              </form>
            </div>
          </div>

          <nav
            className="mt-8 flex gap-2 overflow-x-auto pb-1"
            aria-label={t('administration')}
          >
            {items.map((item) => {
              const Icon = item.icon;
              const isActive = active === item.key;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={cn(
                    'inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition-colors',
                    isActive
                      ? 'bg-white text-ink-950 shadow-sm'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </section>
      <div className="site-container py-8 sm:py-10">{children}</div>
    </div>
  );
}
