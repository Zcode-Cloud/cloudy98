import Image from 'next/image';
import { unstable_setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { getProducts, getCategories } from '@/lib/data';
import { ProductCard } from '@/components/product-card';
import { Link } from '@/i18n/navigation';
import { formatPrice, localize, effectivePriceSafe } from '@/lib/utils';
import type { Category } from '@/lib/types';
import {
  ActivityIcon,
  ArrowIcon,
  ArrowUpRightIcon,
  BookIcon,
  CheckIcon,
  HeadphonesIcon,
  HomeIcon,
  PhoneIcon,
  ShieldIcon,
  ShirtIcon,
  SparklesIcon,
  StarIcon,
  TruckIcon
} from '@/components/ui/icons';

function CategoryIcon({ slug }: { slug: string }) {
  const className = 'h-6 w-6';
  switch (slug) {
    case 'electronics':
      return <PhoneIcon className={className} />;
    case 'fashion':
      return <ShirtIcon className={className} />;
    case 'home':
      return <HomeIcon className={className} />;
    case 'beauty':
      return <SparklesIcon className={className} />;
    case 'sports':
      return <ActivityIcon className={className} />;
    default:
      return <BookIcon className={className} />;
  }
}

const categoryColors = [
  'bg-indigo-50 text-indigo-600',
  'bg-rose-50 text-rose-500',
  'bg-amber-50 text-amber-600',
  'bg-pink-50 text-pink-500',
  'bg-emerald-50 text-emerald-600',
  'bg-sky-50 text-sky-600'
];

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
  const heroProduct = featured[0];

  return (
    <div>
      <section className="relative overflow-hidden bg-ink-950 text-white">
        <div className="hero-glow absolute inset-0" />
        <div className="hero-grid absolute inset-0 opacity-40" />
        <div className="site-container relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <div className="max-w-2xl">
            <div className="section-kicker !text-brand-300">
              <SparklesIcon className="h-4 w-4" />
              {t('eyebrow')}
            </div>
            <h1 className="mt-5 text-balance text-4xl font-extrabold leading-[1.12] tracking-[-0.045em] sm:text-5xl lg:text-6xl">
              {t('heroTitle')}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
              {t('heroSubtitle')}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products" className="btn-primary !bg-white !text-ink-950 hover:!bg-brand-50">
                {t('shopNow')}
                <ArrowIcon className="h-4 w-4 dir-flip" />
              </Link>
              <Link
                href="#categories"
                className="btn-secondary !border-white/20 !bg-white/10 !text-white hover:!bg-white/15 hover:!text-white"
              >
                {t('browseCategories')}
              </Link>
            </div>
            <div className="mt-10 grid max-w-xl grid-cols-1 gap-4 border-t border-white/15 pt-6 sm:grid-cols-3">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                <TruckIcon className="h-5 w-5 text-brand-300" />
                {t('freeShipping')}
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                <ShieldIcon className="h-5 w-5 text-brand-300" />
                {t('securePayment')}
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                <HeadphonesIcon className="h-5 w-5 text-brand-300" />
                {t('support')}
              </div>
            </div>
          </div>

          {heroProduct && (
            <div className="relative mx-auto w-full max-w-md lg:mx-0 lg:justify-self-end">
              <div className="absolute -inset-5 rounded-[2.5rem] bg-brand-500/20 blur-2xl" />
              <div className="relative rounded-[2rem] border border-white/20 bg-white/10 p-3 shadow-glow backdrop-blur-sm">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-slate-200">
                  <Image
                    src={heroProduct.images[0] || 'https://picsum.photos/seed/hero/600/750'}
                    alt={localize(heroProduct.name, locale)}
                    fill
                    priority
                    sizes="(max-width: 1024px) 90vw, 42vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-950/90 via-ink-950/40 to-transparent p-6 pt-20">
                    <div className="text-xs font-bold uppercase tracking-[0.14em] text-brand-200">
                      {heroProduct.brand}
                    </div>
                    <h2 className="mt-1 text-xl font-bold text-white">
                      {localize(heroProduct.name, locale)}
                    </h2>
                    <div className="mt-2 text-lg font-extrabold text-white">
                      {formatPrice(effectivePriceSafe(heroProduct), locale)}
                    </div>
                  </div>
                </div>
              </div>
              <div className="animate-float absolute -bottom-5 -start-4 flex items-center gap-3 rounded-2xl border border-white/60 bg-white p-3 text-ink-950 shadow-xl sm:-start-8">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
                  <StarIcon className="h-5 w-5" />
                </span>
                <div>
                  <div className="text-sm font-extrabold">{heroProduct.rating.toFixed(1)} / 5</div>
                  <div className="text-xs text-slate-500">{t('lovedByCustomers')}</div>
                </div>
              </div>
              <div className="animate-float-delayed absolute -end-3 top-8 rounded-2xl border border-white/60 bg-white px-4 py-3 text-ink-950 shadow-xl sm:-end-6">
                <div className="flex items-center gap-2 text-xs font-bold">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <CheckIcon className="h-4 w-4" />
                  </span>
                  {t('curated')}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section id="categories" className="site-container py-14 sm:py-20">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="section-kicker">{t('categoriesEyebrow')}</div>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              {t('categories')}
            </h2>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-sm font-bold text-brand-700 transition-colors hover:text-brand-900"
          >
            {t('viewAll')}
            <ArrowIcon className="h-4 w-4 dir-flip" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
          {categories.map((category: Category, index) => (
            <Link
              key={category.id}
              href={`/products?category=${category.id}`}
              className="card-hover group relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-4 sm:p-5"
            >
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-2xl ${categoryColors[index % categoryColors.length]}`}
              >
                <CategoryIcon slug={category.slug} />
              </span>
              <span className="mt-5 block text-sm font-bold leading-5 text-slate-800">
                {localize(category.name, locale)}
              </span>
              <ArrowUpRightIcon className="absolute end-4 top-4 h-4 w-4 text-slate-300 transition-all group-hover:-translate-y-0.5 group-hover:text-brand-600 dir-flip" />
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-slate-200/70 bg-white py-14 sm:py-20">
        <div className="site-container">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="section-kicker">{t('featuredEyebrow')}</div>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                {t('featured')}
              </h2>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 text-sm font-bold text-brand-700 transition-colors hover:text-brand-900"
            >
              {t('viewAll')}
              <ArrowIcon className="h-4 w-4 dir-flip" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} locale={locale} />
            ))}
          </div>
        </div>
      </section>

      <section className="site-container py-14 sm:py-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-brand-600 px-6 py-10 text-white shadow-glow sm:px-10 sm:py-12">
          <div className="hero-grid absolute inset-0 opacity-30" />
          <div className="absolute -end-16 -top-20 h-64 w-64 rounded-full bg-brand-300/30 blur-2xl" />
          <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <div className="section-kicker !text-brand-100">{t('promoEyebrow')}</div>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                {t('promoTitle')}
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-6 text-brand-100 sm:text-base">
                {t('promoText')}
              </p>
            </div>
            <Link
              href="/products"
              className="btn-primary shrink-0 !bg-white !text-brand-700 hover:!bg-brand-50"
            >
              {t('promoCta')}
              <ArrowIcon className="h-4 w-4 dir-flip" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
