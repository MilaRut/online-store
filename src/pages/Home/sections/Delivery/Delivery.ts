import { Button } from '@/components/Button';
import { FormField, type FormFieldElements } from '@/components/FormField';
import { createElement, formatPhone, getTodayISO, setFieldError } from '@/utils';
import { deliverySchema } from '@/utils/validation';

import styles from './Delivery.module.scss';

type DeliveryFieldName = 'date' | 'phone' | 'address';

function Delivery(): HTMLElement {
  const dateField = FormField({
    label: 'Дата',
    name: 'date',
    type: 'date',
    wrapperClassName: `${styles.delivery__field} ${styles.delivery__field_date}`,
    inputClassName: styles.delivery__input,
    errorClassName: styles.delivery__error,
    idPrefix: 'delivery',
    attributes: {
      min: getTodayISO(),
      max: '9999-12-31',
    },
  });

  const phoneField = FormField({
    label: 'Телефон',
    name: 'phone',
    type: 'tel',
    placeholder: '+7 800 999-00-00',
    wrapperClassName: styles.delivery__field,
    inputClassName: styles.delivery__input,
    errorClassName: styles.delivery__error,
    idPrefix: 'delivery',
    attributes: {
      inputmode: 'numeric',
      maxlength: '16',
      autocomplete: 'tel',
    },
  });

  const addressField = FormField({
    label: 'Адрес',
    name: 'address',
    type: 'text',
    placeholder: 'ул. Большая Конюшенная, 19/8',
    wrapperClassName: `${styles.delivery__field} ${styles.delivery__field_address}`,
    inputClassName: styles.delivery__input,
    errorClassName: styles.delivery__error,
    idPrefix: 'delivery',
    attributes: {
      maxlength: '200',
      autocomplete: 'street-address',
    },
  });

  const description = createElement('div', {
    className: styles.delivery__description,
    children: [
      createElement('h2', {
        className: styles.delivery__title,
        textContent: 'Доставка любимого мороженого на дом',
      }),
      createElement('p', {
        className: styles.delivery__text,
        textContent:
          'Хочется полакомиться любимым десертом, но нет времени съездить в магазин? Закажите доставку мороженого на дом, и курьер привезёт ваш заказ в течение часа!',
      }),
    ],
  });

  const form = createElement('form', {
    className: styles.delivery__form,
    attributes: {
      novalidate: 'true',
    },
    children: [
      createElement('p', {
        className: styles.delivery__formText,
        textContent:
          'Укажите адрес и дату доставки, и мы свяжемся с вами, чтобы подтвердить заказ.',
      }),
      createElement('div', {
        className: styles.delivery__fields,
        children: [dateField.wrapper, phoneField.wrapper, addressField.wrapper],
      }),
      Button({
        variant: 'secondary',
        size: 'm',
        textContent: 'Отправить',
        className: styles.delivery__button,
        type: 'submit',
      }),
    ],
  });

  const modal = createElement('dialog', {
    className: styles.delivery__modal,
    children: [
      createElement('p', {
        className: styles.delivery__modalText,
        textContent: 'Данные получены!',
      }),
      Button({
        variant: 'secondary',
        size: 'm',
        textContent: 'Закрыть',
        className: styles.delivery__modalButton,
        onClick: () => modal.close(),
      }),
    ],
  });

  const fields: Record<DeliveryFieldName, FormFieldElements> = {
    date: dateField,
    phone: phoneField,
    address: addressField,
  };

  const fieldNames: DeliveryFieldName[] = ['date', 'phone', 'address'];

  let isSubmitted = false;

  function setError(name: DeliveryFieldName, message: string): void {
    setFieldError(fields[name], message);
  }

  function validateField(name: DeliveryFieldName): boolean {
    const result = deliverySchema.shape[name].safeParse(fields[name].input.value);

    setError(name, result.success ? '' : result.error.issues[0].message);

    return result.success;
  }

  dateField.input.addEventListener('input', () => {
    if (isSubmitted) {
      validateField('date');
    }
  });

  dateField.input.addEventListener('focus', () => {
    if (dateField.input instanceof HTMLInputElement) {
      dateField.input.min = getTodayISO();
      dateField.input.max = '9999-12-31';
    }
  });

  phoneField.input.addEventListener('input', () => {
    phoneField.input.value = formatPhone(phoneField.input.value);

    if (isSubmitted) {
      validateField('phone');
    }
  });

  addressField.input.addEventListener('input', () => {
    if (isSubmitted) {
      validateField('address');
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    isSubmitted = true;

    const result = deliverySchema.safeParse({
      date: dateField.input.value,
      phone: phoneField.input.value,
      address: addressField.input.value,
    });

    if (!result.success) {
      fieldNames.forEach((name) => {
        const issue = result.error.issues.find((item) => item.path[0] === name);

        setError(name, issue?.message ?? '');
      });

      const firstInvalidField = fieldNames.find(
        (name) => fields[name].input.getAttribute('aria-invalid') === 'true',
      );

      if (firstInvalidField) {
        fields[firstInvalidField].input.focus();
      }

      return;
    }

    modal.showModal();
  });

  const content = createElement('div', {
    className: styles.delivery__content,
    children: [description, form],
  });

  const background = createElement('div', {
    className: styles.delivery__background,
    children: [content],
  });

  return createElement('section', {
    className: styles.delivery,
    attributes: {
      id: 'delivery',
    },
    children: [background, modal],
  });
}

export { Delivery };
