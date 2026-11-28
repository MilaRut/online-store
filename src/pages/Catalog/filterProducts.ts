import type { ProductData } from '@/types';
import { compareProductsByPopularity } from '@/utils/productSorting';

type FiltersState = {
  sortValue: string;
  priceMin: number;
  priceMax: number;
  fatGroup: string | null;
  fillings: string[];
};

const comparators: Record<string, (a: ProductData, b: ProductData) => number> = {
  'по популярности': compareProductsByPopularity,
  'по цене ↑': (a, b) => a.price - b.price,
  'по цене ↓': (a, b) => b.price - a.price,
  'по названию': (a, b) => a.name.localeCompare(b.name, 'ru'),
};

function getFilteredProducts(products: ProductData[], state: FiltersState): ProductData[] {
  const filtered = products.filter((product) => {
    return product.price >= state.priceMin && product.price <= state.priceMax;
  });

  const result = [...filtered];

  const comparator = comparators[state.sortValue];

  if (comparator) {
    result.sort(comparator);
  }

  return result;
}

export { getFilteredProducts };
export type { FiltersState };
