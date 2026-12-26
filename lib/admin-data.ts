export type AdminOrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export interface AdminOrder {
  code: string;
  status: AdminOrderStatus;
  city: string;
  total: number;
  date: string;
  customer: string;
}

/** Shared mock data keeps the dashboard and order-management views consistent. */
export const ADMIN_ORDERS: AdminOrder[] = [
  { code: 'ORD-K3M9X2PQ', status: 'PENDING', city: 'Erbil', total: 64, date: '2026-12-22', customer: 'Aram Khalid' },
  { code: 'ORD-A8F1R5TT', status: 'CONFIRMED', city: 'Baghdad', total: 128, date: '2026-12-21', customer: 'Sara Hussein' },
  { code: 'ORD-Z7Q4W9NB', status: 'SHIPPED', city: 'Mosul', total: 42, date: '2026-12-20', customer: 'Karim Nouri' },
  { code: 'ORD-P2L6C3HD', status: 'DELIVERED', city: 'Erbil', total: 89, date: '2026-12-18', customer: 'Lana Tofiq' },
  { code: 'ORD-J5V8E1KY', status: 'CANCELLED', city: 'Basra', total: 27, date: '2026-12-17', customer: 'Omar Jaber' }
];

export const NEXT_STATUS: Partial<Record<AdminOrderStatus, AdminOrderStatus>> = {
  PENDING: 'CONFIRMED',
  CONFIRMED: 'SHIPPED',
  SHIPPED: 'DELIVERED'
};
