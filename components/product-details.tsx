'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useCart } from '@/components/providers/cart-provider';
import type { Product } from '@/lib/types';

/** Gallery + variant selection + add-to-cart. */
export function ProductDetails({ product, locale }: { product: Product; locale: string }) {
  const t = useTranslations('product');
  const { addItem } = useCart();
  const [activeIdx, setActiveIdx] = useState(0);
  const [variantId, setVariantId] = useState<string | undefined>(
    product.variants[0]?.id
  );
  const [added, setAdded] = useState(false);

  const variant = product.variants.find((v) => v.id === variantId);
  const outOfStock = product.stock === 0;

  function handleAdd() {
    addItem({ product, quantity: 1, variant });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  // Group variants by attribute for UI
  const colors = [...new Set(product.variants.map((v) => v.color).filter(Boolean))] as string[];
  const sizes = [...new Set(product.variants.map((v) => v.size).filter(Boolean))] as string[];

  return (
    <div className="flex flex-col gap-4">
      {/* Main image */}
      <div className="relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
        <Image
          src={
            product.images[activeIdx] ||
            product.images[0] ||
            'https://picsum.photos/seed/placeholder/600/600'
          }
          alt={product.name[locale as 'ku'] || product.name.en}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
          priority
        />
      </div>

      {/* Thumbnails */}
      {product.images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {product.images.map((img, i) => (
            <button
              key={i}
              onClick={() => setActiveIdx(i)}
              className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${
                i === activeIdx ? 'border-teal-600' : 'border-transparent'
              }`}
              aria-label={`Image ${i + 1}`}
            >
              <Image src={img} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Variants */}
      {colors.length > 0 && (
        <div>
          <div className="mb-2 text-sm font-medium text-slate-700">{t('color')}</div>
          <div className="flex flex-wrap gap-2">
            {colors.map((c) => {
              const v = product.variants.find((x) => x.color === c);
              const active = variant?.color === c;
              return (
                <button
                  key={c}
                  onClick={() => setVariantId(v?.id)}
                  disabled={v?.stock === 0}
                  className={`rounded-full border px-4 py-1.5 text-sm ${
                    active
                      ? 'border-teal-600 bg-teal-50 text-teal-700'
                      : 'border-slate-200 text-slate-600'
                  } ${v?.stock === 0 ? 'opacity-40 line-through' : ''}`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {sizes.length > 0 && (
        <div>
          <div className="mb-2 text-sm font-medium text-slate-700">{t('size')}</div>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => {
              const v = product.variants.find((x) => x.size === s);
              const active = variant?.size === s;
              return (
                <button
                  key={s}
                  onClick={() => setVariantId(v?.id)}
                  disabled={v?.stock === 0}
                  className={`min-w-[3rem] rounded-lg border px-3 py-1.5 text-sm ${
                    active
                      ? 'border-teal-600 bg-teal-50 text-teal-700'
                      : 'border-slate-200 text-slate-600'
                  } ${v?.stock === 0 ? 'opacity-40 line-through' : ''}`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Add to cart */}
      <button
        onClick={handleAdd}
        disabled={outOfStock}
        className="rounded-xl bg-teal-700 py-3.5 font-semibold text-white transition-colors hover:bg-teal-600 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {outOfStock ? t('outOfStock') : added ? '✓ ' + t('added') : t('addToCart')}
      </button>
    </div>
  );
}
