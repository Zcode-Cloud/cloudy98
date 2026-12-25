import { unstable_setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { formatPrice } from '@/lib/utils';

const ORDERS = [
  { code: 'ORD-K3M9X2PQ', status: 'PENDING', city: 'Erbil', total: 64, date: '2026-12-22', customer: 'Aram Khalid' },
  { code: 'ORD-A8F1R5TT', status: 'CONFIRMED', city: 'Baghdad', total: 128, date: '2026-12-21', customer: 'Sara Hussein' },
  { code: 'ORD-Z7Q4W9NB', status: 'SHIPPED', city: 'Mosul', total: 42, date: '2026-12-20', customer: 'Karim Nouri' },
  { code: 'ORD-P2L6C3HD', status: 'DELIVERED', city: 'Erbil', total: 89, date: '2026-12-18', customer: 'Lana Tofiq' },
  { code: 'ORD-J5V8E1KY', status: 'CANCELLED', city: 'Basra', total: 27, date: '2026-12-17', customer: 'Omar Jaber' }
];

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-700',
  CONFIRMED: 'bg-blue-100 text-blue-700',
  SHIPPED: 'bg-indigo-100 text-indigo-700',
  DELIVERED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700'
};

const NEXT_STATUS: Record<string, string> = {
  PENDING: 'CONFIRMED',
  CONFIRMED: 'SHIPPED',
  SHIPPED: 'DELIVERED'
};

export default async function AdminOrdersPage({
  params: { locale }
}: {
  params: { locale: string };
}) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations('admin');

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">{t('manageOrders')}</h1>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3 text-start font-medium">{t('trackingCode')}</th>
              <th className="px-4 py-3 text-start font-medium">{t('customer')}</th>
              <th className="px-4 py-3 text-start font-medium">{t('city')}</th>
              <th className="px-4 py-3 text-start font-medium">{t('total')}</th>
              <th className="px-4 py-3 text-start font-medium">{t('status')}</th>
              <th className="px-4 py-3 text-start font-medium">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {ORDERS.map((o) => (
              <tr key={o.code} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-slate-800">{o.code}</td>
                <td className="px-4 py-3 text-slate-700">{o.customer}</td>
                <td className="px-4 py-3 text-slate-500">{o.city}</td>
                <td className="px-4 py-3 font-semibold text-brand-700">
                  {formatPrice(o.total, locale)}
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_COLORS[o.status]}`}>
                    {o.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {NEXT_STATUS[o.status] ? (
                    <button className="text-brand-700 hover:underline">
                      → {NEXT_STATUS[o.status]}
                    </button>
                  ) : o.status === 'PENDING' ? (
                    <button className="mr-3 text-red-600 hover:underline">✕</button>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
