import { createElement } from '@/utils';

import styles from './Select.module.scss';

type SelectOptions = {
  options: string[];
  label?: string;
  name?: string;
  id?: string;
  className?: string;
};

function Select({
  options,
  label = 'Сортировка:',
  name = 'sort',
  id = 'sort-picker',
  className,
}: SelectOptions): HTMLElement {
  const labelElement = createElement('p', {
    className: 'control-label',
    textContent: label,
  });

  const select = createElement('select', {
    className: [styles.select, className].filter(Boolean).join(' ') || undefined,
    attributes: { name, id },
    children: options.map((option) =>
      createElement('option', {
        className: styles.select__option,
        attributes: { value: option },
        textContent: option,
      }),
    ),
  });

  return createElement('div', {
    className: 'control',
    children: [labelElement, select],
  });
}

export { Select };
export type { SelectOptions };
