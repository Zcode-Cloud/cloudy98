'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useCart } from '@/components/providers/cart-provider';
import type { Product } from '@/lib/types';
import { effectivePriceSafe, formatPrice, localize } from '@/lib/utils';
import {
  ArrowIcon,
  CheckIcon,
  ShieldIcon,
  ShoppingBagIcon,
  StarIcon,
  TruckIcon
} from '@/components/ui/icons';

/** Gallery, variant selection and purchase panel. */
export function ProductDetails({ product, locale }: { product: Product; locale: string }) {
  const t = useTranslations('product');
  const { addItem } = useCart();
  const [activeIdx, setActiveIdx] = useState(0);
  const [variantId, setVariantId] = useState<string | undefined>(product.variants[0]?.id);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const variant = product.variants.find((item) => item.id === variantId);
  const outOfStock = product.stock === 0 || (variant?.stock === 0);
  const maxQuantity = Math.max(
    Math.min(product.stock, variant?.stock ?? product.stock),
    1
  );
  const price = effectivePriceSafe(product);
  const hasDiscount =
    product.discountPrice != null &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.discountPrice!) / product.price) * 100)
    : 0;
  const name = localize(product.name, locale);
  const colors = [...new Set(product.variants.map((item) => item.color).filter(Boolean))] as string[];
  const sizes = [...new Set(product.variants.map((item) => item.size).filter(Boolean))] as string[];

  function handleAdd() {
    if (outOfStock) return;
    addItem({ product, quantity, variant });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  function changeQuantity(next: number) {
    setQuantity(Math.max(1, Math.min(next, maxQuantity)));
  }

  return (
    <div className="site-container py-8 sm:py-12">
      <Link
        href="/products"
        className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition-colors hover:text-brand-700"
      >
        <ArrowIcon className="h-4 w-4 back-arrow" />
        {t('backToProducts')}
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-slate-200/80 bg-slate-100 shadow-soft">
            <Image
              src={product.images[activeIdx] || product.images[0] || 'https://picsum.photos/seed/placeholder/600/750'}
              alt={name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            {hasDiscount && (
              <span className="absolute start-4 top-4 rounded-full bg-rose-500 px-3 py-1.5 text-xs font-extrabold text-white shadow-sm">
                -{discountPercent}%
              </span>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
              {product.images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setActiveIdx(index)}
                  className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 transition-colors ${
                    index === activeIdx ? 'border-brand-600' : 'border-transparent'
                  }`}
                  aria-label={`View image ${index + 1}`}
                >
                  <Image src={image} alt="" fill sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col justify-center">
          <div className="text-xs font-bold uppercase tracking-[0.14em] text-brand-600">
            {product.brand || 'Cloudy Market'}
          </div>
          <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-[-0.04em] text-slate-950 sm:text-4xl lg:text-5xl">
            {name}
          </h1>

          <div className="mt-4 flex items-center gap-2">
            <StarIcon className="h-4 w-4 text-amber-400" />
            <span className="text-sm font-bold text-slate-700">{product.rating.toFixed(1)}</span>
            <span className="text-sm text-slate-400">· {t('reviews')}</span>
          </div>

          <div className="mt-6 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-extrabold tracking-tight text-brand-700 sm:text-4xl">
              {formatPrice(price, locale)}
            </span>
            {hasDiscount && (
              <span className="text-lg text-slate-400 line-through">
                {formatPrice(product.price, locale)}
              </span>
            )}
          </div>

          <div className="mt-4">
            {outOfStock ? (
              <span className="inline-flex items-center gap-2 rounded-full bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600">
                <span className="h-2 w-2 rounded-full bg-rose-500" />
                {t('outOfStock')}
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                {t('inStock', { count: product.stock })}
              </span>
            )}
          </div>

          {product.description && (
            <div className="mt-7 border-t border-slate-200 pt-6">
              <h2 className="text-sm font-bold text-slate-900">{t('description')}</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-7 text-slate-600">
                {localize(product.description, locale)}
              </p>
            </div>
          )}

          {colors.length > 0 && (
            <div className="mt-6">
              <div className="mb-3 text-sm font-bold text-slate-800">{t('color')}</div>
              <div className="flex flex-wrap gap-2">
                {colors.map((color) => {
                  const option = product.variants.find((item) => item.color === color);
                  const active = variant?.color === color;
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setVariantId(option?.id)}
                      disabled={option?.stock === 0}
                      className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                        active
                          ? 'border-brand-600 bg-brand-50 text-brand-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-brand-300'
                      } ${option?.stock === 0 ? 'opacity-40 line-through' : ''}`}
                    >
                      {color}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {sizes.length > 0 && (
            <div className="mt-6">
              <div className="mb-3 text-sm font-bold text-slate-800">{t('size')}</div>
              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => {
                  const option = product.variants.find((item) => item.size === size);
                  const active = variant?.size === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setVariantId(option?.id)}
                      disabled={option?.stock === 0}
                      className={`min-w-12 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
                        active
                          ? 'border-brand-600 bg-brand-50 text-brand-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-brand-300'
                      } ${option?.stock === 0 ? 'opacity-40 line-through' : ''}`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <div className="flex h-12 items-center justify-between rounded-full border border-slate-200 bg-white px-2 sm:w-32">
              <button
                type="button"
                onClick={() => changeQuantity(quantity - 1)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-lg text-slate-500 hover:bg-slate-100"
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="text-sm font-bold text-slate-800">{quantity}</span>
              <button
                type="button"
                onClick={() => changeQuantity(quantity + 1)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-lg text-slate-500 hover:bg-slate-100"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
            <button
              type="button"
              onClick={handleAdd}
              disabled={outOfStock}
              className="btn-primary h-12 flex-1"
            >
              {added ? <CheckIcon className="h-5 w-5" /> : <ShoppingBagIcon className="h-5 w-5" />}
              {outOfStock ? t('outOfStock') : added ? t('added') : t('addToCart')}
            </button>
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-2 rounded-2xl bg-slate-50 p-3 text-xs font-medium text-slate-600">
              <TruckIcon className="h-5 w-5 shrink-0 text-brand-600" />
              {t('deliveryNote')}
            </div>
            <div className="flex items-center gap-2 rounded-2xl bg-slate-50 p-3 text-xs font-medium text-slate-600">
              <ShieldIcon className="h-5 w-5 shrink-0 text-brand-600" />
              {t('returnsNote')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
