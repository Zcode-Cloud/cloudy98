import type { Context } from 'hono'
import { getCookie, setCookie, deleteCookie } from 'hono/cookie'
import type { Env } from './types'
import { getAdminSupabase, timedFetch } from './db'

// کۆکی نیشاندەری جۆڵییەکان — httpOnly (XSS ناتوانێت بخوێنێتەوە)
export const ACCESS_COOKIE = 'c98_at'
export const REFRESH_COOKIE = 'c98_rt'
const ACCESS_TTL = 3600
const REFRESH_TTL = 60 * 60 * 24 * 30 // ٣٠ ڕۆژ

// ڕات-لیمیتی چوونەژوورەوەی هەڵە
const LOGIN_WINDOW_MS = 15 * 60 * 1000 // پەنجە خولەک
const PHONE_MAX = 5 // ٥ هەڵە بۆ هەمان تەلەفۆن
const IP_MAX = 20 // ٢٠ هەڵە بۆ هەمان IP (ڕێگە بە شەبەکەی یەکسان)

export interface SessionUser {
  id: string
  name: string
  phone: string | null
  governorate: string | null
  district: string | null
  landmark: string | null
  expired: boolean
}

export interface Session {
  accessToken: string
  user: SessionUser
}

function b64urlDecode(part: string): string {
  let b64 = part.replace(/-/g, '+').replace(/_/g, '/')
  b64 += '='.repeat((4 - (b64.length % 4)) % 4)
  const bin = atob(b64)
  // atob بایتەکان وەک Latin-1 دەگرێتەوە — بۆ ناوی کوردی/عەرەبی دەبێت UTF-8 بکرێتەوە
  const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0))
  return new TextDecoder('utf-8').decode(bytes)
}

function decodeJwt(jwt: string): Record<string, any> | null {
  try {
    const parts = jwt.split('.')
    if (parts.length < 2) return null
    return JSON.parse(b64urlDecode(parts[1]))
  } catch {
    return null
  }
}

function userFromPayload(p: Record<string, any>, expired: boolean): SessionUser {
  return {
    id: String(p.sub ?? ''),
    name: String(p.user_metadata?.full_name ?? ''),
    phone: p.user_metadata?.phone ?? null,
    governorate: p.user_metadata?.governorate ?? null,
    district: p.user_metadata?.district ?? null,
    landmark: p.user_metadata?.landmark ?? null,
    expired,
  }
}

export function setSessionCookies(
  c: Context<{ Bindings: Env }>,
  s: { access_token: string; refresh_token: string; expires_in?: number }
): void {
  const secure = c.req.url.startsWith('https')
  const maxAge = typeof s.expires_in === 'number' && s.expires_in > 0 ? s.expires_in : ACCESS_TTL
  setCookie(c, ACCESS_COOKIE, s.access_token, {
    httpOnly: true,
    sameSite: 'Lax',
    path: '/',
    maxAge,
    secure,
  })
  setCookie(c, REFRESH_COOKIE, s.refresh_token, {
    httpOnly: true,
    sameSite: 'Lax',
    path: '/',
    maxAge: REFRESH_TTL,
    secure,
  })
}

export function clearSessionCookies(c: Context<{ Bindings: Env }>): void {
  deleteCookie(c, ACCESS_COOKIE, { path: '/' })
  deleteCookie(c, REFRESH_COOKIE, { path: '/' })
}

// خوێندنی خێرا بەبێ گفتوگۆی سێرڤەر — بۆ هێڵی سەرەکی
export function getSessionUser(c: Context<{ Bindings: Env }>): SessionUser | null {
  const at = getCookie(c, ACCESS_COOKIE)
  const rt = getCookie(c, REFRESH_COOKIE)
  if (!at) return rt ? { id: '', name: '', phone: null, governorate: null, district: null, landmark: null, expired: true } : null
  const p = decodeJwt(at)
  if (!p || !p.sub) return rt ? { id: '', name: '', phone: null, governorate: null, district: null, landmark: null, expired: true } : null
  const expired = typeof p.exp === 'number' && p.exp * 1000 < Date.now() + 15_000
  if (expired && !rt) return null
  return userFromPayload(p, expired)
}

