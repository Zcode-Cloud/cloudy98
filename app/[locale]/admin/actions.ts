'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { assertAdmin, getAdminUser } from '@/lib/auth/admin';

/* ---------- helpers ---------- */

const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'] as const;
const USER_ROLES = ['CUSTOMER', 'ADMIN'] as const;

const str = (fd: FormData, key: string) => String(fd.get(key) ?? '').trim();
const optStr = (fd: FormData, key: string) => str(fd, key) || null;
const num = (fd: FormData, key: string) => (str(fd, key) === '' ? null : Number(str(fd, key)));

function localeOf(fd: FormData) {
  const l = str(fd, 'locale');
  return ['ku', 'ar', 'en'].includes(l) ? l : 'en';
}

/** Redirect back to an admin page, optionally with an error key. */
function back(locale: string, path: string, error?: string): never {
  redirect(`/${locale}${path}${error ? `?error=${error}` : ''}`);
}

function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function isUniqueViolation(message?: string) {
  return !!message && /duplicate key|unique/i.test(message);
}

function refreshCatalog() {
  revalidatePath('/', 'layout');
}

/* ---------- auth ---------- */

export async function signInAdmin(formData: FormData) {
  const locale = localeOf(formData);
  const email = str(formData, 'email');
  const password = String(formData.get('password') ?? '');

  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) back(locale, '/admin/login', 'invalidCredentials');

  const admin = await getAdminUser();
  if (!admin) {
    await supabase.auth.signOut();
    back(locale, '/admin/login', 'forbidden');
  }
  redirect(`/${locale}/admin`);
}

export async function signOutAdmin(formData: FormData) {
  const locale = localeOf(formData);
  await createClient().auth.signOut();
  redirect(`/${locale}/admin/login`);
}

/* ---------- products ---------- */

const ProductInput = z.object({
  nameKu: z.string().min(1).max(160),
  nameAr: z.string().max(160),
  nameEn: z.string().min(1).max(160),
  descKu: z.string().max(2000),
  descAr: z.string().max(2000),
  descEn: z.string().max(2000),
  slug: z.string().min(1).max(120),
  price: z.number().positive().max(1_000_000),
  discountPrice: z.number().positive().nullable(),
  brand: z.string().max(80).nullable(),
  sku: z.string().max(80).nullable(),
  stock: z.number().int().min(0).max(1_000_000),
  categoryId: z.string().min(1).nullable(),
  images: z.array(z.string().url()).max(8)
});

export async function saveProduct(formData: FormData) {
  const locale = localeOf(formData);
  await assertAdmin();
  const id = str(formData, 'id');
  const supabase = createAdminClient();

  const images = str(formData, 'images')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  const price = num(formData, 'price');
  const discount = num(formData, 'discount_price');
  const nameEn = str(formData, 'name_en');
  const parsed = ProductInput.safeParse({
    nameKu: str(formData, 'name_ku'),
    nameAr: str(formData, 'name_ar'),
    nameEn,
    descKu: str(formData, 'description_ku'),
    descAr: str(formData, 'description_ar'),
    descEn: str(formData, 'description_en'),
    slug: slugify(str(formData, 'slug') || nameEn) || `product-${Date.now().toString(36)}`,
    price,
    discountPrice: discount && price && discount < price ? discount : null,
    brand: optStr(formData, 'brand'),
    sku: optStr(formData, 'sku'),
    stock: num(formData, 'stock') ?? 0,
    categoryId: optStr(formData, 'category_id'),
    images
  });
  if (!parsed.success) back(locale, id ? `/admin/products/${id}` : '/admin/products/new', 'invalid');
  const d = parsed.data;

  const row = {
    slug: d.slug,
    name: { ku: d.nameKu, ar: d.nameAr || d.nameEn, en: d.nameEn },
    description: d.descKu || d.descEn ? { ku: d.descKu, ar: d.descAr || d.descEn, en: d.descEn } : null,
    price: d.price,
    discount_price: d.discountPrice,
    brand: d.brand,
    sku: d.sku,
    stock: d.stock,
    category_id: d.categoryId,
    images: d.images,
    updated_at: new Date().toISOString()
  };

  const { error } = id
    ? await supabase.from('products').update(row).eq('id', id)
    : await supabase.from('products').insert(row);

  if (error) {
    console.error('saveProduct failed:', error.message);
    back(locale, id ? `/admin/products/${id}` : '/admin/products/new', isUniqueViolation(error.message) ? 'slug' : 'generic');
  }
  refreshCatalog();
  back(locale, '/admin/products');
}

export async function deleteProduct(formData: FormData) {
  const locale = localeOf(formData);
  await assertAdmin();
  const id = str(formData, 'id');
  const { error } = await createAdminClient().from('products').delete().eq('id', id);
  if (error) {
    console.error('deleteProduct failed:', error.message);
    // Products referenced by past orders cannot be deleted (order_items FK).
    back(locale, '/admin/products', 'inUse');
  }
  refreshCatalog();
  back(locale, '/admin/products');
}

