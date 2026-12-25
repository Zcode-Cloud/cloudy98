'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '@/i18n/navigation';
import { useCart } from '@/components/providers/cart-provider';
import { formatPrice, effectivePriceSafe, generateTrackingCode } from '@/lib/utils';
import type { LocalizedText } from '@/lib/types';

interface OrderForm {
  name: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  note: string;
}

const CITIES = ['Erbil', 'Baghdad', 'Mosul', 'Basra', 'Karbala', 'Sulaymaniyah'];

export function CheckoutClient({ locale }: { locale: string }) {
  const t = useTranslations('checkout');
  const cartT = useTranslations('cart');
  const { items, subtotal, clear } = useCart();
  const router = useRouter();

  const [form, setForm] = useState<OrderForm>({
    name: '',
    phone: '',
    province: 'Erbil',
    city: 'Erbil',
    address: '',
    note: ''
  });
  const [errors, setErrors] = useState<Partial<Record<keyof OrderForm, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [trackingCode, setTrackingCode] = useState<string | null>(null);

  const shipping = 3;
  const total = subtotal + shipping;

  function validate(): boolean {
    const errs: typeof errors = {};
    if (form.name.trim().length < 3) errs.name = t('errName');
    if (!/^[0-9+\-\s]{7,}$/.test(form.phone.trim())) errs.phone = t('errPhone');
    if (form.address.trim().length < 5) errs.address = t('errAddress');
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) return;
    if (!validate()) return;

    setSubmitting(true);
    try {
      const code = generateTrackingCode();
      // Persist order via API route
      await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          trackingCode: code,
          items: items.map((i) => ({
            productId: i.product.id,
            name: i.product.name as LocalizedText,
            price: effectivePriceSafe(i.product),
            quantity: i.quantity,
            image: i.product.images[0]
          })),
          subtotal,
          shippingFee: shipping,
          total
        })
      });
      clear();
      setTrackingCode(code);
    } catch {
      // Offline-friendly fallback: still show tracking code
      const code = generateTrackingCode();
      clear();
      setTrackingCode(code);
    } finally {
      setSubmitting(false);
    }
  }

  if (trackingCode) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="mb-4 text-6xl">✅</div>
        <h1 className="text-2xl font-bold text-slate-900">{t('successTitle')}</h1>
        <p className="mt-2 text-slate-600">{t('successText')}</p>
        <div className="mt-6 rounded-xl border-2 border-dashed border-brand-400 bg-brand-50 p-6">
          <div className="text-sm text-brand-600">{t('trackingCode')}</div>
          <div className="mt-1 text-3xl font-extrabold tracking-widest text-brand-800">
            {trackingCode}
          </div>
        </div>
        <Link
          href="/orders"
          className="btn-primary mt-6"
        >
          {t('viewOrders')}
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-slate-500">{t('emptyCart')}</p>
        <Link
          href="/products"
          className="btn-primary mt-4"
        >
          {t('continueShopping')}
        </Link>
      </div>
    );
  }

  return (
    <div className="site-container py-10 sm:py-14">
      <h1 className="mb-8 text-3xl font-extrabold tracking-[-0.04em] text-slate-950 sm:text-4xl">
        {t('title')}
      </h1>

      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={handleSubmit} className="space-y-4 lg:col-span-2">
          <div className="surface-card p-5 sm:p-6">
            <h2 className="mb-4 text-lg font-bold">{t('shippingInfo')}</h2>

            <Field
              label={t('fullName')}
              value={form.name}
              error={errors.name}
              onChange={(v) => setForm({ ...form, name: v })}
              required
            />
            <Field
              label={t('phone')}
              value={form.phone}
              error={errors.phone}
              onChange={(v) => setForm({ ...form, phone: v })}
              required
              inputMode="tel"
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {t('province')}
                </label>
                <select
                  value={form.province}
                  onChange={(e) => setForm({ ...form, province: e.target.value })}
                  className="field"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {t('city')}
                </label>
                <select
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="field"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Field
              label={t('address')}
              value={form.address}
              error={errors.address}
              onChange={(v) => setForm({ ...form, address: v })}
              required
            />
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                {t('driverNote')}
              </label>
              <textarea
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                rows={2}
                className="field"
                placeholder={t('driverNotePlaceholder')}
              />
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            💵 {t('codNotice')}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full"
          >
            {submitting ? t('placing') : t('placeOrder')}
          </button>
        </form>

        {/* Summary */}
        <div className="surface-card h-fit p-5 sm:p-6 lg:sticky lg:top-28">
          <h2 className="mb-4 text-lg font-bold">{cartT('summary')}</h2>
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={item.product.id} className="flex justify-between gap-2 text-sm">
                <span className="text-slate-600">
                  {item.product.name[locale as 'ku'] || item.product.name.en} × {item.quantity}
                </span>
                <span className="font-medium">
                  {formatPrice(effectivePriceSafe(item.product) * item.quantity, locale)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-2 border-t border-slate-200 pt-3 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>{cartT('subtotal')}</span>
              <span>{formatPrice(subtotal, locale)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>{cartT('shipping')}</span>
              <span>{formatPrice(shipping, locale)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 font-bold">
              <span>{cartT('total')}</span>
              <span className="text-brand-700">{formatPrice(total, locale)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  error,
  required,
  inputMode
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  required?: boolean;
  inputMode?: 'tel' | 'text';
}) {
  return (
    <div className="mb-4">
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        type="text"
        inputMode={inputMode}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`field ${error ? '!border-rose-400' : ''}`}
      />
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
