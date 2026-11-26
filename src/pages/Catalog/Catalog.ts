import { Pagination } from '@/components/Pagination';
import { Product } from '@/components/Product';
import catalog from '@/data/catalog.json';
import type { ProductData } from '@/types';
import { createElement } from '@/utils';

import styles from '@/pages/Catalog/Catalog.module.scss';

const PRODUCTS_PER_PAGE = 12;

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
  const totalPages = Math.ceil(products.length / PRODUCTS_PER_PAGE);

  let currentPage = 1;

  const catalogList = createElement('div', {
    className: styles.catalog__list,
  });

  const paginationContainer = createElement('div');

  const renderPage = (page: number): void => {
    currentPage = page;

    const startIndex = (page - 1) * PRODUCTS_PER_PAGE;
    const pageProducts = products.slice(startIndex, startIndex + PRODUCTS_PER_PAGE);

    catalogList.replaceChildren(...pageProducts.map((product) => Product({ data: product })));

    paginationContainer.replaceChildren(
      Pagination({
        currentPage,
        totalPages,
        onChange: (nextPage) => {
          renderPage(nextPage);
          catalogList.scrollIntoView({ behavior: 'smooth', block: 'start' });
        },
      }),
    );
  };

  renderPage(currentPage);

  const pageContainer = createElement('div', {
    className: 'container',
    children: [heading, filters, catalogList, paginationContainer],
  });

  container.replaceChildren(pageContainer);
}

export { Catalog };
