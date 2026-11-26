import { createElement } from '@/utils';

import { Hero } from './sections/Hero';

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

  container.replaceChildren(Hero(), aboutSection, deliverySection);
}

export { Home };
