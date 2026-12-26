'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useCart } from '@/components/providers/cart-provider';
import { localize, formatPrice, effectivePriceSafe } from '@/lib/utils';
import { ArrowIcon, CloseIcon, ShoppingBagIcon, TruckIcon } from '@/components/ui/icons';

export function CartClient({ locale }: { locale: string }) {
  const t = useTranslations('cart');
  const { items, removeItem, updateQuantity, subtotal, count } = useCart();

  const shipping = subtotal > 0 ? 3 : 0; // flat estimate; real rates at checkout

  return (
    <div className="site-container py-10 sm:py-14">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-[-0.04em] text-slate-950 sm:text-4xl">
          {t('title')}
        </h1>
        {items.length > 0 && (
          <p className="mt-2 text-sm text-slate-500">
            {count} {t('itemCount')}
          </p>
        )}
      </div>

      {items.length === 0 ? (
        <div className="surface-card px-6 py-16 text-center sm:py-20">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-brand-50 text-brand-600">
            <ShoppingBagIcon className="h-8 w-8" />
          </div>
          <h2 className="mt-5 text-xl font-bold text-slate-900">{t('empty')}</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
            {t('continueShopping')}
          </p>
          <Link href="/products" className="btn-primary mt-6">
            {t('continueShopping')}
            <ArrowIcon className="h-4 w-4 dir-flip" />
          </Link>
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
          <div className="surface-card divide-y divide-slate-100 overflow-hidden">
            {items.map((item) => {
              const price = effectivePriceSafe(item.product);
              return (
                <div
                  key={`${item.product.id}-${item.variant?.id || 'default'}`}
                  className="flex gap-4 p-4 sm:gap-5 sm:p-5"
                >
                  <Link
                    href={`/products/${item.product.slug}`}
                    className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-slate-100 sm:h-28 sm:w-28"
                  >
                    <Image
                      src={item.product.images[0] || 'https://picsum.photos/seed/placeholder/200/200'}
                      alt={localize(item.product.name, locale)}
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <Link
                          href={`/products/${item.product.slug}`}
                          className="text-sm font-bold text-slate-900 transition-colors hover:text-brand-700 sm:text-base"
                        >
                          {localize(item.product.name, locale)}
                        </Link>
                        {item.variant && (
                          <div className="mt-1 text-xs text-slate-400">
                            {[item.variant.color, item.variant.size].filter(Boolean).join(' · ')}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.product.id)}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-500"
                        aria-label={t('remove')}
                      >
                        <CloseIcon className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                      <div className="flex items-center rounded-full border border-slate-200 bg-white p-1">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="min-w-8 text-center text-sm font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                      <span className="font-extrabold text-brand-700">
                        {formatPrice(price * item.quantity, locale)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="surface-card p-5 sm:p-6 lg:sticky lg:top-28">
            <h2 className="text-lg font-extrabold text-slate-950">{t('summary')}</h2>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between gap-4 text-slate-600">
                <span>
                  {t('subtotal')} ({count})
                </span>
                <span>{formatPrice(subtotal, locale)}</span>
              </div>
              <div className="flex justify-between gap-4 text-slate-600">
                <span>{t('shipping')}</span>
                <span>{formatPrice(shipping, locale)}</span>
              </div>
              <div className="flex justify-between gap-4 border-t border-slate-200 pt-4 text-base font-extrabold text-slate-950">
                <span>{t('total')}</span>
                <span className="text-brand-700">{formatPrice(subtotal + shipping, locale)}</span>
              </div>
            </div>
            <Link href="/checkout" className="btn-primary mt-6 w-full">
              {t('checkout')}
              <ArrowIcon className="h-4 w-4 dir-flip" />
            </Link>
            <Link
              href="/products"
              className="mt-4 flex items-center justify-center gap-2 text-sm font-bold text-slate-500 transition-colors hover:text-brand-700"
            >
              <TruckIcon className="h-4 w-4" />
              {t('continueShopping')}
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
