import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { Fieldset } from '@/components/Fieldset';
import { Pagination } from '@/components/Pagination';
import { Product } from '@/components/Product';
import { ProductDialog } from '@/components/ProductDialog';
import { Range } from '@/components/Range';
import { Select } from '@/components/Select';
import { catalog } from '@/data/catalog';
import type { ProductData } from '@/types';
import { createElement } from '@/utils';

import styles from './Catalog.module.scss';

import { getFilteredProducts, hasActiveFilters, type FiltersState } from './filterProducts';

const products = catalog.products;
const filters = catalog.filters;

function createDefaultFiltersState(): FiltersState {
  return {
    sortValue: filters.sort[0],
    priceMin: filters.price_range.min,
    priceMax: filters.price_range.max,
    fatGroup: 'все',
    fillings: [],
  };
}

function Catalog(container: HTMLElement): void {
  const defaultFiltersState = createDefaultFiltersState();
  const filtersState = createDefaultFiltersState();
  const mql = window.matchMedia('(max-width: 768px)');
  let productsPerPage = getProductsPerPage();
  let currentPage = 1;
  let filteredProducts: ProductData[] = getFilteredProducts(products, filtersState);
  let totalPages = Math.ceil(filteredProducts.length / productsPerPage);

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
    items: filters.fat_groups.map((group) => ({
      textContent: group,
      value: group,
      attributes: group === 'все' ? { checked: '' } : undefined,
    })),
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

  const productDialog = ProductDialog();

  const productCards = new Map(
    products.map((product) => [
      String(product.id),
      Product({ data: product, onOpen: productDialog.showProduct }),
    ]),
  );

  const emptyState = EmptyState({
    title: 'Ничего не найдено',
    description: 'Попробуйте изменить параметры фильтрации',
    action: Button({
      as: 'button',
      variant: 'tertiary',
      size: 's',
      textContent: 'Сбросить фильтры',
      onClick: resetFilters,
    }),
  });

  emptyState.hidden = true;

  productCards.forEach((card) => {
    card.hidden = true;
  });

  catalogList.append(...productCards.values(), emptyState);

  const renderPage = (page: number): void => {
    currentPage = page;
    totalPages = Math.ceil(filteredProducts.length / productsPerPage);

    if (totalPages === 0) {
      productCards.forEach((card) => {
        card.hidden = true;
      });

      emptyState.hidden = false;
      paginationContainer.replaceChildren();
      return;
    }

    if (currentPage > totalPages) currentPage = totalPages;

    const startIndex = (currentPage - 1) * productsPerPage;
    const pageProducts = filteredProducts.slice(startIndex, startIndex + productsPerPage);

    productCards.forEach((card) => {
      card.hidden = true;
    });

    pageProducts.forEach((product) => {
      const card = productCards.get(String(product.id));

      if (!card) return;

      card.hidden = false;
      catalogList.append(card);
    });

    emptyState.hidden = true;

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
    children: [
      heading,
      filtersToggle,
      filtersContainer,
      catalogList,
      paginationContainer,
      productDialog,
    ],
  });

  container.replaceChildren(pageContainer);

  function onMqlChange(): void {
    const next = getProductsPerPage();
    if (next === productsPerPage) return;
    productsPerPage = next;
    renderPage(1);
  }

  function updateResetButton(): void {
    resetButton.classList.toggle('is-active', hasActiveFilters(filtersState, defaultFiltersState));
  }

  function refresh(): void {
    filteredProducts = getFilteredProducts(products, filtersState);
    renderPage(1);
    updateResetButton();
  }

  function applyFilters(): void {
    filtersState.sortValue = select.getValue();

    const priceRange = range.getValue();
    filtersState.priceMin = priceRange.min;
    filtersState.priceMax = priceRange.max;

    const fatValue = radioButtons.getValue();
    filtersState.fatGroup = typeof fatValue === 'string' ? fatValue : 'все';

    const fillingsValue = checkBoxes.getValue();
    filtersState.fillings = Array.isArray(fillingsValue) ? fillingsValue : [];

    refresh();
  }

  function resetFilters(): void {
    Object.assign(filtersState, createDefaultFiltersState());

    select.setValue(filtersState.sortValue);
    range.setValue({ min: filtersState.priceMin, max: filtersState.priceMax });
    radioButtons.setValue(filtersState.fatGroup);
    checkBoxes.setValue(filtersState.fillings);

    refresh();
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
