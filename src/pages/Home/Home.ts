import { createElement } from '@/utils';

function Home(container: HTMLElement): void {
  const heading = createElement('h1', {
    textContent: 'Главная страница',
  });

  const description = createElement('p', {
    textContent: 'Здесь будет главная страница магазина.',
  });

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

  container.replaceChildren(heading, description, aboutSection, deliverySection);
}

export { Home };
