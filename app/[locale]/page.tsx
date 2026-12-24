import { unstable_setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { getProducts, getCategories } from '@/lib/data';
import { ProductCard } from '@/components/product-card';
import { Link } from '@/i18n/navigation';
import { localize } from '@/lib/utils';

export default async function HomePage({
  params: { locale }
}: {
  params: { locale: string };
}) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations('home');

  const [products, categories] = await Promise.all([
    getProducts({ sort: 'newest' }),
    getCategories()
  ]);
  const featured = products.slice(0, 8);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-b from-teal-700 to-teal-600 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-4 py-16 sm:py-24">
          <h1 className="max-w-2xl text-3xl font-extrabold leading-tight sm:text-5xl">
            {t('heroTitle')}
          </h1>
          <p className="max-w-xl text-lg text-teal-50">{t('heroSubtitle')}</p>
          <Link
            href="/products"
            className="rounded-full bg-white px-8 py-3 font-semibold text-teal-700 transition-transform hover:scale-105"
          >
            {t('shopNow')}
          </Link>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="mb-6 text-2xl font-bold">{t('categories')}</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/products?category=${c.id}`}
              className="card-hover flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white p-4 text-center"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-2xl">
                {c.slug === 'electronics'
                  ? '📱'
                  : c.slug === 'fashion'
                    ? '👕'
                    : c.slug === 'home'
                      ? '🏠'
                      : c.slug === 'beauty'
                        ? '💄'
                        : c.slug === 'sports'
                          ? '⚽'
                          : '📚'}
              </span>
              <span className="text-sm font-medium text-slate-700">
                {localize(c.name, locale)}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 pb-12">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold">{t('featured')}</h2>
          <Link href="/products" className="text-sm font-medium text-teal-700 hover:underline">
            {t('viewAll')}
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} locale={locale} />
          ))}
        </div>
      </section>
    </div>
  );
}
