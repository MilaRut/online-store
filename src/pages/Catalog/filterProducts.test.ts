import { describe, it, expect } from 'vitest';

import type { ProductData } from '@/types';

import { getFilteredProducts } from './filterProducts';
import type { FiltersState } from './filterProducts';

function makeProduct(overrides: Partial<ProductData> = {}): ProductData {
  return {
    id: 1,
    name: 'Тест',
    description: '',
    price: 300,
    rating: 4.5,
    reviews_count: 100,
    fat_percent: 15,
    fat_group: 'до 30%',
    fillings: [],
    image: '',
    ...overrides,
  };
}

function makeState(overrides: Partial<FiltersState> = {}): FiltersState {
  return {
    sortValue: 'по популярности',
    priceMin: 100,
    priceMax: 500,
    fatGroup: null,
    fillings: [],
    ...overrides,
  };
}

describe('getFilteredProducts — сортировка', () => {
  it('сортирует по рейтингу по убыванию', () => {
    const products = [
      makeProduct({ id: 1, rating: 4.2, reviews_count: 999 }),
      makeProduct({ id: 2, rating: 4.9, reviews_count: 10 }),
      makeProduct({ id: 3, rating: 4.5, reviews_count: 500 }),
    ];

    const result = getFilteredProducts(products, makeState());

    expect(result.map((p) => p.id)).toEqual([2, 3, 1]);
  });

  // TODO: добавить сортировку при равном рейтинге

  it('при полном равенстве сохраняет исходный порядок (стабильная сортировка)', () => {
    const products = [
      makeProduct({ id: 1, rating: 4.5, reviews_count: 100 }),
      makeProduct({ id: 2, rating: 4.5, reviews_count: 100 }),
      makeProduct({ id: 3, rating: 4.5, reviews_count: 100 }),
    ];

    const result = getFilteredProducts(products, makeState());

    expect(result.map((p) => p.id)).toEqual([1, 2, 3]);
  });

  it('при неизвестном sortValue не сортирует и не падает', () => {
    const products = [makeProduct({ id: 1, rating: 4.2 }), makeProduct({ id: 2, rating: 4.9 })];

    const result = getFilteredProducts(products, makeState({ sortValue: 'неизвестно' }));

    expect(result.map((p) => p.id)).toEqual([1, 2]);
  });
});

describe('getFilteredProducts — иммутабельность', () => {
  it('не мутирует входной массив', () => {
    const products = [makeProduct({ id: 1, rating: 4.2 }), makeProduct({ id: 2, rating: 4.9 })];
    const originalOrder = products.map((p) => p.id);

    getFilteredProducts(products, makeState());

    expect(products.map((p) => p.id)).toEqual(originalOrder);
  });
});

describe('getFilteredProducts — сортировка по цене', () => {
  it('сортирует по возрастанию цены', () => {
    const products = [
      makeProduct({ id: 1, price: 350 }),
      makeProduct({ id: 2, price: 190 }),
      makeProduct({ id: 3, price: 280 }),
    ];

    const result = getFilteredProducts(products, makeState({ sortValue: 'по цене ↑' }));

    expect(result.map((p) => p.id)).toEqual([2, 3, 1]);
  });

  // TODO: добавить сортировку по убыванию цены
});

describe('getFilteredProducts — сортировка по названию', () => {
  it('сортирует по алфавиту (русская локаль)', () => {
    const products = [
      makeProduct({ id: 1, name: 'Арбузный сорбет' }),
      makeProduct({ id: 2, name: 'Печенье и сливки' }),
      makeProduct({ id: 3, name: 'Ванильный пломбир' }),
    ];

    const result = getFilteredProducts(products, makeState({ sortValue: 'по названию' }));

    expect(result.map((p) => p.id)).toEqual([1, 3, 2]);
  });
});
