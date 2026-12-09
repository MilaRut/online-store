import { createElement } from '@/utils';

import styles from './RemoveButton.module.scss';

import { Icon } from '../Icon';

type RemoveButtonOptions = {
  label: string;
  className?: string;
  onClick: () => void;
};

function RemoveButton({ label, className, onClick }: RemoveButtonOptions): HTMLButtonElement {
  const button = createElement('button', {
    className: [styles.removeButton, className].filter(Boolean).join(' '),
    attributes: {
      type: 'button',
      'aria-label': label,
    },
    children: [Icon({ name: 'delete' })],
  });

  button.addEventListener('click', onClick);

  return button;
}

export { RemoveButton };
export type { RemoveButtonOptions };
