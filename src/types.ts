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
