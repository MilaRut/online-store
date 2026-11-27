import { Button } from '@/components/Button';
import { Fieldset } from '@/components/Fieldset';
import { Pagination } from '@/components/Pagination';
import { Product } from '@/components/Product';
import { Range } from '@/components/Range';
import { Select } from '@/components/Select';
import catalog from '@/data/catalog.json';
import type { FiltersData, ProductData } from '@/types';
import { createElement } from '@/utils';

import styles from './Catalog.module.scss';

const PRODUCTS_PER_PAGE = 12;
const products: ProductData[] = catalog.products;
const filters: FiltersData = catalog.filters;
const totalPages = Math.ceil(products.length / PRODUCTS_PER_PAGE);
let currentPage = 1;

function Catalog(container: HTMLElement): void {
  const heading = createElement('h1', {
    className: styles.catalog__title,
    textContent: 'Каталог',
  });

  const select = Select({ options: filters.sort });

  const range = Range(filters.price_range);

  const radioButtons = Fieldset({
    type: 'radio',
    legend: 'Жирность:',
    name: 'fat_percent',
    items: filters.fat_groups.map((group) => ({ textContent: group, value: group })),
  });

  const checkBoxes = Fieldset({
    type: 'checkbox',
    legend: 'Наполнители:',
    name: 'fillings',
    items: filters.filling_categories.map((group) => ({ textContent: group, value: group })),
  });

  const filtersRow1 = createElement('div', {
    className: styles.catalog__filtersRow,
    children: [select, range, radioButtons],
  });

  const submitButton = Button({
    as: 'button',
    variant: 'tertiary',
    size: 's',
    textContent: 'Применить',
    className: styles.catalog__submitBtn,
    onClick: applyFilters,
  });

  const resetButton = Button({
    as: 'button',
    variant: 'custom',
    size: 's',
    textContent: 'Сбросить фильтры',
    className: styles.catalog__resetBtn,
    onClick: resetFilters,
  });

  const filtersRow2 = createElement('div', {
    className: styles.catalog__filtersRow,
    children: [checkBoxes, submitButton, resetButton],
  });

  const filtersContainer = createElement('div', {
    className: styles.catalog__filters,
    children: [filtersRow1, filtersRow2],
  });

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
    children: [heading, filtersContainer, catalogList, paginationContainer],
  });

  container.replaceChildren(pageContainer);

  function applyFilters(): void {
    console.log('filters applied');
    resetButton.classList.add('is-active');
  }

  function resetFilters(): void {
    console.log('filters reseted');
    resetButton.classList.remove('is-active');
  }
}

export { Catalog };
