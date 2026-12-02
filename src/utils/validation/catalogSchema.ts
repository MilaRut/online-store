import { z } from 'zod';

import type { CatalogData, ProductData } from '@/types';

const productSchema: z.ZodType<ProductData> = z.object({
  id: z.union([z.number(), z.string()]),
  name: z.string(),
  description: z.string(),
  price: z.number(),
  rating: z.number(),
  reviews_count: z.number(),
  fat_percent: z.number(),
  fat_group: z.string(),
  giftCategory: z.enum(['fruit', 'plombir']).nullable().optional(),
  fillings: z.array(
    z.object({
      category: z.string(),
      name: z.string(),
    }),
  ),
  image: z.string(),
});

const catalogSchema: z.ZodType<CatalogData> = z.object({
  filters: z.object({
    sort: z.array(z.string()),
    price_range: z.object({
      min: z.number(),
      max: z.number(),
    }),
    fat_groups: z.array(z.string()),
    filling_categories: z.array(z.string()),
  }),
  products: z.array(productSchema),
});

export { catalogSchema };
