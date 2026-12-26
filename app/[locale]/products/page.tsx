import { unstable_setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { getProducts, getCategories, getBrands, type ProductQuery } from '@/lib/data';
import { ProductCard } from '@/components/product-card';
import { ProductsFilter } from '@/components/products-filter';
import { Link } from '@/i18n/navigation';

export default async function ProductsPage({
  params: { locale },
  searchParams
}: {
  params: { locale: string };
  searchParams: Record<string, string | undefined>;
}) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations('products');

  const query: ProductQuery = {
    q: searchParams.q,
    category: searchParams.category,
    brand: searchParams.brand,
    minPrice: searchParams.minPrice ? Number(searchParams.minPrice) : undefined,
    maxPrice: searchParams.maxPrice ? Number(searchParams.maxPrice) : undefined,
    sort: (searchParams.sort as ProductQuery['sort']) || 'newest'
  };

  const [products, categories, brands] = await Promise.all([
    getProducts(query),
    getCategories(),
    getBrands()
  ]);
  const hasFilters = Boolean(
    searchParams.q ||
      searchParams.category ||
      searchParams.brand ||
      searchParams.minPrice ||
      searchParams.maxPrice
  );

  return (
    <div>
      <section className="border-b border-slate-200/70 bg-white">
        <div className="site-container py-10 sm:py-14">
          <div className="section-kicker">{t('eyebrow')}</div>
          <div className="mt-3">
            <h1 className="text-3xl font-extrabold tracking-[-0.04em] text-slate-950 sm:text-4xl">
              {t('title')}
            </h1>
          </div>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
            {t('subtitle')}
          </p>
        </div>
      </section>

      <div className="site-container py-8 sm:py-10">
        <ProductsFilter categories={categories} brands={brands} locale={locale} />

        <div className="mb-5 mt-6 flex items-center justify-between gap-4">
          <p className="text-sm text-slate-500">
            {t('count', { count: products.length })}
          </p>
          {hasFilters && (
            <Link
              href="/products"
              className="text-sm font-bold text-brand-700 transition-colors hover:text-brand-900"
            >
              {t('clearFilters')}
            </Link>
          )}
        </div>

        {products.length === 0 ? (
          <div className="surface-card px-6 py-20 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-2xl text-brand-600">
              ⌕
            </div>
            <h2 className="mt-5 text-lg font-bold text-slate-900">{t('noProducts')}</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {t('noResults')}
            </p>
            <Link href="/products" className="btn-primary mt-6">
              {t('clearFilters')}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} locale={locale} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
