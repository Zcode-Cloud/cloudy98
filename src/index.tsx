import { Hono } from 'hono'
import type { Context } from 'hono'
import type { ContentfulStatusCode } from 'hono/utils/http-status'
import type { Env, StoreSettings, Category, Product, DeliveryFee, Profile, Order } from './types'
import { DEFAULT_SETTINGS, GOVERNORATES_FALLBACK } from './types'
import { getSupabase, timedFetch } from './db'
import {
  getSessionUser,
  resolveSession,
  setSessionCookies,
  clearSessionCookies,
  isLoginBlocked,
  recordLoginFailure,
  clearLoginFailures,
  safeNext,
} from './auth'
import { normalizePhone, phoneToEmail } from './phone'
import { Layout } from './views/layout'
import { HomePage } from './views/home'
import { ProductPage, NotFoundProduct } from './views/product'
import { InfoPage, ContactPage } from './views/info'
import { SignupPage, LoginPage } from './views/auth'
import { CheckoutPage } from './views/checkout'
import { AccountPage } from './views/account'

const app = new Hono<{ Bindings: Env }>()

// Per-isolate cache: settings/categories rarely change; avoids a DB roundtrip
// on every request (and keeps page loads fast when the DB is slow/unreachable).
const CACHE_TTL_MS = 60_000
let settingsCache: { value: StoreSettings; at: number } | null = null
let categoriesCache: { value: Category[]; at: number } | null = null

async function loadSettings(env: Env): Promise<StoreSettings> {
  if (settingsCache && Date.now() - settingsCache.at < CACHE_TTL_MS) {
    return settingsCache.value
  }
  const sb = getSupabase(env)
  if (!sb) return DEFAULT_SETTINGS
  try {
    const { data, error } = await sb.from('store_settings').select('*').limit(1).maybeSingle()
    const value = error || !data ? DEFAULT_SETTINGS : { ...DEFAULT_SETTINGS, ...data }
    settingsCache = { value, at: Date.now() }
    return value
  } catch {
    settingsCache = { value: DEFAULT_SETTINGS, at: Date.now() }
    return DEFAULT_SETTINGS
  }
}

// هێڵی هەژمار بۆ هێڵی سەرەکی — لە JWT دەخوێنێتەوە، بێ گفتوگۆی سێرڤەر
function pageUser(c: Context<{ Bindings: Env }>): { name: string } | null {
  const u = getSessionUser(c)
  return u && u.name ? { name: u.name } : null
}

// نرخی گەیاندن بۆ پارێزگاکان (خوێندنی گشتی — هەموو کەسێک بەبێ چوونەژوورەوە)
let feesCache: { value: DeliveryFee[]; at: number } | null = null

async function loadFees(env: Env): Promise<DeliveryFee[]> {
  if (feesCache && Date.now() - feesCache.at < CACHE_TTL_MS) {
    return feesCache.value
  }
  const fallback: DeliveryFee[] = GOVERNORATES_FALLBACK.map((g) => ({ governorate: g, fee_iqd: 0 }))
  const sb = getSupabase(env)
  if (!sb) {
    feesCache = { value: fallback, at: Date.now() }
    return fallback
  }
  try {
    const { data, error } = await sb.from('delivery_fees').select('*').order('governorate')
    const value = error || !data || data.length === 0 ? fallback : (data as DeliveryFee[])
    feesCache = { value, at: Date.now() }
    return value
  } catch {
    feesCache = { value: fallback, at: Date.now() }
    return fallback
  }
}

// پرۆفایلی خۆی userەکە — بە تۆکنی خۆیەکە (RLS خۆی دادەستنێت)
// ئەگەر نەدۆزرایەوە (شەبە/هەڵە) metadataی JWT بەکاردێتەوە
async function fetchOwnProfile(env: Env, token: string): Promise<Profile | null> {
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) return null
  try {
    const res = await timedFetch(`${env.SUPABASE_URL}/rest/v1/profiles?select=*&limit=1`, {
      headers: {
        apikey: env.SUPABASE_ANON_KEY,
        Authorization: `Bearer ${token}`,
      },
    })
    if (!res.ok) return null
    const rows = await res.json()
    return Array.isArray(rows) && rows[0] ? (rows[0] as Profile) : null
  } catch {
    return null
  }
}

