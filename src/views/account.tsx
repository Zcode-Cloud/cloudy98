import type { Order, Profile } from '../types'
import { formatPrice, STATUS_STYLE } from '../types'

function shortId(id: string): string {
  return id.slice(0, 8)
}

function formatDate(iso: string): string {
  try {
    const d = new Date(iso)
    const p = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
  } catch {
    return iso
  }
}

export function AccountPage(props: {
  name: string
  profile: Profile | null
  orders: Order[]
  created: string | null
}) {
  const { name, profile, orders, created } = props
  const isNew = !!created && orders.some((o) => o.id === created)

  return (
    <div class="max-w-3xl mx-auto px-4 py-10">
      <div class="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 class="text-2xl md:text-3xl font-extrabold">هەژمارم</h1>
          <p class="mt-1 text-sm text-gray-500">سڵاو {name} 👋</p>
        </div>
        <button
          id="logout-btn"
          class="rounded-xl border border-gray-200 px-4 py-2 text-sm font-bold hover:bg-soft"
        >
          چوونەدەرەوە
        </button>
      </div>

      {isNew && (
        <div class="mt-6 rounded-2xl bg-green-50 border border-green-200 p-4 text-green-800 font-bold">
          ✅ داواکارییەکەت بە سەرکەوتوویی وەرگیرا — لەم لایەنەوە دەتوانیت بیبینیت و هەڵوەشێنیتەوە.
        </div>
      )}

      {/* زانیاری هەژمار */}
      <section class="mt-6 rounded-2xl border border-gray-100 p-5">
        <h2 class="font-extrabold text-lg">زانیاری هەژمار</h2>
        <dl class="mt-3 grid sm:grid-cols-2 gap-3 text-sm">
          <div>
            <dt class="text-gray-500">ناو</dt>
            <dd class="font-bold">{profile?.full_name || name}</dd>
          </div>
          <div>
            <dt class="text-gray-500">تەلەفۆن</dt>
            <dd class="font-bold" dir="ltr" style="text-align: right">{profile?.phone || '—'}</dd>
          </div>
          <div>
            <dt class="text-gray-500">پارێزگا</dt>
            <dd class="font-bold">{profile?.governorate || '—'}</dd>
          </div>
          <div>
            <dt class="text-gray-500">ناوینا</dt>
            <dd class="font-bold">{profile?.district || '—'}</dd>
          </div>
          <div class="sm:col-span-2">
            <dt class="text-gray-500">نیشانە</dt>
            <dd class="font-bold">{profile?.landmark || '—'}</dd>
          </div>
        </dl>
      </section>

      {/* داواکارییەکان */}
      <section class="mt-6">
        <h2 class="font-extrabold text-lg">داواکارییەکانم ({orders.length})</h2>

        {orders.length === 0 ? (
          <div class="mt-4 rounded-2xl border border-dashed border-gray-300 p-8 text-center">
            <p class="font-bold">هێشتا هیچ داواکارییەکت نییە</p>
            <a href="/" class="mt-4 inline-block rounded-xl bg-primary text-white px-6 py-3 font-bold">
              بینینی کاڵاکان
            </a>
          </div>
        ) : (
          <div class="mt-4 space-y-4">
            {orders.map((o) => (
              <div class="rounded-2xl border border-gray-100 p-4 md:p-5" data-order={o.id}>
                <div class="flex items-center justify-between gap-3 flex-wrap">
                  <div class="text-sm text-gray-500">
                    <span class="font-bold text-ink">داواکاری #{shortId(o.id)}</span>
                    {' · '}{formatDate(o.created_at)}
                  </div>
                  <span class={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_STYLE[o.status] ?? 'bg-gray-100 text-gray-600'}`}>
                    {o.status}
                  </span>
                </div>

                <ul class="mt-3 divide-y divide-gray-50 text-sm">
                  {o.items.map((it, idx) => (
                    <li key={idx} class="flex items-center justify-between py-2 gap-3">
                      <span class="font-bold">{it.name}</span>
                      <span class="text-gray-500 shrink-0">
                        {it.qty} × {formatPrice(it.price_iqd)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div class="mt-3 rounded-xl bg-soft p-3 text-sm space-y-1">
                  <div class="flex justify-between">
                    <span>کۆی کاڵاکان</span>
                    <span class="font-bold">{formatPrice(o.subtotal_iqd)}</span>
                  </div>
                  <div class="flex justify-between">
                    <span>پارەی گەیاندن ({o.governorate})</span>
                    <span class="font-bold">{formatPrice(o.delivery_fee_iqd)}</span>
                  </div>
                  <div class="flex justify-between text-base">
                    <span class="font-extrabold">کۆی گشتی</span>
                    <span class="font-extrabold text-primary">{formatPrice(o.total_iqd)}</span>
                  </div>
                </div>

                <div class="mt-3 flex items-center justify-between gap-3 flex-wrap text-sm">
                  <div class="text-gray-500">
                    📍 {o.governorate}، {o.district} — {o.landmark}
                    <br />
                    📞 <span dir="ltr">{o.phone}</span>
                    {o.note ? <><br />💬 {o.note}</> : null}
                  </div>
                  {o.status === 'نوێ' && (
                    <button
                      data-cancel={o.id}
                      class="shrink-0 rounded-xl border border-red-200 text-red-600 px-4 py-2 font-bold hover:bg-red-50"
                    >
                      هەڵوەشاندنەوەی داواکاری
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <script dangerouslySetInnerHTML={{ __html: `
        document.getElementById('logout-btn').addEventListener('click', async () => {
          try {
            await fetch('/api/auth/logout', { method: 'POST' });
          } catch (e) {}
          location.href = '/';
        });
        document.querySelectorAll('[data-cancel]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const id = btn.getAttribute('data-cancel');
            if (!confirm('داواکارییەکە هەڵوەشێنرێتەوە و کاڵاکان گەڕێنرێنەوە سەبەتە. دڵنیایت؟')) return;
            btn.disabled = true;
            try {
              const res = await fetch('/api/orders/' + id + '/cancel', { method: 'POST' });
              const data = await res.json().catch(() => ({}));
              if (res.ok) { location.reload(); return; }
              alert(data.error || 'هەڵەیەک ڕوویدا.');
            } catch (e) {
              alert('پەیوەندی ناتواوە.');
            }
            btn.disabled = false;
          });
        });
      ` }} />
    </div>
  )
}
