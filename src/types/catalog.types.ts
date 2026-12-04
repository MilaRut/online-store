import type { FiltersData } from './filters.types';
import type { ProductData } from './product.types';

type CatalogData = {
  filters: FiltersData;
  products: ProductData[];
};

export type { CatalogData };
