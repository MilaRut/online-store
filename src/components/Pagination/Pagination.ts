import pagArrowIcon from '@/assets/pag-arrow.svg';
import { createElement } from '@/utils';

import styles from '@/components/Pagination/Pagination.module.scss';

type PaginationOptions = {
  currentPage: number;
  totalPages: number;
  onChange: (page: number) => void;
  className?: string;
};

function createArrowButton(
  direction: 'next' | 'prev',
  disabled: boolean,
  onClick: () => void,
): HTMLElement {
  const isPrev = direction === 'prev';

  const icon = createElement('img', {
    className: [styles.pagination__icon, isPrev ? styles['pagination__icon--prev'] : '']
      .filter(Boolean)
      .join(' '),
    attributes: {
      src: pagArrowIcon,
      alt: '',
      width: '16',
      height: '16',
      'aria-hidden': 'true',
    },
  });

  const button = createElement('button', {
    className: styles.pagination__button,
    attributes: {
      type: 'button',
      'aria-label': isPrev ? 'Предыдущая страница' : 'Следующая страница',
    },
    children: [icon],
  });

  button.disabled = disabled;
  button.addEventListener('click', onClick);

  return createElement('li', {
    className: styles.pagination__item,
    children: [button],
  });
}

function createPageButton(
  page: number,
  isActive: boolean,
  onClick: (page: number) => void,
): HTMLElement {
  const button = createElement('button', {
    className: [styles.pagination__button, isActive ? styles['pagination__button--active'] : '']
      .filter(Boolean)
      .join(' '),
    textContent: String(page),
    attributes: {
      type: 'button',
      'aria-label': `Страница ${page}`,
      ...(isActive ? { 'aria-current': 'page' } : {}),
    },
  });

  button.addEventListener('click', () => onClick(page));

  return createElement('li', {
    className: styles.pagination__item,
    children: [button],
  });
}

function Pagination({
  currentPage,
  totalPages,
  onChange,
  className,
}: PaginationOptions): HTMLElement {
  const nav = createElement('nav', {
    className: [styles.pagination, className].filter(Boolean).join(' '),
    attributes: {
      'aria-label': 'Пагинация каталога',
    },
  });

  if (totalPages <= 1) {
    nav.hidden = true;

    return nav;
  }

  const list = createElement('ul', {
    className: styles.pagination__list,
  });

  list.append(
    createArrowButton('prev', currentPage === 1, () => onChange(currentPage - 1)),
    ...Array.from({ length: totalPages }, (_, index) => {
      const page = index + 1;

      return createPageButton(page, page === currentPage, onChange);
    }),
    createArrowButton('next', currentPage === totalPages, () => onChange(currentPage + 1)),
  );

  nav.append(list);

  return nav;
}

export { Pagination };
export type { PaginationOptions };
