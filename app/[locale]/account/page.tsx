import { unstable_setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

export default async function AccountPage({
  params: { locale }
}: {
  params: { locale: string };
}) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations('auth');

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="mb-6 text-center text-3xl font-bold">{t('loginTitle')}</h1>
      <form className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            {t('email')}
          </label>
          <input
            type="email"
            required
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            {t('password')}
          </label>
          <input
            type="password"
            required
            minLength={8}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-500"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-lg bg-teal-700 py-2.5 text-sm font-semibold text-white hover:bg-teal-600"
        >
          {t('login')}
        </button>
        <div className="flex justify-between text-sm">
          <Link href="/register" className="text-teal-700 hover:underline">
            {t('register')}
          </Link>
          <Link href="/forgot-password" className="text-slate-500 hover:underline">
            {t('forgotPassword')}
          </Link>
        </div>
      </form>
    </div>
  );
}
