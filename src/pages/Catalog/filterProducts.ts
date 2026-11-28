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
    const matchesPrice = product.price >= state.priceMin && product.price <= state.priceMax;

    const matchesFatGroup =
      state.fatGroup === 'все' || state.fatGroup === null || product.fat_group === state.fatGroup;

    const matchesFillings =
      state.fillings.length === 0 ||
      product.fillings.some((f) => state.fillings.includes(f.category));

    return matchesPrice && matchesFatGroup && matchesFillings;
  });

  const result = [...filtered];

  const comparator = comparators[state.sortValue];

  if (comparator) {
    result.sort(comparator);
  }

  return result;
}

function hasActiveFilters(state: FiltersState, defaults: FiltersState): boolean {
  return (
    state.sortValue !== defaults.sortValue ||
    state.priceMin !== defaults.priceMin ||
    state.priceMax !== defaults.priceMax ||
    state.fatGroup !== defaults.fatGroup ||
    state.fillings.length !== defaults.fillings.length ||
    state.fillings.some((filling) => !defaults.fillings.includes(filling))
  );
}

export { getFilteredProducts, hasActiveFilters };
export type { FiltersState };
