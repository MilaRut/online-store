import { Button } from '@/components/Button';
import { FormField, type FormFieldElements } from '@/components/FormField';
import { createElement, setFieldError } from '@/utils';
import { feedbackSchema } from '@/utils/validation';

import styles from './Feedback.module.scss';

type FeedbackFieldName = 'name' | 'email' | 'message';

function Feedback(): HTMLDialogElement {
  const fields: Record<FeedbackFieldName, FormFieldElements> = {
    name: FormField({
      label: 'Имя и фамилия',
      name: 'name',
      type: 'text',
      placeholder: 'Имя и фамилия',
      wrapperClassName: styles.feedback__field,
      labelClassName: styles.feedback__label,
      inputClassName: styles.feedback__input,
      errorClassName: styles.feedback__error,
      idPrefix: 'feedback',
      attributes: {
        maxlength: '60',
        autocomplete: 'name',
      },
    }),

    email: FormField({
      label: 'Email',
      name: 'email',
      type: 'email',
      placeholder: 'email@example.com',
      wrapperClassName: styles.feedback__field,
      labelClassName: styles.feedback__label,
      inputClassName: styles.feedback__input,
      errorClassName: styles.feedback__error,
      idPrefix: 'feedback',
      attributes: {
        maxlength: '254',
        autocomplete: 'email',
      },
    }),

    message: FormField({
      label: 'Сообщение',
      name: 'message',
      type: 'textarea',
      placeholder: 'В свободной форме',
      wrapperClassName: styles.feedback__field,
      labelClassName: styles.feedback__label,
      inputClassName: styles.feedback__input,
      errorClassName: styles.feedback__error,
      idPrefix: 'feedback',
      attributes: {
        maxlength: '1000',
      },
    }),
  };

  const fieldNames: FeedbackFieldName[] = ['name', 'email', 'message'];

  fieldNames.forEach((name) => {
    const field = fields[name];

    field.input.addEventListener('input', () => {
      if (field.input.getAttribute('aria-invalid') !== 'true') {
        return;
      }

      const result = feedbackSchema.shape[name].safeParse(field.input.value);
      setFieldError(field, result.success ? '' : result.error.issues[0].message);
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

    fieldNames.forEach((name) => {
      setFieldError(fields[name], '');
    });

    if (!result.success) {
      result.error.issues.forEach((issue) => {
        const name = fieldNames.find((fieldName) => fieldName === issue.path[0]);

        if (name) {
          setFieldError(fields[name], issue.message);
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

    fieldNames.forEach((name) => {
      setFieldError(fields[name], '');
    });
  });

  return dialog;
}

export { Feedback };
