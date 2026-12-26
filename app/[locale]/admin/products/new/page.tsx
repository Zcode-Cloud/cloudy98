import { unstable_setRequestLocale, getTranslations } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/admin';
import { getCategories } from '@/lib/data';
import { AdminShell } from '@/components/admin/admin-shell';
import { FormError } from '@/components/admin/form-error';
import { ProductForm } from '@/components/admin/product-form';

export default async function NewProductPage({
  params: { locale },
  searchParams
}: {
  params: { locale: string };
  searchParams: { error?: string };
}) {
  unstable_setRequestLocale(locale);
  await requireAdmin(locale);
  const [t, categories] = await Promise.all([getTranslations('admin'), getCategories()]);

  return (
    <AdminShell locale={locale} active="products" title={t('newProduct')} description={t('productsDescription')}>
      <FormError message={searchParams.error ? t(`errors.${searchParams.error}` as 'errors.generic') : undefined} />
      <ProductForm locale={locale} categories={categories} />
    </AdminShell>
  );
}
