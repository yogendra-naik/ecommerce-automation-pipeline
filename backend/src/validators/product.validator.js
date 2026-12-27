import { z } from 'zod';

export const createCategorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(100),
  description: z.string().trim().max(500).optional(),
});

export const createProductSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required').max(200),
  description: z.string().trim().max(2000).optional(),
  price: z.number().nonnegative('Price must be non-negative'),
  discountPercentage: z.number().min(0).max(100).default(0),
  stockQuantity: z.number().int().nonnegative('Stock quantity must be a non-negative integer'),
  categoryId: z.string().trim().regex(/^[0-9a-fA-F]{24}$/, 'Invalid category ID').nullable().optional(),
  imageUrl: z.string().url('Invalid image URL').optional().or(z.literal('')),
  isActive: z.boolean().default(true),
});

export const updateProductSchema = createProductSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided for update' }
);

export const productQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(12),
  search: z.string().trim().optional(),
  categoryId: z.string().trim().regex(/^[0-9a-fA-F]{24}$/, 'Invalid category ID').optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
  inStock: z.enum(['true', 'false']).optional(),
  sortBy: z.enum(['price', 'created_at', 'name']).default('created_at'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});
