import { createElement } from '@/utils';

import { Contacts } from './sections/Contacts';
import { Hero } from './sections/Hero';
import { Promotions } from './sections/Promotions';

function Home(container: HTMLElement): void {
  const aboutSection = createElement('section', {
    attributes: {
      id: 'about',
    },
    children: [
      createElement('h2', {
        textContent: 'О нас',
      }),
      createElement('p', {
        textContent: 'Информация о нашем магазине.',
      }),
    ],
  });

  const deliverySection = createElement('section', {
    attributes: {
      id: 'delivery',
    },
    children: [
      createElement('h2', {
        textContent: 'Доставка',
      }),
      createElement('p', {
        textContent: 'Информация об условиях доставки.',
      }),
    ],
  });

  const mainContainer = createElement('div', {
    className: 'container',
    children: [Hero(), Promotions(), aboutSection, deliverySection, Contacts()],
  });

  container.replaceChildren(mainContainer);
}

export { Home };
