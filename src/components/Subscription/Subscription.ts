import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { createElement } from '@/utils';

import styles from './Subscription.module.scss';

function Subscription(): HTMLElement {
  const text = createElement('p', {
    className: styles.subscription__text,
    textContent:
      'Подпишитесь на нашу сладкую рассылку и будьте всегда в курсе всего самого вкусного, что у нас происходит. Обещаем не спамить и не слать всякой ненужной ерунды. Честно =)',
  });

  const input = Input({
    type: 'email',
    className: styles.subscription__input,
    attributes: {
      id: 'subscription-email',
      name: 'email',
      placeholder: 'email@example.com',
      autocomplete: 'email',
      maxlength: '254',
      required: 'true',
      'aria-describedby': 'subscription-email-error',
    },
  });

  const button = Button({
    type: 'submit',
    variant: 'secondary',
    size: 'm',
    textContent: 'Отправить',
  });

  const form = createElement('form', {
    className: styles.subscription__form,
    attributes: {
      novalidate: 'true',
    },
    children: [input, button],
  });

  const content = createElement('div', {
    className: styles.subscription__content,
    children: [text, form],
  });

  return createElement('div', {
    className: styles.subscription,
    children: [content],
  });
}

export { Subscription };