// پرۆفایل بە fallback: گەڕانی دیاتابەس → ئەگەر نەبوو، metadataی session
function profileOrMeta(
  profile: Profile | null,
  user: { id: string; name: string; phone: string | null; governorate: string | null; district: string | null; landmark: string | null }
): Profile | null {
  if (profile) return profile
  if (!user.phone && !user.governorate) return null
  return {
    user_id: user.id,
    full_name: user.name,
    phone: user.phone ?? '',
    governorate: user.governorate ?? '',
    district: user.district ?? '',
    landmark: user.landmark ?? '',
  }
}

// داواکارییەکانی خۆی userەکە — RLS تەنها داواکارییەکانی خۆی دەداتەوە
async function fetchOwnOrders(env: Env, token: string): Promise<Order[]> {
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) return []
  try {
    const res = await timedFetch(
      `${env.SUPABASE_URL}/rest/v1/orders?select=*&order=created_at.desc`,
      {
        headers: {
          apikey: env.SUPABASE_ANON_KEY,
          Authorization: `Bearer ${token}`,
        },
      }
    )
    if (!res.ok) return []
    const rows = await res.json()
    return Array.isArray(rows) ? (rows as Order[]) : []
  } catch {
    return []
  }
}

// گفتوگۆی RPCی سێرڤەر بە تۆکنی userەکە (create_order / cancel_order)
async function rpcCall(
  env: Env,
  token: string,
  fn: string,
  args: Record<string, unknown>
): Promise<{ ok: boolean; status: number; data: unknown; message: string }> {
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
    return { ok: false, status: 503, data: null, message: 'not_configured' }
  }
  try {
    const res = await timedFetch(`${env.SUPABASE_URL}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      headers: {
        apikey: env.SUPABASE_ANON_KEY,
        Authorization: `Bearer ${token}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify(args),
    })
    const data = await res.json().catch(() => null)
    const message =
      res.ok ? '' : String((data as any)?.message ?? (data as any)?.error ?? 'rpc_error')
    return { ok: res.ok, status: res.status, data, message }
  } catch {
    return { ok: false, status: 503, data: null, message: 'network_error' }
  }
}

// وەرگیرتنی هەڵەی RPC بۆ پەیامی کوردی
const RPC_ERRORS: Record<string, [ContentfulStatusCode, string]> = {
  unauthenticated: [401, 'پێویستە چوونەژوورەوە بکەیت'],
  invalid_items: [400, 'سەبەتەکەت هەڵەیە — دووبارە هەوڵ بدە'],
  invalid_qty: [400, 'ژمارەی کاڵا هەڵەیە (١ تا ٩٩)'],
  duplicate_item: [400, 'بەشێکی تکراوە لە سەبەتەدا هەیە'],
  address_required: [400, 'ناوسانی گەیاندن پڕ بکەوە (پارێزگا، ناوینا، نیشانە)'],
  product_unavailable: [409, 'بەشێکی کاڵاکە نەمادراوە — سەبەتەکەت چاک بکەوە'],
  out_of_stock: [409, 'کاڵاکە تەواو بووە — ژمارەکە کەمە'],
  unknown_governorate: [400, 'پارێزگەکە نەناسراوە — هەڵبژێرەوە'],
  not_found: [404, 'داواکارییەکە نەدۆزرایەوە'],
  not_cancelable: [409, 'تەنها داواکارییەکی نوێ دەتوانرێت هەڵوەشدرێت'],
  network_error: [503, 'پەیوەندی بە سێرڤەر ناتواوە — دووبارە هەوڵ بدە'],
  not_configured: [500, 'ڕێکخستنی سیستەم هەڵەیە'],
  rpc_error: [500, 'هەڵەیەک ڕوویدا — دووبارە هەوڵ بدە'],
}

