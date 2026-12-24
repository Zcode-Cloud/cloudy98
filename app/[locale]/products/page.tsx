import { unstable_setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { getProducts, getCategories, getBrands, type ProductQuery } from '@/lib/data';
import { ProductCard } from '@/components/product-card';
import { ProductsFilter } from '@/components/products-filter';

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

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">{t('title')}</h1>

      <ProductsFilter categories={categories} brands={brands} locale={locale} />

      <p className="mb-4 text-sm text-slate-500">
        {t('count', { count: products.length })}
      </p>

      {products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center text-slate-500">
          {t('noResults')}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} locale={locale} />
          ))}
        </div>
      )}
    </div>
  );
}
