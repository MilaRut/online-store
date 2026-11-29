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

type FieldsetElement = HTMLFieldSetElement & {
  getValue(): string | string[] | null;
  setValue(value: string | string[] | null): void;
};

function Fieldset(options: FieldsetOptions): FieldsetElement {
  const { type, legend, name, items, className, itemClassName } = options;

  const inputs: HTMLInputElement[] = [];

  const legendEl = createElement('legend', {
    className: 'control-label',
    textContent: legend,
  });

  const list = createElement('div', {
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
        onInputCreated: (input) => {
          inputs.push(input);
        },
      }),
    ),
  });

  const root: FieldsetElement = Object.assign(
    createElement('fieldset', {
      className: [styles.fieldset, className].filter(Boolean).join(' '),
      children: [legendEl, list],
    }),
    {
      getValue(): string | string[] | null {
        if (type === 'radio') {
          const checked = inputs.find((input) => input.checked);
          return checked ? checked.value : null;
        }

        return inputs.filter((input) => input.checked).map((input) => input.value);
      },

      setValue(value: string | string[] | null): void {
        if (type === 'radio') {
          const target = typeof value === 'string' ? value : null;

          inputs.forEach((input) => {
            input.checked = input.value === target;
          });

          return;
        }

        const targets = Array.isArray(value) ? value : [];

        inputs.forEach((input) => {
          input.checked = targets.includes(input.value);
        });
      },
    },
  );

  return root;
}

export { Fieldset };
export type { FieldsetOptions, FieldsetItem, FieldsetElement };
