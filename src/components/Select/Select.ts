import { createElement } from '@/utils';

import styles from './Select.module.scss';

type SelectOptions = {
  options: string[];
  label?: string;
  name?: string;
  id?: string;
  className?: string;
};

type SelectElement = HTMLElement & {
  getValue(): string;
  setValue(value: string): void;
};

function Select({
  options,
  label = 'Сортировка:',
  name = 'sort',
  id = 'sort-picker',
  className,
}: SelectOptions): SelectElement {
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
  }) as HTMLSelectElement;

  const root: SelectElement = Object.assign(
    createElement('div', {
      className: 'control',
      children: [labelElement, select],
    }),
    {
      getValue: () => select.value,
      setValue: (value: string) => {
        if (options.includes(value)) {
          select.value = value;
        }
      },
    },
  );

  return root;
}

export { Select };
export type { SelectOptions, SelectElement };