function rpcError(message: string, status: number): { code: ContentfulStatusCode; error: string } {
  const hit = RPC_ERRORS[message]
  if (hit) return { code: hit[0], error: hit[1] }
  if (status === 401) return { code: 401, error: 'پێویستە چوونەژوورەوە بکەیت' }
  return { code: 500, error: 'هەڵەیەک ڕوویدا — دووبارە هەوڵ بدە' }
}

app.get('/', async (c) => {
  const env = c.env
  const configured = !!(env.SUPABASE_URL && env.SUPABASE_ANON_KEY)
  const q = (c.req.query('q') ?? '').trim()
  const category = (c.req.query('category') ?? '').trim()

  const [settings, categories, products] = await Promise.all([
    loadSettings(env),
    loadCategories(env),
    loadProducts(env, q, category),
  ])

  const html = (
    <Layout title="ماڵپەڕ" settings={settings} searchQuery={q} user={pageUser(c)}>
      <HomePage
        settings={settings}
        categories={categories}
        products={products}
        searchQuery={q}
        activeCategory={category}
        configured={configured}
      />
    </Layout>
  )
  return c.html(html)
})

// Fallback list = the four categories from the project spec (structure, not product data).
// Used only when the DB is unreachable (e.g. local sandbox); production reads the DB.
const SPEC_CATEGORIES: Category[] = [
  { id: 'spec-handmade', slug: 'handmade', name: 'دەستکرد', description: 'کەراسە و دار و کاڵای دەستکرد', sort_order: 1 },
  { id: 'spec-electrical', slug: 'electrical', name: 'کارەبا', description: 'ئامێر و کارەباییەکان', sort_order: 2 },
  { id: 'spec-electronics', slug: 'electronics', name: 'ئەلیکترۆنی', description: 'ئەلیکترۆنی و تەکنەلۆژیا', sort_order: 3 },
  { id: 'spec-other', slug: 'other', name: 'ترەکان', description: 'هەموو کاڵای تر', sort_order: 4 },
]

async function loadCategories(env: Env): Promise<Category[]> {
  if (categoriesCache && Date.now() - categoriesCache.at < CACHE_TTL_MS) {
    return categoriesCache.value
  }
  const sb = getSupabase(env)
  if (!sb) return SPEC_CATEGORIES
  try {
    const { data, error } = await sb
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true })
    if (error) {
      categoriesCache = { value: SPEC_CATEGORIES, at: Date.now() }
      return SPEC_CATEGORIES
    }
    const value = (data ?? []) as Category[]
    categoriesCache = { value, at: Date.now() }
    return value
  } catch {
    categoriesCache = { value: SPEC_CATEGORIES, at: Date.now() }
    return SPEC_CATEGORIES
  }
}

async function loadProducts(env: Env, q: string, categorySlug: string): Promise<Product[]> {
  const sb = getSupabase(env)
  if (!sb) return []
  try {
    let query = sb
      .from('products')
      .select('*, category:categories(*)')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(60)
    if (categorySlug) {
      const { data: cat } = await sb
        .from('categories')
        .select('id')
        .eq('slug', categorySlug)
        .maybeSingle()
      if (cat) query = query.eq('category_id', cat.id)
      else return []
    }
    if (q) query = query.ilike('name', `%${q.replace(/[%_]/g, '')}%`)
    const { data, error } = await query
    if (error) return []
    return (data ?? []) as Product[]
  } catch {
    return []
  }
}

app.get('/product/:id', async (c) => {
  const env = c.env
  const settings = await loadSettings(env)
  const sb = getSupabase(env)
  const id = c.req.param('id')
  let product: Product | null = null

  if (sb) {
    try {
      const isUuid =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
      let query = sb
        .from('products')
        .select('*, category:categories(*)')
        .eq('is_active', true)
      query = isUuid ? query.eq('id', id) : query.eq('slug', id)
      const { data, error } = await query.maybeSingle()
      if (!error && data) product = data as Product
    } catch {
      product = null
    }
  }

  if (!product) {
    return c.html(
      <Layout title="کاڵا نەدۆزرایەوە" settings={settings} user={pageUser(c)}>
        <NotFoundProduct settings={settings} />
      </Layout>
    )
  }

  return c.html(
    <Layout title={product.name} settings={settings} user={pageUser(c)}>
      <ProductPage settings={settings} product={product} />
    </Layout>
  )
})

