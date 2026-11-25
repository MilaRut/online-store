import { createElement, getHomeHashUrl, getPageUrl } from '@/utils';
import styles from '@/components/Header/Header.module.scss';
import logo from '@/assets/logo.svg';

const CATALOG_PATHNAME = '/catalog';

function updateHeader(header: HTMLElement, pathname: string): void {
  const catalogLink = header.querySelector<HTMLAnchorElement>('[data-nav="catalog"]');

  catalogLink?.classList.toggle('current', pathname === CATALOG_PATHNAME);
}

function Header(): HTMLElement {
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

  const headerContainer = createElement('div', {
    className: 'container',
    children: [nav, phone],
  });

  return createElement('header', {
    className: styles.header,
    children: [headerContainer],
  });
}

export { Header, updateHeader };
