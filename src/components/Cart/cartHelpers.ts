import type { OrderSnapshot } from '@/components/Checkout';
import { PROMO_CODES } from '@/data/promocodes';
import { getCartGifts, resolveProductImage } from '@/utils';

import type { CartItem } from './cartStore';

type PromoCode = keyof typeof PROMO_CODES;

const currencyFormatter = new Intl.NumberFormat('ru-RU', {
  maximumFractionDigits: 2,
});

function formatMoney(value: number): string {
  return `${currencyFormatter.format(value)} ₽`;
}

function calculateSubtotal(items: CartItem[]): number {
  return items.reduce((total, item) => total + item.product.price * item.quantity, 0);
}

function calculateTotal(items: CartItem[], promoCode: PromoCode | ''): number {
  const subtotal = calculateSubtotal(items);

  if (!promoCode) {
    return subtotal;
  }

  return subtotal * (1 - PROMO_CODES[promoCode].discountPercent / 100);
}

function createOrderSnapshot(items: CartItem[], promoCode: PromoCode | ''): OrderSnapshot {
  const subtotal = calculateSubtotal(items);
  const total = calculateTotal(items, promoCode);
  const discountPercent = promoCode ? PROMO_CODES[promoCode].discountPercent : 0;
  const gifts = getCartGifts(items);

  return {
    items: items.map(({ product, quantity }) => ({
      id: String(product.id),
      name: product.name,
      image: resolveProductImage(product.image),
      price: product.price,
      quantity,
      total: product.price * quantity,
    })),
    gifts: gifts.map((gift) => ({
      id: gift.id,
      name: gift.name,
      description: gift.description,
      image: gift.image,
    })),
    promoCode,
    discountPercent,
    subtotal,
    discountAmount: subtotal - total,
    total,
    totalWeight: items.reduce((weight, item) => weight + item.quantity, 0),
  };
}

export { calculateSubtotal, calculateTotal, createOrderSnapshot, formatMoney };
