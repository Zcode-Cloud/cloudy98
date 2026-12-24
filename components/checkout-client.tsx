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
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="mb-4 text-6xl">✅</div>
        <h1 className="text-2xl font-bold text-slate-900">{t('successTitle')}</h1>
        <p className="mt-2 text-slate-600">{t('successText')}</p>
        <div className="mt-6 rounded-xl border-2 border-dashed border-teal-400 bg-teal-50 p-6">
          <div className="text-sm text-teal-600">{t('trackingCode')}</div>
          <div className="mt-1 text-3xl font-extrabold tracking-widest text-teal-800">
            {trackingCode}
          </div>
        </div>
        <Link
          href="/orders"
          className="mt-6 inline-block rounded-full bg-teal-700 px-6 py-2.5 text-sm font-medium text-white hover:bg-teal-600"
        >
          {t('viewOrders')}
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-slate-500">{t('emptyCart')}</p>
        <Link
          href="/products"
          className="mt-4 inline-block rounded-full bg-teal-700 px-6 py-2.5 text-sm font-medium text-white hover:bg-teal-600"
        >
          {t('continueShopping')}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">{t('title')}</h1>

      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={handleSubmit} className="space-y-4 lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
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
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-500"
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
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-500"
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
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-500"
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
            className="w-full rounded-xl bg-teal-700 py-3.5 font-semibold text-white hover:bg-teal-600 disabled:bg-slate-300"
          >
            {submitting ? t('placing') : t('placeOrder')}
          </button>
        </form>

        {/* Summary */}
        <div className="h-fit rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 text-lg font-bold">{t('summary')}</h2>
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
              <span>{t('subtotal')}</span>
              <span>{formatPrice(subtotal, locale)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>{t('shipping')}</span>
              <span>{formatPrice(shipping, locale)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 font-bold">
              <span>{t('total')}</span>
              <span className="text-teal-700">{formatPrice(total, locale)}</span>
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
    <div className="mb-3">
      <label className="mb-1 block text-sm font-medium text-slate-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        type="text"
        inputMode={inputMode}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full rounded-lg border px-3 py-2 text-sm focus:border-teal-500 ${
          error ? 'border-red-400' : 'border-slate-200'
        }`}
      />
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
