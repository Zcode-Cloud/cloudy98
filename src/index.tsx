import { Hono } from 'hono'
import type { Env, StoreSettings, Category, Product } from './types'
import { DEFAULT_SETTINGS } from './types'
import { getSupabase } from './db'
import { Layout } from './views/layout'
import { HomePage } from './views/home'
import { ProductPage, NotFoundProduct } from './views/product'
import { InfoPage, ContactPage } from './views/info'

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
    <Layout title="ماڵپەڕ" settings={settings} searchQuery={q}>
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
      <Layout title="کاڵا نەدۆزرایەوە" settings={settings}>
        <NotFoundProduct settings={settings} />
      </Layout>
    )
  }

  return c.html(
    <Layout title={product.name} settings={settings}>
      <ProductPage settings={settings} product={product} />
    </Layout>
  )
})

// Cart — client-side view (checkout comes in Phase 2)
app.get('/cart', async (c) => {
  const settings = await loadSettings(c.env)
  const html = (
    <Layout title="سەبەتە" settings={settings}>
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
              '<p class="mt-3 text-sm text-gray-500 text-center">پارەدان و گەیاندن لە قۆناغی ٢ زیاد دەکرێن</p>';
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
    <Layout title="دەربارەی ئێمە" settings={await loadSettings(c.env)}>
      <InfoPage settings={DEFAULT_SETTINGS} title="دەربارەی ئێمە" sections={aboutSections} />
    </Layout>
  )
)
app.get('/contact', async (c) => {
  const settings = await loadSettings(c.env)
  return c.html(
    <Layout title="پەیوەندی" settings={settings}>
      <ContactPage settings={settings} />
    </Layout>
  )
})
app.get('/delivery', async (c) =>
  c.html(
    <Layout title="گەیاندن" settings={await loadSettings(c.env)}>
      <InfoPage settings={DEFAULT_SETTINGS} title="گەیاندن و پارەدان" sections={deliverySections} />
    </Layout>
  )
)
app.get('/returns', async (c) =>
  c.html(
    <Layout title="گەڕاندنەوە" settings={await loadSettings(c.env)}>
      <InfoPage settings={DEFAULT_SETTINGS} title="سیاسەتی گەڕاندنەوە" sections={returnsSections} />
    </Layout>
  )
)
app.get('/privacy', async (c) =>
  c.html(
    <Layout title="سیاسەتی تایبەتمەندی" settings={await loadSettings(c.env)}>
      <InfoPage settings={DEFAULT_SETTINGS} title="سیاسەتی تایبەتمەندی" sections={privacySections} />
    </Layout>
  )
)

app.notFound(async (c) => {
  const settings = await loadSettings(c.env)
  return c.html(
    <Layout title="نەدۆزرایەوە" settings={settings}>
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
