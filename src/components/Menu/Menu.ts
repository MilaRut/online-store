import { Button } from '@/components/Button';
import { Logo } from '@/components/Logo';
import { SocialLinks } from '@/components/SocialLinks';
import { createElement, getHomeHashUrl, getPageUrl } from '@/utils';

import styles from './Menu.module.scss';

type MenuElements = {
  element: HTMLDialogElement;
  catalogLink: HTMLAnchorElement;
  open: () => void;
  close: (restoreFocus?: boolean) => void;
};

function Menu(trigger: HTMLElement): MenuElements {
  const closeButton = Button({
    className: styles.menu__close,
    variant: 'custom',
    size: 's',
    attributes: {
      'aria-label': 'Закрыть меню',
    },
    children: [
      createElement('span', { className: styles.menu__closeLine }),
      createElement('span', { className: styles.menu__closeLine }),
    ],
  });

  const aboutLink = createElement('a', {
    className: styles.menu__link,
    textContent: 'О нас',
    attributes: {
      href: getHomeHashUrl('about'),
    },
  });

  const deliveryLink = createElement('a', {
    className: styles.menu__link,
    textContent: 'Доставка',
    attributes: {
      href: getHomeHashUrl('delivery'),
    },
  });

  const catalogLink = createElement('a', {
    className: styles.menu__link,
    textContent: 'Каталог',
    attributes: {
      href: getPageUrl('catalog'),
      'data-nav': 'catalog',
    },
  });

  const nav = createElement('nav', {
    className: styles.menu__nav,
    attributes: {
      'aria-label': 'Основная навигация',
    },
    children: [aboutLink, deliveryLink, catalogLink],
  });

  const phone = createElement('a', {
    className: styles.menu__phone,
    textContent: '+7 800 987-65-43',
    attributes: {
      href: 'tel:+78009876543',
    },
  });

  const logo = Logo();

  const header = createElement('div', {
    className: styles.menu__header,
    children: [logo, closeButton],
  });

  const footer = createElement('div', {
    className: styles.menu__footer,
    children: [phone, SocialLinks()],
  });

  const panel = createElement('div', {
    className: styles.menu__panel,
    attributes: {
      id: 'mobile-menu',
      role: 'document',
    },
    children: [header, nav, footer],
  });

  const backdrop = createElement('button', {
    className: styles.menu__backdrop,
    attributes: {
      type: 'button',
      'aria-label': 'Закрыть меню',
      tabindex: '-1',
    },
  });

  const element = createElement('dialog', {
    className: styles.menu,
    attributes: {
      'aria-label': 'Меню сайта',
    },
    children: [backdrop, panel],
  });

  let restoreFocusOnClose = true;

  function handlePanelClick(event: MouseEvent): void {
    if (event.button !== 0 || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) {
      return;
    }

    let target = event.target;

    while (target instanceof Element && target !== panel) {
      if (target instanceof HTMLAnchorElement) {
        close(false);
        return;
      }

      target = target.parentElement;
    }
  }

  function handlePanelTransitionEnd(event: TransitionEvent): void {
    if (
      event.target !== panel ||
      event.propertyName !== 'transform' ||
      element.classList.contains(styles.menu_open)
    ) {
      return;
    }

    element.close();
  }

  function handleDialogClose(): void {
    if (restoreFocusOnClose) {
      trigger.focus({ preventScroll: true });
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

    trigger.setAttribute('aria-expanded', 'true');
    trigger.setAttribute('aria-label', 'Закрыть меню');

    requestAnimationFrame(() => {
      element.classList.add(styles.menu_open);
    });
  }

  function close(restoreFocus = true): void {
    if (!element.open) {
      return;
    }

    restoreFocusOnClose = restoreFocus;

    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-label', 'Открыть меню');

    element.classList.remove(styles.menu_open);
  }

  function handleTriggerClick(): void {
    if (element.open) {
      close();
    } else {
      open();
    }
  }

  panel.addEventListener('click', handlePanelClick);
  panel.addEventListener('transitionend', handlePanelTransitionEnd);

  element.addEventListener('close', handleDialogClose);
  element.addEventListener('cancel', handleCancel);

  trigger.setAttribute('aria-controls', 'mobile-menu');
  trigger.addEventListener('click', handleTriggerClick);

  closeButton.addEventListener('click', () => close());
  backdrop.addEventListener('click', () => close());

  return {
    element,
    catalogLink,
    open,
    close,
  };
}

export { Menu };
export type { MenuElements };
