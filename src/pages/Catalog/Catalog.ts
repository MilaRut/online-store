import { Product } from '@/components/Product';
import catalog from '@/data/catalog.json';
import type { ProductData } from '@/types';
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

  const products: ProductData[] = catalog.products;

  const catalogList = createElement('div', {
    className: styles.catalog__list,
    children: products.map((product) => Product({ data: product })),
  });

  const pageContainer = createElement('div', {
    className: 'container',
    children: [heading, filters, catalogList],
  });

  container.replaceChildren(pageContainer);
}

export { Catalog };
