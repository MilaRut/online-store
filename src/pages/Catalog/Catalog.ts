import { Button } from '@/components/Button';
import { Pagination } from '@/components/Pagination';
import { Product } from '@/components/Product';
import { Range } from '@/components/Range';
import { Select } from '@/components/Select';
import catalog from '@/data/catalog.json';
import type { ProductData } from '@/types';
import { createElement } from '@/utils';

import styles from './Catalog.module.scss';

const PRODUCTS_PER_PAGE = 12;

function applyFilters() {
  console.log('filters applied');
}

function Catalog(container: HTMLElement): void {
  const heading = createElement('h1', {
    className: styles.catalog__title,
    textContent: 'Каталог',
  });

  const range = Range();

  const filtersRow1 = createElement('div', {
    className: styles.catalog__fieldset,
    children: [Select(), range],
  });

  const submitButton = Button({
    as: 'button',
    variant: 'tertiary',
    size: 's',
    textContent: 'Применить',
    onClick: applyFilters,
  });

  const filtersRow2 = createElement('div', {
    className: styles.catalog__fieldset,
    // children: [Checkboxes(), submitButton],
    children: [submitButton],
  });

  const filters = createElement('div', {
    className: styles.catalog__filters,
    children: [filtersRow1, filtersRow2],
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
