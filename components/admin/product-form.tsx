import { Link } from '@/i18n/navigation';
import { getTranslations } from 'next-intl/server';
import type { Category, Product } from '@/lib/types';
import { saveProduct } from '@/app/[locale]/admin/actions';

const field = 'field';
const label = 'mb-2 block text-sm font-semibold text-slate-700';

export async function ProductForm({
  locale,
  product,
  categories
}: {
  locale: string;
  product?: Product;
  categories: Category[];
}) {
  const t = await getTranslations('admin');
  const isEdit = Boolean(product);

  return (
    <form action={saveProduct} className="surface-card space-y-6 p-5 sm:p-7">
      <input type="hidden" name="locale" value={locale} />
      {product && <input type="hidden" name="id" value={product.id} />}

      <fieldset className="grid gap-4 md:grid-cols-3">
        <legend className="mb-3 text-sm font-extrabold text-slate-950 md:col-span-3">{t('product')}</legend>
        <div>
          <label className={label} htmlFor="name_ku">{t('langKu')} *</label>
          <input id="name_ku" name="name_ku" required maxLength={160} className={field} dir="auto" defaultValue={product?.name.ku ?? ''} />
        </div>
        <div>
          <label className={label} htmlFor="name_ar">{t('langAr')}</label>
          <input id="name_ar" name="name_ar" maxLength={160} className={field} dir="auto" defaultValue={product?.name.ar ?? ''} />
        </div>
        <div>
          <label className={label} htmlFor="name_en">{t('langEn')} *</label>
          <input id="name_en" name="name_en" required maxLength={160} className={field} defaultValue={product?.name.en ?? ''} />
        </div>
      </fieldset>

      <fieldset className="grid gap-4 md:grid-cols-3">
        <legend className="mb-3 text-sm font-extrabold text-slate-950 md:col-span-3">{t('description')}</legend>
        <div>
          <label className={label} htmlFor="description_ku">{t('langKu')}</label>
          <textarea id="description_ku" name="description_ku" rows={4} maxLength={2000} className={field} dir="auto" defaultValue={product?.description?.ku ?? ''} />
        </div>
        <div>
          <label className={label} htmlFor="description_ar">{t('langAr')}</label>
          <textarea id="description_ar" name="description_ar" rows={4} maxLength={2000} className={field} dir="auto" defaultValue={product?.description?.ar ?? ''} />
        </div>
        <div>
          <label className={label} htmlFor="description_en">{t('langEn')}</label>
          <textarea id="description_en" name="description_en" rows={4} maxLength={2000} className={field} defaultValue={product?.description?.en ?? ''} />
        </div>
      </fieldset>

      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className={label} htmlFor="price">{t('price')} (USD) *</label>
          <input id="price" name="price" type="number" step="0.01" min="0.01" required className={field} defaultValue={product?.price ?? ''} />
        </div>
        <div>
          <label className={label} htmlFor="discount_price">{t('discountPrice')}</label>
          <input id="discount_price" name="discount_price" type="number" step="0.01" min="0.01" className={field} defaultValue={product?.discountPrice ?? ''} />
        </div>
        <div>
          <label className={label} htmlFor="stock">{t('stock')} *</label>
          <input id="stock" name="stock" type="number" step="1" min="0" required className={field} defaultValue={product?.stock ?? 0} />
        </div>
        <div>
          <label className={label} htmlFor="category_id">{t('category')}</label>
          <select id="category_id" name="category_id" className={field} defaultValue={product?.categoryId ?? ''}>
            <option value="">—</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name.en || c.name.ku}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="brand">{t('brandLabel')}</label>
          <input id="brand" name="brand" maxLength={80} className={field} defaultValue={product?.brand ?? ''} />
        </div>
        <div>
          <label className={label} htmlFor="sku">{t('skuLabel')}</label>
          <input id="sku" name="sku" maxLength={80} className={field} defaultValue={product?.sku ?? ''} />
        </div>
        <div className="md:col-span-3">
          <label className={label} htmlFor="slug">{t('slug')}</label>
          <input id="slug" name="slug" maxLength={120} className={field} defaultValue={product?.slug ?? ''} placeholder="wireless-earbuds" />
        </div>
      </div>

      <div>
        <label className={label} htmlFor="images">{t('imageUrls')}</label>
        <textarea id="images" name="images" rows={4} className={field} defaultValue={product?.images.join('\n') ?? ''} placeholder="https://..." />
        <p className="mt-2 text-xs text-slate-500">{t('imageUrlsHint')}</p>
      </div>

      {isEdit && <p className="text-xs text-slate-500">{t('variantsNote')}</p>}

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
        <Link href="/admin/products" className="btn-secondary">{t('cancel')}</Link>
        <button type="submit" className="btn-primary">{t('save')}</button>
      </div>
    </form>
  );
}
