import { unstable_setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { getProducts } from '@/lib/data';
import { formatPrice, localize, effectivePriceSafe } from '@/lib/utils';

export default async function AdminProductsPage({
  params: { locale }
}: {
  params: { locale: string };
}) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations('admin');
  const products = await getProducts();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('manageProducts')}</h1>
        <button className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
          + {t('addProduct')}
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3 text-start font-medium">{t('product')}</th>
              <th className="px-4 py-3 text-start font-medium">{t('category')}</th>
              <th className="px-4 py-3 text-start font-medium">{t('price')}</th>
              <th className="px-4 py-3 text-start font-medium">{t('stock')}</th>
              <th className="px-4 py-3 text-start font-medium">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-800">
                  {localize(p.name, locale)}
                </td>
                <td className="px-4 py-3 text-slate-500">{p.categoryId || '—'}</td>
                <td className="px-4 py-3 font-semibold text-brand-700">
                  {formatPrice(effectivePriceSafe(p), locale)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      p.stock === 0
                        ? 'bg-red-100 text-red-700'
                        : p.stock <= 10
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-green-100 text-green-700'
                    }`}
                  >
                    {p.stock}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button className="text-brand-700 hover:underline">{t('edit')}</button>
                    <button className="text-red-600 hover:underline">{t('delete')}</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
