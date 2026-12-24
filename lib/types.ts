export type Locale = 'ku' | 'ar' | 'en';

export interface LocalizedText {
  ku: string;
  ar: string;
  en: string;
}

export interface Variant {
  id: string;
  color?: string;
  size?: string;
  stock: number;
  sku?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: LocalizedText;
  description?: LocalizedText;
  price: number;
  discountPrice?: number;
  brand?: string;
  images: string[];
  stock: number;
  sku?: string;
  rating: number;
  categoryId?: string;
  variants: Variant[];
  createdAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: LocalizedText;
  parentId?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  variant?: Variant;
}

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export interface OrderItem {
  productId: string;
  name: LocalizedText;
  price: number;
  quantity: number;
  image?: string;
}

export interface Order {
  id: string;
  trackingCode: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  customerName: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  note?: string;
  paymentMethod: string;
  createdAt: string;
}
