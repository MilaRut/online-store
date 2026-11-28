import { createElement } from '@/utils';

import { Contacts } from './sections/Contacts';
import { Delivery } from './sections/Delivery';
import { Hero } from './sections/Hero';
import { PopularProducts } from './sections/PopularProducts';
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

  const mainContainer = createElement('div', {
    className: 'container',
    children: [Hero(), Promotions(), PopularProducts(), aboutSection, Delivery(), Contacts()],
  });

  container.replaceChildren(mainContainer);
}

export { Home };
