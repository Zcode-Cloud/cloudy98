import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Locale } from '@/i18n/routing';

/** Tailwind-friendly className combiner. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format a numeric price using the active locale's number system. */
export function formatPrice(value: number | string, locale: string) {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  const intlLocale = locale === 'en' ? 'en-US' : 'ar'; // ku/ar share Arabic numerals
  return new Intl.NumberFormat(intlLocale, {
    style: 'currency',
    currency: 'USD'
  }).format(num);
}

/**
 * Resolve a multilingual JSON field ({ ku, ar, en }) to a plain string.
 * Falls back gracefully when a language is missing.
 */
export function localize(field: unknown, locale: string): string {
  if (!field) return '';
  if (typeof field === 'string') return field;
  if (typeof field === 'object') {
    const f = field as Record<string, string>;
    return f[locale] || f.en || f.ku || Object.values(f)[0] || '';
  }
  return String(field);
}

/** Client-safe effective price (discount applied when present). */
export function effectivePriceSafe(p: { price: number; discountPrice?: number }): number {
  return p.discountPrice != null && p.discountPrice > 0 ? p.discountPrice : p.price;
}

/** Generate a short, human-friendly order tracking code. */
export function generateTrackingCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `ORD-${code}`;
}

export function isRtl(locale: string) {
  return locale === 'ku' || locale === 'ar';
}
