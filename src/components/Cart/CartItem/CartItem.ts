import { QuantityControl } from '@/components/QuantityControl';
import { RemoveButton } from '@/components/RemoveButton';
import type { ProductData } from '@/types';
import { createElement, resolveProductImage } from '@/utils';

import styles from '../Cart.module.scss';

import { removeProductFromCart } from '../cartStore';

type CartItemOptions = {
  product: ProductData;
  quantity: number;
  formatMoney: (value: number) => string;
};

type CartItemElements = {
  element: HTMLElement;
  updateQuantity: (quantity: number) => void;
  total: HTMLElement;
};

function CartItem({ product, quantity, formatMoney }: CartItemOptions): CartItemElements {
  const image = createElement('img', {
    className: styles.cart__itemImage,
    attributes: {
      src: resolveProductImage(product.image),
      alt: product.name,
      width: '52',
      height: '52',
      loading: 'lazy',
    },
  });

  const name = createElement('h3', {
    className: styles.cart__itemName,
    textContent: product.name,
  });

  const unitPrice = createElement('p', {
    className: styles.cart__itemUnitPrice,
    textContent: `${formatMoney(product.price)} / кг`,
  });

  const info = createElement('div', {
    className: styles.cart__itemInfo,
    children: [name, unitPrice],
  });

  const quantityControl = QuantityControl({ product, quantity });

  const total = createElement('p', {
    className: styles.cart__itemTotal,
    textContent: formatMoney(product.price * quantity),
  });

  const removeButton = RemoveButton({
    label: `Удалить ${product.name}`,
    onClick: () => removeProductFromCart(product.id),
  });

  const actions = createElement('div', {
    className: styles.cart__actions,
    children: [quantityControl.element, removeButton],
  });

  const element = createElement('div', {
    className: styles.cart__item,
    children: [image, info, actions, total],
  });

  return {
    element,
    updateQuantity: quantityControl.update,
    total,
  };
}

export { CartItem, type CartItemElements };