// Cart — client-side view (checkout comes in Phase 2)
app.get('/cart', async (c) => {
  const settings = await loadSettings(c.env)
  const html = (
    <Layout title="سەبەتە" settings={settings} user={pageUser(c)}>
      <div class="max-w-3xl mx-auto px-4 py-10">
        <h1 class="text-2xl md:text-3xl font-extrabold">سەبەتەکەت</h1>
        <div id="cart-body" class="mt-6"></div>
        <script dangerouslySetInnerHTML={{ __html: `
          function render() {
            const el = document.getElementById('cart-body');
            let cart = [];
            try { cart = JSON.parse(localStorage.getItem('cloudy98_cart') || '[]'); } catch (e) {}
            if (!cart.length) {
              el.innerHTML = '<div class="rounded-2xl border border-dashed border-gray-300 p-10 text-center">' +
                '<p class="font-bold text-lg">سەبەتەکەت بەتاڵە</p>' +
                '<a href="/" class="mt-4 inline-block rounded-xl bg-primary text-white px-6 py-3 font-bold">بینینی کاڵاکان</a></div>';
              return;
            }
            const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
            let rows = cart.map((i, idx) =>
              '<div class="flex items-center gap-3 rounded-2xl border border-gray-100 p-4">' +
              '<div class="flex-1"><p class="font-bold">' + i.name + '</p>' +
              '<p class="text-sm text-gray-500">' + i.qty + ' × ' + i.price.toLocaleString('en-US') + ' د.ع</p></div>' +
              '<button data-rm="' + idx + '" class="text-sm font-bold text-red-600">سڕینەوە</button></div>'
            ).join('');
            el.innerHTML = rows +
              '<div class="mt-4 flex items-center justify-between rounded-2xl bg-soft p-4">' +
              '<span class="font-extrabold">کۆی گشتی</span><span class="font-extrabold text-primary">' +
              total.toLocaleString('en-US') + ' د.ع</span></div>' +
              '<a href="/checkout" class="mt-4 block text-center rounded-xl bg-primary text-white py-3 font-bold hover:bg-blue-700">بڕۆ بۆ پشکنین و داواکردن</a>' +
              '<p class="mt-3 text-sm text-gray-500 text-center">پارەدان بە کاشە لە کاتی گەیاندن — پێویستە هەژمارت هەبێت</p>';
            el.querySelectorAll('[data-rm]').forEach((b) => {
              b.addEventListener('click', () => {
                cart.splice(Number(b.getAttribute('data-rm')), 1);
                localStorage.setItem('cloudy98_cart', JSON.stringify(cart));
                window.dispatchEvent(new Event('cart:updated'));
                render();
              });
            });
          }
          render();
        ` }} />
      </div>
    </Layout>
  )
  return c.html(html)
})

// ===== قۆناغ ٢: هەژمار، پشکنین، داواکاری =====

// تۆمارکردن — پێشتر چوونەژوورەکراوە؟ بگەڕێنەوە
app.get('/signup', async (c) => {
  const session = await resolveSession(c)
  if (session) return c.redirect(safeNext(c.req.query('next')))
  const settings = await loadSettings(c.env)
  const fees = await loadFees(c.env)
  const next = safeNext(c.req.query('next'))
  return c.html(
    <Layout title="تۆمارکردن" settings={settings} user={pageUser(c)}>
      <SignupPage fees={fees} next={next} />
    </Layout>
  )
})

// چوونەژوورەوە
app.get('/login', async (c) => {
  const session = await resolveSession(c)
  if (session) return c.redirect(safeNext(c.req.query('next')))
  const settings = await loadSettings(c.env)
  const next = safeNext(c.req.query('next'))
  return c.html(
    <Layout title="چوونەژوورەوە" settings={settings} user={pageUser(c)}>
      <LoginPage next={next} />
    </Layout>
  )
})

