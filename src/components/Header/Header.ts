import { Button } from '@/components/Button';
import { Cart } from '@/components/Cart';
import { CartButton } from '@/components/CartButton';
import { Checkout } from '@/components/Checkout';
import { Logo } from '@/components/Logo';
import { Menu } from '@/components/Menu';
import { createElement, getHomeHashUrl, getPageUrl } from '@/utils';

import styles from './Header.module.scss';

type HeaderElements = {
  element: HTMLElement;
  catalogLink: HTMLAnchorElement;
  cartButton: ReturnType<typeof CartButton>;
  menu: ReturnType<typeof Menu>;
  destroy: () => void;
};

const SCROLL_THRESHOLD = 70;
const MOBILE_QUERY = '(max-width: 768px)';

function setHeaderOnScroll(elem: HTMLElement) {
  const mediaQuery = window.matchMedia(MOBILE_QUERY);

  function updateHeaderState() {
    const shouldFix = mediaQuery.matches && window.scrollY > SCROLL_THRESHOLD;
    elem.classList.toggle('is-fixed', shouldFix);
  }

  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });
  mediaQuery.addEventListener('change', updateHeaderState);

  return () => {
    window.removeEventListener('scroll', updateHeaderState);
    mediaQuery.removeEventListener('change', updateHeaderState);
  };
}

function Header(): HeaderElements {
  const menuIcon = createElement('span', {
    className: styles.header__menuIcon,
    children: [createElement('span'), createElement('span')],
  });

  const menuButton = Button({
    className: styles.header__menuButton,
    variant: 'custom',
    size: 's',
    attributes: {
      'aria-label': 'Открыть меню',
      'aria-expanded': 'false',
      'data-header': 'menu',
    },
    children: [menuIcon],
  });

  const menuSlot = createElement('div', {
    className: styles.header__menuSlot,
    children: [menuButton],
  });

  const menu = Menu(menuButton);

  const aboutLink = createElement('a', {
    className: styles.header__link,
    textContent: 'О нас',
    attributes: {
      href: getHomeHashUrl('about'),
    },
  });

  const deliveryLink = createElement('a', {
    className: styles.header__link,
    textContent: 'Доставка',
    attributes: {
      href: getHomeHashUrl('delivery'),
    },
  });

  const catalogLink = createElement('a', {
    className: styles.header__link,
    textContent: 'Каталог',
    attributes: {
      href: getPageUrl('catalog'),
      'data-nav': 'catalog',
    },
  });

  const nav = createElement('nav', {
    className: styles.header__nav,
    children: [aboutLink, deliveryLink, catalogLink],
  });

  const phone = createElement('a', {
    className: styles.header__phone,
    textContent: '+7 800 987-65-43',
    attributes: {
      href: 'tel:+78009876543',
    },
  });

  const cartButton = CartButton();
  const checkout = Checkout();

  const cart = Cart(cartButton, (snapshot) => {
    checkout.setOrderSnapshot(snapshot);
    checkout.open();
  });

  const cartSlot = createElement('div', {
    className: styles.header__cartSlot,
    children: [cartButton.element, cart.element],
  });

  const actions = createElement('div', {
    className: styles.header__actions,
    children: [phone, cartSlot],
  });

  const headerContainer = createElement('div', {
    className: 'container',
    children: [menuSlot, Logo(), nav, actions, menu.element],
  });

  const element = createElement('header', {
    className: styles.header,
    children: [headerContainer, checkout.element, checkout.successElement],
  });

  const cleanupScroll = setHeaderOnScroll(element);

  return {
    element,
    catalogLink,
    cartButton,
    menu,
    destroy: cleanupScroll,
  };
}

export { Header, type HeaderElements };
