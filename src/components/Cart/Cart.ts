import { Button } from '@/components/Button';
import type { CartButtonElements } from '@/components/CartButton';
import type { OrderSnapshot } from '@/components/Checkout';
import { EmptyState } from '@/components/EmptyState';
import { QuantityControl } from '@/components/QuantityControl';
import { RemoveButton } from '@/components/RemoveButton';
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
  subscribeToCart,
} from './cartStore';

type CartElements = {
  element: HTMLDialogElement;
  open: () => void;
  close: (restoreFocus?: boolean) => void;
};

type PromoCode = keyof typeof PROMO_CODES;

const currencyFormatter = new Intl.NumberFormat('ru-RU', {
  maximumFractionDigits: 2,
});

function formatMoney(value: number): string {
  return `${currencyFormatter.format(value)} ₽`;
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

  type CartItemView = {
    updateQuantity: (quantity: number) => void;
    total: HTMLElement;
  };

  const itemViews = new Map<string, CartItemView>();

  let renderedItemIds: string[] = [];
  let checkoutButton: HTMLElement | null = null;
  let tabContent: HTMLElement | null = null;
  let giftSectionUpdate: (() => void) | null = null;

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

    const quantityControl = QuantityControl({ product, quantity });

    const total = createElement('p', {
      className: styles.cart__itemTotal,
      textContent: formatMoney(product.price * quantity),
    });

    itemViews.set(String(product.id), {
      updateQuantity: quantityControl.update,
      total,
    });

    const removeButton = RemoveButton({
      label: `Удалить ${product.name}`,
      onClick: () => {
        removeProductFromCart(product.id);
      },
    });

    const actions = createElement('div', {
      className: styles.cart__actions,
      children: [quantityControl.element, removeButton],
    });

    return createElement('div', {
      className: styles.cart__item,
      children: [image, info, actions, total],
    });
  }

  function createPromoSection(): HTMLElement {
    giftSectionUpdate = null;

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

    const message = createElement('p', {
      className: styles.cart__promoMessage,
      textContent: promoFeedback,
    });

    message.hidden = !promoFeedback;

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
          input.value = '';
          promoFeedback = 'Промокод не найден';
        } else {
          setActivePromoCode(code);
          promoInputValue = code;
          promoFeedback = `Промокод применён. Скидка ${PROMO_CODES[code].discountPercent}%`;
        }

        message.textContent = promoFeedback;
        message.hidden = !promoFeedback;

        if (checkoutButton) {
          checkoutButton.textContent = `Оформить заказ * ${formatMoney(calculateTotal())}`;
        }
      },
    });

    const controls = createElement('div', {
      className: styles.cart__promoControls,
      children: [input, applyButton],
    });

    return createElement('div', {
      className: styles.cart__promo,
      children: [label, controls, message],
    });
  }

  function createTabs(): HTMLElement {
    const promoTab = createElement('button', {
      className: styles.cart__tab,
      attributes: {
        type: 'button',
        role: 'tab',
        'aria-selected': 'false',
      },
      textContent: 'Промокод',
    });

    const promotionsTab = createElement('button', {
      className: styles.cart__tab,
      attributes: {
        type: 'button',
        role: 'tab',
        'aria-selected': 'false',
      },
      textContent: 'Акции (2)',
    });

    function updateTabs(): void {
      const isPromoActive = activeTab === 'promo';

      promoTab.classList.toggle(styles.cart__tab_active, isPromoActive);
      promotionsTab.classList.toggle(styles.cart__tab_active, !isPromoActive);

      promoTab.setAttribute('aria-selected', String(isPromoActive));
      promotionsTab.setAttribute('aria-selected', String(!isPromoActive));
    }

    function switchTab(tab: 'promo' | 'promotions'): void {
      if (activeTab === tab) return;

      activeTab = tab;
      updateTabs();

      const updatedContent = createTabContent();

      tabContent?.replaceWith(updatedContent);
      tabContent = updatedContent;
    }

    promoTab.addEventListener('click', () => {
      switchTab('promo');
    });

    promotionsTab.addEventListener('click', () => {
      switchTab('promotions');
    });

    updateTabs();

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

    const card = createElement('div', {
      className: styles.cart__promotion,
    });

    const name = createElement('h3', {
      className: styles.cart__promotionName,
    });

    const description = createElement('p', {
      className: styles.cart__promotionDescription,
    });

    const quantity = createElement('span', {
      className: styles.cart__promotionQuantity,
    });

    const percentage = createElement('span', {
      className: styles.cart__promotionPercentage,
    });

    const progressBar = createElement('div', {
      className: styles.cart__promotionProgressBar,
    });

    const progressTrack = createElement('div', {
      className: styles.cart__promotionProgress,
      children: [progressBar],
    });

    const status = createElement('div', {
      className: styles.cart__promotionStatus,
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

    const nextButton = createElement('button', {
      className: styles.cart__promotionArrow,
      attributes: {
        type: 'button',
        'aria-label': 'Следующая акция',
      },
      textContent: '›',
    });

    const dots = createElement('div', {
      className: styles.cart__promotionDots,
    });

    const dotButtons = promotions.map((_, index) => {
      const dot = createElement('button', {
        className: styles.cart__promotionDot,
        attributes: {
          type: 'button',
          'aria-label': `Показать акцию ${index + 1}`,
        },
      });

      dot.addEventListener('click', () => {
        if (activePromotionIndex === index) return;

        activePromotionIndex = index;
        updateGiftSection();
      });

      dots.append(dot);

      return dot;
    });

    function updateGiftSection(): void {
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

      card.style.backgroundImage = `url("${promotion.image}")`;

      name.textContent = promotion.name;
      description.textContent = promotion.description;

      quantity.textContent = `${(displayedQuantity / 10).toFixed(1)} из ${(requiredQuantity / 10).toFixed(1)} кг`;

      percentage.textContent = `${Math.round(progress)}%`;

      progressBar.style.width = `${progress}%`;
      progressBar.classList.toggle(styles.cart__promotionProgressBar_completed, isCompleted);

      status.classList.toggle(styles.cart__promotionStatus_completed, isCompleted);

      status.textContent = isCompleted
        ? '✓ Подарок получен'
        : `Ещё ${((requiredQuantity - currentQuantity) / 10).toFixed(1)} кг до подарка`;

      previousButton.disabled = activePromotionIndex === 0;
      nextButton.disabled = activePromotionIndex === promotions.length - 1;

      dotButtons.forEach((dot, index) => {
        const isActive = index === activePromotionIndex;

        dot.classList.toggle(styles.cart__promotionDot_active, isActive);
        dot.setAttribute('aria-current', String(isActive));
      });
    }

    previousButton.addEventListener('click', () => {
      if (activePromotionIndex === 0) return;

      activePromotionIndex -= 1;
      updateGiftSection();
    });

    nextButton.addEventListener('click', () => {
      if (activePromotionIndex === promotions.length - 1) return;

      activePromotionIndex += 1;
      updateGiftSection();
    });

    const section = createElement('section', {
      className: styles.cart__promotions,
      children: [previousButton, card, nextButton, dots],
    });

    giftSectionUpdate = updateGiftSection;

    updateGiftSection();

    return section;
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
      itemViews.clear();
      renderedItemIds = [];
      checkoutButton = null;
      tabContent = null;
      giftSectionUpdate = null;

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

    itemViews.clear();

    renderedItemIds = items.map(({ product }) => String(product.id));

    const itemList = createElement('div', {
      className: styles.cart__items,
      children: items.map(createCartItem),
    });

    const tabs = createTabs();
    tabContent = createTabContent();

    checkoutButton = Button({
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

  function handleCartChange(): void {
    const items = getCartItems();

    const currentItemIds = items.map(({ product }) => String(product.id));

    const hasItemsChanged =
      currentItemIds.length !== renderedItemIds.length ||
      currentItemIds.some((id, index) => id !== renderedItemIds[index]);

    if (hasItemsChanged) {
      renderCart();
      return;
    }

    items.forEach(({ product, quantity }) => {
      const itemView = itemViews.get(String(product.id));

      if (!itemView) {
        return;
      }

      itemView.updateQuantity(quantity);
      itemView.total.textContent = formatMoney(product.price * quantity);
    });

    if (checkoutButton) {
      checkoutButton.textContent = `Оформить заказ * ${formatMoney(calculateTotal())}`;
    }

    if (activeTab === 'promotions') {
      giftSectionUpdate?.();
    }

    trigger.setCount(getCartCount());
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

  subscribeToCart(handleCartChange);
  renderCart();

  return {
    element,
    open,
    close,
  };
}

export { Cart, type CartElements };
