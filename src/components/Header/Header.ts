import logo from '@/assets/logo.svg';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { createElement, getHomeHashUrl, getPageUrl } from '@/utils';

import styles from './Header.module.scss';

type HeaderElements = {
  element: HTMLElement;
  catalogLink: HTMLAnchorElement;
  cartButton: HTMLElement;
};

function Header(): HeaderElements {
  const logoImg = createElement('img', {
    className: styles.header__logo,
    attributes: {
      src: logo,
      alt: 'Логотип',
      width: '137',
      height: '56',
    },
  });

  const homeLink = createElement('a', {
    attributes: {
      href: getPageUrl('home'),
    },
    children: [logoImg],
  });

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
    children: [homeLink, aboutLink, deliveryLink, catalogLink],
  });

  const phone = createElement('a', {
    className: styles.header__phone,
    textContent: '+7 800 987-65-43',
    attributes: {
      href: 'tel:+78009876543',
    },
  });

  const cartButton = Button({
    className: styles.header__cart,
    variant: 'custom',
    attributes: {
      'data-header': 'cart',
    },
    children: [
      Icon({ name: 'cart-small' }),
      createElement('span', {
        textContent: 'Пусто',
        className: styles.header__cartText,
      }),
    ],
  });

  cartButton.hidden = true;

  const actions = createElement('div', {
    className: styles.header__actions,
    children: [phone, cartButton],
  });

  const headerContainer = createElement('div', {
    className: 'container',
    children: [nav, actions],
  });

  const element = createElement('header', {
    className: styles.header,
    children: [headerContainer],
  });

  return {
    element,
    catalogLink,
    cartButton,
  };
}

export { Header };
export type { HeaderElements };
