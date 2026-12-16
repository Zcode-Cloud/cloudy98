import type { DeliveryFee } from '../types'

// فۆرمی تۆمارکردن: ناو، تەلەفۆن، ناوسانی گەیاندن، وشەی نهێنی
export function SignupPage(props: {
  fees: DeliveryFee[]
  next: string
}) {
  const { fees, next } = props

  return (
    <div class="max-w-md mx-auto px-4 py-10">
      <h1 class="text-2xl md:text-3xl font-extrabold">هەژمار دروست بکە</h1>
      <p class="mt-2 text-sm text-gray-500">
        بۆ داواکردنی کاڵا پێویستە هەژمارت هەبێت — تۆمارکردن خێرا و بەخۆڕایییە.
      </p>

      <form id="su-form" class="mt-6 space-y-4">
        <div>
          <label class="block text-sm font-bold mb-1" for="su-name">ناوی تەواو</label>
          <input
            id="su-name"
            name="name"
            type="text"
            required
            autocomplete="name"
            class="w-full rounded-xl border border-gray-200 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-accent"
            placeholder="وەک: ئارام محمد"
          />
        </div>

        <div>
          <label class="block text-sm font-bold mb-1" for="su-phone">ناوبانگی تەلەفۆن</label>
          <input
            id="su-phone"
            name="phone"
            type="tel"
            required
            inputmode="tel"
            autocomplete="tel"
            dir="ltr"
            class="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-left focus:outline-none focus:ring-2 focus:ring-accent"
            placeholder="07501234567"
          />
          <p class="mt-1 text-xs text-gray-500">لەوانایە 0750، +964 یان ئارقامی کوردی/عەرەبی بنووسیت.</p>
        </div>

        <div>
          <label class="block text-sm font-bold mb-1" for="su-gov">پارێزگا</label>
          <select
            id="su-gov"
            name="governorate"
            required
            class="w-full rounded-xl border border-gray-200 px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-accent"
          >
            <option value="">هەڵبژێرە...</option>
            {fees.map((f) => (
              <option value={f.governorate}>{f.governorate}</option>
            ))}
          </select>
        </div>

        <div>
          <label class="block text-sm font-bold mb-1" for="su-district">ناو ناوینا (ناوسەرۆک)</label>
          <input
            id="su-district"
            name="district"
            type="text"
            required
            class="w-full rounded-xl border border-gray-200 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-accent"
            placeholder="وەک: سەرچاو"
          />
        </div>

        <div>
          <label class="block text-sm font-bold mb-1" for="su-landmark">نیشانە</label>
          <input
            id="su-landmark"
            name="landmark"
            type="text"
            required
            class="w-full rounded-xl border border-gray-200 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-accent"
            placeholder="وەک: لەسەرەوەی قەڵای سەرچاو، مالی گەورە"
          />
        </div>

        <div>
          <label class="block text-sm font-bold mb-1" for="su-pass">وشەی نهێنی</label>
          <input
            id="su-pass"
            name="password"
            type="password"
            required
            minlength={6}
            autocomplete="new-password"
            class="w-full rounded-xl border border-gray-200 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-accent"
            placeholder="لانیکەم ٦ پیت"
          />
        </div>

        <div>
          <label class="block text-sm font-bold mb-1" for="su-pass2">دووبارەکردنەوەی وشەی نهێنی</label>
          <input
            id="su-pass2"
            name="password2"
            type="password"
            required
            autocomplete="new-password"
            class="w-full rounded-xl border border-gray-200 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>

        <p id="su-err" class="hidden rounded-xl bg-red-50 text-red-700 text-sm font-bold p-3"></p>

        <button
          id="su-btn"
          type="submit"
          class="w-full rounded-xl bg-primary text-white py-3 font-bold hover:bg-blue-700 disabled:opacity-60"
        >
          تۆمارکردن
        </button>
      </form>

      <p class="mt-4 text-sm text-gray-600 text-center">
        پێشتر هەژمارت هەیە؟{' '}
        <a href={`/login${next && next !== '/' ? `?next=${encodeURIComponent(next)}` : ''}`} class="text-primary font-bold">
          چوونەژوورەوە
        </a>
      </p>

      <input type="hidden" id="su-next" value={next} />

      <script dangerouslySetInnerHTML={{ __html: `
        document.getElementById('su-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const err = document.getElementById('su-err');
          const btn = document.getElementById('su-btn');
          const show = (m) => { err.textContent = m; err.classList.remove('hidden'); };
          const name = document.getElementById('su-name').value.trim();
          const phone = document.getElementById('su-phone').value.trim();
          const governorate = document.getElementById('su-gov').value;
          const district = document.getElementById('su-district').value.trim();
          const landmark = document.getElementById('su-landmark').value.trim();
          const password = document.getElementById('su-pass').value;
          const password2 = document.getElementById('su-pass2').value;
          err.classList.add('hidden');
          if (!name || !phone || !governorate || !district || !landmark) { show('هەموو خانەکان پڕ بکەوە.'); return; }
          if (password.length < 6) { show('وشەی نهێنی دەبێت لانیکەم ٦ پیت بێت.'); return; }
          if (password !== password2) { show('وشەی نهێنی و دووبارەکردنەوەیەک نین.'); return; }
          btn.disabled = true;
          btn.textContent = 'چاوەڕوان بکە...';
          try {
            const res = await fetch('/api/auth/signup', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({
                name, phone, governorate, district, landmark, password,
                next: document.getElementById('su-next').value,
              }),
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok) { location.href = data.redirect || '/'; return; }
            show(data.error || 'هەڵەیەک ڕوویدا — دووبارە هەوڵ بدە.');
          } catch (ex) {
            show('پەیوەندی ناتواوە — دووبارە هەوڵ بدە.');
          }
          btn.disabled = false;
          btn.textContent = 'تۆمارکردن';
        });
      ` }} />
    </div>
  )
}

