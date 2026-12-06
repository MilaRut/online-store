import { createElement } from '@/utils';

type FormFieldOptions = {
  label: string;
  name: string;
  type: 'text' | 'email' | 'tel' | 'date' | 'textarea';
  placeholder?: string;
  wrapperClassName: string;
  labelClassName?: string;
  inputClassName: string;
  errorClassName: string;
  idPrefix: string;
  attributes?: Record<string, string>;
  rows?: number;
};

type FormFieldElements = {
  wrapper: HTMLElement;
  input: HTMLInputElement | HTMLTextAreaElement;
  error: HTMLElement;
};

function FormField({
  label,
  name,
  type,
  placeholder = '',
  wrapperClassName,
  labelClassName,
  inputClassName,
  errorClassName,
  idPrefix,
  attributes = {},
  rows = 5,
}: FormFieldOptions): FormFieldElements {
  const errorId = `${idPrefix}-${name}-error`;

  const inputAttributes = {
    name,
    placeholder,
    'aria-describedby': errorId,
    ...attributes,
  };

  const input: HTMLInputElement | HTMLTextAreaElement =
    type === 'textarea'
      ? createElement('textarea', {
          className: inputClassName,
          attributes: {
            ...inputAttributes,
            rows: String(rows),
          },
        })
      : createElement('input', {
          className: inputClassName,
          attributes: {
            ...inputAttributes,
            type,
          },
        });

  const error = createElement('span', {
    className: errorClassName,
    attributes: {
      id: errorId,
      role: 'alert',
      'aria-hidden': 'true',
    },
  });

  const labelElement = createElement('span', {
    className: labelClassName,
    textContent: label,
  });

  const wrapper = createElement('label', {
    className: wrapperClassName,
    children: [labelElement, input, error],
  });

  return {
    wrapper,
    input,
    error,
  };
}

export { FormField, type FormFieldOptions, type FormFieldElements };
