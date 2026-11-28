import { createElement } from '@/utils';

import styles from './EmptyState.module.scss';

type EmptyStateOptions = {
  className?: string;
  title: string;
  description?: string;
  action?: HTMLElement;
};

function EmptyState({ title, description, action, className }: EmptyStateOptions): HTMLElement {
  const titleEl = createElement('p', {
    className: styles.emptyState__title,
    textContent: title,
  });

  const children: (Node | string)[] = [titleEl];

  if (description) {
    children.push(
      createElement('p', {
        className: styles.emptyState__description,
        textContent: description,
      }),
    );
  }

  if (action) {
    children.push(action);
  }

  return createElement('div', {
    className: [styles.emptyState, className].filter(Boolean).join(' '),

    children,
  });
}

export { EmptyState };
export type { EmptyStateOptions };
