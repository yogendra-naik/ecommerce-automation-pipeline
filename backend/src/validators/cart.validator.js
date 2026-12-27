import { z } from 'zod';

export const addCartItemSchema = z.object({
  productId: z.string().trim().regex(/^[0-9a-fA-F]{24}$/, 'Valid productId is required'),
  quantity: z.number().int().positive('Quantity must be at least 1').max(100),
});

export const updateCartItemSchema = z.object({
  quantity: z.number().int().positive('Quantity must be at least 1').max(100),
});
