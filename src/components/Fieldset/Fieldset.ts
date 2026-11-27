import { createElement } from '@/utils';

import styles from './Fieldset.module.scss';

import { Input } from '../Input';
import type { InputEvents } from '../Input';

type FieldsetItem = {
  textContent: string;
  value?: string;
  attributes?: Record<string, string>;
  className?: string;
  events?: InputEvents;
};

type FieldsetOptions = {
  type: 'radio' | 'checkbox';
  legend: string;
  name: string;
  items: FieldsetItem[];
  className?: string;
  itemClassName?: string;
};

function Fieldset(options: FieldsetOptions): HTMLElement {
  const { type, legend, name, items, className, itemClassName } = options;

  const legendEl = createElement('p', {
    className: 'control-label',
    textContent: legend,
  });

  const list = createElement('fieldset', {
    className: styles.fieldset__list,
    children: items.map((item) =>
      Input({
        type,
        textContent: item.textContent,
        value: item.value,
        className: [itemClassName, item.className].filter(Boolean).join(' ') || undefined,
        attributes: {
          name,
          ...item.attributes,
        },
        events: item.events,
      }),
    ),
  });

  return createElement('div', {
    className: [styles.fieldset, className].filter(Boolean).join(' '),
    children: [legendEl, list],
  });
}

export { Fieldset };
export type { FieldsetOptions, FieldsetItem };