// sessionی سەرکەوتوو — ئەگەر کۆنەبوو refresh دەکات (ڕەشتێکی تەنها لە سێرڤەر)
export async function resolveSession(c: Context<{ Bindings: Env }>): Promise<Session | null> {
  const env = c.env
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) return null
  const at = getCookie(c, ACCESS_COOKIE)
  if (at) {
    const p = decodeJwt(at)
    const expired = !p?.exp || p.exp * 1000 < Date.now() + 15_000
    if (p?.sub && !expired) return { accessToken: at, user: userFromPayload(p, false) }
  }
  const rt = getCookie(c, REFRESH_COOKIE)
  if (!rt) return null
  try {
    const res = await timedFetch(`${env.SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: { apikey: env.SUPABASE_ANON_KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ refresh_token: rt }),
    })
    if (!res.ok) {
      clearSessionCookies(c)
      return null
    }
    const data: any = await res.json()
    if (!data.access_token || !data.refresh_token) {
      clearSessionCookies(c)
      return null
    }
    setSessionCookies(c, data)
    const p = decodeJwt(data.access_token)
    const user: SessionUser | null = data.user
      ? {
          id: String(data.user.id ?? ''),
          name: String(data.user.user_metadata?.full_name ?? ''),
          phone: data.user.user_metadata?.phone ?? null,
          governorate: data.user.user_metadata?.governorate ?? null,
          district: data.user.user_metadata?.district ?? null,
          landmark: data.user.user_metadata?.landmark ?? null,
          expired: false,
        }
      : p
        ? userFromPayload(p, false)
        : null
    if (!user) return null
    return { accessToken: data.access_token, user }
  } catch {
    // هەڵەی نەبەستن (تۆکنی کۆنە هێشتا کاردەکات) — session ناپاکدەکەینەوە
    return null
  }
}

// ناوبانگی داواکاری لەسەرەوە (ڕێگە بە redirectی دەرەکی نادەدات)
export function safeNext(raw: unknown): string {
  const s = typeof raw === 'string' ? raw : ''
  if (s.startsWith('/') && !s.startsWith('//') && !s.includes('\\') && s.length < 300) {
    return s
  }
  return '/'
}

// ===== ڕات-لیمیتی چوونەژوورەوەی هەڵە =====
// service_role تەنها لە سێرڤەر — کاتێک کلیلەکە نەبوو، لە بیرگەی ئیزۆلەت دەبێتەوە
const memAttempts = new Map<string, number[]>()

function sanitizeIp(ip: string): string {
  return ip.replace(/[^0-9a-fA-F.:]/g, '').slice(0, 64) || 'unknown'
}

function memPrune(key: string, windowMs: number): number[] {
  const now = Date.now()
  const arr = (memAttempts.get(key) ?? []).filter((t) => t > now - windowMs)
  memAttempts.set(key, arr)
  return arr
}

function memCount(key: string, windowMs: number): number {
  return memPrune(key, windowMs).length
}

function memPush(key: string): void {
  const arr = memAttempts.get(key) ?? []
  arr.push(Date.now())
  memAttempts.set(key, arr)
}

export async function isLoginBlocked(env: Env, phone: string, ip: string): Promise<boolean> {
  const sip = sanitizeIp(ip)
  const admin = getAdminSupabase(env)
  if (admin) {
    try {
      const since = new Date(Date.now() - LOGIN_WINDOW_MS).toISOString()
      const [byPhone, byIp] = await Promise.all([
        admin
          .from('login_attempts')
          .select('id', { count: 'exact', head: true })
          .eq('kind', 'login')
          .eq('phone', phone)
          .gt('attempted_at', since),
        admin
          .from('login_attempts')
          .select('id', { count: 'exact', head: true })
          .eq('kind', 'login')
          .eq('ip', sip)
          .gt('attempted_at', since),
      ])
      if (!byPhone.error && !byIp.error) {
        return (byPhone.count ?? 0) >= PHONE_MAX || (byIp.count ?? 0) >= IP_MAX
      }
    } catch {
      // دەبێت بگەڕێتەوە بۆ بیرگە
    }
  }
  return memCount(`p:${phone}`, LOGIN_WINDOW_MS) >= PHONE_MAX || memCount(`i:${sip}`, LOGIN_WINDOW_MS) >= IP_MAX
}

export async function recordLoginFailure(env: Env, phone: string, ip: string): Promise<void> {
  const sip = sanitizeIp(ip)
  const admin = getAdminSupabase(env)
  if (admin) {
    try {
      await admin.from('login_attempts').insert({ kind: 'login', phone, ip: sip })
      // سڕینەوەی هەوڵە کۆنەکان (زیاتر لە ٢٤ کاتژمێر)
      await admin
        .from('login_attempts')
        .delete()
        .eq('kind', 'login')
        .eq('phone', phone)
        .lt('attempted_at', new Date(Date.now() - 24 * 3600 * 1000).toISOString())
      return
    } catch {
      // بیرگە
    }
  }
  memPush(`p:${phone}`)
  memPush(`i:${sip}`)
}

export async function clearLoginFailures(env: Env, phone: string): Promise<void> {
  const admin = getAdminSupabase(env)
  if (admin) {
    try {
      await admin.from('login_attempts').delete().eq('kind', 'login').eq('phone', phone)
      return
    } catch {
      // بیرگە
    }
  }
  memAttempts.delete(`p:${phone}`)
}
