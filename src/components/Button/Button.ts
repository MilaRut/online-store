import { createElement } from '@/utils';

import styles from './Button.module.scss';

type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'custom';
type ButtonSize = 's' | 'm' | 'l';

type BaseOptions = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  textContent?: string;
  children?: (Node | string)[];
  attributes?: Record<string, string>;
  onClick?: (event: MouseEvent) => void;
};

type ButtonAsButtonOptions = BaseOptions & {
  as?: 'button';
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
};

type ButtonAsLinkOptions = BaseOptions & {
  as: 'a';
  href: string;
  target?: string;
  rel?: string;
};

type ButtonOptions = ButtonAsButtonOptions | ButtonAsLinkOptions;

function getClassName(variant: ButtonVariant, size: ButtonSize, className?: string): string {
  return [styles.button, styles[`button--${variant}`], styles[`button--${size}`], className]
    .filter(Boolean)
    .join(' ');
}

function Button(options: ButtonAsLinkOptions): HTMLAnchorElement;
function Button(options?: ButtonAsButtonOptions): HTMLButtonElement;
function Button(options: ButtonOptions = {}): HTMLButtonElement | HTMLAnchorElement {
  const className = getClassName(
    options.variant ?? 'primary',
    options.size ?? 'm',
    options.className,
  );

  if (options.as === 'a') {
    const link = createElement('a', {
      className,
      textContent: options.textContent,
      children: options.children,
      attributes: {
        ...options.attributes,
        href: options.href,
        ...(options.target ? { target: options.target } : {}),
        ...(options.rel ? { rel: options.rel } : {}),
      },
    });

    if (options.onClick) {
      link.addEventListener('click', options.onClick);
    }

    return link;
  }

  const button = createElement('button', {
    className,
    textContent: options.textContent,
    children: options.children,
    attributes: options.attributes,
  });

  button.type = options.type ?? 'button';
  button.disabled = options.disabled ?? false;

  if (options.onClick) {
    button.addEventListener('click', options.onClick);
  }

  return button;
}

export { Button };
export type { ButtonOptions, ButtonVariant, ButtonSize };
