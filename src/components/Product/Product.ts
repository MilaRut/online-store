import { Button } from '@/components/Button';
import {
  addProductToCart,
  getCartItemQuantity,
  isProductInCart,
  registerProductCartButton,
  removeProductFromCart,
  subscribeToCart,
} from '@/components/Cart/cartStore';
import { Icon } from '@/components/Icon';
import { QuantityControl } from '@/components/QuantityControl';
import { RemoveButton } from '@/components/RemoveButton';
import type { ProductData } from '@/types';
import { createElement, flyToCart, resolveProductImage, formatPrice } from '@/utils';

import styles from './Product.module.scss';

type ProductOptions = {
  data: ProductData;
  className?: string;
  addButtonDisabled?: boolean;
  onAddToCart?: (product: ProductData) => void;
  onOpen?: (product: ProductData) => void;
};

function Product({
  data,
  className,
  addButtonDisabled = false,
  onAddToCart,
  onOpen,
}: ProductOptions): HTMLElement {
  const productId = String(data.id);

  const image = createElement('img', {
    className: styles.product__image,
    attributes: {
      src: resolveProductImage(data.image),
      alt: data.name,
      width: '168',
      height: '168',
      loading: 'lazy',
      decoding: 'async',
    },
  });

  const title = createElement('h3', {
    className: styles.product__title,
    textContent: data.name,
  });

  const description = createElement('p', {
    className: styles.product__descr,
    textContent: data.description,
  });

  const infoButton = Button({
    className: styles.product__infoBtn,
    textContent: 'Подробнее',
    type: 'button',
    variant: 'custom',
    size: 's',
    attributes: { 'aria-label': `Подробнее о «${data.name}»` },
    onClick: () => onOpen?.(data),
  });

  const price = createElement('p', {
    className: styles.product__price,
    textContent: formatPrice(data.price),
  });

  const addBtn = Button({
    className: styles.product__button,
    variant: 'custom',
    disabled: addButtonDisabled || isProductInCart(productId),
    attributes: {
      'data-id': productId,
      'data-product-cart-button': 'true',
      'data-product-disabled': String(addButtonDisabled),
      'aria-label': `Добавить «${data.name}» в корзину`,
    },
    children: [createElement('span', { textContent: 'В корзину' }), Icon({ name: 'cart-add' })],
    onClick: () => {
      if (addButtonDisabled || isProductInCart(productId)) {
        return;
      }

      if (onAddToCart) {
        onAddToCart(data);
      } else {
        addProductToCart(data);
      }

      flyToCart(image);
    },
  }) as HTMLButtonElement;

  const quantityControl = QuantityControl({ product: data, quantity: 1 });

  quantityControl.element.hidden = true;

  const removeBtn = RemoveButton({
    label: `Удалить «${data.name}» из корзины`,
    onClick: () => {
      removeProductFromCart(productId);
    },
  });

  removeBtn.hidden = true;

  const actions = createElement('div', {
    className: styles.product__actions,
    children: [addBtn, quantityControl.element, removeBtn],
  });

  const cardFooter = createElement('div', {
    className: styles.product__footer,
    children: [price, actions],
  });

  const element = createElement('div', {
    className: [styles.product, className].filter(Boolean).join(' '),
    attributes: {
      'data-id': productId,
    },
    children: [image, title, description, infoButton, cardFooter],
  });

  registerProductCartButton(productId, addBtn, addButtonDisabled);

  function syncWithCart(): void {
    const quantity = getCartItemQuantity(productId);
    const inCart = quantity !== null;

    addBtn.hidden = inCart;
    addBtn.disabled = addButtonDisabled || inCart;
    quantityControl.element.hidden = !inCart;
    removeBtn.hidden = !inCart;

    if (quantity !== null) {
      quantityControl.update(quantity);
    }
  }

  const unsubscribe = subscribeToCart(() => {
    if (!element.isConnected) {
      unsubscribe();
      return;
    }

    syncWithCart();
  });

  syncWithCart();

  return element;
}

export { Product };
export type { ProductOptions };
