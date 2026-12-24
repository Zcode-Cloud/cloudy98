import { unstable_setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

export default async function OrdersPage({
  params: { locale }
}: {
  params: { locale: string };
}) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations('orders');

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-4 text-3xl font-bold">{t('title')}</h1>
      <div className="rounded-xl border border-dashed border-slate-300 bg-white py-14 text-center">
        <div className="mb-3 text-4xl">📦</div>
        <p className="text-slate-500">{t('empty')}</p>
        <Link
          href="/products"
          className="mt-4 inline-block rounded-full bg-teal-700 px-6 py-2.5 text-sm font-medium text-white hover:bg-teal-600"
        >
          {t('continueShopping')}
        </Link>
      </div>
    </div>
  );
}
