import type { Product, StoreSettings } from '../types'
import { formatPrice, whatsappLink } from '../types'

export function ProductPage(props: { settings: StoreSettings; product: Product }) {
  const { settings, product } = props
  const soldOut = product.stock <= 0
  const wa = whatsappLink(
    settings.whatsapp_number,
    `سڵاو، دەمەوێت دەربارەی «${product.name}» بزانم`
  )
  const images = product.images?.length ? product.images : []
  const specs = product.specs ? Object.entries(product.specs) : []
  const showWarranty =
    product.category?.slug === 'electrical' || product.category?.slug === 'electronics'

  return (
    <div class="max-w-6xl mx-auto px-4 py-8">
      <a href="/" class="text-sm font-bold text-primary hover:underline">← گەڕانەوە بۆ ماڵپەڕ</a>

      <div class="mt-4 grid md:grid-cols-2 gap-8">
        {/* Images */}
        <div>
          {images.length > 0 ? (
            <div>
              <img
                id="main-img"
                src={images[0]}
                alt={product.name}
                class="w-full rounded-2xl border border-gray-100 bg-gray-50 aspect-square object-cover"
              />
              {images.length > 1 && (
                <div class="mt-3 grid grid-cols-4 gap-2">
                  {images.map((src, i) => (
                    <button
                      key={i}
                      type="button"
                      data-thumb={src}
                      class="rounded-xl overflow-hidden border border-gray-200 aspect-square"
                      aria-label={`وێنەی ${i + 1}`}
                    >
                      <img src={src} alt="" loading="lazy" class="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div class="rounded-2xl border border-dashed border-gray-300 aspect-square flex items-center justify-center text-gray-400">
              بەبێ وێنە
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <h1 class="text-2xl md:text-3xl font-extrabold">{product.name}</h1>
          {product.category && (
            <a
              href={`/?category=${product.category.slug}`}
              class="mt-2 inline-block rounded-full bg-soft text-primary px-3 py-1 text-xs font-bold"
            >
              {product.category.name}
            </a>
          )}
          <p class="mt-4 text-2xl font-extrabold text-primary">{formatPrice(product.price_iqd)}</p>

          <p class="mt-3 text-sm font-bold">
            {soldOut ? (
              <span class="text-red-600">تەواو بووە — ناتوانیت داوا بکەیت</span>
            ) : (
              <span class="text-green-700">بەردەستە ({product.stock} دانە)</span>
            )}
          </p>

          <div class="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={soldOut}
              data-add-cart={product.id}
              data-name={product.name}
              data-price={product.price_iqd}
              class="rounded-xl bg-primary text-white px-6 py-3 font-bold hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              زیادکردن بۆ سەبەتە
            </button>
            {wa && (
              <a
                href={wa}
                target="_blank"
                rel="noreferrer"
                class="rounded-xl border border-gray-200 px-6 py-3 font-bold hover:bg-soft"
              >
                واتساپ
              </a>
            )}
          </div>

          {product.description && (
            <div class="mt-8">
              <h2 class="font-extrabold text-lg">وەسف</h2>
              <p class="mt-2 text-gray-700 leading-relaxed whitespace-pre-line">{product.description}</p>
            </div>
          )}

          {specs.length > 0 && (
            <div class="mt-8">
              <h2 class="font-extrabold text-lg">تایبەتمەندییەکان</h2>
              <dl class="mt-2 divide-y divide-gray-100 rounded-2xl border border-gray-100">
                {specs.map(([k, v]) => (
                  <div key={k} class="flex justify-between gap-4 px-4 py-2.5 text-sm">
                    <dt class="text-gray-500">{k}</dt>
                    <dd class="font-bold text-left">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {showWarranty && product.warranty && (
            <div class="mt-8 rounded-2xl bg-soft border border-blue-100 p-4">
              <h2 class="font-extrabold">گەرەنتی</h2>
              <p class="mt-1 text-sm text-gray-700">{product.warranty}</p>
            </div>
          )}
        </div>
      </div>

      <script dangerouslySetInnerHTML={{ __html: `
        document.querySelectorAll('[data-thumb]').forEach((t) => {
          t.addEventListener('click', () => {
            const main = document.getElementById('main-img');
            if (main) main.setAttribute('src', t.getAttribute('data-thumb'));
          });
        });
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

export function NotFoundProduct(props: { settings: StoreSettings }) {
  return (
    <div class="max-w-6xl mx-auto px-4 py-16 text-center">
      <h1 class="text-2xl font-extrabold">کاڵاکە نەدۆزرایەوە</h1>
      <p class="mt-2 text-gray-500">لەوانەیە کاڵاکە لابرابێت یان هەڵەیەک هەبێت.</p>
      <a href="/" class="mt-6 inline-block rounded-xl bg-primary text-white px-6 py-3 font-bold">
        گەڕانەوە بۆ ماڵپەڕ
      </a>
    </div>
  )
}
