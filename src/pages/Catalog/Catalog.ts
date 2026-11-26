import { Product } from '@/components/Product';
import { createElement } from '@/utils';

import styles from '@/pages/Catalog/Catalog.module.scss';

function Catalog(container: HTMLElement): void {
  const heading = createElement('h1', {
    className: styles.catalog__title,
    textContent: 'Каталог',
  });

  const filters = createElement('div', {
    className: styles.catalog__filters,
    textContent: 'Фильтры',
  });

  const card1 = Product();
  const card2 = Product();
  const card3 = Product();
  const card4 = Product();
  const card5 = Product();
  const card6 = Product();
  const card7 = Product();
  const card8 = Product();

  const catalogList = createElement('div', {
    className: styles.catalog__list,
    children: [card1, card2, card3, card4, card5, card6, card7, card8],
  });

  const pageContainer = createElement('div', {
    className: 'container',
    children: [heading, filters, catalogList],
  });

  container.replaceChildren(pageContainer);
}

export { Catalog };
