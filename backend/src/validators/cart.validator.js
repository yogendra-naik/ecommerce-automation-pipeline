import { z } from 'zod';

export const addCartItemSchema = z.object({
  productId: z.number().int().positive('Valid productId is required'),
  quantity: z.number().int().positive('Quantity must be at least 1').max(100),
});

export const updateCartItemSchema = z.object({
  quantity: z.number().int().positive('Quantity must be at least 1').max(100),
});
