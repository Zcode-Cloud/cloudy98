import type { DeliveryFee, Profile } from '../types'

// پشکنین و داواکردن — کاری پێویست: چوونەژوورەوە + ناوسانی گەیاندن + کۆی سەرکەوتوو لە سێرڤەر
export function CheckoutPage(props: {
  profile: Profile | null
  fees: DeliveryFee[]
  userName: string
  userPhone: string | null
}) {
  const { profile, fees, userName, userPhone } = props
  const feeMap: Record<string, number> = {}
  for (const f of fees) feeMap[f.governorate] = f.fee_iqd

  const prefill = {
    phone: profile?.phone || userPhone || '',
    governorate: profile?.governorate || '',
    district: profile?.district || '',
    landmark: profile?.landmark || '',
  }

  return (
    <div class="max-w-5xl mx-auto px-4 py-10">
      <h1 class="text-2xl md:text-3xl font-extrabold">پشکنین و داواکردن</h1>
      <p class="mt-2 text-sm text-gray-500">
        سڵاو {userName} — پارەدان بە کاشە لە کاتی گەیاندنە.
      </p>

      <div class="mt-6 grid md:grid-cols-5 gap-6">
        {/* لای کاڵاکان */}
        <div class="md:col-span-3">
          <div class="rounded-2xl border border-gray-100 p-4 md:p-5">
            <h2 class="font-extrabold text-lg">کاڵاکان لە سەبەتەدا</h2>
            <div id="co-items" class="mt-3"></div>
            <div id="co-empty" class="hidden rounded-2xl border border-dashed border-gray-300 p-8 text-center">
              <p class="font-bold">سەبەتەکەت بەتاڵە</p>
              <a href="/" class="mt-4 inline-block rounded-xl bg-primary text-white px-6 py-3 font-bold">
                بینینی کاڵاکان
              </a>
            </div>
          </div>

          {/* ناوسانی گەیاندن */}
          <div class="mt-6 rounded-2xl border border-gray-100 p-4 md:p-5">
            <h2 class="font-extrabold text-lg">ناوسانی گەیاندن</h2>
            <div class="mt-4 grid sm:grid-cols-2 gap-4 text-sm">
              <div class="sm:col-span-2">
                <label class="block font-bold mb-1" for="co-phone">تەلەفۆن</label>
                <input
                  id="co-phone"
                  type="tel"
                  inputmode="tel"
                  dir="ltr"
                  value={prefill.phone}
                  class="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-left focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="07501234567"
                />
              </div>
              <div>
                <label class="block font-bold mb-1" for="co-gov">پارێزگا</label>
                <select
                  id="co-gov"
                  class="w-full rounded-xl border border-gray-200 px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  <option value="">هەڵبژێرە...</option>
                  {fees.map((f) => (
                    <option value={f.governorate} selected={f.governorate === prefill.governorate}>
                      {f.governorate}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label class="block font-bold mb-1" for="co-district">ناوینا</label>
                <input
                  id="co-district"
                  type="text"
                  value={prefill.district}
                  class="w-full rounded-xl border border-gray-200 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="وەک: سەرچاو"
                />
              </div>
              <div class="sm:col-span-2">
                <label class="block font-bold mb-1" for="co-landmark">نیشانە</label>
                <input
                  id="co-landmark"
                  type="text"
                  value={prefill.landmark}
                  class="w-full rounded-xl border border-gray-200 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="وەک: لەسەرەوەی قەڵای سەرچاو، مالی گەورە"
                />
              </div>
              <div class="sm:col-span-2">
                <label class="block font-bold mb-1" for="co-note">تێبینی (هەڵیاری)</label>
                <textarea
                  id="co-note"
                  rows={2}
                  class="w-full rounded-xl border border-gray-200 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="هەڵیارییەکت بنووسە بۆ گەیاندن (هەڵیاری)"
                ></textarea>
              </div>
            </div>
          </div>
        </div>

        {/* لای کۆکردنەوە */}
        <div class="md:col-span-2">
          <div class="md:sticky md:top-24 rounded-2xl bg-soft p-4 md:p-5">
            <h2 class="font-extrabold text-lg">کۆکردنەوە</h2>
            <div class="mt-4 space-y-2 text-sm">
              <div class="flex justify-between">
                <span>کۆی کاڵاکان</span>
                <span id="co-sub" class="font-bold">0 د.ع</span>
              </div>
              <div class="flex justify-between">
                <span>پارەی گەیاندن</span>
                <span id="co-fee" class="font-bold">هەڵبژێرە پارێزگا</span>
              </div>
              <div class="flex justify-between text-lg pt-2 border-t border-gray-200">
                <span class="font-extrabold">کۆی گشتی</span>
                <span id="co-total" class="font-extrabold text-primary">0 د.ع</span>
              </div>
            </div>

            <p id="co-err" class="hidden mt-4 rounded-xl bg-red-50 text-red-700 text-sm font-bold p-3"></p>

            <button
              id="co-submit"
              class="mt-4 w-full rounded-xl bg-primary text-white py-3 font-bold hover:bg-blue-700 disabled:opacity-60"
            >
              پشتڕاستکردنی داواکاری
            </button>
            <p class="mt-3 text-xs text-gray-500 text-center">
              کاتێک داواکاری بکەیت، کاڵاکان لە سەبەتەدا دەکرێن و نرخەکان لە سێرڤەردا دووبارە پشکندرێنەوە.
            </p>
            <a href="/cart" class="mt-3 block text-center text-sm font-bold text-primary">
              گەڕانەوە بۆ سەبەتە
            </a>
          </div>
        </div>
      </div>

      <script
        id="co-fee-map"
        type="application/json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(feeMap).replace(/</g, '\\u003c') }}
      />
      <script dangerouslySetInnerHTML={{ __html: `
        const FEE_MAP = JSON.parse(document.getElementById('co-fee-map').textContent);
        const fmt = (n) => n.toLocaleString('en-US') + ' د.ع';
        let cart = [];
        try { cart = JSON.parse(localStorage.getItem('cloudy98_cart') || '[]'); } catch (e) {}

        function currentFee() {
          const gov = document.getElementById('co-gov').value;
          return gov && FEE_MAP[gov] != null ? FEE_MAP[gov] : null;
        }

        function renderTotals() {
          const sub = cart.reduce((s, i) => s + i.price * i.qty, 0);
          const fee = currentFee();
          document.getElementById('co-sub').textContent = fmt(sub);
          document.getElementById('co-fee').textContent = fee == null ? 'هەڵبژێرە پارێزگا' : fmt(fee);
          document.getElementById('co-total').textContent = fmt(sub + (fee || 0));
        }

        function renderItems() {
          const el = document.getElementById('co-items');
          const empty = document.getElementById('co-empty');
          const submit = document.getElementById('co-submit');
          if (!cart.length) {
            el.innerHTML = '';
            empty.classList.remove('hidden');
            submit.disabled = true;
            renderTotals();
            return;
          }
          empty.classList.add('hidden');
          submit.disabled = false;
          el.innerHTML = cart.map((i) =>
            '<div class="flex items-center gap-3 rounded-xl border border-gray-50 p-3">' +
            '<div class="flex-1"><p class="font-bold text-sm">' + i.name + '</p>' +
            '<p class="text-xs text-gray-500">' + i.qty + ' × ' + fmt(i.price) + '</p></div>' +
            '<span class="text-sm font-bold shrink-0">' + fmt(i.price * i.qty) + '</span></div>'
          ).join('');
          renderTotals();
        }

        document.getElementById('co-gov').addEventListener('change', renderTotals);

        document.getElementById('co-submit').addEventListener('click', async () => {
          const err = document.getElementById('co-err');
          const btn = document.getElementById('co-submit');
          const show = (m) => { err.textContent = m; err.classList.remove('hidden'); };
          err.classList.add('hidden');
          const governorate = document.getElementById('co-gov').value;
          const district = document.getElementById('co-district').value.trim();
          const landmark = document.getElementById('co-landmark').value.trim();
          const phone = document.getElementById('co-phone').value.trim();
          const note = document.getElementById('co-note').value.trim();
          if (!cart.length) { show('سەبەتەکەت بەتاڵە.'); return; }
          if (!governorate || !district || !landmark) { show('ناوسانی گەیاندن پڕ بکەوە (پارێزگا، ناوینا، نیشانە).'); return; }
          if (!phone) { show('ناوبانگی تەلەفۆن بنووسە.'); return; }
          btn.disabled = true;
          btn.textContent = 'چاوەڕوان بکە...';
          try {
            const res = await fetch('/api/orders', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({
                items: cart.map((i) => ({ product_id: i.id, qty: i.qty })),
                governorate, district, landmark, phone, note,
              }),
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok && data.id) {
              localStorage.removeItem('cloudy98_cart');
              window.dispatchEvent(new Event('cart:updated'));
              location.href = '/account?created=' + encodeURIComponent(data.id);
              return;
            }
            if (res.status === 401) {
              location.href = '/login?next=' + encodeURIComponent('/checkout');
              return;
            }
            show(data.error || 'هەڵەیەک ڕوویدا — دووبارە هەوڵ بدە.');
          } catch (e) {
            show('پەیوەندی ناتواوە — دووبارە هەوڵ بدە.');
          }
          btn.disabled = false;
          btn.textContent = 'پشتڕاستکردنی داواکاری';
        });

        renderItems();
      ` }} />
    </div>
  )
}