// پشکنین — پێویستە چوونەژوورەوە بکەیت (کاری پێویست: داواکردن پێویستە هەژمار هەبێت)
app.get('/checkout', async (c) => {
  const settings = await loadSettings(c.env)
  const session = await resolveSession(c)
  if (!session) return c.redirect('/login?next=%2Fcheckout')
  const [fees, rawProfile] = await Promise.all([
    loadFees(c.env),
    fetchOwnProfile(c.env, session.accessToken),
  ])
  const profile = profileOrMeta(rawProfile, session.user)
  return c.html(
    <Layout title="پشکنین و داواکردن" settings={settings} user={{ name: session.user.name }}>
      <CheckoutPage
        profile={profile}
        fees={fees}
        userName={session.user.name || 'دوست'}
        userPhone={session.user.phone}
      />
    </Layout>
  )
})

// هەژمارم — پرۆفایل + داواکارییەکان
app.get('/account', async (c) => {
  const settings = await loadSettings(c.env)
  const session = await resolveSession(c)
  if (!session) return c.redirect('/login?next=%2Faccount')
  const [rawProfile, orders] = await Promise.all([
    fetchOwnProfile(c.env, session.accessToken),
    fetchOwnOrders(c.env, session.accessToken),
  ])
  const profile = profileOrMeta(rawProfile, session.user)
  const created = c.req.query('created')
  return c.html(
    <Layout title="هەژمارم" settings={settings} user={{ name: session.user.name }}>
      <AccountPage
        name={session.user.name || 'دوست'}
        profile={profile}
        orders={orders}
        created={created && orders.some((o) => o.id === created) ? created : null}
      />
    </Layout>
  )
})

// ===== APIی هەژمار =====

app.post('/api/auth/signup', async (c) => {
  const env = c.env
  let body: any
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: 'داڵاوەکە هەڵەیە' }, 400)
  }

  const name = String(body.name ?? '').trim()
  const phone = normalizePhone(body.phone)
  const governorate = String(body.governorate ?? '').trim()
  const district = String(body.district ?? '').trim()
  const landmark = String(body.landmark ?? '').trim()
  const password = String(body.password ?? '')

  if (name.length < 2 || name.length > 100) return c.json({ error: 'ناوی تەواو بنووسە' }, 400)
  if (!phone) return c.json({ error: 'ناوبانگی تەلەفۆن هەڵەیە — وەک 07501234567 بنووسە' }, 400)
  if (!governorate || !district || !landmark) {
    return c.json({ error: 'ناوسانی گەیاندن پڕ بکەوە (پارێزگا، ناوینا، نیشانە)' }, 400)
  }
  if (password.length < 6) return c.json({ error: 'وشەی نهێنی دەبێت لانیکەم ٦ پیت بێت' }, 400)
  if (password.length > 200) return c.json({ error: 'وشەی نهێنی زۆر درێژە' }, 400)

  const sb = getSupabase(env)
  if (!sb) return c.json({ error: 'ڕێکخستنی سیستەم هەڵەیە' }, 500)

  // تۆمارکردن لە Supabase Auth — کلیل هەڵنادەرێت لە لایەنەکەدا
  let data: any, error: any
  try {
    ;({ data, error } = await sb.auth.signUp({
      email: phoneToEmail(phone),
      password,
      options: { data: { full_name: name, phone, governorate, district, landmark } },
    }))
  } catch (e) {
    console.error('[auth] signup exception', e instanceof Error ? e.message : String(e))
    return c.json({ error: 'پەیوەندی بە سێرڤەر ناتواوە — دووبارە هەوڵ بدە' }, 503)
  }

  if (error) {
    const msg = String(error.message ?? '')
    console.error('[auth] signup error', JSON.stringify({ status: error.status, code: error.code, message: msg }))
    // هەڵەی شەبە (fetch failed / timeout) — نابێت وەک هەڵەی بەکارهێنەر پیشان بدرێت
    if (/fetch|network|timeout|socket/i.test(msg)) {
      return c.json({ error: 'پەیوەندی بە سێرڤەر ناتواوە — دووبارە هەوڵ بدە' }, 503)
    }
    if (error.status === 422 || /already/i.test(msg)) {
      return c.json({ error: 'ئەم ناوبانگە پێشتر تۆمارکراوە — تکایە چوونەژوورەوە بکە' }, 409)
    }
    if (/password/i.test(msg)) {
      return c.json({ error: 'وشەی نهێنی زۆر هەڵەیە — لانیکەم ٦ پیت دەبێت' }, 400)
    }
    if (/rate|too many/i.test(msg)) {
      return c.json({ error: 'زۆر هەوڵی تۆمارکردن کردووە — کاتێکی تر هەوڵ بدە' }, 429)
    }
    return c.json({ error: 'هەڵەیەک ڕوویدا — دووبارە هەوڵ بدە' }, 500)
  }

  const session = data?.session
  if (!session?.access_token) {
    return c.json({ error: 'تۆمارکردن سەرکەوتوو بوو بەڵام پشتڕاستکردنی هەژمار پێویستە — پەیوەندیمان پێبکە' }, 500)
  }

  // پرۆفایل دروست بکە بە تۆکنی خۆی userەکە (RLS ڕێگە دەدات)
  try {
    const res = await timedFetch(`${env.SUPABASE_URL}/rest/v1/profiles`, {
      method: 'POST',
      headers: {
        apikey: env.SUPABASE_ANON_KEY!,
        Authorization: `Bearer ${session.access_token}`,
        'content-type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        user_id: data.user?.id,
        full_name: name,
        phone,
        governorate,
        district,
        landmark,
      }),
    })
    if (!res.ok) console.error('profile insert failed:', res.status, await res.text().catch(() => ''))
  } catch (e) {
    console.error('profile insert error:', e)
  }

  setSessionCookies(c, session)
  return c.json({ redirect: safeNext(body.next) })
})

