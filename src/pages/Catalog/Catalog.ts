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

const products: ProductData[] = catalog.products;
const filters: FiltersData = catalog.filters;

function Catalog(container: HTMLElement): void {
  const mql = window.matchMedia('(max-width: 768px)');
  let productsPerPage = getProductsPerPage();
  let currentPage = 1;
  let totalPages = Math.ceil(products.length / productsPerPage);

  function getProductsPerPage() {
    return mql.matches ? 6 : 12;
  }

  const heading = createElement('h1', {
    className: styles.catalog__title,
    textContent: 'Каталог',
  });

  const filtersToggle = Button({
    as: 'button',
    variant: 'secondary',
    size: 's',
    textContent: 'Показать фильтры',
    className: styles.catalog__filtersToggle,
    onClick: showFilters,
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
    totalPages = Math.ceil(products.length / productsPerPage);

    if (currentPage > totalPages) currentPage = totalPages;

    const startIndex = (currentPage - 1) * productsPerPage;
    const pageProducts = products.slice(startIndex, startIndex + productsPerPage);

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
    children: [heading, filtersToggle, filtersContainer, catalogList, paginationContainer],
  });

  container.replaceChildren(pageContainer);

  function onMqlChange(): void {
    const next = getProductsPerPage();
    if (next === productsPerPage) return;
    productsPerPage = next;
    renderPage(1);
  }

  function applyFilters(): void {
    console.log('filters applied');
    resetButton.classList.add('is-active');
  }

  function resetFilters(): void {
    console.log('filters reseted');
    resetButton.classList.remove('is-active');
  }

  function showFilters(): void {
    filtersContainer.classList.toggle('is-visible');
    if (filtersContainer.classList.contains('is-visible')) {
      filtersToggle.textContent = 'Скрыть фильтры';
    } else {
      filtersToggle.textContent = 'Показать фильтры';
    }
  }

  mql.addEventListener('change', onMqlChange);
}

export { Catalog };
