import { notFound } from 'next/navigation';
import { unstable_setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { getProductBySlug, getProducts } from '@/lib/data';
import { ProductDetails } from '@/components/product-details';
import { ProductCard } from '@/components/product-card';

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export default async function ProductPage({
  params: { locale, slug }
}: {
  params: { locale: string; slug: string };
}) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations('product');
  const [product, allProducts] = await Promise.all([
    getProductBySlug(slug),
    getProducts()
  ]);
  if (!product) notFound();

  const related = allProducts
    .filter((item) => item.id !== product.id && item.categoryId === product.categoryId)
    .slice(0, 4);

  return (
    <>
      <ProductDetails product={product} locale={locale} />
      {related.length > 0 && (
        <section className="border-t border-slate-200/70 bg-white py-12 sm:py-16">
          <div className="site-container">
            <div className="mb-7">
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                {t('related')}
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} locale={locale} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
