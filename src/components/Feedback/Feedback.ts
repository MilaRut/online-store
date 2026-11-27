import { Button } from '@/components/Button';
import { createElement } from '@/utils';
import { feedbackSchema } from '@/utils/feedbackSchema';

import styles from './Feedback.module.scss';

type FeedbackFieldName = 'name' | 'email' | 'message';

type FeedbackField = {
  wrapper: HTMLElement;
  input: HTMLInputElement | HTMLTextAreaElement;
  error: HTMLElement;
};

function createFeedbackField(
  label: string,
  name: FeedbackFieldName,
  placeholder: string,
  type: 'text' | 'email' | 'textarea',
): FeedbackField {
  const input: HTMLInputElement | HTMLTextAreaElement =
    type === 'textarea'
      ? createElement('textarea', {
          className: styles.feedback__input,
          attributes: {
            name,
            placeholder,
            rows: '5',
            maxlength: '1000',
            required: 'true',
            'aria-describedby': `feedback-${name}-error`,
          },
        })
      : createElement('input', {
          className: styles.feedback__input,
          attributes: {
            type,
            name,
            placeholder,
            maxlength: name === 'name' ? '60' : '254',
            autocomplete: name === 'name' ? 'name' : 'email',
            required: 'true',
            'aria-describedby': `feedback-${name}-error`,
          },
        });

  const error = createElement('span', {
    className: styles.feedback__error,
    attributes: {
      id: `feedback-${name}-error`,
      role: 'alert',
      'aria-hidden': 'true',
    },
  });

  const wrapper = createElement('label', {
    className: styles.feedback__field,
    children: [
      createElement('span', {
        className: styles.feedback__label,
        textContent: label,
      }),
      input,
      error,
    ],
  });

  return { wrapper, input, error };
}

function Feedback(): HTMLDialogElement {
  const fields: Record<FeedbackFieldName, FeedbackField> = {
    name: createFeedbackField('Имя и фамилия', 'name', 'Имя и фамилия', 'text'),
    email: createFeedbackField('Email', 'email', 'email@example.com', 'email'),
    message: createFeedbackField('Сообщение', 'message', 'В свободной форме', 'textarea'),
  };

  function setFieldError(name: FeedbackFieldName, message: string): void {
    const { input, error } = fields[name];

    error.textContent = message;
    error.style.visibility = message ? 'visible' : 'hidden';
    error.setAttribute('aria-hidden', String(!message));

    if (message) {
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.removeAttribute('aria-invalid');
    }
  }

  const fieldNames: FeedbackFieldName[] = ['name', 'email', 'message'];

  fieldNames.forEach((name) => {
    const field = fields[name];

    field.input.addEventListener('input', () => {
      if (field.input.getAttribute('aria-invalid') !== 'true') {
        return;
      }

      const result = feedbackSchema.shape[name].safeParse(field.input.value);
      setFieldError(name, result.success ? '' : result.error.issues[0].message);
    });
  });

  const form = createElement('form', {
    className: styles.feedback__form,
    attributes: {
      novalidate: 'true',
    },
    children: [
      createElement('div', {
        className: styles.feedback__fields,
        children: Object.values(fields).map(({ wrapper }) => wrapper),
      }),
      Button({
        variant: 'secondary',
        size: 'm',
        textContent: 'Отправить',
        className: styles.feedback__submit,
        type: 'submit',
      }),
    ],
  });

  const success = createElement('p', {
    className: styles.feedback__success,
    textContent: 'Ваше сообщение отправлено!',
    attributes: {
      hidden: 'true',
      role: 'status',
    },
  });

  const closeButton = Button({
    variant: 'tertiary',
    size: 's',
    textContent: '×',
    className: styles.feedback__close,
    type: 'button',
    attributes: {
      'aria-label': 'Закрыть форму',
    },
    onClick: () => dialog.close(),
  });

  const dialog = createElement('dialog', {
    className: styles.feedback__dialog,
    attributes: {
      'aria-labelledby': 'feedback-title',
    },
    children: [
      closeButton,
      createElement('h2', {
        className: styles.feedback__title,
        attributes: {
          id: 'feedback-title',
        },
        textContent: 'Мы обязательно ответим вам!',
      }),
      form,
      success,
    ],
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const result = feedbackSchema.safeParse({
      name: fields.name.input.value,
      email: fields.email.input.value,
      message: fields.message.input.value,
    });

    Object.keys(fields).forEach((name) => {
      setFieldError(name as FeedbackFieldName, '');
    });

    if (!result.success) {
      result.error.issues.forEach((issue) => {
        const name = issue.path[0] as FeedbackFieldName;

        if (name in fields) {
          setFieldError(name, issue.message);
        }
      });

      const firstInvalidField = Object.values(fields).find(
        ({ input }) => input.getAttribute('aria-invalid') === 'true',
      );

      firstInvalidField?.input.focus();
      return;
    }

    form.hidden = true;
    success.hidden = false;
  });

  dialog.addEventListener('close', () => {
    form.reset();
    form.hidden = false;
    success.hidden = true;

    Object.keys(fields).forEach((name) => {
      setFieldError(name as FeedbackFieldName, '');
    });
  });

  return dialog;
}

export { Feedback };
