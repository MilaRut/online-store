import { createElement, getHomeHashUrl, getPageUrl } from '@/utils';

function Header(): HTMLElement {
  const homeLink = createElement('a', {
    textContent: 'Главная',
    attributes: {
      href: getPageUrl(''),
    },
  });

  const aboutLink = createElement('a', {
    textContent: 'О нас',
    attributes: {
      href: getHomeHashUrl('about'),
    },
  });

  const deliveryLink = createElement('a', {
    textContent: 'Доставка',
    attributes: {
      href: getHomeHashUrl('delivery'),
    },
  });

  const catalogLink = createElement('a', {
    textContent: 'Каталог',
    attributes: {
      href: getPageUrl('catalog'),
    },
  });

  const nav = createElement('nav', {
    children: [homeLink, aboutLink, deliveryLink, catalogLink],
  });

  return createElement('header', {
    children: [nav],
  });
}

export { Header };
