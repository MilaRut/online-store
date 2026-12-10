import { Button } from '@/components/Button';
import type { CartButtonElements } from '@/components/CartButton';
import type { OrderSnapshot } from '@/components/Checkout';
import { EmptyState } from '@/components/EmptyState';
import { GIFT_PROMOTIONS } from '@/data/gifts';
import type { ProductData } from '@/types';
import { createElement, getPageUrl, getPathname } from '@/utils';

import styles from './Cart.module.scss';

import { CartHeader } from './CartHeader';
import { calculateTotal, createOrderSnapshot, formatMoney } from './cartHelpers';
import { CartItem, type CartItemElements } from './CartItem';
import { CartPromo } from './CartPromo';
import { CartPromotions } from './CartPromotions';
import {
  getActivePromoCode,
  getCartCount,
  getCartItems,
  setActivePromoCode,
  subscribeToCart,
} from './cartStore';

type CartElements = {
  element: HTMLDialogElement;
  open: () => void;
  close: (restoreFocus?: boolean) => void;
  destroy: () => void;
};

function Cart(
  trigger: CartButtonElements,
  onCheckout: (snapshot: OrderSnapshot) => void,
): CartElements {
  let activeTab: 'promo' | 'promotions' = 'promo';
  let activePromotionIndex = 0;

  const itemViews = new Map<string, CartItemElements>();

  let renderedItemIds: string[] = [];
  let itemList: HTMLElement | null = null;
  let tabs: HTMLElement | null = null;
  let checkoutButton: HTMLElement | null = null;
  let tabContent: HTMLElement | null = null;
  let giftSectionUpdate: (() => void) | null = null;
  let isCartViewMounted = false;

  const header = CartHeader(() => close());

  const content = createElement('div', {
    className: styles.cart__content,
  });

  const panel = createElement('div', {
    className: styles.cart__panel,
    attributes: {
      role: 'document',
    },
    children: [header.element, content],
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
  let isDestroyed = false;

  function getCurrentTotal(): number {
    return calculateTotal(getCartItems(), getActivePromoCode());
  }

  function updateCheckoutButton(): void {
    if (!checkoutButton) return;

    checkoutButton.textContent = `Оформить заказ * ${formatMoney(getCurrentTotal())}`;
  }

  function createCurrentOrderSnapshot(): OrderSnapshot {
    return createOrderSnapshot(getCartItems(), getActivePromoCode());
  }

  function updateCartItems(items: { product: ProductData; quantity: number }[]): void {
    const list = itemList;

    if (!list) return;

    const currentItemIds = new Set(items.map(({ product }) => String(product.id)));

    itemViews.forEach((itemView, id) => {
      if (currentItemIds.has(id)) return;

      itemView.element.remove();
      itemViews.delete(id);
    });

    items.forEach((item, index) => {
      const id = String(item.product.id);

      let itemView = itemViews.get(id);

      if (!itemView) {
        itemView = CartItem({
          ...item,
          formatMoney,
        });

        itemViews.set(id, itemView);
      } else {
        itemView.updateQuantity(item.quantity);
        itemView.total.textContent = formatMoney(item.product.price * item.quantity);
      }

      const currentElement = list.children.item(index);

      if (currentElement !== itemView.element) {
        list.insertBefore(itemView.element, currentElement);
      }
    });

    renderedItemIds = items.map(({ product }) => String(product.id));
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
      textContent: `Акции (${Object.keys(GIFT_PROMOTIONS).length})`,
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
      giftSectionUpdate = null;

      return CartPromo({
        onApply: updateCheckoutButton,
      });
    }

    const promotions = CartPromotions({
      activeIndex: activePromotionIndex,
      onIndexChange: (index) => {
        activePromotionIndex = index;
      },
    });

    giftSectionUpdate = promotions.update;

    return promotions.element;
  }

  function renderCart(): void {
    const items = getCartItems();

    header.setTitleVisible(items.length > 0);
    trigger.setCount(getCartCount());

    if (items.length === 0) {
      itemViews.forEach(({ element }) => element.remove());
      itemViews.clear();
      renderedItemIds = [];
      itemList = null;
      tabs = null;
      checkoutButton = null;
      tabContent = null;
      giftSectionUpdate = null;
      isCartViewMounted = false;
      setActivePromoCode('');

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

    if (!itemList) {
      itemList = createElement('div', {
        className: styles.cart__items,
      });

      tabs = createTabs();
      tabContent = createTabContent();

      checkoutButton = Button({
        className: styles.cart__checkout,
        variant: 'secondary',
        size: 'm',
        onClick: () => {
          const snapshot = createCurrentOrderSnapshot();
          close(false);
          onCheckout(snapshot);
        },
      });
    }

    updateCartItems(items);

    if (!isCartViewMounted && tabs && tabContent && checkoutButton) {
      content.replaceChildren(itemList, tabs, tabContent, checkoutButton);
      isCartViewMounted = true;
    }

    updateCheckoutButton();

    if (activeTab === 'promotions') {
      giftSectionUpdate?.();
    }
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

    updateCheckoutButton();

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

  function handleBackdropClick(): void {
    close();
  }

  function open(): void {
    if (isDestroyed || element.open) {
      return;
    }

    renderCart();
    element.show();

    trigger.element.setAttribute('aria-expanded', 'true');

    requestAnimationFrame(() => {
      if (isDestroyed) {
        return;
      }

      element.classList.add(styles.cart_open);
    });
  }

  function close(restoreFocus = true): void {
    if (isDestroyed || !element.open) {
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

  const unsubscribeFromCart = subscribeToCart(handleCartChange);

  function destroy(): void {
    if (isDestroyed) {
      return;
    }

    isDestroyed = true;

    unsubscribeFromCart();

    panel.removeEventListener('transitionend', handlePanelTransitionEnd);

    element.removeEventListener('close', handleDialogClose);
    element.removeEventListener('cancel', handleCancel);

    trigger.element.removeEventListener('click', toggle);

    backdrop.removeEventListener('click', handleBackdropClick);

    document.removeEventListener('click', handleOutsideClick);
    document.removeEventListener('scroll', handleDesktopScroll, true);

    mobileMedia.removeEventListener('change', handleMediaChange);

    restoreFocusOnClose = false;

    if (element.open) {
      element.close();
    }

    element.classList.remove(styles.cart_open);
    trigger.element.setAttribute('aria-expanded', 'false');
  }

  panel.addEventListener('transitionend', handlePanelTransitionEnd);

  element.addEventListener('close', handleDialogClose);
  element.addEventListener('cancel', handleCancel);

  trigger.element.setAttribute('aria-controls', 'cart-dialog');
  trigger.element.setAttribute('aria-expanded', 'false');
  trigger.element.addEventListener('click', toggle);

  backdrop.addEventListener('click', handleBackdropClick);

  document.addEventListener('click', handleOutsideClick);
  document.addEventListener('scroll', handleDesktopScroll, true);

  mobileMedia.addEventListener('change', handleMediaChange);

  element.id = 'cart-dialog';

  renderCart();

  return {
    element,
    open,
    close,
    destroy,
  };
}

export { Cart, type CartElements };
