import type { ProductData } from '@/types';

type CartItem = {
  product: ProductData;
  quantity: number;
};

const MIN_QUANTITY = 0.1;
const MAX_QUANTITY = 99.9;
const QUANTITY_STEP = 0.1;

const cartItems = new Map<string, CartItem>();
const listeners = new Set<() => void>();

function notify(): void {
  listeners.forEach((listener) => listener());
}

function subscribeToCart(listener: () => void): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

function getCartItems(): CartItem[] {
  return Array.from(cartItems.values());
}

function getCartCount(): number {
  return cartItems.size;
}

function isProductInCart(productId: number | string): boolean {
  return cartItems.has(String(productId));
}

function addProductToCart(product: ProductData): void {
  const id = String(product.id);

  if (cartItems.has(id)) {
    return;
  }

  cartItems.set(id, {
    product,
    quantity: 1,
  });

  notify();
}

function removeProductFromCart(productId: number | string): void {
  if (!cartItems.delete(String(productId))) {
    return;
  }

  notify();
}

function setCartItemQuantity(productId: number | string, quantity: number): void {
  const item = cartItems.get(String(productId));

  if (!item || !Number.isFinite(quantity)) {
    return;
  }

  const clamped = Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, quantity));

  const normalized = Number((Math.round(clamped / QUANTITY_STEP) * QUANTITY_STEP).toFixed(1));

  if (item.quantity === normalized) {
    return;
  }

  item.quantity = normalized;
  notify();
}

export {
  addProductToCart,
  getCartCount,
  getCartItems,
  isProductInCart,
  removeProductFromCart,
  setCartItemQuantity,
  subscribeToCart,
};

export type { CartItem };
