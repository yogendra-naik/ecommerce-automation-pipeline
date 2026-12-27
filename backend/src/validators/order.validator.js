import { z } from 'zod';

export const createOrderSchema = z.object({
  shippingAddress: z.string().trim().min(5, 'Shipping address is required').max(500),
  paymentMethod: z.enum(['simulated_card', 'simulated_upi', 'simulated_cod']).default('simulated_card'),
  simulatePaymentFailure: z.boolean().optional().default(false),
});

export const updateOrderStatusSchema = z.object({
  orderStatus: z.enum([
    'pending',
    'confirmed',
    'processing',
    'shipped',
    'delivered',
    'cancelled',
  ]),
});
