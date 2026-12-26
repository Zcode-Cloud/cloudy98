import { unstable_setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { ArrowIcon, BookIcon } from '@/components/ui/icons';

export default async function OrdersPage({
  params: { locale }
}: {
  params: { locale: string };
}) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations('orders');

  return (
    <div className="site-container py-10 sm:py-14">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-6 text-3xl font-extrabold tracking-[-0.04em] text-slate-950 sm:text-4xl">
          {t('title')}
        </h1>
        <div className="surface-card px-6 py-14 text-center sm:py-20">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-brand-50 text-brand-600">
            <BookIcon className="h-8 w-8" />
          </div>
          <h2 className="mt-5 text-xl font-bold text-slate-900">{t('empty')}</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
            {t('continueShopping')}
          </p>
          <Link href="/products" className="btn-primary mt-6">
            {t('continueShopping')}
            <ArrowIcon className="h-4 w-4 dir-flip" />
          </Link>
        </div>
      </div>
    </div>
  );
}