/* ---------- categories ---------- */

export async function createCategory(formData: FormData) {
  const locale = localeOf(formData);
  await assertAdmin();
  const nameEn = str(formData, 'name_en');
  const nameKu = str(formData, 'name_ku') || nameEn;
  const nameAr = str(formData, 'name_ar') || nameEn;
  const slug = slugify(str(formData, 'slug') || nameEn);
  if (!nameEn || !slug) back(locale, '/admin/products', 'invalid');

  const { error } = await createAdminClient()
    .from('categories')
    .insert({ slug, name: { ku: nameKu, ar: nameAr, en: nameEn } });
  if (error) {
    console.error('createCategory failed:', error.message);
    back(locale, '/admin/products', isUniqueViolation(error.message) ? 'slug' : 'generic');
  }
  refreshCatalog();
  back(locale, '/admin/products');
}

/* ---------- orders ---------- */

export async function updateOrderStatus(formData: FormData) {
  const locale = localeOf(formData);
  await assertAdmin();
  const id = str(formData, 'id');
  const status = str(formData, 'status');
  if (!(ORDER_STATUSES as readonly string[]).includes(status)) back(locale, '/admin/orders', 'invalid');

  const { error } = await createAdminClient()
    .from('orders')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) {
    console.error('updateOrderStatus failed:', error.message);
    back(locale, '/admin/orders', 'generic');
  }
  back(locale, '/admin/orders');
}

/* ---------- shipping rates ---------- */

export async function saveShippingRate(formData: FormData) {
  const locale = localeOf(formData);
  await assertAdmin();
  const city = str(formData, 'city');
  const amount = num(formData, 'amount');
  if (!city || amount === null || amount < 0) back(locale, '/admin/shipping', 'invalid');

  const supabase = createAdminClient();
  const { data: existing } = await supabase.from('shipping_rates').select('id').eq('city', city).maybeSingle();
  const { error } = existing
    ? await supabase.from('shipping_rates').update({ amount }).eq('id', existing.id)
    : await supabase.from('shipping_rates').insert({ city, amount });
  if (error) {
    console.error('saveShippingRate failed:', error.message);
    back(locale, '/admin/shipping', 'generic');
  }
  back(locale, '/admin/shipping');
}

export async function deleteShippingRate(formData: FormData) {
  const locale = localeOf(formData);
  await assertAdmin();
  const { error } = await createAdminClient().from('shipping_rates').delete().eq('id', str(formData, 'id'));
  if (error) {
    console.error('deleteShippingRate failed:', error.message);
    back(locale, '/admin/shipping', 'generic');
  }
  back(locale, '/admin/shipping');
}

/* ---------- users ---------- */

export async function createUser(formData: FormData) {
  const locale = localeOf(formData);
  await assertAdmin();
  const email = str(formData, 'email').toLowerCase();
  const password = String(formData.get('password') ?? '');
  const fullName = optStr(formData, 'full_name');
  const phone = optStr(formData, 'phone');
  const role = str(formData, 'role');
  const base = '/admin/users';

  if (!z.string().email().safeParse(email).success) back(locale, base, 'invalid');
  if (password.length < 8) back(locale, base, 'passwordShort');
  if (!(USER_ROLES as readonly string[]).includes(role)) back(locale, base, 'invalid');

  const supabase = createAdminClient();
  const { data: created, error: authError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName }
  });
  if (authError || !created.user) {
    console.error('createUser auth failed:', authError?.message);
    back(locale, base, isUniqueViolation(authError?.message) || /already/i.test(authError?.message ?? '') ? 'emailExists' : 'generic');
  }

  const { error: profileError } = await supabase.from('profiles').upsert({
    id: created.user.id,
    email,
    full_name: fullName,
    phone,
    role,
    updated_at: new Date().toISOString()
  });
  if (profileError) {
    console.error('createUser profile failed:', profileError.message);
    await supabase.auth.admin.deleteUser(created.user.id); // keep auth and profiles in sync
    back(locale, base, 'generic');
  }
  back(locale, base);
}

export async function updateUserRole(formData: FormData) {
  const locale = localeOf(formData);
  const admin = await assertAdmin();
  const id = str(formData, 'id');
  const role = str(formData, 'role');
  if (!(USER_ROLES as readonly string[]).includes(role)) back(locale, '/admin/users', 'invalid');
  if (id === admin.id && role !== 'ADMIN') back(locale, '/admin/users', 'selfDemote');

  const { error } = await createAdminClient()
    .from('profiles')
    .update({ role, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) {
    console.error('updateUserRole failed:', error.message);
    back(locale, '/admin/users', 'generic');
  }
  back(locale, '/admin/users');
}
