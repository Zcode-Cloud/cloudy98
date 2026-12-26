import { unstable_setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { ArrowIcon, UserIcon } from '@/components/ui/icons';

export default async function AccountPage({
  params: { locale }
}: {
  params: { locale: string };
}) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations('auth');

  return (
    <div className="site-container py-10 sm:py-14">
      <div className="mx-auto max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-brand-50 text-brand-600">
            <UserIcon className="h-7 w-7" />
          </div>
          <h1 className="mt-5 text-3xl font-extrabold tracking-[-0.04em] text-slate-950">
            {t('loginTitle')}
          </h1>
          <p className="mt-2 text-sm text-slate-500">{t('demoNote')}</p>
        </div>
        <form className="surface-card space-y-5 p-5 sm:p-6">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              {t('email')}
            </label>
            <input
              type="email"
              required
              className="field"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              {t('password')}
            </label>
            <input
              type="password"
              required
              minLength={8}
              className="field"
              placeholder="••••••••"
            />
          </div>
          <button type="submit" className="btn-primary w-full">
            {t('login')}
            <ArrowIcon className="h-4 w-4 dir-flip" />
          </button>
          <div className="flex flex-wrap justify-between gap-3 text-sm">
            <Link href="/register" className="font-semibold text-brand-700 hover:text-brand-900">
              {t('register')}
            </Link>
            <Link href="/forgot-password" className="text-slate-500 hover:text-slate-800">
              {t('forgotPassword')}
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
