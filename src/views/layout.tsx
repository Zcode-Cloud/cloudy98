import type { StoreSettings } from '../types'
import { whatsappLink } from '../types'

export function Layout(props: {
  title: string
  settings: StoreSettings
  children: any
  searchQuery?: string
  user?: { name: string } | null
}) {
  const { title, settings, children, searchQuery, user } = props
  const wa = whatsappLink(settings.whatsapp_number)

  return (
    <html lang="ckb" dir="rtl">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title} | {settings.store_name}</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;700;800&display=swap"
          rel="stylesheet"
        />
        <link rel="stylesheet" href="/styles.css" />
      </head>
      <body class="min-h-screen flex flex-col">
        {/* 1) Header: logo, search, cart */}
        <header class="sticky top-0 z-40 bg-white border-b border-gray-100">
          <div class="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
            <a href="/" class="flex items-center gap-2 shrink-0" aria-label={settings.store_name}>
              {settings.logo_url ? (
                <img src={settings.logo_url} alt={settings.store_name} class="h-9 w-auto" />
              ) : (
                <span class="text-xl font-extrabold text-ink tracking-tight">
                  {settings.store_name}
                </span>
              )}
            </a>

            <form action="/" method="get" class="flex-1 flex items-center gap-2">
              <label class="sr-only" for="search">گەڕان</label>
              <input
                id="search"
                name="q"
                type="search"
                value={searchQuery ?? ''}
                placeholder="گەڕان بۆ کاڵا..."
                class="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <button
                type="submit"
                class="shrink-0 rounded-xl bg-primary text-white px-4 py-2 text-sm font-bold hover:bg-blue-700"
              >
                گەڕان
              </button>
            </form>

            <a
              href={user ? '/account' : '/login'}
              class="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-gray-200 px-3 py-2 text-sm font-bold hover:bg-soft"
              aria-label={user ? 'هەژمارم' : 'چوونەژوورەوە'}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <span class="hidden sm:inline">{user ? 'هەژمارم' : 'چوونەژوورەوە'}</span>
            </a>

            <a
              href="/cart"
              class="relative shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-gray-200 px-3 py-2 text-sm font-bold hover:bg-soft"
              aria-label="سەبەتە"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              <span class="hidden sm:inline">سەبەتە</span>
              <span
                id="cart-count"
                class="absolute -top-2 -left-2 hidden min-w-5 h-5 px-1 rounded-full bg-primary text-white text-xs font-bold items-center justify-center"
              >
                0
              </span>
            </a>
          </div>
        </header>

        <main class="flex-1 w-full">{children}</main>

        {/* 5) Footer */}
        <footer class="bg-ink text-white mt-12">
          <div class="max-w-6xl mx-auto px-4 py-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
            <div>
              <p class="font-extrabold text-base mb-2">{settings.store_name}</p>
              <p class="text-gray-300">شتی هەڵبژێردراو بۆ ماڵەکەت</p>
            </div>
            <div>
              <p class="font-bold mb-2">زانیاری</p>
              <ul class="space-y-1.5 text-gray-300">
                <li><a class="hover:text-white" href="/delivery">گەیاندن</a></li>
                <li><a class="hover:text-white" href="/returns">گەڕاندنەوە</a></li>
                <li><a class="hover:text-white" href="/privacy">سیاسەتی تایبەتمەندی</a></li>
              </ul>
            </div>
            <div>
              <p class="font-bold mb-2">پەیوەندی</p>
              <ul class="space-y-1.5 text-gray-300">
                <li><a class="hover:text-white" href="/about">دەربارەی ئێمە</a></li>
                <li><a class="hover:text-white" href="/contact">پەیوەندیمان پێبکە</a></li>
              </ul>
            </div>
            <div>
              <p class="font-bold mb-2">پەیوەندیمان پێبکە</p>
              <ul class="space-y-1.5 text-gray-300">
                <li>پارەدان بە کاش لە کاتی گەیاندن</li>
                <li>گەیاندن بە هەموو پارێزگاکان</li>
                {wa && (
                  <li><a class="hover:text-white" href={wa} target="_blank" rel="noreferrer">واتساپ</a></li>
                )}
                {settings.instagram_url && (
                  <li><a class="hover:text-white" href={settings.instagram_url} target="_blank" rel="noreferrer">ئینستاگرام</a></li>
                )}
                {settings.facebook_url && (
                  <li><a class="hover:text-white" href={settings.facebook_url} target="_blank" rel="noreferrer">فەیسبووک</a></li>
                )}
              </ul>
            </div>
          </div>
          <div class="border-t border-white/10 py-4 text-center text-xs text-gray-400">
            © {new Date().getFullYear()} {settings.store_name} — هەموو مافەکان پارێزراون
          </div>
        </footer>

        <script dangerouslySetInnerHTML={{ __html: `
          function updateCartBadge() {
            try {
              const cart = JSON.parse(localStorage.getItem('cloudy98_cart') || '[]');
              const count = cart.reduce((s, i) => s + (i.qty || 1), 0);
              const el = document.getElementById('cart-count');
              if (!el) return;
              el.textContent = count;
              el.classList.toggle('hidden', count === 0);
              el.classList.toggle('flex', count > 0);
            } catch (e) {}
          }
          document.addEventListener('DOMContentLoaded', updateCartBadge);
          window.addEventListener('cart:updated', updateCartBadge);
        ` }} />
      </body>
    </html>
  )
}
