import { createElement } from '@/utils';

function Catalog(container: HTMLElement): void {
  const heading = createElement('h1', {
    textContent: 'Каталог',
  });

  const description = createElement('p', {
    textContent: 'Здесь будет каталог товаров.',
  });

  container.replaceChildren(heading, description);
}

export { Catalog };
