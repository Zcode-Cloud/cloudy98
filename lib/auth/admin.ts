import 'server-only';
import { redirect } from 'next/navigation';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { createAdminClient, isAdminClientConfigured } from '@/lib/supabase/admin';

export type AdminUser = { id: string; email: string };

/** Returns the signed-in admin, or null. Uses the cookie session + profiles.role. */
export async function getAdminUser(): Promise<AdminUser | null> {
  if (!isSupabaseConfigured() || !isAdminClientConfigured()) return null;
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await createAdminClient()
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();
  if (profile?.role !== 'ADMIN') return null;
  return { id: user.id, email: user.email ?? '' };
}

/** Guard for admin pages. Redirects to the login page when not an admin. */
export async function requireAdmin(locale: string): Promise<AdminUser> {
  const admin = await getAdminUser();
  if (!admin) redirect(`/${locale}/admin/login`);
  return admin;
}

/** Guard for server actions. Throws instead of redirecting. */
export async function assertAdmin(): Promise<AdminUser> {
  const admin = await getAdminUser();
  if (!admin) throw new Error('UNAUTHORIZED');
  return admin;
}
