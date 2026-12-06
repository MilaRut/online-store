import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { catalog } from '@/data/catalog';

type StorageMock = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
};

function createStorage(): StorageMock {
  const values = new Map<string, string>();

  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
}

const STORAGE_KEY = 'ice-cream-cart';
const product = catalog.products[0];

if (!product) {
  throw new Error('В каталоге отсутствуют товары для тестирования');
}

describe('cartStore', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubGlobal('localStorage', createStorage());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('добавляет товар с начальным количеством 1 кг', async () => {
    const store = await import('./cartStore');

    store.addProductToCart(product);

    expect(store.getCartItems()).toEqual([{ product, quantity: 1 }]);
    expect(store.getCartCount()).toBe(1);
  });

  it('не добавляет один товар повторно', async () => {
    const store = await import('./cartStore');

    store.addProductToCart(product);
    store.addProductToCart(product);

    expect(store.getCartCount()).toBe(1);
  });

  it('удаляет товар из корзины', async () => {
    const store = await import('./cartStore');

    store.addProductToCart(product);
    store.removeProductFromCart(product.id);

    expect(store.getCartItems()).toEqual([]);
    expect(store.getCartCount()).toBe(0);
  });

  it('полностью очищает корзину и localStorage', async () => {
    const store = await import('./cartStore');

    store.addProductToCart(product);
    store.setActivePromoCode('PROMO10');

    store.clearCart();

    expect(store.getCartItems()).toEqual([]);
    expect(store.getCartCount()).toBe(0);
    expect(store.getActivePromoCode()).toBe('');
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('изменяет количество товара', async () => {
    const store = await import('./cartStore');

    store.addProductToCart(product);
    store.setCartItemQuantity(product.id, 1.7);

    expect(store.getCartItems()[0]?.quantity).toBe(1.7);
  });

  it('ограничивает количество диапазоном от 0,1 до 99,9 кг', async () => {
    const store = await import('./cartStore');

    store.addProductToCart(product);
    store.setCartItemQuantity(product.id, 0);
    expect(store.getCartItems()[0]?.quantity).toBe(0.1);

    store.setCartItemQuantity(product.id, 100);
    expect(store.getCartItems()[0]?.quantity).toBe(99.9);
  });

  it('игнорирует некорректное количество', async () => {
    const store = await import('./cartStore');

    store.addProductToCart(product);
    store.setCartItemQuantity(product.id, Number.NaN);
    store.setCartItemQuantity(product.id, Number.POSITIVE_INFINITY);

    expect(store.getCartItems()[0]?.quantity).toBe(1);
  });

  it('сохраняет ID товара и количество в localStorage', async () => {
    const store = await import('./cartStore');

    store.addProductToCart(product);

    const storedItems: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');

    expect(storedItems).toEqual({
      items: [{ productId: String(product.id), quantity: 1 }],
      promoCode: '',
    });
  });

  it('сохраняет применённый промокод в localStorage', async () => {
    const store = await import('./cartStore');

    store.addProductToCart(product);
    store.setActivePromoCode('PROMO10');

    const storedItems: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');

    expect(storedItems).toEqual({
      items: [{ productId: String(product.id), quantity: 1 }],
      promoCode: 'PROMO10',
    });
  });

  it('восстанавливает товар и количество из localStorage', async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([{ productId: String(product.id), quantity: 1.7 }]),
    );

    const store = await import('./cartStore');

    expect(store.getCartItems()).toEqual([{ product, quantity: 1.7 }]);
  });

  it('восстанавливает применённый промокод из localStorage', async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        items: [{ productId: String(product.id), quantity: 1.7 }],
        promoCode: 'PROMO10',
      }),
    );

    const store = await import('./cartStore');

    expect(store.getActivePromoCode()).toBe('PROMO10');
    expect(store.getCartItems()).toEqual([{ product, quantity: 1.7 }]);
  });

  it('игнорирует неизвестный промокод при восстановлении', async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        items: [{ productId: String(product.id), quantity: 1 }],
        promoCode: 'UNKNOWN',
      }),
    );

    const store = await import('./cartStore');

    expect(store.getActivePromoCode()).toBe('');
  });

  it('уведомляет подписчиков об изменении корзины', async () => {
    const store = await import('./cartStore');
    const listener = vi.fn();

    store.subscribeToCart(listener);
    store.addProductToCart(product);

    expect(listener).toHaveBeenCalledOnce();
  });

  it('перестаёт уведомлять после отписки', async () => {
    const store = await import('./cartStore');
    const listener = vi.fn();
    const unsubscribe = store.subscribeToCart(listener);

    unsubscribe();
    store.addProductToCart(product);

    expect(listener).not.toHaveBeenCalled();
  });
});
