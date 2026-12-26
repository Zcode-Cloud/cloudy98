import { unstable_setRequestLocale, getTranslations } from 'next-intl/server';
import { getAdminUser } from '@/lib/auth/admin';
import { isSupabaseConfigured } from '@/lib/supabase/server';
import { isAdminClientConfigured } from '@/lib/supabase/admin';
import { signInAdmin } from '../actions';
import { FormError } from '@/components/admin/form-error';
import { redirect } from 'next/navigation';
import { ShieldIcon } from '@/components/ui/icons';

export default async function AdminLoginPage({
  params: { locale },
  searchParams
}: {
  params: { locale: string };
  searchParams: { error?: string };
}) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations('admin');
  const tAuth = await getTranslations('auth');

  if (await getAdminUser()) {
    // Already signed in as admin.
    redirect(`/${locale}/admin`);
  }

  const configured = isSupabaseConfigured() && isAdminClientConfigured();
  const errorMessage = searchParams.error
    ? t(`errors.${searchParams.error}` as 'errors.generic')
    : undefined;

  return (
    <div className="bg-[#f5f7fb]">
      <div className="site-container py-12 sm:py-16">
        <div className="mx-auto max-w-md">
          <div className="mb-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-brand-50 text-brand-600">
              <ShieldIcon className="h-7 w-7" />
            </div>
            <h1 className="mt-5 text-3xl font-extrabold tracking-[-0.04em] text-slate-950">
              {t('login')}
            </h1>
            <p className="mt-2 text-sm text-slate-500">{t('loginSubtitle')}</p>
          </div>

          {!configured ? (
            <FormError message={t('setupMissing')} />
          ) : (
            <FormError message={errorMessage} />
          )}

          {configured && (
            <form action={signInAdmin} className="surface-card space-y-5 p-5 sm:p-6">
              <input type="hidden" name="locale" value={locale} />
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-700">
                  {tAuth('email')}
                </label>
                <input id="email" name="email" type="email" required autoComplete="email" className="field" />
              </div>
              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-semibold text-slate-700">
                  {tAuth('password')}
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  className="field"
                />
              </div>
              <button type="submit" className="btn-primary w-full">
                {t('signIn')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
