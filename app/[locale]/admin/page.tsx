import Image from 'next/image';
import { unstable_setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { getProducts } from '@/lib/data';
import { Link } from '@/i18n/navigation';
import { formatPrice, localize } from '@/lib/utils';
import { ADMIN_ORDERS, type AdminOrderStatus } from '@/lib/admin-data';
import { AdminShell } from '@/components/admin/admin-shell';
import { StatusBadge } from '@/components/admin/status-badge';
import {
  ActivityIcon,
  ArrowIcon,
  ArrowUpRightIcon,
  CheckIcon,
  PackageIcon,
  ShoppingBagIcon,
  UserIcon
} from '@/components/ui/icons';

export default async function AdminPage({
  params: { locale }
}: {
  params: { locale: string };
}) {
  unstable_setRequestLocale(locale);
  const [t, orderT, products] = await Promise.all([
    getTranslations('admin'),
    getTranslations('orders'),
    getProducts()
  ]);

  const totalSales = ADMIN_ORDERS.filter((order) => order.status !== 'CANCELLED').reduce(
    (sum, order) => sum + order.total,
    0
  );
  const pendingCount = ADMIN_ORDERS.filter((order) => order.status === 'PENDING').length;
  const lowStock = products.filter((product) => product.stock <= 10);
  const statusLabel = (status: AdminOrderStatus) =>
    orderT(`statuses.${status.toLowerCase()}`);

  const stats = [
    {
      label: t('totalSales'),
      value: formatPrice(totalSales, locale),
      icon: ActivityIcon,
      iconClass: 'bg-brand-50 text-brand-600'
    },
    {
      label: t('newOrders'),
      value: String(pendingCount),
      icon: ShoppingBagIcon,
      iconClass: 'bg-blue-50 text-blue-600'
    },
    {
      label: t('totalUsers'),
      value: '1,248',
      icon: UserIcon,
      iconClass: 'bg-violet-50 text-violet-600'
    },
    {
      label: t('lowStock'),
      value: String(lowStock.length),
      icon: PackageIcon,
      iconClass: 'bg-amber-50 text-amber-600'
    }
  ];

  return (
    <AdminShell
      active="dashboard"
      title={t('title')}
      description={t('dashboardDescription')}
      actions={
        <Link
          href="/products"
          className="btn-secondary !border-white/20 !bg-white/10 !text-white hover:!bg-white/15 hover:!text-white"
        >
          {t('viewStore')}
          <ArrowUpRightIcon className="h-4 w-4 dir-flip" />
        </Link>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="surface-card p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-slate-500">{stat.label}</span>
                <span className={`flex h-10 w-10 items-center justify-center rounded-2xl ${stat.iconClass}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <div className="mt-5 text-3xl font-extrabold tracking-[-0.04em] text-slate-950">
                {stat.value}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[1.35fr_1fr]">
        <section className="surface-card overflow-hidden">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 p-5">
            <div>
              <h2 className="text-lg font-extrabold text-slate-950">{t('recentOrders')}</h2>
            </div>
            <Link
              href="/admin/orders"
              className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-brand-700 hover:text-brand-900"
            >
              {t('viewAll')}
              <ArrowIcon className="h-4 w-4 dir-flip" />
            </Link>
          </div>
          <ul className="divide-y divide-slate-100">
            {ADMIN_ORDERS.map((order) => (
              <li
                key={order.code}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-slate-50 text-slate-500">
                    <ShoppingBagIcon className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="font-mono text-sm font-bold text-slate-800">{order.code}</div>
                    <div className="mt-1 text-xs text-slate-400">
                      {order.city} · {order.date}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <StatusBadge status={order.status} label={statusLabel(order.status)} />
                  <span className="min-w-20 text-end text-sm font-extrabold text-brand-700">
                    {formatPrice(order.total, locale)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="surface-card overflow-hidden">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 p-5">
            <div>
              <h2 className="text-lg font-extrabold text-slate-950">{t('lowStock')}</h2>
              <p className="mt-1 text-xs text-slate-400">{t('products')}</p>
            </div>
            <Link
              href="/admin/products"
              className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-brand-700 hover:text-brand-900"
            >
              {t('viewAll')}
              <ArrowIcon className="h-4 w-4 dir-flip" />
            </Link>
          </div>
          {lowStock.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-12 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <CheckIcon className="h-6 w-6" />
              </span>
              <p className="mt-4 text-sm font-semibold text-slate-600">{t('noLowStock')}</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {lowStock.slice(0, 5).map((product) => (
                <li key={product.id} className="flex items-center gap-3 p-4 sm:px-5">
                  <Link
                    href="/admin/products"
                    className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-slate-100"
                  >
                    <Image
                      src={product.images[0] || 'https://picsum.photos/seed/placeholder/100/100'}
                      alt=""
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      href="/admin/products"
                      className="block truncate text-sm font-bold text-slate-800 hover:text-brand-700"
                    >
                      {localize(product.name, locale)}
                    </Link>
                    <div className="mt-1 text-xs text-slate-400">{product.brand}</div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                      product.stock === 0
                        ? 'bg-rose-50 text-rose-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {product.stock}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
