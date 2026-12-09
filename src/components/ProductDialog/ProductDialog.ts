import { Button } from '@/components/Button';
import {
  addProductToCart,
  getCartItemQuantity,
  isProductInCart,
  registerProductCartButton,
  removeProductFromCart,
  subscribeToCart,
} from '@/components/Cart/cartStore';
import { Dialog } from '@/components/Dialog';
import { QuantityControl } from '@/components/QuantityControl';
import type { QuantityControlElements } from '@/components/QuantityControl';
import { RemoveButton } from '@/components/RemoveButton';
import type { ProductData } from '@/types';
import { createElement, flyToCart, formatPrice, resolveProductImage } from '@/utils';

import styles from './ProductDialog.module.scss';

import { Icon } from '../Icon';

type ProductDialogElement = HTMLDialogElement & {
  showProduct(product: ProductData): void;
};

let instanceCount = 0;

function ProductDialog(): ProductDialogElement {
  let activeProduct: ProductData | null = null;
  let quantityControl: QuantityControlElements | null = null;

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
    children: [createElement('span', { textContent: 'В корзину' }), Icon({ name: 'cart-add' })],
    attributes: {
      'data-product-cart-button': 'true',
      'data-product-disabled': 'false',
    },
    onClick: () => {
      if (!activeProduct || isProductInCart(activeProduct.id)) {
        return;
      }

      addProductToCart(activeProduct);
      flyToCart(image);
    },
  }) as HTMLButtonElement;

  const removeBtn = RemoveButton({
    label: 'Удалить товар из корзины',
    onClick: () => {
      if (activeProduct) {
        removeProductFromCart(activeProduct.id);
      }
    },
  });

  const actions = createElement('div', {
    className: styles.productDialog__actions,
    children: [addBtn],
  });

  const productDialogFooter = createElement('div', {
    className: styles.productDialog__footer,
    children: [price, actions],
  });

  function syncWithCart(): void {
    if (!activeProduct) {
      return;
    }

    const quantity = getCartItemQuantity(activeProduct.id);

    if (quantity === null) {
      quantityControl = null;
      addBtn.disabled = false;
      actions.replaceChildren(addBtn);
      return;
    }

    if (!quantityControl) {
      quantityControl = QuantityControl({ product: activeProduct, quantity });
      actions.replaceChildren(quantityControl.element, removeBtn);
      return;
    }

    quantityControl.update(quantity);
  }

  const dialog = Dialog({
    contentClassName: styles.productDialog__content,
    attributes: { 'aria-labelledby': titleId },
    children: [image, title, description, fat, rating, fillings, productDialogFooter],
    onClose: () => {
      activeProduct = null;
    },
  });

  const unsubscribe = subscribeToCart(() => {
    if (!dialog.isConnected) {
      unsubscribe();
      return;
    }

    syncWithCart();
  });

  return Object.assign(dialog, {
    showProduct(product: ProductData): void {
      activeProduct = product;
      quantityControl = null;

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
      removeBtn.setAttribute('aria-label', `Удалить «${product.name}» из корзины`);

      registerProductCartButton(productId, addBtn);

      syncWithCart();

      if (!dialog.open) {
        dialog.showModal();
      }
    },
  });
}

export { ProductDialog };
export type { ProductDialogElement };
