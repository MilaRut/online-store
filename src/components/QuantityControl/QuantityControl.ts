import { setCartItemQuantity } from '@/components/Cart/cartStore';
import type { ProductData } from '@/types';
import { createElement } from '@/utils';

import styles from './QuantityControl.module.scss';

import { Icon } from '../Icon/Icon';

type QuantityControlOptions = {
  product: ProductData;
  quantity: number;
  className?: string;
};

type QuantityControlElements = {
  element: HTMLElement;
  update: (quantity: number) => void;
};

const MIN_QUANTITY = 0.1;
const MAX_QUANTITY = 99.9;
const QUANTITY_STEP = 0.1;

function formatQuantity(value: number): string {
  return value.toFixed(1);
}

function QuantityControl({
  product,
  quantity,
  className,
}: QuantityControlOptions): QuantityControlElements {
  let currentQuantity = quantity;

  const minusButton = createElement('button', {
    className: styles.quantityButton,
    attributes: {
      type: 'button',
      'aria-label': 'Уменьшить количество',
    },
    children: [Icon({ name: 'minus' })],
  });

  const input = createElement('input', {
    className: styles.quantityInput,
    attributes: {
      type: 'number',
      min: String(MIN_QUANTITY),
      max: String(MAX_QUANTITY),
      step: String(QUANTITY_STEP),
      value: formatQuantity(quantity),
      'aria-label': `Количество ${product.name} в килограммах`,
    },
  });

  const plusButton = createElement('button', {
    className: `${styles.quantityButton} ${styles.quantityButtonPlus}`,
    attributes: {
      type: 'button',
      'aria-label': 'Увеличить количество',
    },
    children: [Icon({ name: 'plus' })],
  });

  function update(nextQuantity: number): void {
    currentQuantity = nextQuantity;

    input.value = formatQuantity(nextQuantity);
    minusButton.disabled = nextQuantity <= MIN_QUANTITY;
    plusButton.disabled = nextQuantity >= MAX_QUANTITY;
  }

  update(quantity);

  minusButton.addEventListener('click', () => {
    setCartItemQuantity(product.id, currentQuantity - QUANTITY_STEP);
  });

  plusButton.addEventListener('click', () => {
    setCartItemQuantity(product.id, currentQuantity + QUANTITY_STEP);
  });

  input.addEventListener('change', () => {
    const value = Number(input.value);

    if (input.value.trim() === '' || !Number.isFinite(value)) {
      input.value = formatQuantity(currentQuantity);
      return;
    }

    setCartItemQuantity(product.id, value);
    input.value = formatQuantity(currentQuantity);
  });

  const element = createElement('div', {
    className: [styles.quantity, className].filter(Boolean).join(' '),
    children: [minusButton, input, plusButton],
  });

  return {
    element,
    update,
  };
}

export { QuantityControl };
export type { QuantityControlElements, QuantityControlOptions };
