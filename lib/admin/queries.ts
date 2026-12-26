import 'server-only';
import { createAdminClient } from '@/lib/supabase/admin';
import type { OrderStatus } from '@/lib/types';

/** Admin read models. Only called after requireAdmin(). */

export interface AdminOrderRow {
  id: string;
  trackingCode: string;
  status: OrderStatus;
  customerName: string;
  phone: string;
  city: string;
  province: string;
  address: string;
  note?: string;
  total: number;
  shippingFee: number;
  itemCount: number;
  createdAt: string;
}

export interface AdminUserRow {
  id: string;
  email: string;
  fullName?: string;
  phone?: string;
  role: 'CUSTOMER' | 'ADMIN';
  createdAt: string;
}

export interface ShippingRateRow {
  id: string;
  city: string;
  amount: number;
}

export async function listAdminOrders(): Promise<AdminOrderRow[]> {
  const { data, error } = await createAdminClient()
    .from('orders')
    .select('id, tracking_code, status, customer_name, phone, city, province, address, note, total, shipping_fee, created_at, order_items(id)')
    .order('created_at', { ascending: false });
  if (error) {
    console.error('listAdminOrders failed:', error.message);
    return [];
  }
  return (data ?? []).map((o) => ({
    id: o.id as string,
    trackingCode: o.tracking_code as string,
    status: o.status as OrderStatus,
    customerName: o.customer_name as string,
    phone: o.phone as string,
    city: o.city as string,
    province: o.province as string,
    address: o.address as string,
    note: (o.note as string) || undefined,
    total: Number(o.total),
    shippingFee: Number(o.shipping_fee ?? 0),
    itemCount: Array.isArray(o.order_items) ? o.order_items.length : 0,
    createdAt: o.created_at as string
  }));
}

export async function listAdminUsers(): Promise<AdminUserRow[]> {
  const { data, error } = await createAdminClient()
    .from('profiles')
    .select('id, email, full_name, phone, role, created_at')
    .order('created_at', { ascending: false });
  if (error) {
    console.error('listAdminUsers failed:', error.message);
    return [];
  }
  return (data ?? []).map((u) => ({
    id: u.id as string,
    email: u.email as string,
    fullName: (u.full_name as string) || undefined,
    phone: (u.phone as string) || undefined,
    role: u.role as 'CUSTOMER' | 'ADMIN',
    createdAt: u.created_at as string
  }));
}

export async function listShippingRates(): Promise<ShippingRateRow[]> {
  const { data, error } = await createAdminClient()
    .from('shipping_rates')
    .select('id, city, amount')
    .order('city', { ascending: true });
  if (error) {
    console.error('listShippingRates failed:', error.message);
    return [];
  }
  return (data ?? []).map((r) => ({ id: r.id as string, city: r.city as string, amount: Number(r.amount) }));
}

export async function getDashboardStats() {
  const supabase = createAdminClient();
  const [orders, users, lowStock] = await Promise.all([
    supabase.from('orders').select('status, total'),
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase.from('products').select('id, stock').lte('stock', 10)
  ]);
  const rows = orders.data ?? [];
  return {
    totalSales: rows.filter((o) => o.status !== 'CANCELLED').reduce((sum, o) => sum + Number(o.total), 0),
    newOrders: rows.filter((o) => o.status === 'PENDING').length,
    totalOrders: rows.length,
    totalUsers: users.count ?? 0,
    lowStockCount: lowStock.data?.length ?? 0
  };
}
