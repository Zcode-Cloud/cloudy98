import type { StoreSettings } from '../types'
import { whatsappLink } from '../types'

export function InfoPage(props: {
  settings: StoreSettings
  title: string
  sections: { heading: string; body: string }[]
}) {
  const { settings, title, sections } = props
  return (
    <div class="max-w-3xl mx-auto px-4 py-10">
      <h1 class="text-2xl md:text-3xl font-extrabold">{title}</h1>
      <div class="mt-6 space-y-6">
        {sections.map((s) => (
          <section key={s.heading} class="rounded-2xl border border-gray-100 p-5">
            <h2 class="font-extrabold text-lg text-primary">{s.heading}</h2>
            <p class="mt-2 text-gray-700 leading-relaxed whitespace-pre-line">{s.body}</p>
          </section>
        ))}
      </div>
      <a href="/" class="mt-8 inline-block rounded-xl border border-gray-200 px-6 py-3 font-bold hover:bg-soft">
        گەڕانەوە بۆ ماڵپەڕ
      </a>
    </div>
  )
}

export function ContactPage(props: { settings: StoreSettings }) {
  const { settings } = props
  const wa = whatsappLink(
    settings.whatsapp_number,
    'سڵاو، دەمەوێت لەگەڵ Cloudy98 پەیوەندی بکەم'
  )
  return (
    <div class="max-w-3xl mx-auto px-4 py-10">
      <h1 class="text-2xl md:text-3xl font-extrabold">پەیوەندیمان پێبکە</h1>
      <p class="mt-3 text-gray-600">پەیوەندی لەم وێنەکاندا بکە:</p>
      <div class="mt-6 grid sm:grid-cols-3 gap-4">
        {wa && (
          <a href={wa} target="_blank" rel="noreferrer" class="rounded-2xl border border-gray-100 p-5 text-center hover:bg-soft">
            <p class="font-extrabold text-primary">واتساپ</p>
            <p class="mt-1 text-sm text-gray-500">خێراترین ڕێگا</p>
          </a>
        )}
        {settings.instagram_url && (
          <a href={settings.instagram_url} target="_blank" rel="noreferrer" class="rounded-2xl border border-gray-100 p-5 text-center hover:bg-soft">
            <p class="font-extrabold text-primary">ئینستاگرام</p>
            <p class="mt-1 text-sm text-gray-500">پەیامێکمان بدە</p>
          </a>
        )}
        {settings.facebook_url && (
          <a href={settings.facebook_url} target="_blank" rel="noreferrer" class="rounded-2xl border border-gray-100 p-5 text-center hover:bg-soft">
            <p class="font-extrabold text-primary">فەیسبووک</p>
            <p class="mt-1 text-sm text-gray-500">پەیامێکمان بدە</p>
          </a>
        )}
        {!wa && !settings.instagram_url && !settings.facebook_url && (
          <div class="sm:col-span-3 rounded-2xl border border-dashed border-gray-300 p-6 text-center text-gray-500">
            شێوازی پەیوەندی هێشتا دانەمەکرێن.
          </div>
        )}
      </div>
    </div>
  )
}