// فۆرمی چوونەژوورەوە: تەلەفۆن + وشەی نهێنی
export function LoginPage(props: { next: string }) {
  const { next } = props
  return (
    <div class="max-w-md mx-auto px-4 py-10">
      <h1 class="text-2xl md:text-3xl font-extrabold">چوونەژوورەوە</h1>
      <p class="mt-2 text-sm text-gray-500">
        بە ناوبانگی تەلەفۆن و وشەی نهێنیت چوونەژوورەوە بکە.
      </p>

      <form id="li-form" class="mt-6 space-y-4">
        <div>
          <label class="block text-sm font-bold mb-1" for="li-phone">ناوبانگی تەلەفۆن</label>
          <input
            id="li-phone"
            name="phone"
            type="tel"
            required
            inputmode="tel"
            autocomplete="tel"
            dir="ltr"
            class="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-left focus:outline-none focus:ring-2 focus:ring-accent"
            placeholder="07501234567"
          />
        </div>

        <div>
          <label class="block text-sm font-bold mb-1" for="li-pass">وشەی نهێنی</label>
          <input
            id="li-pass"
            name="password"
            type="password"
            required
            autocomplete="current-password"
            class="w-full rounded-xl border border-gray-200 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>

        <p id="li-err" class="hidden rounded-xl bg-red-50 text-red-700 text-sm font-bold p-3"></p>

        <button
          id="li-btn"
          type="submit"
          class="w-full rounded-xl bg-primary text-white py-3 font-bold hover:bg-blue-700 disabled:opacity-60"
        >
          چوونەژوورەوە
        </button>
      </form>

      <p class="mt-4 text-sm text-gray-600 text-center">
        هەژمارت نییە؟{' '}
        <a href={`/signup${next && next !== '/' ? `?next=${encodeURIComponent(next)}` : ''}`} class="text-primary font-bold">
          هەڵی بژێرە تۆمارکردن
        </a>
      </p>

      <input type="hidden" id="li-next" value={next} />

      <script dangerouslySetInnerHTML={{ __html: `
        document.getElementById('li-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const err = document.getElementById('li-err');
          const btn = document.getElementById('li-btn');
          const show = (m) => { err.textContent = m; err.classList.remove('hidden'); };
          const phone = document.getElementById('li-phone').value.trim();
          const password = document.getElementById('li-pass').value;
          err.classList.add('hidden');
          if (!phone || !password) { show('ناوبانگی تەلەفۆن و وشەی نهێنی بنووسە.'); return; }
          btn.disabled = true;
          btn.textContent = 'چاوەڕوان بکە...';
          try {
            const res = await fetch('/api/auth/login', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({
                phone, password,
                next: document.getElementById('li-next').value,
              }),
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok) { location.href = data.redirect || '/'; return; }
            show(data.error || 'هەڵەیەک ڕوویدا — دووبارە هەوڵ بدە.');
          } catch (ex) {
            show('پەیوەندی ناتواوە — دووبارە هەوڵ بدە.');
          }
          btn.disabled = false;
          btn.textContent = 'چوونەژوورەوە';
        });
      ` }} />
    </div>
  )
}
