import { Button } from '@/components/Button';
import { createElement } from '@/utils';
import { getTodayISO } from '@/utils/date';
import { deliverySchema } from '@/utils/deliverySchema';

import styles from './Delivery.module.scss';

type DeliveryField = {
  wrapper: HTMLElement;
  input: HTMLInputElement;
  error: HTMLElement;
};

type FieldName = 'date' | 'phone' | 'address';

function formatPhone(value: string): string {
  const hasCountryCode = value.trim().startsWith('+7');

  let digits = value.replace(/\D/g, '');

  if (hasCountryCode) {
    digits = digits.slice(1);
  } else if (digits.length === 11 && /^[78]/.test(digits)) {
    digits = digits.slice(1);
  }

  digits = digits.slice(0, 10);

  let result = '+7';

  if (digits.length > 0) {
    result += ` ${digits.slice(0, 3)}`;
  }

  if (digits.length > 3) {
    result += ` ${digits.slice(3, 6)}`;
  }

  if (digits.length > 6) {
    result += `-${digits.slice(6, 8)}`;
  }

  if (digits.length > 8) {
    result += `-${digits.slice(8, 10)}`;
  }

  return result;
}

function createField(
  label: string,
  name: FieldName,
  placeholder: string,
  type: 'date' | 'tel' | 'text',
  className = '',
): DeliveryField {
  const input = createElement('input', {
    className: styles.delivery__input,
    attributes: {
      type,
      name,
      placeholder,
      required: 'true',
      ...(name === 'date'
        ? {
            min: getTodayISO(),
            max: '9999-12-31',
          }
        : {}),
      ...(name === 'phone' ? { inputmode: 'numeric', maxlength: '16' } : {}),
      ...(name === 'address' ? { maxlength: '200' } : {}),
      autocomplete: name === 'phone' ? 'tel' : name === 'address' ? 'street-address' : 'off',
      'aria-describedby': `delivery-${name}-error`,
    },
  });

  const error = createElement('span', {
    className: styles.delivery__error,
    attributes: {
      id: `delivery-${name}-error`,
      role: 'alert',
      'aria-hidden': 'true',
    },
  });

  const wrapper = createElement('label', {
    className: [styles.delivery__field, className].filter(Boolean).join(' '),
    children: [
      createElement('span', {
        textContent: label,
      }),
      input,
      error,
    ],
  });

  return { wrapper, input, error };
}

function Delivery(): HTMLElement {
  const dateField = createField('Дата', 'date', '', 'date', styles.delivery__field_date);

  const phoneField = createField('Телефон', 'phone', '+7 800 999-00-00', 'tel');

  const addressField = createField(
    'Адрес',
    'address',
    'ул. Большая Конюшенная, 19/8',
    'text',
    styles.delivery__field_address,
  );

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

  const fields: Record<FieldName, DeliveryField> = {
    date: dateField,
    phone: phoneField,
    address: addressField,
  };

  function setFieldError(name: FieldName, message: string): void {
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

  function validateField(name: FieldName): boolean {
    const result = deliverySchema.shape[name].safeParse(fields[name].input.value);

    setFieldError(name, result.success ? '' : result.error.issues[0].message);

    return result.success;
  }

  dateField.input.addEventListener('input', () => {
    if (dateField.input.getAttribute('aria-invalid') !== 'true') {
      return;
    }

    validateField('date');
  });

  dateField.input.addEventListener('focus', () => {
    dateField.input.min = getTodayISO();
    dateField.input.max = '9999-12-31';
  });

  phoneField.input.addEventListener('input', () => {
    phoneField.input.value = formatPhone(phoneField.input.value);
    setFieldError('phone', '');
  });

  addressField.input.addEventListener('input', () => {
    setFieldError('address', '');
  });

  Object.entries(fields).forEach(([name, field]) => {
    field.input.addEventListener('blur', () => {
      validateField(name as FieldName);
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const result = deliverySchema.safeParse({
      date: dateField.input.value,
      phone: phoneField.input.value,
      address: addressField.input.value,
    });

    if (!result.success) {
      Object.keys(fields).forEach((name) => {
        setFieldError(name as FieldName, '');
      });

      result.error.issues.forEach((issue) => {
        const name = issue.path[0] as FieldName;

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
