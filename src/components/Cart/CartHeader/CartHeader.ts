import { Button } from '@/components/Button';
import { createElement } from '@/utils';

import styles from '../Cart.module.scss';

type CartHeaderElements = {
  element: HTMLElement;
  setTitleVisible: (visible: boolean) => void;
};

function CartHeader(onClose: () => void): CartHeaderElements {
  const closeButton = Button({
    className: styles.cart__close,
    variant: 'custom',
    size: 's',
    attributes: {
      'aria-label': 'Закрыть корзину',
    },
    children: [
      createElement('span', { className: styles.cart__closeLine }),
      createElement('span', { className: styles.cart__closeLine }),
    ],
    onClick: onClose,
  });

  const title = createElement('h2', {
    className: styles.cart__title,
    textContent: 'Корзина',
  });

  const element = createElement('div', {
    className: styles.cart__header,
    children: [title, closeButton],
  });

  return {
    element,
    setTitleVisible: (visible) => {
      title.hidden = !visible;
    },
  };
}

export { CartHeader, type CartHeaderElements };
