import { NextResponse } from 'next/server';
import { z } from 'zod';
import { generateTrackingCode } from '@/lib/utils';
import { isSupabaseConfigured } from '@/lib/supabase/server';

const OrderSchema = z.object({
  name: z.string().min(3).max(120),
  phone: z.string().min(7).max(30),
  province: z.string().min(2).max(80),
  city: z.string().min(2).max(80),
  address: z.string().min(5).max(300),
  note: z.string().max(500).optional(),
  trackingCode: z.string().optional(),
  items: z
    .array(
      z.object({
        productId: z.string(),
        name: z.union([z.string(), z.record(z.string(), z.string())]),
        price: z.number().positive(),
        quantity: z.number().int().positive().max(999),
        image: z.string().optional()
      })
    )
    .min(1),
  subtotal: z.number().positive(),
  shippingFee: z.number().nonnegative(),
  total: z.number().positive()
});

/**
 * POST /api/orders — place a pay-on-delivery order.
 * Stores the order in Supabase when configured; always returns a tracking code.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = OrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const trackingCode = data.trackingCode || generateTrackingCode();

  if (isSupabaseConfigured()) {
    try {
      const { createClient } = await import('@/lib/supabase/server');
      const supabase = createClient();
      const { data: order, error } = await supabase
        .from('orders')
        .insert({
          tracking_code: trackingCode,
          status: 'PENDING',
          customer_name: data.name,
          phone: data.phone,
          province: data.province,
          city: data.city,
          address: data.address,
          note: data.note || null,
          payment_method: 'COD',
          subtotal: data.subtotal,
          shipping_fee: data.shippingFee,
          total: data.total
        })
        .select('id')
        .single();
      if (!error && order) {
        const items = data.items.map((i) => ({
          order_id: order.id,
          product_id: i.productId,
          name: i.name,
          price: i.price,
          quantity: i.quantity
        }));
        await supabase.from('order_items').insert(items);
      }
    } catch {
      /* storage failure shouldn't block the customer */
    }
  }

  return NextResponse.json({ trackingCode }, { status: 201 });
}
