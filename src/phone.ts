// گۆڕینی ناوبانگی تەلەفۆن بۆ فۆرماتی یەکسان: 07XXXXXXXXX
// قبول دەکات: 0750...، +964...، 964...، 00964... و ژمارەی کوردی/عەرەبی (٠١٢٣٤٥٦٧٨٩ / ۰۱۲۳۴۵۶۷۸۹)
export function normalizePhone(raw: unknown): string | null {
  let s = String(raw ?? '').trim()
  // ژمارەی عەرەبی-هیندی (U+0660..0669) و کوردی/فارسی (U+06F0..06F9) → لاتینی
  s = s.replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
  s = s.replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
  // هەموو نیشانەکانی جیاواز لابە
  s = s.replace(/[\s\-().+]/g, '')
  if (s.startsWith('00964')) s = '0' + s.slice(5)
  else if (s.startsWith('964')) s = '0' + s.slice(3)
  if (!/^07\d{9}$/.test(s)) return null
  return s
}

// ناوبانگ وەک ئیمەیڵی ساختە — ڕێگا بە SMS نییە، کلیلی Supabase بەردەستە
export function phoneToEmail(phone: string): string {
  return `${phone}@cloudy98.invalid`
}
