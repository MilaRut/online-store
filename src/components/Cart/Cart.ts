import { Button } from '@/components/Button';
import type { CartButtonElements } from '@/components/CartButton';
import type { OrderSnapshot } from '@/components/Checkout';
import { EmptyState } from '@/components/EmptyState';
import { GIFT_PROMOTIONS } from '@/data/gifts';
import { PROMO_CODES } from '@/data/promocodes';
import type { ProductData } from '@/types';
import { createElement, getCartGifts, getPageUrl, getPathname, resolveProductImage } from '@/utils';

import styles from './Cart.module.scss';

import {
  getActivePromoCode,
  getCartCount,
  getCartItems,
  removeProductFromCart,
  setActivePromoCode,
  setCartItemQuantity,
  subscribeToCart,
} from './cartStore';

type CartElements = {
  element: HTMLDialogElement;
  open: () => void;
  close: (restoreFocus?: boolean) => void;
};

type PromoCode = keyof typeof PROMO_CODES;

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

function Cart(
  trigger: CartButtonElements,
  onCheckout: (snapshot: OrderSnapshot) => void,
): CartElements {
  const restoredPromoCode = getActivePromoCode();

  let promoInputValue: string = restoredPromoCode;
  let promoFeedback = restoredPromoCode
    ? `Промокод применён. Скидка ${PROMO_CODES[restoredPromoCode].discountPercent}%`
    : '';
  let activeTab: 'promo' | 'promotions' = 'promo';
  let activePromotionIndex = 0;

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

  function calculateSubtotal(): number {
    return getCartItems().reduce((total, item) => total + item.product.price * item.quantity, 0);
  }

  function isPromoCode(value: string): value is PromoCode {
    return Object.hasOwn(PROMO_CODES, value);
  }

  function calculateTotal(): number {
    const subtotal = calculateSubtotal();
    const promoCode = getActivePromoCode();

    if (!promoCode) {
      return subtotal;
    }

    const promo = PROMO_CODES[promoCode];

    return subtotal * (1 - promo.discountPercent / 100);
  }

  function createOrderSnapshot(): OrderSnapshot {
    const items = getCartItems();
    const subtotal = calculateSubtotal();
    const total = calculateTotal();
    const promoCode = getActivePromoCode();
    const discountPercent = promoCode ? PROMO_CODES[promoCode].discountPercent : 0;

    const gifts = getCartGifts(items);

    return {
      items: items.map(({ product, quantity }) => ({
        id: String(product.id),
        name: product.name,
        image: resolveProductImage(product.image),
        price: product.price,
        quantity,
        total: product.price * quantity,
      })),
      gifts: gifts.map((gift) => ({
        id: gift.id,
        name: gift.name,
        description: gift.description,
        image: gift.image,
      })),
      promoCode,
      discountPercent,
      subtotal,
      discountAmount: subtotal - total,
      total,
      totalWeight: items.reduce((weight, item) => weight + item.quantity, 0),
    };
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

        if (!isPromoCode(code)) {
          setActivePromoCode('');
          promoInputValue = '';
          promoFeedback = 'Промокод не найден';
        } else {
          setActivePromoCode(code);
          promoInputValue = code;
          promoFeedback = `Промокод применён. Скидка ${PROMO_CODES[code].discountPercent}%`;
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

  function createTabs(): HTMLElement {
    const promoTab = createElement('button', {
      className: [styles.cart__tab, activeTab === 'promo' ? styles.cart__tab_active : '']
        .filter(Boolean)
        .join(' '),
      attributes: {
        type: 'button',
        role: 'tab',
        'aria-selected': String(activeTab === 'promo'),
      },
      textContent: 'Промокод',
    });

    const promotionsTab = createElement('button', {
      className: [styles.cart__tab, activeTab === 'promotions' ? styles.cart__tab_active : '']
        .filter(Boolean)
        .join(' '),
      attributes: {
        type: 'button',
        role: 'tab',
        'aria-selected': String(activeTab === 'promotions'),
      },
      textContent: 'Акции (2)',
    });

    promoTab.addEventListener('click', () => {
      activeTab = 'promo';
      renderCart();
    });

    promotionsTab.addEventListener('click', () => {
      activeTab = 'promotions';
      renderCart();
    });

    return createElement('div', {
      className: styles.cart__tabs,
      attributes: {
        role: 'tablist',
        'aria-label': 'Дополнительные предложения',
      },
      children: [promoTab, promotionsTab],
    });
  }

  function createTabContent(): HTMLElement {
    if (activeTab === 'promo') {
      return createPromoSection();
    }

    return createGiftSection();
  }

  function createGiftSection(): HTMLElement {
    const promotions = Object.values(GIFT_PROMOTIONS);
    const promotion = promotions[activePromotionIndex];

    const currentQuantity = getCartItems().reduce((total, item) => {
      if (!item.product.giftCategories.includes(promotion.category)) {
        return total;
      }

      return total + Math.round(item.quantity * 10);
    }, 0);

    const requiredQuantity = promotion.requiredQuantity;
    const displayedQuantity = Math.min(currentQuantity, requiredQuantity);
    const isCompleted = currentQuantity >= requiredQuantity;
    const progress = Math.min((currentQuantity / requiredQuantity) * 100, 100);

    const card = createElement('div', {
      className: styles.cart__promotion,
    });

    card.style.backgroundImage = `url("${promotion.image}")`;

    const name = createElement('h3', {
      className: styles.cart__promotionName,
      textContent: promotion.name,
    });

    const description = createElement('p', {
      className: styles.cart__promotionDescription,
      textContent: promotion.description,
    });

    const quantity = createElement('span', {
      className: styles.cart__promotionQuantity,
      textContent: `${(displayedQuantity / 10).toFixed(1)} из ${(requiredQuantity / 10).toFixed(1)} кг`,
    });

    const percentage = createElement('span', {
      className: styles.cart__promotionPercentage,
      textContent: `${Math.round(progress)}%`,
    });

    const progressTrack = createElement('div', {
      className: styles.cart__promotionProgress,
    });

    const progressBar = createElement('div', {
      className: [
        styles.cart__promotionProgressBar,
        isCompleted ? styles.cart__promotionProgressBar_completed : '',
      ]
        .filter(Boolean)
        .join(' '),
    });

    progressBar.style.width = `${progress}%`;
    progressTrack.append(progressBar);

    const status = createElement('div', {
      className: [
        styles.cart__promotionStatus,
        isCompleted ? styles.cart__promotionStatus_completed : '',
      ]
        .filter(Boolean)
        .join(' '),
      textContent: isCompleted
        ? '✓ Подарок получен'
        : `Ещё ${((requiredQuantity - currentQuantity) / 10).toFixed(1)} кг до подарка`,
    });

    const progressInfo = createElement('div', {
      className: styles.cart__promotionProgressInfo,
      children: [quantity, percentage],
    });

    card.append(name, description, progressInfo, progressTrack, status);

    const previousButton = createElement('button', {
      className: styles.cart__promotionArrow,
      attributes: {
        type: 'button',
        'aria-label': 'Предыдущая акция',
      },
      textContent: '‹',
    });

    previousButton.disabled = activePromotionIndex === 0;

    const nextButton = createElement('button', {
      className: styles.cart__promotionArrow,
      attributes: {
        type: 'button',
        'aria-label': 'Следующая акция',
      },
      textContent: '›',
    });

    nextButton.disabled = activePromotionIndex === promotions.length - 1;

    previousButton.addEventListener('click', () => {
      activePromotionIndex = (activePromotionIndex - 1 + promotions.length) % promotions.length;
      renderCart();
    });

    nextButton.addEventListener('click', () => {
      activePromotionIndex = (activePromotionIndex + 1) % promotions.length;
      renderCart();
    });

    const dots = createElement('div', {
      className: styles.cart__promotionDots,
    });

    promotions.forEach((_, index) => {
      const dot = createElement('button', {
        className: [
          styles.cart__promotionDot,
          index === activePromotionIndex ? styles.cart__promotionDot_active : '',
        ]
          .filter(Boolean)
          .join(' '),
        attributes: {
          type: 'button',
          'aria-label': `Показать акцию ${index + 1}`,
          'aria-current': String(index === activePromotionIndex),
        },
      });

      dot.addEventListener('click', () => {
        activePromotionIndex = index;
        renderCart();
      });

      dots.append(dot);
    });

    return createElement('section', {
      className: styles.cart__promotions,
      children: [previousButton, card, nextButton, dots],
    });
  }

  function renderCart(): void {
    const items = getCartItems();

    const previousItemList = content.firstElementChild;

    const itemsScrollTop =
      previousItemList instanceof HTMLElement &&
      previousItemList.classList.contains(styles.cart__items)
        ? previousItemList.scrollTop
        : 0;

    const panelScrollTop = panel.scrollTop;

    headerTitle.hidden = items.length === 0;
    trigger.setCount(getCartCount());

    if (items.length === 0) {
      setActivePromoCode('');
      promoInputValue = '';
      promoFeedback = '';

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

    const tabs = createTabs();
    const tabContent = createTabContent();

    const checkoutButton = Button({
      className: styles.cart__checkout,
      variant: 'secondary',
      size: 'm',
      textContent: `Оформить заказ * ${formatMoney(calculateTotal())}`,
      onClick: () => {
        const snapshot = createOrderSnapshot();
        close(false);
        onCheckout(snapshot);
      },
    });

    content.replaceChildren(itemList, tabs, tabContent, checkoutButton);

    itemList.scrollTop = itemsScrollTop;
    panel.scrollTop = panelScrollTop;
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

export { Cart, type CartElements };