app.post('/api/auth/login', async (c) => {
  const env = c.env
  let body: any
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: 'داڵاوەکە هەڵەیە' }, 400)
  }

  const phone = normalizePhone(body.phone)
  const password = String(body.password ?? '')
  if (!phone) return c.json({ error: 'ناوبانگی تەلەفۆن هەڵەیە — وەک 07501234567 بنووسە' }, 400)
  if (!password) return c.json({ error: 'وشەی نهێنی بنووسە' }, 400)

  const ip =
    c.req.header('cf-connecting-ip') ??
    c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ??
    'local'

  // ڕات-لیمیت: ٥ هەڵەی چوونەژوورەوە بۆ هەمان تەلەفۆن لە پەنجە خولەکدا
  if (await isLoginBlocked(env, phone, ip)) {
    return c.json(
      { error: 'زۆر هەوڵی چوونەژوورەوەی هەڵە کردووە — تکایە لە دوای ١٥ خولەک دووبارە هەوڵ بدە' },
      429
    )
  }

  const sb = getSupabase(env)
  if (!sb) return c.json({ error: 'ڕێکخستنی سیستەم هەڵەیە' }, 500)

  let data: any, error: any
  try {
    ;({ data, error } = await sb.auth.signInWithPassword({
      email: phoneToEmail(phone),
      password,
    }))
  } catch (e) {
    console.error('[auth] login exception', e instanceof Error ? e.message : String(e))
    return c.json({ error: 'پەیوەندی بە سێرڤەر ناتواوە — دووبارە هەوڵ بدە' }, 503)
  }

  if (error || !data?.session) {
    const msg = String(error?.message ?? '')
    console.error('[auth] login error', JSON.stringify({ status: error?.status, code: error?.code, message: msg, hasSession: !!data?.session }))
    // هەڵەی شەبە — نەیبینێتەوە بۆ ڕات-لیمیت و وەک هەڵەی بەکارهێنەر پیشان نەدەدرێت
    if (/fetch|network|timeout|socket/i.test(msg)) {
      return c.json({ error: 'پەیوەندی بە سێرڤەر ناتواوە — دووبارە هەوڵ بدە' }, 503)
    }
    if (/rate|too many/i.test(msg)) {
      return c.json({ error: 'زۆر هەوڵی چوونەژوورەوەی هەڵە کردووە — کاتێکی تر هەوڵ بدە' }, 429)
    }
    // تەنها هەڵەی ڕاستەقینەی بەکارهێنەر ڕات-لیمیت دەکات
    await recordLoginFailure(env, phone, ip)
    return c.json({ error: 'ناوبانگی تەلەفۆن یان وشەی نهێنی هەڵەیە' }, 401)
  }

  await clearLoginFailures(env, phone)
  setSessionCookies(c, data.session)
  return c.json({ redirect: safeNext(body.next) })
})

