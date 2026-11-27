import { Button } from '@/components/Button';
import { Feedback } from '@/components/Feedback';
import { createElement } from '@/utils';

import styles from './Contacts.module.scss';

function Contacts(): HTMLElement {
  const feedback = Feedback();

  const content = createElement('div', {
    className: styles.contacts__content,
    children: [
      createElement('div', {
        className: styles.contacts__address,
        children: [
          createElement('p', {
            className: styles.contacts__label,
            textContent: 'Адрес главного офиса и офлайн-магазина:',
          }),
          createElement('p', {
            className: styles.contacts__value,
            children: ['наб. реки Карповки,', createElement('br'), '5 лит П, Санкт-Петербург'],
          }),
        ],
      }),

      createElement('div', {
        className: styles.contacts__phone,
        children: [
          createElement('p', {
            className: styles.contacts__label,
            textContent: 'Для заказов по телефону:',
          }),
          createElement('a', {
            className: styles.contacts__value,
            textContent: '+7 (812) 812-12-12',
            attributes: {
              href: 'tel:+78128121212',
            },
          }),
          createElement('p', {
            className: styles.contacts__note,
            textContent: '(с 10 до 20 ежедневно)',
          }),
        ],
      }),
      Button({
        variant: 'secondary',
        size: 'm',
        textContent: 'Форма обратной связи',
        onClick: () => feedback.showModal(),
      }),
    ],
  });

  const background = createElement('div', {
    className: styles.contacts__background,
    children: [content],
  });

  return createElement('section', {
    className: styles.contacts,
    children: [background, feedback],
  });
}

export { Contacts };
