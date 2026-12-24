import { unstable_setRequestLocale } from 'next-intl/server';
import { CartClient } from '@/components/cart-client';

export default function CartPage({ params: { locale } }: { params: { locale: string } }) {
  unstable_setRequestLocale(locale);
  return <CartClient locale={locale} />;
}