app.post('/api/auth/logout', async (c) => {
  clearSessionCookies(c)
  return c.json({ ok: true })
})

// ===== APIی داواکاری =====

app.post('/api/orders', async (c) => {
  const env = c.env
  const session = await resolveSession(c)
  if (!session) return c.json({ error: 'پێویستە چوونەژوورەوە بکەیت' }, 401)

  let body: any
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: 'داڵاوەکە هەڵەیە' }, 400)
  }

  const items = Array.isArray(body.items) ? body.items : null
  if (!items || items.length < 1 || items.length > 100) {
    return c.json({ error: 'سەبەتەکەت بەتاڵە یان زۆر قەبارەیە' }, 400)
  }
  const cleanItems: { product_id: string; qty: number }[] = []
  const seen = new Set<string>()
  for (const it of items) {
    const pid = String(it?.product_id ?? '')
    const qty = Number(it?.qty)
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(pid)) {
      return c.json({ error: 'سەبەتەکەت هەڵەیە — دووبارە هەوڵ بدە' }, 400)
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
      return c.json({ error: 'ژمارەی کاڵا هەڵەیە (١ تا ٩٩)' }, 400)
    }
    if (seen.has(pid)) continue
    seen.add(pid)
    cleanItems.push({ product_id: pid, qty })
  }

  const governorate = String(body.governorate ?? '').trim()
  const district = String(body.district ?? '').trim()
  const landmark = String(body.landmark ?? '').trim()
  const note = String(body.note ?? '').trim().slice(0, 500)
  if (!governorate || !district || !landmark) {
    return c.json({ error: 'ناوسانی گەیاندن پڕ بکەوە (پارێزگا، ناوینا، نیشانە)' }, 400)
  }
  const phone = normalizePhone(body.phone) ?? normalizePhone(session.user.phone)
  if (!phone) return c.json({ error: 'ناوبانگی تەلەفۆن هەڵەیە — وەک 07501234567 بنووسە' }, 400)

  // کۆی گشتی و نرخ لە سێرڤەردا دەپشکنرێت (create_order) — نرخی کۆن نایەنرێتەوە
  const result = await rpcCall(env, session.accessToken, 'create_order', {
    p_items: cleanItems,
    p_governorate: governorate,
    p_district: district,
    p_landmark: landmark,
    p_phone: phone,
    p_note: note || null,
  })
  if (!result.ok) {
    const e = rpcError(result.message, result.status)
    return c.json({ error: e.error }, e.code)
  }
  return c.json({ id: result.data })
})

app.post('/api/orders/:id/cancel', async (c) => {
  const env = c.env
  const session = await resolveSession(c)
  if (!session) return c.json({ error: 'پێویستە چوونەژوورەوە بکەیت' }, 401)

  const id = c.req.param('id')
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return c.json({ error: 'ناوبانگی داواکاری هەڵەیە' }, 400)
  }

  const result = await rpcCall(env, session.accessToken, 'cancel_order', { p_order: id })
  if (!result.ok) {
    const e = rpcError(result.message, result.status)
    return c.json({ error: e.error }, e.code)
  }
  return c.json({ status: result.data })
})

const aboutSections = [
  {
    heading: 'دەربارەی Cloudy98',
    body: 'Cloudy98 دۆماڵێکی کوردییە بۆ کاڵای دەستکرد و کارەبایی و ئەلیکترۆنی. ئێمە بە تەنها کاڵا هەڵبژێردراوی تێکەڵە دەدەین کە بۆ ماڵەکەت سوودییە.',
  },
  {
    heading: 'ئامانجەکەمان',
    body: 'دەستگەیشتن بۆ کاڵای کوالیتی بە نرخێکی دادپەڕ و بە خێرایی لە هەموو پارێزگاکانی کوردستان.',
  },
]

