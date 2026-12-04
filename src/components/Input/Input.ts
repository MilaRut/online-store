import { createElement } from '@/utils';

import styles from './Input.module.scss';

type InputTypes = 'range' | 'radio' | 'checkbox' | 'number' | 'text' | 'date' | 'tel' | 'email';

type InputEvents = Partial<{
  input: (e: Event) => void;
  change: (e: Event) => void;
  focus: (e: FocusEvent) => void;
  blur: (e: FocusEvent) => void;
  click: (e: MouseEvent) => void;
}>;

type InputOptions = {
  type?: InputTypes;
  value?: string;
  textContent?: string;
  attributes?: Record<string, string>;
  className?: string;
  events?: InputEvents;
  onInputCreated?: (input: HTMLInputElement) => void;
};

function Input(options: InputOptions = {}): HTMLElement {
  const type = options.type ?? 'text';

  const input = createElement('input', {
    className: options.className,
    attributes: options.attributes,
  });

  input.type = type;

  if (options.value !== undefined) {
    input.value = options.value;
  }

  options.onInputCreated?.(input);

  const events = options.events;

  if (events?.input) input.addEventListener('input', events.input);
  if (events?.change) input.addEventListener('change', events.change);
  if (events?.focus) input.addEventListener('focus', events.focus);
  if (events?.blur) input.addEventListener('blur', events.blur);
  if (events?.click) input.addEventListener('click', events.click);

  const children: (Node | string)[] = [input];

  if (type === 'radio' || type === 'checkbox') {
    children.push(
      createElement('span', {
        className: styles.input__text,
        textContent: options.textContent,
      }),
    );
  }

  return createElement('label', {
    className: styles.label,
    children,
  });
}

export { Input, type InputOptions, type InputTypes, type InputEvents };
