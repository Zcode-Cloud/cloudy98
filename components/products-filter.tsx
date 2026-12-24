'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import type { Category } from '@/lib/types';
import { localize } from '@/lib/utils';

export function ProductsFilter({
  categories,
  brands,
  locale
}: {
  categories: Category[];
  brands: string[];
  locale: string;
}) {
  const t = useTranslations('products');
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();

  const [q, setQ] = useState(searchParams.get('q') || '');

  function updateParams(updates: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v) params.set(k, v);
      else params.delete(k);
    });
    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`);
    });
  }

  function onSearch(e: FormEvent) {
    e.preventDefault();
    updateParams({ q });
  }

  return (
    <div className="mb-8 rounded-xl border border-slate-200 bg-white p-4">
      <form onSubmit={onSearch} className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('searchPlaceholder')}
          className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm focus:border-teal-500"
        />
        <button
          type="submit"
          className="rounded-lg bg-teal-700 px-6 py-2 text-sm font-medium text-white hover:bg-teal-600"
        >
          {t('search')}
        </button>
      </form>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <select
          value={searchParams.get('category') || ''}
          onChange={(e) => updateParams({ category: e.target.value })}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
          aria-label={t('category')}
        >
          <option value="">{t('allCategories')}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {localize(c.name, locale)}
            </option>
          ))}
        </select>

        <select
          value={searchParams.get('brand') || ''}
          onChange={(e) => updateParams({ brand: e.target.value })}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
          aria-label={t('brand')}
        >
          <option value="">{t('allBrands')}</option>
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>

        <select
          value={searchParams.get('sort') || 'newest'}
          onChange={(e) => updateParams({ sort: e.target.value })}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
          aria-label={t('sort')}
        >
          <option value="newest">{t('newest')}</option>
          <option value="cheapest">{t('cheapest')}</option>
          <option value="popular">{t('popular')}</option>
        </select>

        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            placeholder={t('minPrice')}
            defaultValue={searchParams.get('minPrice') || ''}
            onBlur={(e) => updateParams({ minPrice: e.target.value })}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            aria-label={t('minPrice')}
          />
          <input
            type="number"
            min={0}
            placeholder={t('maxPrice')}
            defaultValue={searchParams.get('maxPrice') || ''}
            onBlur={(e) => updateParams({ maxPrice: e.target.value })}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            aria-label={t('maxPrice')}
          />
        </div>
      </div>
    </div>
  );
}
