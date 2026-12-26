'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import type { Category } from '@/lib/types';
import { localize } from '@/lib/utils';
import { SearchIcon } from '@/components/ui/icons';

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
    Object.entries(updates).forEach(([key, value]) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
    const query = params.toString();
    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname);
    });
  }

  function onSearch(event: FormEvent) {
    event.preventDefault();
    updateParams({ q: q.trim() });
  }

  return (
    <div className="surface-card p-4 sm:p-5">
      <form onSubmit={onSearch} className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute start-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder={t('searchPlaceholder')}
            className="field ps-11"
            aria-label={t('search')}
          />
        </div>
        <button type="submit" className="btn-primary shrink-0">
          {t('search')}
        </button>
      </form>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <select
          value={searchParams.get('category') || ''}
          onChange={(event) => updateParams({ category: event.target.value })}
          className="field"
          aria-label={t('category')}
        >
          <option value="">{t('allCategories')}</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {localize(category.name, locale)}
            </option>
          ))}
        </select>

        <select
          value={searchParams.get('brand') || ''}
          onChange={(event) => updateParams({ brand: event.target.value })}
          className="field"
          aria-label={t('brand')}
        >
          <option value="">{t('allBrands')}</option>
          {brands.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>

        <select
          value={searchParams.get('sort') || 'newest'}
          onChange={(event) => updateParams({ sort: event.target.value })}
          className="field"
          aria-label={t('sort')}
        >
          <option value="newest">{t('newest')}</option>
          <option value="cheapest">{t('cheapest')}</option>
          <option value="popular">{t('popular')}</option>
        </select>

        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            placeholder={t('minPrice')}
            defaultValue={searchParams.get('minPrice') || ''}
            onBlur={(event) => updateParams({ minPrice: event.target.value })}
            className="field"
            aria-label={t('minPrice')}
          />
          <input
            type="number"
            min={0}
            placeholder={t('maxPrice')}
            defaultValue={searchParams.get('maxPrice') || ''}
            onBlur={(event) => updateParams({ maxPrice: event.target.value })}
            className="field"
            aria-label={t('maxPrice')}
          />
        </div>
      </div>
    </div>
  );
}
