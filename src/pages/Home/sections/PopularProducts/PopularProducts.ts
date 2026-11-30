import { Product } from '@/components/Product';
import { ProductDialog } from '@/components/ProductDialog';
import catalog from '@/data/catalog.json';
import type { ProductData } from '@/types';
import { createElement, getPopularProducts } from '@/utils';

import styles from './PopularProducts.module.scss';

const products = catalog.products as ProductData[];

function PopularProducts(): HTMLElement {
  const popularProducts = getPopularProducts(products);
  const productDialog = ProductDialog();

  const title = createElement('h2', {
    className: styles.popularProducts__title,
    textContent: 'Попробуйте самые популярные вкусы нашего мороженого',
  });

  const list = createElement('div', {
    className: styles.popularProducts__list,
    children: popularProducts.map((product) =>
      Product({
        data: product,
        onOpen: productDialog.showProduct,
      }),
    ),
  });

  return createElement('section', {
    className: styles.popularProducts,
    children: [title, list, productDialog],
  });
}

export { PopularProducts };
