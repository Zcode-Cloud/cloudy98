import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Env } from './types'

// Timed fetch: never let a hanging DB call block page rendering.
// Races the request against a hard timeout (AbortSignal alone is not
// reliably honored by every runtime), so callers always get a fast
// failure and fall back to empty/default data.
const TIMEOUT_MS = 3000

export function timedFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const controller = new AbortController()
  const external = init?.signal
  if (external) {
    if (external.aborted) controller.abort()
    else external.addEventListener('abort', () => controller.abort(), { once: true })
  }

  const fetchPromise = fetch(input, { ...init, signal: controller.signal })
  // If the race is lost, swallow the later rejection of fetchPromise.
  fetchPromise.catch(() => {})

  let timer: ReturnType<typeof setTimeout> | undefined
  const timeoutPromise = new Promise<Response>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort()
      reject(new Error(`supabase fetch timeout after ${TIMEOUT_MS}ms`))
    }, TIMEOUT_MS)
  })

  return Promise.race([fetchPromise, timeoutPromise]).finally(() => clearTimeout(timer ?? null))
}

export function getSupabase(env: Env): SupabaseClient | null {
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) return null
  return createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    // Disable PostgREST's built-in retries: they back off 1s+2s+4s on network
    // errors, which would block SSR for ~7s. timedFetch already caps latency,
    // and callers fall back to defaults on failure.
    db: { retry: false },
    global: { fetch: timedFetch as typeof fetch },
  })
}

// Service-role client — SERVER ONLY. Never expose to browser, never commit key.
export function getAdminSupabase(env: Env): SupabaseClient | null {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return null
  return createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    db: { retry: false },
    global: { fetch: timedFetch as typeof fetch },
  })
}
