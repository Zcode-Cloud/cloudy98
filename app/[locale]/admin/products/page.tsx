import Image from 'next/image';
import { unstable_setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { getCategories, getProducts } from '@/lib/data';
import { Link } from '@/i18n/navigation';
import { formatPrice, localize, effectivePriceSafe } from '@/lib/utils';
import { AdminShell } from '@/components/admin/admin-shell';
import {
  PencilIcon,
  PlusIcon,
  TrashIcon
} from '@/components/ui/icons';

export default async function AdminProductsPage({
  params: { locale }
}: {
  params: { locale: string };
}) {
  unstable_setRequestLocale(locale);
  const [t, products, categories] = await Promise.all([
    getTranslations('admin'),
    getProducts(),
    getCategories()
  ]);
  const categoryById = new Map(categories.map((category) => [category.id, category]));

  return (
    <AdminShell
      active="products"
      title={t('manageProducts')}
      description={t('productsDescription')}
      actions={
        <button type="button" className="btn-primary">
          <PlusIcon className="h-4 w-4" />
          {t('addProduct')}
        </button>
      }
    >
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-slate-950">{t('products')}</h2>
          <p className="mt-1 text-sm text-slate-500">
            {products.length} {t('products')}
          </p>
        </div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-sm font-bold text-brand-700 hover:text-brand-900"
        >
          {t('dashboard')}
        </Link>
      </div>

      <div className="surface-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4 text-start font-bold">{t('product')}</th>
                <th className="px-5 py-4 text-start font-bold">{t('category')}</th>
                <th className="px-5 py-4 text-start font-bold">{t('price')}</th>
                <th className="px-5 py-4 text-start font-bold">{t('stock')}</th>
                <th className="px-5 py-4 text-start font-bold">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((product) => {
                const category = product.categoryId
                  ? categoryById.get(product.categoryId)
                  : undefined;
                const name = localize(product.name, locale);
                return (
                  <tr key={product.id} className="transition-colors hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Link
                          href={`/products/${product.slug}`}
                          className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-slate-100"
                        >
                          <Image
                            src={product.images[0] || 'https://picsum.photos/seed/placeholder/100/100'}
                            alt={name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </Link>
                        <div className="min-w-0">
                          <Link
                            href={`/products/${product.slug}`}
                            className="block max-w-56 truncate font-bold text-slate-800 hover:text-brand-700"
                          >
                            {name}
                          </Link>
                          <div className="mt-1 text-xs text-slate-400">{product.brand}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                        {category ? localize(category.name, locale) : '—'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-baseline gap-2">
                        <span className="font-extrabold text-brand-700">
                          {formatPrice(effectivePriceSafe(product), locale)}
                        </span>
                        {product.discountPrice != null && product.discountPrice < product.price && (
                          <span className="text-xs text-slate-400 line-through">
                            {formatPrice(product.price, locale)}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
                          product.stock === 0
                            ? 'bg-rose-50 text-rose-700'
                            : product.stock <= 10
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold text-brand-700 transition-colors hover:bg-brand-50"
                          aria-label={`${t('edit')} ${name}`}
                        >
                          <PencilIcon className="h-4 w-4" />
                          {t('edit')}
                        </button>
                        <button
                          type="button"
                          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-50"
                          aria-label={`${t('delete')} ${name}`}
                        >
                          <TrashIcon className="h-4 w-4" />
                          {t('delete')}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
