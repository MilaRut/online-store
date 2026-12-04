import { describe, expect, it } from 'vitest';

import type { ProductData } from '@/types';

import { getCartGifts } from './getCartGifts';

function makeProduct(giftCategories: ProductData['giftCategories']): ProductData {
  return {
    id: 1,
    name: 'Тестовое мороженое',
    description: '',
    price: 300,
    image: '',
    rating: 4.5,
    reviews_count: 100,
    fat_percent: 15,
    fat_group: 'до 30%',
    fillings: [],
    giftCategories,
  };
}

describe('getCartGifts', () => {
  it('не возвращает подарки для пустой корзины', () => {
    expect(getCartGifts([])).toEqual([]);
  });

  it('не начисляет подарок, если количество фруктового мороженого меньше 2 кг', () => {
    const items = [{ product: makeProduct(['fruit']), quantity: 1.9 }];

    expect(getCartGifts(items)).toEqual([]);
  });

  it('начисляет варенье при покупке ровно 2 кг фруктового мороженого', () => {
    const items = [{ product: makeProduct(['fruit']), quantity: 2 }];

    expect(getCartGifts(items).map((gift) => gift.id)).toEqual(['raspberry-jam']);
  });

  it('суммирует количество разных фруктовых товаров', () => {
    const items = [
      { product: makeProduct(['fruit']), quantity: 1 },
      { product: { ...makeProduct(['fruit']), id: 2 }, quantity: 1 },
    ];

    expect(getCartGifts(items).map((gift) => gift.id)).toEqual(['raspberry-jam']);
  });

  it('не начисляет подарок повторно при покупке более 2 кг', () => {
    const items = [{ product: makeProduct(['fruit']), quantity: 5 }];

    expect(getCartGifts(items).map((gift) => gift.id)).toEqual(['raspberry-jam']);
  });

  it('начисляет зефирки при покупке 2 кг пломбира', () => {
    const items = [{ product: makeProduct(['plombir']), quantity: 2 }];

    expect(getCartGifts(items).map((gift) => gift.id)).toEqual(['marshmallow']);
  });

  it('начисляет оба подарка, если выполнены оба условия', () => {
    const items = [
      { product: makeProduct(['fruit']), quantity: 2 },
      { product: { ...makeProduct(['plombir']), id: 2 }, quantity: 2 },
    ];

    expect(getCartGifts(items).map((gift) => gift.id)).toEqual(['raspberry-jam', 'marshmallow']);
  });

  it('не суммирует количество разных категорий мороженого', () => {
    const items = [
      { product: makeProduct(['fruit']), quantity: 1 },
      { product: { ...makeProduct(['plombir']), id: 2 }, quantity: 1 },
    ];

    expect(getCartGifts(items)).toEqual([]);
  });
});
