import { unstable_setRequestLocale, getTranslations } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/admin';
import { listShippingRates } from '@/lib/admin/queries';
import { formatPrice } from '@/lib/utils';
import { AdminShell } from '@/components/admin/admin-shell';
import { ConfirmSubmit } from '@/components/admin/confirm-submit';
import { FormError } from '@/components/admin/form-error';
import { deleteShippingRate, saveShippingRate } from '../actions';
import { TrashIcon } from '@/components/ui/icons';

export default async function AdminShippingPage({
  params: { locale },
  searchParams
}: {
  params: { locale: string };
  searchParams: { error?: string };
}) {
  unstable_setRequestLocale(locale);
  await requireAdmin(locale);
  const [t, rates] = await Promise.all([getTranslations('admin'), listShippingRates()]);
  const label = 'mb-2 block text-sm font-semibold text-slate-700';

  return (
    <AdminShell locale={locale} active="shipping" title={t('shipping')} description={t('dashboardDescription')}>
      <FormError message={searchParams.error ? t(`errors.${searchParams.error}` as 'errors.generic') : undefined} />

      <section className="surface-card mb-8 p-5 sm:p-6">
        <h2 className="mb-5 text-lg font-extrabold text-slate-950">{t('addRate')}</h2>
        <form action={saveShippingRate} className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
          <input type="hidden" name="locale" value={locale} />
          <div>
            <label className={label} htmlFor="s_city">{t('city')} *</label>
            <input id="s_city" name="city" required maxLength={80} className="field" />
          </div>
          <div>
            <label className={label} htmlFor="s_amount">{t('amount')} (USD) *</label>
            <input id="s_amount" name="amount" type="number" step="0.01" min="0" required className="field" />
          </div>
          <button type="submit" className="btn-primary">{t('createShipping')}</button>
        </form>
      </section>

      {rates.length === 0 ? (
        <div className="surface-card p-8 text-center text-sm text-slate-500">{t('noRates')}</div>
      ) : (
        <div className="surface-card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4 text-start font-bold">{t('city')}</th>
                <th className="px-5 py-4 text-start font-bold">{t('amount')}</th>
                <th className="px-5 py-4 text-start font-bold">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rates.map((r) => (
                <tr key={r.id} className="transition-colors hover:bg-slate-50/70">
                  <td className="px-5 py-4 font-semibold text-slate-800">{r.city}</td>
                  <td className="px-5 py-4 font-extrabold text-brand-700">{formatPrice(r.amount, locale)}</td>
                  <td className="px-5 py-4">
                    <form action={deleteShippingRate}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="id" value={r.id} />
                      <ConfirmSubmit
                        message={t('confirmDelete')}
                        ariaLabel={`${t('delete')} ${r.city}`}
                        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-50"
                      >
                        <TrashIcon className="h-4 w-4" />
                        {t('delete')}
                      </ConfirmSubmit>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  );
}
