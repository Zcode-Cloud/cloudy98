import Image from 'next/image';
import { unstable_setRequestLocale, getTranslations } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/admin';
import { getProducts } from '@/lib/data';
import { listAdminOrders, getDashboardStats } from '@/lib/admin/queries';
import { Link } from '@/i18n/navigation';
import { formatPrice, localize } from '@/lib/utils';
import { AdminShell } from '@/components/admin/admin-shell';
import { StatusBadge } from '@/components/admin/status-badge';
import { ArrowIcon, ArrowUpRightIcon, ActivityIcon, PackageIcon, ShoppingBagIcon, UserIcon } from '@/components/ui/icons';

export default async function AdminPage({
  params: { locale }
}: {
  params: { locale: string };
}) {
  unstable_setRequestLocale(locale);
  await requireAdmin(locale);
  const [t, orderT, stats, orders, products] = await Promise.all([
    getTranslations('admin'),
    getTranslations('orders'),
    getDashboardStats(),
    listAdminOrders(),
    getProducts()
  ]);
  const lowStock = products.filter((product) => product.stock <= 10);
  const recent = orders.slice(0, 5);

  const cards = [
    { label: t('stats.sales'), value: formatPrice(stats.totalSales, locale), icon: ActivityIcon },
    { label: t('stats.newOrders'), value: String(stats.newOrders), icon: ShoppingBagIcon },
    { label: t('stats.users'), value: String(stats.totalUsers), icon: UserIcon },
    { label: t('stats.lowStock'), value: String(lowStock.length), icon: PackageIcon }
  ];

  return (
    <AdminShell
      locale={locale}
      active="dashboard"
      title={t('title')}
      description={t('dashboardDescription')}
      actions={
        <Link
          href="/products"
          className="btn-secondary !border-white/20 !bg-white/10 !text-white hover:!bg-white/15 hover:!text-white"
        >
          {t('viewStore')}
        </Link>
      }
    >
      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="surface-card flex items-center gap-4 p-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <div className="truncate text-2xl font-extrabold tracking-tight text-slate-950">{card.value}</div>
                <div className="text-xs font-semibold text-slate-500">{card.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section className="surface-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="font-extrabold text-slate-950">{t('recentOrders')}</h2>
            <Link href="/admin/orders" className="inline-flex items-center gap-1 text-sm font-bold text-brand-700 hover:text-brand-900">
              {t('viewAll')}
              <ArrowIcon className="h-4 w-4 dir-flip" />
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="p-5 text-sm text-slate-500">{t('noOrders')}</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recent.map((order) => (
                <li key={order.id} className="flex items-center justify-between gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <div className="font-mono text-xs font-bold text-slate-800">{order.trackingCode}</div>
                    <div className="mt-1 truncate text-sm text-slate-500">
                      {order.customerName} · {order.city}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="font-extrabold text-brand-700">{formatPrice(order.total, locale)}</span>
                    <StatusBadge status={order.status} label={orderT(`statuses.${order.status.toLowerCase()}`)} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="surface-card p-5">
          <h2 className="mb-4 font-extrabold text-slate-950">{t('lowStockItems')}</h2>
          {lowStock.length === 0 ? (
            <p className="text-sm text-slate-500">{t('noLowStock')}</p>
          ) : (
            <ul className="space-y-3">
              {lowStock.slice(0, 6).map((product) => (
                <li key={product.id} className="flex items-center gap-3">
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                    {product.images[0] && (
                      <Image src={product.images[0]} alt="" fill sizes="40px" className="object-cover" />
                    )}
                  </div>
                  <Link
                    href={`/admin/products/${product.id}`}
                    className="min-w-0 flex-1 truncate text-sm font-bold text-slate-800 hover:text-brand-700"
                  >
                    {localize(product.name, locale)}
                  </Link>
                  <span className="text-xs font-extrabold text-amber-700">{product.stock}</span>
                  <ArrowUpRightIcon className="h-4 w-4 text-slate-400" />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
