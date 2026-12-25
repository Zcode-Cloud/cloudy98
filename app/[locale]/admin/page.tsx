import { unstable_setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { getProducts } from '@/lib/data';
import { Link } from '@/i18n/navigation';
import { formatPrice, localize } from '@/lib/utils';

const MOCK_ORDERS = [
  { code: 'ORD-K3M9X2PQ', status: 'PENDING', city: 'Erbil', total: 64, date: '2026-12-22' },
  { code: 'ORD-A8F1R5TT', status: 'CONFIRMED', city: 'Baghdad', total: 128, date: '2026-12-21' },
  { code: 'ORD-Z7Q4W9NB', status: 'SHIPPED', city: 'Mosul', total: 42, date: '2026-12-20' },
  { code: 'ORD-P2L6C3HD', status: 'DELIVERED', city: 'Erbil', total: 89, date: '2026-12-18' },
  { code: 'ORD-J5V8E1KY', status: 'CANCELLED', city: 'Basra', total: 27, date: '2026-12-17' }
];

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-700',
  CONFIRMED: 'bg-blue-100 text-blue-700',
  SHIPPED: 'bg-indigo-100 text-indigo-700',
  DELIVERED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700'
};

export default async function AdminPage({
  params: { locale }
}: {
  params: { locale: string };
}) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations('admin');
  const products = await getProducts();

  const totalSales = MOCK_ORDERS.filter((o) => o.status !== 'CANCELLED').reduce(
    (s, o) => s + o.total,
    0
  );
  const pendingCount = MOCK_ORDERS.filter((o) => o.status === 'PENDING').length;
  const lowStock = products.filter((p) => p.stock <= 10);

  const stats = [
    { label: t('totalSales'), value: formatPrice(totalSales, locale), icon: '💰' },
    { label: t('newOrders'), value: String(pendingCount), icon: '🆕' },
    { label: t('totalUsers'), value: '1,248', icon: '👥' },
    { label: t('lowStock'), value: String(lowStock.length), icon: '⚠️' }
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">{t('title')}</h1>
        <div className="flex gap-2">
          <Link
            href="/admin/products"
            className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
          >
            {t('manageProducts')}
          </Link>
          <Link
            href="/admin/orders"
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-brand-500"
          >
            {t('manageOrders')}
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-2xl">{s.icon}</div>
            <div className="mt-2 text-2xl font-extrabold text-slate-900">{s.value}</div>
            <div className="text-sm text-slate-500">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent orders */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 text-lg font-bold">{t('recentOrders')}</h2>
          <ul className="divide-y divide-slate-100">
            {MOCK_ORDERS.map((o) => (
              <li key={o.code} className="flex items-center justify-between gap-2 py-3">
                <div>
                  <div className="text-sm font-mono font-medium text-slate-800">{o.code}</div>
                  <div className="text-xs text-slate-400">
                    {o.city} · {o.date}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_COLORS[o.status]}`}>
                    {o.status}
                  </span>
                  <span className="text-sm font-bold text-brand-700">
                    {formatPrice(o.total, locale)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Low stock */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 text-lg font-bold">{t('lowStock')}</h2>
          <ul className="divide-y divide-slate-100">
            {lowStock.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-2 py-3">
                <span className="text-sm text-slate-700">{localize(p.name, locale)}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    p.stock === 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {p.stock}
                </span>
              </li>
            ))}
            {lowStock.length === 0 && (
              <li className="py-3 text-sm text-slate-400">{t('noLowStock')}</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
