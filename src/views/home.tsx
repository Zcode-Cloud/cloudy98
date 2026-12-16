import type { Category, Product, StoreSettings } from '../types'
import { formatPrice } from '../types'

export function HomePage(props: {
  settings: StoreSettings
  categories: Category[]
  products: Product[]
  searchQuery: string
  activeCategory: string
  configured: boolean
}) {
  const { settings, categories, products, searchQuery, activeCategory, configured } = props

  return (
    <div>
      {/* 2) Hero */}
      <section class="bg-soft">
        <div class="max-w-6xl mx-auto px-4 py-10 md:py-16 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h1 class="text-3xl md:text-5xl font-extrabold leading-tight text-ink">
              شتی هەڵبژێردراو بۆ ماڵەکەت
            </h1>
            <p class="mt-3 text-gray-600 md:text-lg">
              کاڵای دەستکرد و کارەبایی و ئەلیکترۆنی — بە کاش لە کاتی گەیاندن
            </p>
            <a
              href="#products"
              class="mt-6 inline-block rounded-xl bg-primary text-white px-6 py-3 font-bold hover:bg-blue-700"
            >
              بینینی کاڵاکان
            </a>
          </div>
          <div class="rounded-2xl overflow-hidden bg-white border border-gray-100 min-h-56 flex items-center justify-center">
            {settings.hero_image_url ? (
              <img src={settings.hero_image_url} alt="Cloudy98" class="w-full h-full object-cover" />
            ) : (
              <div class="p-10 text-center text-gray-400">
                <p class="text-5xl font-extrabold text-accent">{settings.store_name}</p>
                <p class="mt-2 text-sm">وێنەی سەرەکی لێرە دەردەکەوێت</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3) Categories — one collapsible, no nested collapses */}
      <section class="max-w-6xl mx-auto px-4 mt-8">
        <details class="cat-details rounded-2xl border border-gray-200 bg-white">
          <summary class="flex items-center justify-between px-4 py-3 font-bold">
            <span>جۆرەکانی کاڵا</span>
            <svg class="chev" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </summary>
          <div class="px-4 pb-4">
            {categories.length === 0 ? (
              <p class="text-sm text-gray-500 py-2">هیچ جۆرێک بەردەست نییە</p>
            ) : (
              <div class="flex flex-wrap gap-2">
                <a
                  href="/"
                  class={`rounded-full px-4 py-2 text-sm font-bold border ${!activeCategory ? 'bg-primary text-white border-primary' : 'border-gray-200 hover:bg-soft'}`}
                >
                  هەموو
                </a>
                {categories.map((c) => (
                  <a
                    key={c.id}
                    href={`/?category=${c.slug}`}
                    class={`rounded-full px-4 py-2 text-sm font-bold border ${activeCategory === c.slug ? 'bg-primary text-white border-primary' : 'border-gray-200 hover:bg-soft'}`}
                  >
                    {c.name}
                  </a>
                ))}
              </div>
            )}
          </div>
        </details>
      </section>

      {/* 4) Products */}
      <section id="products" class="max-w-6xl mx-auto px-4 mt-8">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xl md:text-2xl font-extrabold">کاڵاکان</h2>
          {searchQuery && (
            <p class="text-sm text-gray-500">
              ئەنجام بۆ: <span class="font-bold text-ink">«{searchQuery}»</span>
            </p>
          )}
        </div>

        {!configured ? (
          <div class="rounded-2xl bg-soft border border-blue-100 p-8 text-center">
            <p class="font-bold text-lg">دابەشکردن هێشتا ئامادە نییە</p>
            <p class="mt-2 text-sm text-gray-600">
              تکایە لە ڕێکخستنەکانی Cloudflare Workers کلیلی Supabase دابنێ، پاشان کاڵاکان دەردەکەون.
            </p>
          </div>
        ) : products.length === 0 ? (
          <div class="rounded-2xl border border-dashed border-gray-300 p-10 text-center">
            <p class="font-bold text-lg">هیچ کاڵایەک بەردەست نییە</p>
            <p class="mt-2 text-sm text-gray-500">
              {searchQuery || activeCategory
                ? 'هیچ کاڵایەک بەم گەڕانە نەدۆزرایەوە. هەوڵێکی تر بدە.'
                : 'کاڵاکان لە پانێڵی ئیدارەوە زیاد دەکرێن.'}
            </p>
          </div>
        ) : (
          <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((p) => {
              const img = p.images?.[0]
              const soldOut = p.stock <= 0
              return (
                <article key={p.id} class="rounded-2xl border border-gray-100 bg-white overflow-hidden flex flex-col">
                  <a href={`/product/${p.id}`} class="block bg-gray-50 aspect-square">
                    {img ? (
                      <img src={img} alt={p.name} loading="lazy" class="w-full h-full object-cover" />
                    ) : (
                      <div class="w-full h-full flex items-center justify-center text-gray-300 text-sm">
                        بەبێ وێنە
                      </div>
                    )}
                  </a>
                  <div class="p-3 flex flex-col gap-2 flex-1">
                    <a href={`/product/${p.id}`} class="font-bold leading-snug hover:text-primary">
                      {p.name}
                    </a>
                    <p class="text-sm font-extrabold text-primary">{formatPrice(p.price_iqd)}</p>
                    {soldOut ? (
                      <span class="text-xs font-bold text-red-600">تەواو بووە</span>
                    ) : (
                      <span class="text-xs text-gray-500">بەردەستە</span>
                    )}
                    <button
                      type="button"
                      disabled={soldOut}
                      data-add-cart={p.id}
                      data-name={p.name}
                      data-price={p.price_iqd}
                      class="mt-auto rounded-xl bg-primary text-white py-2 text-sm font-bold hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      زیادکردن بۆ سەبەتە
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <script dangerouslySetInnerHTML={{ __html: `
        document.querySelectorAll('[data-add-cart]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-add-cart');
            const name = btn.getAttribute('data-name');
            const price = Number(btn.getAttribute('data-price'));
            try {
              const cart = JSON.parse(localStorage.getItem('cloudy98_cart') || '[]');
              const found = cart.find((i) => i.id === id);
              if (found) found.qty += 1;
              else cart.push({ id, name, price, qty: 1 });
              localStorage.setItem('cloudy98_cart', JSON.stringify(cart));
              window.dispatchEvent(new Event('cart:updated'));
              btn.textContent = 'زیادکرا ✓';
              setTimeout(() => { btn.textContent = 'زیادکردن بۆ سەبەتە'; }, 1500);
            } catch (e) {}
          });
        });
      ` }} />
    </div>
  )
}
