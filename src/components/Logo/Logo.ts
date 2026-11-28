import logo from '@/assets/logo.svg';
import { createElement, getPageUrl } from '@/utils';

import styles from './Logo.module.scss';

function Logo(): HTMLElement {
  const logoImage = createElement('img', {
    className: styles.logo__image,
    attributes: {
      src: logo,
      alt: 'EllacyShop',
      width: '137',
      height: '56',
    },
  });

  return createElement('a', {
    className: styles.logo,
    attributes: {
      href: getPageUrl('home'),
      'aria-label': 'EllacyShop — на главную',
    },
    children: [logoImage],
  });
}

export { Logo };
