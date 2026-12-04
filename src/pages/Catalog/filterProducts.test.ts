import { describe, it, expect } from 'vitest';

import type { ProductData } from '@/types';

import { getFilteredProducts, type FiltersState } from './filterProducts';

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
    giftCategories: overrides.giftCategories ?? [],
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

describe('getFilteredProducts — сортировка по популярности', () => {
  it('сортирует по рейтингу по убыванию', () => {
    const products = [
      makeProduct({ id: 1, rating: 4.2, reviews_count: 999 }),
      makeProduct({ id: 2, rating: 4.9, reviews_count: 10 }),
      makeProduct({ id: 3, rating: 4.5, reviews_count: 500 }),
    ];

    const result = getFilteredProducts(products, makeState());

    expect(result.map((p) => p.id)).toEqual([2, 3, 1]);
  });

  it('при равном рейтинге сортирует по количеству отзывов по убыванию', () => {
    const products = [
      makeProduct({ id: 1, rating: 4.6, reviews_count: 999 }),
      makeProduct({ id: 2, rating: 4.6, reviews_count: 10 }),
      makeProduct({ id: 3, rating: 4.6, reviews_count: 500 }),
    ];

    const result = getFilteredProducts(products, makeState());

    expect(result.map((p) => p.id)).toEqual([1, 3, 2]);
  });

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

  it('сортирует по убыванию цены', () => {
    const products = [
      makeProduct({ id: 1, price: 350 }),
      makeProduct({ id: 2, price: 190 }),
      makeProduct({ id: 3, price: 280 }),
    ];

    const result = getFilteredProducts(products, makeState({ sortValue: 'по цене ↓' }));

    expect(result.map((p) => p.id)).toEqual([1, 3, 2]);
  });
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

describe('getFilteredProducts - фильтрация по цене', () => {
  it('оставляет товары в диапазоне включительно', () => {
    const products = [
      makeProduct({ id: 1, price: 100 }),
      makeProduct({ id: 2, price: 300 }),
      makeProduct({ id: 3, price: 500 }),
      makeProduct({ id: 4, price: 501 }),
      makeProduct({ id: 5, price: 99 }),
    ];

    const result = getFilteredProducts(products, makeState({ priceMin: 100, priceMax: 500 }));
    expect(result.map((p) => p.id)).toEqual([1, 2, 3]);
  });

  it('при дефолтном диапазоне пропускает все товары', () => {
    const products = [makeProduct({ id: 1, price: 101 }), makeProduct({ id: 2, price: 490 })];

    const result = getFilteredProducts(products, makeState({ priceMin: 100, priceMax: 500 }));

    expect(result.map((p) => p.id)).toEqual([1, 2]);
  });

  it('возвращает пустой массив, если ничего не попало в диапазон', () => {
    const products = [makeProduct({ id: 1, price: 99 }), makeProduct({ id: 2, price: 501 })];

    const result = getFilteredProducts(products, makeState({ priceMin: 100, priceMax: 500 }));

    expect(result.map((p) => p.id)).toEqual([]);
  });
});

describe('getFilteredProducts - фильтрация по жирности', () => {
  it('при "все" не фильтрует', () => {
    const products = [
      makeProduct({ id: 1, fat_group: '0%' }),
      makeProduct({ id: 2, fat_group: 'до 30%' }),
      makeProduct({ id: 3, fat_group: 'выше 30%' }),
    ];

    const result = getFilteredProducts(products, makeState({ fatGroup: 'все' }));

    expect(result.map((p) => p.id)).toEqual([1, 2, 3]);
  });

  it('при null не фильтрует', () => {
    const products = [
      makeProduct({ id: 1, fat_group: '0%' }),
      makeProduct({ id: 2, fat_group: 'до 30%' }),
      makeProduct({ id: 3, fat_group: 'выше 30%' }),
    ];

    const result = getFilteredProducts(products, makeState({ fatGroup: null }));

    expect(result.map((p) => p.id)).toEqual([1, 2, 3]);
  });

  it('оставляет только товары с указанной группой', () => {
    const products = [
      makeProduct({ id: 1, fat_group: '0%' }),
      makeProduct({ id: 2, fat_group: 'до 10%' }),
      makeProduct({ id: 3, fat_group: 'до 30%' }),
      makeProduct({ id: 4, fat_group: 'выше 30%' }),
    ];

    const result = getFilteredProducts(products, makeState({ fatGroup: 'до 10%' }));

    expect(result.map((p) => p.id)).toEqual([2]);
  });
});

describe('getFilteredProducts — фильтрация по наполнителям', () => {
  it('при пустом массиве не фильтрует (включая товары без наполнителей)', () => {
    const products = [
      makeProduct({ id: 1, fillings: [{ category: 'джемы', name: 'малиновый' }] }),
      makeProduct({ id: 2, fillings: [] }),
      makeProduct({ id: 3, fillings: [{ category: 'фрукты', name: 'банан' }] }),
    ];

    const result = getFilteredProducts(products, makeState({ fillings: [] }));

    expect(result.map((p) => p.id)).toEqual([1, 2, 3]);
  });

  it('оставляет товары, у которых хотя бы один наполнитель из выбранных', () => {
    const products = [
      makeProduct({ id: 1, fillings: [{ category: 'джемы', name: 'малиновый' }] }),
      makeProduct({
        id: 2,
        fillings: [
          { category: 'сиропы', name: 'карамель' },
          { category: 'шоколадные', name: 'шарики' },
        ],
      }),
      makeProduct({ id: 3, fillings: [{ category: 'фрукты', name: 'банан' }] }),
      makeProduct({ id: 4, fillings: [] }),
    ];

    const result = getFilteredProducts(products, makeState({ fillings: ['джемы', 'шоколадные'] }));

    expect(result.map((p) => p.id)).toEqual([1, 2]);
  });

  it('товары без наполнителей не проходят при непустом фильтре', () => {
    const products = [
      makeProduct({ id: 1, fillings: [{ category: 'джемы', name: 'малиновый' }] }),
      makeProduct({ id: 2, fillings: [] }),
    ];

    const result = getFilteredProducts(products, makeState({ fillings: ['джемы'] }));

    expect(result.map((p) => p.id)).toEqual([1]);
  });
});

describe('getFilteredProducts — комбинация фильтров', () => {
  it('применяет цену + жирность + наполнители + сортировку', () => {
    const products = [
      makeProduct({
        id: 1,
        price: 300,
        fat_group: 'до 30%',
        fillings: [{ category: 'джемы', name: 'малиновый' }],
        rating: 4.5,
      }),
      makeProduct({
        id: 2,
        price: 400,
        fat_group: 'до 30%',
        fillings: [{ category: 'джемы', name: 'банан' }],
        rating: 4.9,
      }),
      makeProduct({
        id: 3,
        price: 300,
        fat_group: '0%',
        fillings: [{ category: 'джемы', name: 'банан' }],
        rating: 4.9,
      }),
      makeProduct({
        id: 4,
        price: 300,
        fat_group: 'до 30%',
        fillings: [{ category: 'фрукты', name: 'банан' }],
        rating: 4.9,
      }),
    ];

    const result = getFilteredProducts(
      products,
      makeState({
        priceMin: 250,
        priceMax: 350,
        fatGroup: 'до 30%',
        fillings: ['джемы'],
        sortValue: 'по популярности',
      }),
    );

    expect(result.map((p) => p.id)).toEqual([1]);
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
