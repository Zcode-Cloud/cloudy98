import 'server-only';
import { isSupabaseConfigured } from '@/lib/supabase/server';
import type { Product, Category } from '@/lib/types';
import { seedCategories, seedProducts } from '@/lib/data/seed';

/**
 * Data access layer. Reads from Supabase Postgres when configured,
 * otherwise serves rich seed data so the app works out of the box.
 */

function safeParse<T>(json: unknown, fallback: T): T {
  if (typeof json === 'string') {
    try {
      return JSON.parse(json) as T;
    } catch {
      return fallback;
    }
  }
  if (json && typeof json === 'object') return json as T;
  return fallback;
}

export async function getCategories(): Promise<Category[]> {
  if (isSupabaseConfigured()) {
    const { createClient } = await import('@/lib/supabase/server');
    const supabase = createClient();
    const { data } = await supabase.from('categories').select('*');
    if (data && data.length > 0) {
      return data.map((c: Record<string, unknown>) => ({
        id: c.id as string,
        slug: c.slug as string,
        name: safeParse(c.name, { ku: '', ar: '', en: '' }),
        parentId: (c.parentId as string) || undefined
      }));
    }
  }
  return seedCategories;
}

export interface ProductQuery {
  q?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: 'newest' | 'cheapest' | 'popular';
}

export async function getProducts(query: ProductQuery = {}): Promise<Product[]> {
  let products = [...seedProducts];

  if (isSupabaseConfigured()) {
    const { createClient } = await import('@/lib/supabase/server');
    const supabase = createClient();
    const { data } = await supabase
      .from('products')
      .select('*, variants(*)')
      .order('createdAt', { ascending: false });
    if (data && data.length > 0) {
      products = data.map((p: Record<string, unknown>) => ({
        id: p.id as string,
        slug: p.slug as string,
        name: safeParse(p.name, { ku: '', ar: '', en: '' }),
        description: p.description ? safeParse(p.description, undefined) : undefined,
        price: Number(p.price),
        discountPrice: p.discountPrice != null ? Number(p.discountPrice) : undefined,
        brand: (p.brand as string) || undefined,
        images: (p.images as string[]) || [],
        stock: Number(p.stock ?? 0),
        sku: (p.sku as string) || undefined,
        rating: Number(p.rating ?? 0),
        categoryId: (p.categoryId as string) || undefined,
        variants: (p.variants as Record<string, unknown>[] || []).map((v) => ({
          id: v.id as string,
          color: v.color as string | undefined,
          size: v.size as string | undefined,
          stock: Number(v.stock ?? 0),
          sku: v.sku as string | undefined
        })),
        createdAt: p.createdAt as string
      })) as Product[];
    }
  }

  return filterProducts(products, query);
}

/** Apply search/filter/sort. Used for both seed and DB paths after mapping. */
export function filterProducts(products: Product[], query: ProductQuery): Product[] {
  let out = products;

  if (query.q) {
    const q = query.q.toLowerCase();
    out = out.filter((p) => {
      const names = [p.name.ku, p.name.ar, p.name.en];
      return names.some((n) => n?.toLowerCase().includes(q)) ||
        p.brand?.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q);
    });
  }
  if (query.category) {
    out = out.filter((p) => p.categoryId === query.category);
  }
  if (query.brand) {
    out = out.filter((p) => p.brand === query.brand);
  }
  if (query.minPrice != null) {
    out = out.filter((p) => effectivePrice(p) >= query.minPrice!);
  }
  if (query.maxPrice != null) {
    out = out.filter((p) => effectivePrice(p) <= query.maxPrice!);
  }

  if (query.sort === 'newest') {
    out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } else if (query.sort === 'cheapest') {
    out.sort((a, b) => effectivePrice(a) - effectivePrice(b));
  } else if (query.sort === 'popular') {
    out.sort((a, b) => b.rating - a.rating);
  } else {
    out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  return out;
}

export function effectivePrice(p: Product): number {
  return p.discountPrice != null && p.discountPrice > 0 ? p.discountPrice : p.price;
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const products = await getProducts();
  return products.find((p) => p.slug === slug);
}

export async function getBrands(): Promise<string[]> {
  const products = await getProducts();
  return [...new Set(products.map((p) => p.brand).filter(Boolean) as string[])].sort();
}

export async function getShippingRates(): Promise<Record<string, number>> {
  const rates: Record<string, number> = {
    'Erbil': 2,
    'Baghdad': 3,
    'Mosul': 3,
    'Basra': 4,
    'Karbala': 4,
    'Sulaymaniyah': 3
  };
  if (isSupabaseConfigured()) {
    try {
      const { createClient } = await import('@/lib/supabase/server');
      const supabase = createClient();
      const { data } = await supabase.from('shipping_rates').select('*');
      if (data && data.length > 0) {
        return Object.fromEntries(data.map((r: Record<string, unknown>) => [r.city as string, Number(r.amount)]));
      }
    } catch {
      /* fall back to defaults */
    }
  }
  return rates;
}
