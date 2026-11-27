type PriceRange = {
  min: number;
  max: number;
};

type FiltersData = {
  sort: string[];
  price_range: PriceRange;
  fat_groups: string[];
  filling_categories: string[];
};

export type { FiltersData, PriceRange };
