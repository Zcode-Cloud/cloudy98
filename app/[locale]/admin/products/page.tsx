import Image from 'next/image';
import { unstable_setRequestLocale, getTranslations } from 'next-intl/server';
import { getCategories, getProducts } from '@/lib/data';
import { requireAdmin } from '@/lib/auth/admin';
import { Link } from '@/i18n/navigation';
import { formatPrice, localize, effectivePriceSafe } from '@/lib/utils';
import { AdminShell } from '@/components/admin/admin-shell';
import { ConfirmSubmit } from '@/components/admin/confirm-submit';
import { FormError } from '@/components/admin/form-error';
import { createCategory, deleteProduct } from '../actions';
import { PencilIcon, PlusIcon, TrashIcon } from '@/components/ui/icons';

export default async function AdminProductsPage({
  params: { locale },
  searchParams
}: {
  params: { locale: string };
  searchParams: { error?: string };
}) {
  unstable_setRequestLocale(locale);
  await requireAdmin(locale);
  const [t, products, categories] = await Promise.all([
    getTranslations('admin'),
    getProducts(),
    getCategories()
  ]);
  const categoryById = new Map(categories.map((category) => [category.id, category]));
  const label = 'mb-2 block text-sm font-semibold text-slate-700';

  return (
    <AdminShell
      locale={locale}
      active="products"
      title={t('manageProducts')}
      description={t('productsDescription')}
      actions={
        <Link href="/admin/products/new" className="btn-primary">
          <PlusIcon className="h-4 w-4" />
          {t('addProduct')}
        </Link>
      }
    >
      <FormError message={searchParams.error ? t(`errors.${searchParams.error}` as 'errors.generic') : undefined} />

      <div className="mb-5">
        <h2 className="text-xl font-extrabold text-slate-950">{t('products')}</h2>
        <p className="mt-1 text-sm text-slate-500">
          {products.length} {t('products')}
        </p>
      </div>

      {products.length === 0 ? (
        <div className="surface-card p-8 text-center text-sm text-slate-500">{t('noProducts')}</div>
      ) : (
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
                  const category = product.categoryId ? categoryById.get(product.categoryId) : undefined;
                  const name = localize(product.name, locale);
                  return (
                    <tr key={product.id} className="transition-colors hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                            {product.images[0] && (
                              <Image src={product.images[0]} alt={name} fill sizes="48px" className="object-cover" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="block max-w-56 truncate font-bold text-slate-800">{name}</div>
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
                            <span className="text-xs text-slate-400 line-through">{formatPrice(product.price, locale)}</span>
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
                          <Link
                            href={`/admin/products/${product.id}`}
                            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold text-brand-700 transition-colors hover:bg-brand-50"
                            aria-label={`${t('edit')} ${name}`}
                          >
                            <PencilIcon className="h-4 w-4" />
                            {t('edit')}
                          </Link>
                          <form action={deleteProduct}>
                            <input type="hidden" name="locale" value={locale} />
                            <input type="hidden" name="id" value={product.id} />
                            <ConfirmSubmit
                              message={t('confirmDelete')}
                              ariaLabel={`${t('delete')} ${name}`}
                              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-50"
                            >
                              <TrashIcon className="h-4 w-4" />
                              {t('delete')}
                            </ConfirmSubmit>
                          </form>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <section className="surface-card mt-8 p-5 sm:p-6">
        <h2 className="mb-4 text-lg font-extrabold text-slate-950">{t('newCategory')}</h2>
        <form action={createCategory} className="grid gap-4 md:grid-cols-4 md:items-end">
          <input type="hidden" name="locale" value={locale} />
          <div>
            <label className={label} htmlFor="cat_ku">{t('langKu')}</label>
            <input id="cat_ku" name="name_ku" className="field" dir="auto" />
          </div>
          <div>
            <label className={label} htmlFor="cat_ar">{t('langAr')}</label>
            <input id="cat_ar" name="name_ar" className="field" dir="auto" />
          </div>
          <div>
            <label className={label} htmlFor="cat_en">{t('langEn')} *</label>
            <input id="cat_en" name="name_en" required className="field" />
          </div>
          <button type="submit" className="btn-primary">{t('createCategory')}</button>
        </form>
        {categories.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {categories.map((c) => (
              <li key={c.id} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                {localize(c.name, locale)}
              </li>
            ))}
          </ul>
        )}
      </section>
    </AdminShell>
  );
}
