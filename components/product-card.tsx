'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { localize, formatPrice, effectivePriceSafe } from '@/lib/utils';
import type { Product } from '@/lib/types';
import { ArrowUpRightIcon, StarIcon } from '@/components/ui/icons';

export function ProductCard({
  product,
  locale
}: {
  product: Product;
  locale: string;
}) {
  const t = useTranslations('products');
  const price = effectivePriceSafe(product);
  const hasDiscount =
    product.discountPrice != null &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.discountPrice!) / product.price) * 100)
    : 0;
  const name = localize(product.name, locale);

  return (
    <Link
      href={`/products/${product.slug}`}
      className="card-hover group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-slate-200/80 bg-white shadow-soft"
      aria-label={name}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-slate-100">
        <Image
          src={product.images[0] || 'https://picsum.photos/seed/placeholder/600/600'}
          alt={name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          {hasDiscount && (
            <span
              className="rounded-full bg-rose-500 px-2.5 py-1 text-[11px] font-extrabold text-white shadow-sm"
              aria-label={t('sale')}
            >
              -{discountPercent}%
            </span>
          )}
          {product.stock === 0 && (
            <span className="ms-auto rounded-full bg-ink-950/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
              {t('outOfStock')}
            </span>
          )}
        </div>
        <span className="absolute bottom-3 end-3 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-white text-brand-700 opacity-0 shadow-lg transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRightIcon className="h-4 w-4 dir-flip" />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
            {product.brand || 'Cloudy Market'}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-slate-500">
            <StarIcon className="h-3.5 w-3.5 text-amber-400" />
            {product.rating.toFixed(1)}
          </span>
        </div>
        <h3 className="mt-2 line-clamp-2 min-h-10 text-sm font-bold leading-5 text-slate-900 sm:text-base">
          {name}
        </h3>
        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-lg font-extrabold tracking-tight text-brand-700">
              {formatPrice(price, locale)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-slate-400 line-through">
                {formatPrice(product.price, locale)}
              </span>
            )}
          </div>
          {product.stock > 0 && product.stock <= 5 && (
            <span className="shrink-0 text-[11px] font-semibold text-amber-600">
              {t('lowStock')}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
