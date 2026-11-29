import { Button } from '@/components/Button';
import { addProductToCart, isProductInCart } from '@/components/Cart/cartStore';
import { Dialog } from '@/components/Dialog';
import type { ProductData } from '@/types';
import { createElement, formatPrice, resolveProductImage } from '@/utils';

import styles from './ProductDialog.module.scss';

import { Icon } from '../Icon';

type ProductDialogElement = HTMLDialogElement & {
  showProduct(product: ProductData): void;
};

let instanceCount = 0;

function ProductDialog(): ProductDialogElement {
  let activeProduct: ProductData | null = null;

  const titleId = `product-dialog-title-${++instanceCount}`;

  const title = createElement('h2', {
    className: styles.productDialog__title,
    attributes: { id: titleId },
  });

  const description = createElement('p', {
    className: styles.productDialog__descr,
  });

  const image = createElement('img', {
    className: styles.productDialog__image,
    attributes: {
      alt: '',
      width: '168',
      height: '168',
    },
  });

  const fat = createElement('p', {
    className: styles.productDialog__info,
  });

  const rating = createElement('p', {
    className: styles.productDialog__info,
  });

  const fillings = createElement('p', {
    className: styles.productDialog__info,
  });

  const price = createElement('p', {
    className: styles.productDialog__price,
  });

  const addBtn = Button({
    className: styles.productDialog__addButton,
    variant: 'custom',
    size: 's',
    children: [Icon({ name: 'cart-add' })],
    attributes: {
      'data-product-cart-button': 'true',
      'data-product-disabled': 'false',
    },
    onClick: () => {
      if (!activeProduct || isProductInCart(activeProduct.id)) {
        return;
      }

      addProductToCart(activeProduct);
    },
  }) as HTMLButtonElement;

  const productDialogFooter = createElement('div', {
    className: styles.productDialog__footer,
    children: [price, addBtn],
  });

  const dialog = Dialog({
    contentClassName: styles.productDialog__content,
    attributes: { 'aria-labelledby': titleId },
    children: [image, title, description, fat, rating, fillings, productDialogFooter],
    onClose: () => {
      activeProduct = null;
    },
  });

  return Object.assign(dialog, {
    showProduct(product: ProductData): void {
      activeProduct = product;

      const productId = String(product.id);

      title.textContent = product.name;
      description.textContent = product.description;
      image.src = resolveProductImage(product.image);
      image.alt = product.name;
      fat.textContent = `Жирность: ${product.fat_percent}%`;
      rating.textContent = `Рейтинг: ${product.rating} (отзывов: ${product.reviews_count})`;
      const fillingsNames = product.fillings.length
        ? product.fillings.map((f) => f.name).join(', ')
        : 'Нет';
      fillings.textContent = `Наполнители: ${fillingsNames}`;
      price.textContent = formatPrice(product.price);

      addBtn.dataset.id = productId;
      addBtn.setAttribute('aria-label', `Добавить «${product.name}» в корзину`);
      addBtn.disabled = isProductInCart(productId);

      if (!dialog.open) {
        dialog.showModal();
      }
    },
  });
}

export { ProductDialog };
export type { ProductDialogElement };
