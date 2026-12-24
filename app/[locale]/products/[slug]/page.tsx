import { notFound } from 'next/navigation';
import { unstable_setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { getProductBySlug, getProducts } from '@/lib/data';
import { localize, formatPrice, effectivePriceSafe } from '@/lib/utils';
import { ProductDetails } from '@/components/product-details';

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export default async function ProductPage({
  params: { locale, slug }
}: {
  params: { locale: string; slug: string };
}) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations('product');
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const price = effectivePriceSafe(product);
  const hasDiscount = product.discountPrice != null && product.discountPrice > 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Images */}
        <div>
          <ProductDetails product={product} locale={locale} />
        </div>

        {/* Info */}
        <div className="flex flex-col gap-4">
          <div className="text-sm text-slate-400">{product.brand}</div>
          <h1 className="text-3xl font-bold text-slate-900">
            {localize(product.name, locale)}
          </h1>

          <div className="flex items-center gap-2">
            <span className="text-amber-500">
              {'★'.repeat(Math.round(product.rating))}
            </span>
            <span className="text-sm text-slate-500">
              {product.rating.toFixed(1)} · {t('reviewsCount', { count: 0 })}
            </span>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-teal-700">
              {formatPrice(price, locale)}
            </span>
            {hasDiscount && (
              <span className="text-lg text-slate-400 line-through">
                {formatPrice(product.price, locale)}
              </span>
            )}
            {hasDiscount && (
              <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-600">
                -{Math.round(((product.price - product.discountPrice!) / product.price) * 100)}%
              </span>
            )}
          </div>

          <div className="text-sm">
            {product.stock > 0 ? (
              <span className="text-green-600">✓ {t('inStock', { count: product.stock })}</span>
            ) : (
              <span className="text-red-600">✕ {t('outOfStock')}</span>
            )}
          </div>

          {product.description && (
            <p className="whitespace-pre-line text-slate-600">
              {localize(product.description, locale)}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
