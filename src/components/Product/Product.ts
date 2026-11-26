import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { createElement } from '@/utils';

import styles from '@/components/Product/Product.module.scss';
// import productImage from '@/assets/products/01.png';

function Product(): HTMLElement {
  const image = createElement('img', {
    className: styles.product__image,
    attributes: {
      // src: productImage,
      alt: 'Изображение мороженого',
      width: '168',
      height: '168',
    },
  });

  const title = createElement('p', {
    className: styles.product__title,
    textContent: 'Малинка',
  });

  const description = createElement('p', {
    className: styles.product__descr,
    textContent: 'Сливочное мороженое с малиновым джемом',
  });

  const price = createElement('p', {
    className: styles.product__price,
    textContent: '310 ₽/кг',
  });

  const addBtn = Button({
    className: styles.product__button,
    variant: 'custom',
    attributes: {
      'data-id': '01',
    },
    children: [Icon({ name: 'cart-add' })],
  });

  const cardFooter = createElement('div', {
    className: styles.product__footer,
    children: [price, addBtn],
  });

  const card = createElement('div', {
    className: styles.product,
    children: [image, title, description, cardFooter],
    attributes: {
      id: '01',
    },
  });

  return card;
}

export { Product };
