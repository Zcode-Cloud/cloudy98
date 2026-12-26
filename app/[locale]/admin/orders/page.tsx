import { unstable_setRequestLocale, getTranslations } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/admin';
import { listAdminOrders } from '@/lib/admin/queries';
import { formatPrice } from '@/lib/utils';
import { AdminShell } from '@/components/admin/admin-shell';
import { StatusBadge } from '@/components/admin/status-badge';
import { FormError } from '@/components/admin/form-error';
import { updateOrderStatus } from '../actions';
import { ArrowIcon, CheckIcon, ShoppingBagIcon } from '@/components/ui/icons';

const STATUSES = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'] as const;

export default async function AdminOrdersPage({
  params: { locale },
  searchParams
}: {
  params: { locale: string };
  searchParams: { error?: string };
}) {
  unstable_setRequestLocale(locale);
  await requireAdmin(locale);
  const [t, orderT, orders] = await Promise.all([
    getTranslations('admin'),
    getTranslations('orders'),
    listAdminOrders()
  ]);
  const pendingCount = orders.filter((o) => o.status === 'PENDING').length;
  const deliveredCount = orders.filter((o) => o.status === 'DELIVERED').length;
  const summary = [
    { label: t('orders'), value: String(orders.length), icon: ShoppingBagIcon },
    { label: t('newOrders'), value: String(pendingCount), icon: ArrowIcon },
    { label: orderT('statuses.delivered'), value: String(deliveredCount), icon: CheckIcon }
  ];

  return (
    <AdminShell locale={locale} active="orders" title={t('manageOrders')} description={t('ordersDescription')}>
      <FormError message={searchParams.error ? t(`errors.${searchParams.error}` as 'errors.generic') : undefined} />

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

      {orders.length === 0 ? (
        <div className="surface-card p-8 text-center text-sm text-slate-500">{t('noOrders')}</div>
      ) : (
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
                  <th className="px-5 py-4 text-start font-bold">{t('changeStatus')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <tr key={order.id} className="align-top transition-colors hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <div className="font-mono text-xs font-bold text-slate-800">{order.trackingCode}</div>
                      <div className="mt-1 text-xs text-slate-400">
                        {new Date(order.createdAt).toLocaleDateString('en-GB')} · {order.itemCount} {t('itemsCount')}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-700">{order.customerName}</div>
                      <div dir="ltr" className="mt-1 text-xs text-slate-400">{order.phone}</div>
                    </td>
                    <td className="px-5 py-4 text-slate-500">
                      <div>{order.city}</div>
                      <div className="mt-1 max-w-56 truncate text-xs text-slate-400">{order.address}</div>
                    </td>
                    <td className="px-5 py-4 font-extrabold text-brand-700">{formatPrice(order.total, locale)}</td>
                    <td className="px-5 py-4">
                      <StatusBadge status={order.status} label={orderT(`statuses.${order.status.toLowerCase()}`)} />
                    </td>
                    <td className="px-5 py-4">
                      <form action={updateOrderStatus} className="flex items-center gap-2">
                        <input type="hidden" name="locale" value={locale} />
                        <input type="hidden" name="id" value={order.id} />
                        <select name="status" defaultValue={order.status} className="field !py-2 !text-xs" aria-label={t('changeStatus')}>
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>{orderT(`statuses.${s.toLowerCase()}`)}</option>
                          ))}
                        </select>
                        <button type="submit" className="rounded-lg px-2.5 py-2 text-xs font-bold text-brand-700 transition-colors hover:bg-brand-50">
                          {t('save')}
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
