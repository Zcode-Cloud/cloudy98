import type { OrderStatus as AdminOrderStatus } from '@/lib/types';
import { cn } from '@/lib/utils';

const STATUS_STYLES: Record<AdminOrderStatus, string> = {
  PENDING: 'bg-amber-50 text-amber-700 ring-amber-200',
  CONFIRMED: 'bg-blue-50 text-blue-700 ring-blue-200',
  SHIPPED: 'bg-brand-50 text-brand-700 ring-brand-200',
  DELIVERED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  CANCELLED: 'bg-rose-50 text-rose-700 ring-rose-200'
};

export function StatusBadge({
  status,
  label
}: {
  status: AdminOrderStatus;
  label: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset',
        STATUS_STYLES[status]
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {label}
    </span>
  );
}
