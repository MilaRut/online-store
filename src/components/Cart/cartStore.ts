import { catalog } from '@/data/catalog';
import type { ProductData } from '@/types';

type CartItem = {
  product: ProductData;
  quantity: number;
};

type StoredCartItem = {
  productId: string;
  quantity: number;
};

const STORAGE_KEY = 'ice-cream-cart';

const MIN_QUANTITY = 0.1;
const MAX_QUANTITY = 99.9;
const QUANTITY_STEP = 0.1;

const productsById = new Map<string, ProductData>(
  catalog.products.map((product) => [String(product.id), product]),
);

const cartItems = new Map<string, CartItem>();
const listeners = new Set<() => void>();

type RegisteredProductButton = {
  productId: string;
  button: WeakRef<HTMLButtonElement>;
  initiallyDisabled: boolean;
};

const registeredProductButtons = new Set<RegisteredProductButton>();

function normalizeQuantity(quantity: number): number {
  const clamped = Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, quantity));

  return Number((Math.round(clamped / QUANTITY_STEP) * QUANTITY_STEP).toFixed(1));
}

function registerProductCartButton(
  productId: number | string,
  button: HTMLButtonElement,
  initiallyDisabled = false,
): void {
  const id = String(productId);
  const existingRegistration = Array.from(registeredProductButtons).find(
    (registration) => registration.button.deref() === button,
  );

  if (existingRegistration) {
    existingRegistration.productId = id;
    existingRegistration.initiallyDisabled = initiallyDisabled;
  } else {
    registeredProductButtons.add({
      productId: id,
      button: new WeakRef(button),
      initiallyDisabled,
    });
  }

  button.disabled = initiallyDisabled || isProductInCart(id);
}

function syncRegisteredProductButtons(): void {
  registeredProductButtons.forEach((registration) => {
    const button = registration.button.deref();

    if (!button) {
      registeredProductButtons.delete(registration);
      return;
    }

    button.disabled = registration.initiallyDisabled || isProductInCart(registration.productId);
  });
}

function notify(): void {
  syncRegisteredProductButtons();
  listeners.forEach((listener) => listener());
}

function saveCart(): void {
  const storedItems: StoredCartItem[] = Array.from(cartItems.entries(), ([productId, item]) => ({
    productId,
    quantity: item.quantity,
  }));

  localStorage.setItem(STORAGE_KEY, JSON.stringify(storedItems));
}

function restoreCart(): void {
  const storedValue = localStorage.getItem(STORAGE_KEY);

  if (!storedValue) {
    return;
  }

  let storedItems: unknown;

  try {
    storedItems = JSON.parse(storedValue);
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }

  if (!Array.isArray(storedItems)) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }

  storedItems.forEach((item: unknown) => {
    if (
      typeof item !== 'object' ||
      item === null ||
      !('productId' in item) ||
      !('quantity' in item) ||
      typeof item.productId !== 'string' ||
      typeof item.quantity !== 'number' ||
      !Number.isFinite(item.quantity)
    ) {
      return;
    }

    const product = productsById.get(item.productId);

    if (!product || cartItems.has(item.productId)) {
      return;
    }

    cartItems.set(item.productId, {
      product,
      quantity: normalizeQuantity(item.quantity),
    });
  });

  saveCart();
}

function subscribeToCart(listener: () => void): () => void {
  listeners.add(listener);

  return () => listeners.delete(listener);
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

  saveCart();
  notify();
}

function removeProductFromCart(productId: number | string): void {
  if (!cartItems.delete(String(productId))) {
    return;
  }

  saveCart();
  notify();
}

function setCartItemQuantity(productId: number | string, quantity: number): void {
  const item = cartItems.get(String(productId));

  if (!item || !Number.isFinite(quantity)) {
    return;
  }

  const normalized = normalizeQuantity(quantity);

  if (item.quantity === normalized) {
    return;
  }

  item.quantity = normalized;

  saveCart();
  notify();
}

restoreCart();

export {
  addProductToCart,
  getCartCount,
  getCartItems,
  isProductInCart,
  registerProductCartButton,
  removeProductFromCart,
  setCartItemQuantity,
  subscribeToCart,
};

export type { CartItem };
