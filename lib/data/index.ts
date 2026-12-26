import 'server-only';
import { isSupabaseConfigured } from '@/lib/supabase/server';
import type { Product, Category, LocalizedText } from '@/lib/types';

/**
 * Data access layer. Reads only from Supabase Postgres (snake_case tables).
 * When Supabase is not configured or a query fails, it returns empty results:
 * the storefront never shows made-up demo data.
 */

type Row = Record<string, unknown>;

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

const EMPTY_TEXT: LocalizedText = { ku: '', ar: '', en: '' };

export function mapCategory(c: Row): Category {
  return {
    id: c.id as string,
    slug: c.slug as string,
    name: safeParse<LocalizedText>(c.name, EMPTY_TEXT),
    parentId: (c.parent_id as string) || undefined
  };
}

export function mapProduct(p: Row): Product {
  const variants = (p.variants as Row[] | null) ?? [];
  return {
    id: p.id as string,
    slug: p.slug as string,
    name: safeParse<LocalizedText>(p.name, EMPTY_TEXT),
    description: p.description ? safeParse<LocalizedText>(p.description, EMPTY_TEXT) : undefined,
    price: Number(p.price),
    discountPrice: p.discount_price != null ? Number(p.discount_price) : undefined,
    brand: (p.brand as string) || undefined,
    images: (p.images as string[]) || [],
    stock: Number(p.stock ?? 0),
    sku: (p.sku as string) || undefined,
    rating: Number(p.rating ?? 0),
    categoryId: (p.category_id as string) || undefined,
    variants: variants.map((v) => ({
      id: v.id as string,
      color: (v.color as string) || undefined,
      size: (v.size as string) || undefined,
      stock: Number(v.stock ?? 0),
      sku: (v.sku as string) || undefined
    })),
    createdAt: p.created_at as string
  };
}

export async function getCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured()) return [];
  const { createClient } = await import('@/lib/supabase/server');
  const { data, error } = await createClient()
    .from('categories')
    .select('*')
    .order('created_at', { ascending: true });
  if (error) {
    console.error('getCategories failed:', error.message);
    return [];
  }
  return (data ?? []).map((c) => mapCategory(c as Row));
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
  if (!isSupabaseConfigured()) return [];
  const { createClient } = await import('@/lib/supabase/server');
  const { data, error } = await createClient()
    .from('products')
    .select('*, variants(*)')
    .order('created_at', { ascending: false });
  if (error) {
    console.error('getProducts failed:', error.message);
    return [];
  }
  return filterProducts((data ?? []).map((p) => mapProduct(p as Row)), query);
}

/** Apply search/filter/sort to already-loaded products. */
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

  const sorted = [...out];
  if (query.sort === 'cheapest') {
    sorted.sort((a, b) => effectivePrice(a) - effectivePrice(b));
  } else if (query.sort === 'popular') {
    sorted.sort((a, b) => b.rating - a.rating);
  } else {
    sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  return sorted;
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

/** City → shipping fee (USD) from the shipping_rates table. Empty when none are set. */
export async function getShippingRates(): Promise<Record<string, number>> {
  if (!isSupabaseConfigured()) return {};
  const { createClient } = await import('@/lib/supabase/server');
  const { data, error } = await createClient().from('shipping_rates').select('*');
  if (error) {
    console.error('getShippingRates failed:', error.message);
    return {};
  }
  return Object.fromEntries((data ?? []).map((r) => [r.city as string, Number(r.amount)]));
}
