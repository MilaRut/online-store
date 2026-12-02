import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { createElement, setFieldError } from '@/utils';
import { emailSchema } from '@/utils/validation';

import styles from './Subscription.module.scss';

function Subscription(): HTMLElement {
  let emailInput: HTMLInputElement | null = null;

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
    onInputCreated: (element) => {
      emailInput = element;

      element.addEventListener('input', () => {
        if (element.getAttribute('aria-invalid') !== 'true') {
          return;
        }

        const result = emailSchema.safeParse(element.value);
        setError(result.success ? '' : result.error.issues[0].message);
      });
    },
  });

  const error = createElement('span', {
    className: styles.subscription__error,
    attributes: {
      id: 'subscription-email-error',
      role: 'alert',
      'aria-hidden': 'true',
    },
  });

  const field = createElement('div', {
    className: styles.subscription__field,
    children: [input, error],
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
    children: [field, button],
  });

  const success = createElement('p', {
    className: styles.subscription__success,
    textContent: 'Спасибо за подписку!',
    attributes: {
      hidden: 'true',
      role: 'status',
    },
  });

  function setError(message: string): void {
    if (!emailInput) return;

    setFieldError({ input: emailInput, error }, message);
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const result = emailSchema.safeParse(emailInput?.value ?? '');

    if (!result.success) {
      setError(result.error.issues[0].message);
      emailInput?.focus();
      return;
    }

    setError('');
    form.reset();
    form.hidden = true;
    success.hidden = false;
  });

  const content = createElement('div', {
    className: styles.subscription__content,
    children: [text, form, success],
  });

  return createElement('div', {
    className: styles.subscription,
    children: [content],
  });
}

export { Subscription };