const deliverySections = [
  {
    heading: 'گەیاندن',
    body: 'گەیاندن بۆ هەموو پارێزگاکانی کوردستان دەکرێت.\nبە فێڵکردنی لیستی پارەی گەیاندن کە لە پانێڵی ئیدارەوە دابەش دەکرێت.\nکاتی گەیاندن: لە ١ تا ٣ ڕۆژ کاری.',
  },
  {
    heading: 'پارەدان',
    body: 'پارەدان بە کاشە لە کاتی گەیاندنە — پێش پارەدان هیچ پارەیەک دەدەیت.',
  },
]

const returnsSections = [
  {
    heading: 'گەڕاندنەوە',
    body: 'گەڕاندنەوە لە ناو ٧ ڕۆژدا دەپەڕێت ئەگەر کاڵاکە لە جۆری وەسفکراو جیا بێت یان تێکەڵی هەبێت.\nپارەی گەیاندنی گەڕاندنەوە لەسەر بایەنت نەکرێت ئەگەر هەڵەکە لە کاڵاکە نەبێت.',
  },
]

const privacySections = [
  {
    heading: 'کام زانیاری کۆکردەوە دەکەین',
    body: 'تەنها زانیارییە پێویستەکان بۆ جێبەجێکردنی داواکاری: ناو، تەلەفۆن، ناوسەرۆک و نشانی.\nزانیاری کارتی بانکی ناگرێت چونکە پارەدان بە کاشە.',
  },
  {
    heading: 'زانیاریکەت لە کام لایەن دەمێنێتەوە',
    body: 'زانیارییەکەت تەنها بۆ کاری فرۆشتن بەکاردێت و ناگەرێت بۆ کەسی سێیەم.\nدەتوانیت لە هەر کاتدا داواکاری بکەیت زانیارییەکەت بشوێنەوە.',
  },
]

app.get('/about', async (c) =>
  c.html(
    <Layout title="دەربارەی ئێمە" settings={await loadSettings(c.env)} user={pageUser(c)}>
      <InfoPage settings={DEFAULT_SETTINGS} title="دەربارەی ئێمە" sections={aboutSections} />
    </Layout>
  )
)
app.get('/contact', async (c) => {
  const settings = await loadSettings(c.env)
  return c.html(
    <Layout title="پەیوەندی" settings={settings} user={pageUser(c)}>
      <ContactPage settings={settings} />
    </Layout>
  )
})
app.get('/delivery', async (c) =>
  c.html(
    <Layout title="گەیاندن" settings={await loadSettings(c.env)} user={pageUser(c)}>
      <InfoPage settings={DEFAULT_SETTINGS} title="گەیاندن و پارەدان" sections={deliverySections} />
    </Layout>
  )
)
app.get('/returns', async (c) =>
  c.html(
    <Layout title="گەڕاندنەوە" settings={await loadSettings(c.env)} user={pageUser(c)}>
      <InfoPage settings={DEFAULT_SETTINGS} title="سیاسەتی گەڕاندنەوە" sections={returnsSections} />
    </Layout>
  )
)
app.get('/privacy', async (c) =>
  c.html(
    <Layout title="سیاسەتی تایبەتمەندی" settings={await loadSettings(c.env)} user={pageUser(c)}>
      <InfoPage settings={DEFAULT_SETTINGS} title="سیاسەتی تایبەتمەندی" sections={privacySections} />
    </Layout>
  )
)

app.notFound(async (c) => {
  const settings = await loadSettings(c.env)
  return c.html(
    <Layout title="نەدۆزرایەوە" settings={settings} user={pageUser(c)}>
      <div class="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 class="text-2xl font-extrabold">پەڕەکە نەدۆزرایەوە</h1>
        <a href="/" class="mt-6 inline-block rounded-xl bg-primary text-white px-6 py-3 font-bold">
          گەڕانەوە بۆ ماڵپەڕ
        </a>
      </div>
    </Layout>
  )
})

export default app
