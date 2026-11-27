import { createElement } from '@/utils';

import styles from './Select.module.scss';

function Select(): HTMLElement {
  const label = createElement('p', {
    className: 'control-label',
    textContent: 'Сортировка:',
  });

  const selectOptionsData = [
    {
      label: 'по популярности',
      value: 'rating',
    },
    {
      label: 'сначала дешевые',
      value: 'asc',
    },
    {
      label: 'сначала дорогие',
      value: 'desc',
    },
  ];

  const select = createElement('select', {
    className: styles.select,
    attributes: {
      name: 'role',
      id: 'role-picker',
    },
    children: selectOptionsData.map((item) =>
      createElement('option', {
        className: styles.select__option,
        attributes: {
          value: item.value,
        },
        textContent: item.label,
      }),
    ),
  });

  return createElement('div', {
    className: 'control',
    children: [label, select],
  });
}

export { Select };
