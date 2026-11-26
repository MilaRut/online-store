type ProductFilling = {
  category: string;
  name: string;
};

type ProductData = {
  id: number | string;
  name: string;
  description: string;
  price: number;
  image: string;
  rating?: number;
  reviews_count?: number;
  fat_percent?: number;
  fat_group?: string;
  fillings?: ProductFilling[];
};

export type { ProductData, ProductFilling };
