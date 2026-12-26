import { notFound } from 'next/navigation';
import { unstable_setRequestLocale, getTranslations } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/admin';
import { getCategories, getProducts } from '@/lib/data';
import { localize } from '@/lib/utils';
import { AdminShell } from '@/components/admin/admin-shell';
import { FormError } from '@/components/admin/form-error';
import { ProductForm } from '@/components/admin/product-form';

export default async function EditProductPage({
  params: { locale, id },
  searchParams
}: {
  params: { locale: string; id: string };
  searchParams: { error?: string };
}) {
  unstable_setRequestLocale(locale);
  await requireAdmin(locale);
  const [t, products, categories] = await Promise.all([
    getTranslations('admin'),
    getProducts(),
    getCategories()
  ]);
  const product = products.find((p) => p.id === id);
  if (!product) notFound();

  return (
    <AdminShell
      locale={locale}
      active="products"
      title={localize(product.name, locale)}
      description={t('editProduct')}
    >
      <FormError message={searchParams.error ? t(`errors.${searchParams.error}` as 'errors.generic') : undefined} />
      <ProductForm locale={locale} product={product} categories={categories} />
    </AdminShell>
  );
}
