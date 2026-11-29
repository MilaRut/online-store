import { createElement } from '@/utils';

import styles from './Dialog.module.scss';

import { Button } from '../Button';

type DialogOptions = {
  className?: string;
  contentClassName?: string;
  children: (Node | string)[];
  closeOnBackdrop?: boolean;
  onClose?: () => void;
  attributes?: Record<string, string>;
};

function Dialog({
  className,
  contentClassName,
  children,
  closeOnBackdrop = true,
  onClose,
  attributes,
}: DialogOptions): HTMLDialogElement {
  const content = createElement('div', {
    className: [styles.dialog__content, contentClassName].filter(Boolean).join(' '),
    children: [...children],
  });

  const closeBtn = Button({
    variant: 'custom',
    size: 's',
    className: styles.dialog__close,
    onClick: () => dialog.close(),
  });

  content.append(closeBtn);

  const dialog = createElement('dialog', {
    className: [styles.dialog, className].filter(Boolean).join(' '),
    attributes,
    children: [content],
  });

  if (closeOnBackdrop) {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) {
        dialog.close();
      }
    });
  }

  if (onClose) {
    dialog.addEventListener('close', onClose);
  }

  return dialog;
}

export { Dialog };
export type { DialogOptions };
