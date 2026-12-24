import { unstable_setRequestLocale } from 'next-intl/server';
import { CheckoutClient } from '@/components/checkout-client';

export default function CheckoutPage({
  params: { locale }
}: {
  params: { locale: string };
}) {
  unstable_setRequestLocale(locale);
  return <CheckoutClient locale={locale} />;
}
