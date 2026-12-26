import { unstable_setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { formatPrice } from '@/lib/utils';
import { ADMIN_ORDERS, NEXT_STATUS, type AdminOrderStatus } from '@/lib/admin-data';
import { AdminShell } from '@/components/admin/admin-shell';
import { StatusBadge } from '@/components/admin/status-badge';
import {
  ArrowIcon,
  CheckIcon,
  ShoppingBagIcon
} from '@/components/ui/icons';

export default async function AdminOrdersPage({
  params: { locale }
}: {
  params: { locale: string };
}) {
  unstable_setRequestLocale(locale);
  const [t, orderT] = await Promise.all([
    getTranslations('admin'),
    getTranslations('orders')
  ]);
  const statusLabel = (status: AdminOrderStatus) =>
    orderT(`statuses.${status.toLowerCase()}`);
  const pendingCount = ADMIN_ORDERS.filter((order) => order.status === 'PENDING').length;
  const deliveredCount = ADMIN_ORDERS.filter((order) => order.status === 'DELIVERED').length;
  const summary = [
    { label: t('orders'), value: String(ADMIN_ORDERS.length), icon: ShoppingBagIcon },
    { label: t('newOrders'), value: String(pendingCount), icon: ArrowIcon },
    { label: orderT('statuses.delivered'), value: String(deliveredCount), icon: CheckIcon }
  ];

  return (
    <AdminShell
      active="orders"
      title={t('manageOrders')}
      description={t('ordersDescription')}
      actions={
        <Link
          href="/admin"
          className="btn-secondary !border-white/20 !bg-white/10 !text-white hover:!bg-white/15 hover:!text-white"
        >
          {t('dashboard')}
        </Link>
      }
    >
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {summary.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="surface-card flex items-center gap-4 p-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <div className="text-2xl font-extrabold tracking-tight text-slate-950">{item.value}</div>
                <div className="text-xs font-semibold text-slate-500">{item.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="surface-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4 text-start font-bold">{t('trackingCode')}</th>
                <th className="px-5 py-4 text-start font-bold">{t('customer')}</th>
                <th className="px-5 py-4 text-start font-bold">{t('city')}</th>
                <th className="px-5 py-4 text-start font-bold">{t('total')}</th>
                <th className="px-5 py-4 text-start font-bold">{t('status')}</th>
                <th className="px-5 py-4 text-start font-bold">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ADMIN_ORDERS.map((order) => (
                <tr key={order.code} className="transition-colors hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <div className="font-mono text-xs font-bold text-slate-800">{order.code}</div>
                    <div className="mt-1 text-xs text-slate-400">{order.date}</div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-extrabold text-brand-700">
                        {order.customer.charAt(0)}
                      </span>
                      <span className="font-semibold text-slate-700">{order.customer}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-500">{order.city}</td>
                  <td className="px-5 py-4 font-extrabold text-brand-700">
                    {formatPrice(order.total, locale)}
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={order.status} label={statusLabel(order.status)} />
                  </td>
                  <td className="px-5 py-4">
                    {NEXT_STATUS[order.status] ? (
                      <button
                        type="button"
                        className="inline-flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-bold text-brand-700 transition-colors hover:bg-brand-50"
                      >
                        {t('changeStatus')}
                        <ArrowIcon className="h-4 w-4 dir-flip" />
                      </button>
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
    </AdminShell>
  );
}
