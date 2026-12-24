'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { localize, formatPrice, effectivePriceSafe } from '@/lib/utils';
import type { Product } from '@/lib/types';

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
    product.discountPrice != null && product.discountPrice > 0;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="card-hover group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
    >
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        <Image
          src={product.images[0] || 'https://picsum.photos/seed/placeholder/600/600'}
          alt={product.name[locale as 'ku'] || product.name.en}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {hasDiscount && (
          <span className="absolute top-2 left-2 rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">
            {t('sale')}
          </span>
        )}
        {product.stock === 0 && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-sm font-semibold text-white">
            {t('outOfStock')}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <div className="text-xs text-slate-400">{product.brand}</div>
        <h3 className="line-clamp-2 text-sm font-semibold text-slate-800">
          {localize(product.name, locale)}
        </h3>
        <div className="mt-auto flex items-baseline gap-2 pt-1">
          <span className="text-base font-bold text-teal-700">
            {formatPrice(price, locale)}
          </span>
          {hasDiscount && (
            <span className="text-xs text-slate-400 line-through">
              {formatPrice(product.price, locale)}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 text-xs text-amber-500">
          {'★'.repeat(Math.round(product.rating))}
          <span className="text-slate-400">({product.rating.toFixed(1)})</span>
        </div>
      </div>
    </Link>
  );
}
