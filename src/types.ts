export interface Env {
  SUPABASE_URL: string
  SUPABASE_ANON_KEY: string
  SUPABASE_SERVICE_ROLE_KEY?: string
  TELEGRAM_BOT_TOKEN?: string
  ASSETS: Fetcher
}

export interface Category {
  id: string
  slug: string
  name: string
  description: string | null
  sort_order: number
}

export interface Product {
  id: string
  name: string
  slug: string
  description: string | null
  price_iqd: number
  stock: number
  category_id: string | null
  images: string[]
  specs: Record<string, string> | null
  warranty: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  category?: Category | null
}

export interface StoreSettings {
  store_name: string
  logo_url: string | null
  hero_image_url: string | null
  whatsapp_number: string | null
  instagram_url: string | null
  facebook_url: string | null
}

export const DEFAULT_SETTINGS: StoreSettings = {
  store_name: 'Cloudy98',
  logo_url: null,
  hero_image_url: null,
  whatsapp_number: null,
  instagram_url: null,
  facebook_url: null,
}

export function formatPrice(iqd: number): string {
  return `${iqd.toLocaleString('en-US')} د.ع`
}

export function whatsappLink(number: string | null, text?: string): string | null {
  if (!number) return null
  const clean = number.replace(/[^\d]/g, '')
  const msg = text ? `?text=${encodeURIComponent(text)}` : ''
  return `https://wa.me/${clean}${msg}`
}

// ===== قۆناغ ٢: هەژمار و داواکاری =====

export interface Profile {
  user_id: string
  full_name: string
  phone: string
  governorate: string
  district: string
  landmark: string
  created_at?: string
}

export interface OrderItem {
  product_id: string
  name: string
  price_iqd: number
  qty: number
}

export interface Order {
  id: string
  user_id: string
  status: string
  items: OrderItem[]
  subtotal_iqd: number
  delivery_fee_iqd: number
  total_iqd: number
  governorate: string
  district: string
  landmark: string
  phone: string
  note: string | null
  created_at: string
  cancelled_at: string | null
}

export interface DeliveryFee {
  governorate: string
  fee_iqd: number
}

// لەکاتی نەبەستنی دیاتابەس — جۆرە پارێزگاکان (ناوی ڕاست، نرخ ٠ تا کاتێک مالک دابنێت)
export const GOVERNORATES_FALLBACK = [
  'هەولێر', 'سلێمانی', 'دهۆک', 'حەڵەبجە', 'کەرکوک', 'نەینەوا', 'دیالە',
  'سەلاحەدین', 'ئەنبار', 'بەغدا', 'بابل', 'کەربەلا', 'نەجەف', 'واسط',
  'میسان', 'ذی قار', 'قادسیە', 'موصل', 'بصرە',
]

export const ORDER_STATUSES = ['نوێ', 'پشتڕاستکراوە', 'نێردراوە', 'گەیشتووە', 'گەڕاوەتەوە', 'هەڵوەشاوە'] as const

export const STATUS_STYLE: Record<string, string> = {
  'نوێ': 'bg-blue-50 text-blue-700',
  'پشتڕاستکراوە': 'bg-indigo-50 text-indigo-700',
  'نێردراوە': 'bg-amber-50 text-amber-700',
  'گەیشتووە': 'bg-green-50 text-green-700',
  'گەڕاوەتەوە': 'bg-orange-50 text-orange-700',
  'هەڵوەشاوە': 'bg-red-50 text-red-700',
}
