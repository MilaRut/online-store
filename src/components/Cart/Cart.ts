import { Button } from '@/components/Button';
import type { CartButtonElements } from '@/components/CartButton';
import { EmptyState } from '@/components/EmptyState';
import type { Gift } from '@/data/gifts';
import { PROMO_CODES } from '@/data/promocodes';
import type { ProductData } from '@/types';
import { createElement, getPageUrl, getPathname, resolveProductImage } from '@/utils';
import { getCartGifts } from '@/utils/getCartGifts';

import styles from './Cart.module.scss';

import {
  getCartCount,
  getCartItems,
  isProductInCart,
  removeProductFromCart,
  setCartItemQuantity,
  subscribeToCart,
} from './cartStore';

type CartElements = {
  element: HTMLDialogElement;
  open: () => void;
  close: (restoreFocus?: boolean) => void;
};

const MIN_QUANTITY = 0.1;
const MAX_QUANTITY = 99.9;
const QUANTITY_STEP = 0.1;

const currencyFormatter = new Intl.NumberFormat('ru-RU', {
  maximumFractionDigits: 2,
});

function formatMoney(value: number): string {
  return `${currencyFormatter.format(value)} ₽`;
}

function formatQuantity(value: number): string {
  return value.toFixed(1);
}

function Cart(trigger: CartButtonElements): CartElements {
  let activePromoCode = '';
  let promoInputValue = '';
  let promoFeedback = '';
  let promoApplied = false;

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
  });

  const headerTitle = createElement('h2', {
    className: styles.cart__title,
    textContent: 'Корзина',
  });

  const header = createElement('div', {
    className: styles.cart__header,
    children: [headerTitle, closeButton],
  });

  const content = createElement('div', {
    className: styles.cart__content,
  });

  const panel = createElement('div', {
    className: styles.cart__panel,
    attributes: {
      role: 'document',
    },
    children: [header, content],
  });

  const backdrop = createElement('button', {
    className: styles.cart__backdrop,
    attributes: {
      type: 'button',
      'aria-label': 'Закрыть корзину',
      tabindex: '-1',
    },
  });

  const element = createElement('dialog', {
    className: styles.cart,
    attributes: {
      'aria-label': 'Корзина',
    },
    children: [backdrop, panel],
  });

  const mobileMedia = window.matchMedia('(max-width: 767px)');

  let restoreFocusOnClose = true;

  function syncProductButtons(): void {
    const buttons = document.querySelectorAll<HTMLButtonElement>('[data-product-cart-button]');

    buttons.forEach((button) => {
      const productId = button.dataset.id;

      if (!productId) {
        return;
      }

      const inCart = isProductInCart(productId);
      const originallyDisabled = button.dataset.productDisabled === 'true';

      button.disabled = inCart || originallyDisabled;
    });
  }

  function calculateSubtotal(): number {
    return getCartItems().reduce((total, item) => total + item.product.price * item.quantity, 0);
  }

  function calculateTotal(): number {
    const subtotal = calculateSubtotal();

    if (!promoApplied || !activePromoCode) {
      return subtotal;
    }

    const promo = PROMO_CODES[activePromoCode as keyof typeof PROMO_CODES];

    return subtotal * (1 - promo.discountPercent / 100);
  }

  function createQuantityControl(product: ProductData, quantity: number): HTMLElement {
    const minusButton = createElement('button', {
      className: styles.cart__quantityButton,
      attributes: {
        type: 'button',
        'aria-label': 'Уменьшить количество',
      },
    });

    const input = createElement('input', {
      className: styles.cart__quantityInput,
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
      className: `${styles.cart__quantityButton} ${styles.cart__quantityButtonPlus}`,
      attributes: {
        type: 'button',
        'aria-label': 'Увеличить количество',
      },
    });

    minusButton.disabled = quantity <= MIN_QUANTITY;
    plusButton.disabled = quantity >= MAX_QUANTITY;

    minusButton.addEventListener('click', () => {
      setCartItemQuantity(product.id, quantity - QUANTITY_STEP);
    });

    plusButton.addEventListener('click', () => {
      setCartItemQuantity(product.id, quantity + QUANTITY_STEP);
    });

    input.addEventListener('change', () => {
      const value = Number(input.value);

      if (input.value.trim() === '' || !Number.isFinite(value)) {
        renderCart();
        return;
      }

      setCartItemQuantity(product.id, value);
    });

    return createElement('div', {
      className: styles.cart__quantity,
      children: [minusButton, input, plusButton],
    });
  }

  function createCartItem(item: { product: ProductData; quantity: number }): HTMLElement {
    const { product, quantity } = item;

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

    const quantityControl = createQuantityControl(product, quantity);

    const total = createElement('p', {
      className: styles.cart__itemTotal,
      textContent: formatMoney(product.price * quantity),
    });

    const removeButton = createElement('button', {
      className: styles.cart__remove,
      attributes: {
        type: 'button',
        'aria-label': `Удалить ${product.name}`,
      },
    });

    removeButton.addEventListener('click', () => {
      removeProductFromCart(product.id);
    });

    return createElement('div', {
      className: styles.cart__item,
      children: [image, info, quantityControl, total, removeButton],
    });
  }

  function createPromoSection(): HTMLElement {
    const label = createElement('label', {
      className: styles.cart__promoLabel,
      textContent: 'Промокод',
      attributes: {
        for: 'cart-promo-code',
      },
    });

    const input = createElement('input', {
      className: styles.cart__promoInput,
      attributes: {
        id: 'cart-promo-code',
        type: 'text',
        placeholder: 'Введите промокод',
        value: promoInputValue,
        autocomplete: 'off',
        maxlength: '20',
      },
    });

    input.addEventListener('input', () => {
      promoInputValue = input.value.toUpperCase();
      input.value = promoInputValue;
    });

    const applyButton = Button({
      className: styles.cart__promoApply,
      variant: 'custom',
      size: 's',
      textContent: 'Применить',
      onClick: () => {
        const code = promoInputValue.trim();

        if (!Object.prototype.hasOwnProperty.call(PROMO_CODES, code)) {
          activePromoCode = '';
          promoApplied = false;
          promoFeedback = 'Промокод не найден';
        } else {
          activePromoCode = code;
          promoApplied = true;
          promoFeedback = `Промокод применён. Скидка ${
            PROMO_CODES[code as keyof typeof PROMO_CODES].discountPercent
          }%`;
        }

        renderCart();
      },
    });

    const controls = createElement('div', {
      className: styles.cart__promoControls,
      children: [input, applyButton],
    });

    const children: (Node | string)[] = [label, controls];

    if (promoFeedback) {
      children.push(
        createElement('p', {
          className: styles.cart__promoMessage,
          textContent: promoFeedback,
        }),
      );
    }

    return createElement('div', {
      className: styles.cart__promo,
      children,
    });
  }

  function createGiftSection(gifts: Gift[]): HTMLElement {
    const title = createElement('h3', {
      className: styles.cart__giftsTitle,
      textContent: 'Подарки к заказу',
    });

    const giftItems = gifts.map((gift) => {
      const image = createElement('img', {
        className: styles.cart__giftImage,
        attributes: {
          src: gift.image,
          alt: '',
          width: '48',
          height: '48',
          loading: 'lazy',
        },
      });

      const name = createElement('h4', {
        className: styles.cart__giftName,
        textContent: gift.name,
      });

      const description = createElement('p', {
        className: styles.cart__giftDescription,
        textContent: gift.description,
      });

      const status = createElement('span', {
        className: styles.cart__giftStatus,
        textContent: 'Бесплатно · 1 шт.',
      });

      const info = createElement('div', {
        className: styles.cart__giftInfo,
        children: [name, description, status],
      });

      return createElement('div', {
        className: styles.cart__gift,
        children: [image, info],
      });
    });

    return createElement('section', {
      className: styles.cart__gifts,
      children: [title, ...giftItems],
    });
  }

  function renderCart(): void {
    const items = getCartItems();
    const gifts = getCartGifts(items);

    headerTitle.hidden = items.length === 0;
    trigger.setCount(getCartCount());
    syncProductButtons();

    if (items.length === 0) {
      activePromoCode = '';
      promoInputValue = '';
      promoFeedback = '';
      promoApplied = false;

      const isHomePage = getPathname(window.location.pathname) === '/home';

      content.replaceChildren(
        EmptyState({
          title: 'Ваша корзина пока пуста',
          className: styles.cart__emptyState,
          action: isHomePage
            ? Button({
                as: 'a',
                href: getPageUrl('catalog'),
                variant: 'secondary',
                size: 'm',
                textContent: 'Начать покупки',
                className: styles.cart__ctaButton,
                onClick: () => close(),
              })
            : undefined,
        }),
      );

      return;
    }

    const itemList = createElement('div', {
      className: styles.cart__items,
      children: items.map(createCartItem),
    });

    const giftSection = gifts.length > 0 ? createGiftSection(gifts) : null;

    const promoSection = createPromoSection();

    const checkoutButton = Button({
      className: styles.cart__checkout,
      variant: 'secondary',
      size: 'm',
      textContent: `Оформить заказ * ${formatMoney(calculateTotal())}`,
    });

    content.replaceChildren(
      itemList,
      ...(giftSection ? [giftSection] : []),
      promoSection,
      checkoutButton,
    );
  }

  function handlePanelTransitionEnd(event: TransitionEvent): void {
    if (
      event.target !== panel ||
      event.propertyName !== 'transform' ||
      element.classList.contains(styles.cart_open)
    ) {
      return;
    }

    element.close();
  }

  function handleDialogClose(): void {
    trigger.element.setAttribute('aria-expanded', 'false');

    if (restoreFocusOnClose) {
      trigger.element.focus({ preventScroll: true });
    }
  }

  function handleCancel(event: Event): void {
    event.preventDefault();
    close();
  }

  function open(): void {
    if (element.open) {
      return;
    }

    renderCart();
    element.show();

    trigger.element.setAttribute('aria-expanded', 'true');

    requestAnimationFrame(() => {
      element.classList.add(styles.cart_open);
    });
  }

  function close(restoreFocus = true): void {
    if (!element.open) {
      return;
    }

    restoreFocusOnClose = restoreFocus;

    trigger.element.setAttribute('aria-expanded', 'false');
    element.classList.remove(styles.cart_open);

    if (!mobileMedia.matches) {
      element.close();
    }
  }

  function toggle(): void {
    if (element.open) {
      close();
    } else {
      open();
    }
  }

  function handleOutsideClick(event: MouseEvent): void {
    if (!element.open || mobileMedia.matches) {
      return;
    }

    const eventPath = event.composedPath();

    if (eventPath.includes(element) || eventPath.includes(trigger.element)) {
      return;
    }

    close(false);
  }

  function handleMediaChange(): void {
    if (element.open) {
      close(false);
    }
  }

  function handleDesktopScroll(event: Event): void {
    if (!element.open || mobileMedia.matches) {
      return;
    }

    if (event.target instanceof Node && panel.contains(event.target)) {
      return;
    }

    close(false);
  }

  panel.addEventListener('transitionend', handlePanelTransitionEnd);

  element.addEventListener('close', handleDialogClose);
  element.addEventListener('cancel', handleCancel);

  trigger.element.setAttribute('aria-controls', 'cart-dialog');
  trigger.element.setAttribute('aria-expanded', 'false');
  trigger.element.addEventListener('click', toggle);

  backdrop.addEventListener('click', () => close());
  closeButton.addEventListener('click', () => close());

  document.addEventListener('click', handleOutsideClick);
  document.addEventListener('scroll', handleDesktopScroll, true);

  mobileMedia.addEventListener('change', handleMediaChange);

  element.id = 'cart-dialog';

  subscribeToCart(renderCart);
  renderCart();

  return {
    element,
    open,
    close,
  };
}

export { Cart };
export type { CartElements };
