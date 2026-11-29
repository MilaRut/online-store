import { GIFT_PROMOTIONS } from '@/data/gifts';
import type { Gift } from '@/data/gifts';
import type { ProductData } from '@/types';

type CartGiftItem = {
  product: ProductData;
  quantity: number;
};

function getCartGifts(items: CartGiftItem[]): Gift[] {
  const fruitQuantity = items.reduce((total, item) => {
    if (item.product.giftCategory !== 'fruit') {
      return total;
    }

    return total + Math.round(item.quantity * 10);
  }, 0);

  const plombirQuantity = items.reduce((total, item) => {
    if (item.product.giftCategory !== 'plombir') {
      return total;
    }

    return total + Math.round(item.quantity * 10);
  }, 0);

  const gifts: Gift[] = [];

  if (fruitQuantity >= GIFT_PROMOTIONS.raspberryJam.requiredQuantity) {
    gifts.push(GIFT_PROMOTIONS.raspberryJam);
  }

  if (plombirQuantity >= GIFT_PROMOTIONS.marshmallow.requiredQuantity) {
    gifts.push(GIFT_PROMOTIONS.marshmallow);
  }

  return gifts;
}

export { getCartGifts };
