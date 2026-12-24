'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useCart } from '@/components/providers/cart-provider';
import { localize, formatPrice, effectivePriceSafe } from '@/lib/utils';

export function CartClient({ locale }: { locale: string }) {
  const t = useTranslations('cart');
  const { items, removeItem, updateQuantity, subtotal, count } = useCart();

  const shipping = subtotal > 0 ? 3 : 0; // flat estimate; real rates at checkout

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">{t('title')}</h1>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <div className="mb-3 text-4xl">🛒</div>
          <p className="text-slate-500">{t('empty')}</p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-full bg-teal-700 px-6 py-2.5 text-sm font-medium text-white hover:bg-teal-600"
          >
            {t('continueShopping')}
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => {
              const price = effectivePriceSafe(item.product);
              return (
                <div
                  key={item.product.id}
                  className="flex gap-4 rounded-xl border border-slate-200 bg-white p-4"
                >
                  <Link
                    href={`/products/${item.product.slug}`}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100"
                  >
                    <Image
                      src={item.product.images[0] || 'https://picsum.photos/seed/placeholder/200/200'}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${item.product.slug}`}
                        className="text-sm font-semibold text-slate-800 hover:text-teal-700"
                      >
                        {localize(item.product.name, locale)}
                      </Link>
                      <button
                        onClick={() => removeItem(item.product.id)}
                        className="text-slate-400 hover:text-red-500"
                        aria-label="Remove"
                      >
                        ✕
                      </button>
                    </div>
                    {item.variant && (
                      <div className="text-xs text-slate-400">
                        {[item.variant.color, item.variant.size].filter(Boolean).join(' · ')}
                      </div>
                    )}
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center rounded-lg border border-slate-200">
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          className="px-3 py-1 text-slate-600 hover:bg-slate-50"
                          aria-label="Decrease"
                        >
                          −
                        </button>
                        <span className="min-w-[2rem] text-center text-sm font-medium">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          className="px-3 py-1 text-slate-600 hover:bg-slate-50"
                          aria-label="Increase"
                        >
                          +
                        </button>
                      </div>
                      <span className="font-bold text-teal-700">
                        {formatPrice(price * item.quantity, locale)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="h-fit rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-4 text-lg font-bold">{t('summary')}</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>
                  {t('subtotal')} ({count})
                </span>
                <span>{formatPrice(subtotal, locale)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>{t('shipping')}</span>
                <span>{formatPrice(shipping, locale)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-bold">
                <span>{t('total')}</span>
                <span className="text-teal-700">
                  {formatPrice(subtotal + shipping, locale)}
                </span>
              </div>
            </div>
            <Link
              href="/checkout"
              className="mt-5 block rounded-xl bg-teal-700 py-3 text-center font-semibold text-white hover:bg-teal-600"
            >
              {t('checkout')}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
