import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { createElement } from '@/utils';

import styles from './CartButton.module.scss';

type CartButtonElements = {
  element: HTMLElement;
  setCount: (count: number) => void;
};

function CartButton(): CartButtonElements {
  const count = createElement('span', {
    className: styles.cartButton__count,
    textContent: '0',
  });

  const element = Button({
    className: styles.cartButton,
    variant: 'custom',
    size: 's',
    attributes: {
      id: 'header-cart',
      'data-header': 'cart',
      'aria-label': 'Корзина, позиций: 0',
      'aria-haspopup': 'dialog',
      'aria-expanded': 'false',
    },
    children: [Icon({ name: 'cart-small' }), count],
  });

  function setCount(value: number): void {
    const safeCount = Math.max(0, Math.floor(value));
    const formattedCount = safeCount > 99 ? '99+' : String(safeCount);

    count.textContent = formattedCount;
    element.setAttribute('aria-label', `Корзина, позиций: ${safeCount}`);
  }

  return {
    element,
    setCount,
  };
}

export { CartButton, type CartButtonElements };
