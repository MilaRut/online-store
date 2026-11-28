import type { ProductData } from '@/types';

function compareProductsByPopularity(a: ProductData, b: ProductData): number {
  return b.rating - a.rating || b.reviews_count - a.reviews_count;
}

function getPopularProducts(products: ProductData[], limit = 4): ProductData[] {
  return [...products].sort(compareProductsByPopularity).slice(0, limit);
}

export { compareProductsByPopularity, getPopularProducts };
