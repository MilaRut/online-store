import { Button } from '@/components/Button';
import { clearCart } from '@/components/Cart/cartStore';
import { FormField, type FormFieldElements } from '@/components/FormField';
import {
  applyFieldErrors,
  clearFieldErrors,
  createElement,
  formatPhone,
  getTodayISO,
  setFieldError,
} from '@/utils';
import { checkoutSchema } from '@/utils/validation';

import styles from './Checkout.module.scss';

type OrderSnapshot = {
  items: {
    id: string;
    name: string;
    image: string;
    price: number;
    quantity: number;
    total: number;
  }[];

  gifts: {
    id: string;
    name: string;
    description: string;
    image: string;
  }[];

  promoCode: string;
  discountPercent: number;
  subtotal: number;
  discountAmount: number;
  total: number;
  totalWeight: number;
};

type CheckoutElements = {
  element: HTMLDialogElement;
  successElement: HTMLDialogElement;
  open: () => void;
  close: () => void;
  setOrderSnapshot: (snapshot: OrderSnapshot) => void;
};

type CheckoutFieldName = 'name' | 'phone' | 'address' | 'date' | 'comment';

const currencyFormatter = new Intl.NumberFormat('ru-RU', {
  maximumFractionDigits: 2,
});

function formatMoney(value: number): string {
  return `${currencyFormatter.format(value)} ₽`;
}

function formatWeight(value: number): string {
  return `${currencyFormatter.format(value)} кг`;
}

function Checkout(): CheckoutElements {
  const mobileMedia = window.matchMedia('(max-width: 767px)');
  let orderDetails: HTMLDetailsElement | null = null;

  const nameField = FormField({
    label: 'Имя и фамилия',
    name: 'name',
    type: 'text',
    placeholder: 'Например, Иванова Анна',
    wrapperClassName: styles.checkout__field,
    inputClassName: styles.checkout__input,
    errorClassName: styles.checkout__error,
    idPrefix: 'checkout',
    attributes: {
      maxlength: '60',
      autocomplete: 'name',
    },
  });

  const phoneField = FormField({
    label: 'Телефон',
    name: 'phone',
    type: 'tel',
    placeholder: '+7 900 000-00-00',
    wrapperClassName: styles.checkout__field,
    inputClassName: styles.checkout__input,
    errorClassName: styles.checkout__error,
    idPrefix: 'checkout',
    attributes: {
      inputmode: 'numeric',
      maxlength: '16',
      autocomplete: 'tel',
    },
  });

  const addressField = FormField({
    label: 'Адрес доставки',
    name: 'address',
    type: 'text',
    placeholder: 'Улица, дом, квартира',
    wrapperClassName: styles.checkout__field,
    inputClassName: styles.checkout__input,
    errorClassName: styles.checkout__error,
    idPrefix: 'checkout',
    attributes: {
      maxlength: '200',
      autocomplete: 'street-address',
    },
  });

  const dateField = FormField({
    label: 'Дата доставки',
    name: 'date',
    type: 'date',
    wrapperClassName: styles.checkout__field,
    inputClassName: styles.checkout__input,
    errorClassName: styles.checkout__error,
    idPrefix: 'checkout',
    attributes: {
      min: getTodayISO(),
      max: '9999-12-31',
    },
  });

  const commentField = FormField({
    label: 'Комментарий к заказу',
    name: 'comment',
    type: 'textarea',
    placeholder: 'Например, домофон не работает, позвоните',
    wrapperClassName: styles.checkout__field,
    inputClassName: styles.checkout__input,
    errorClassName: styles.checkout__error,
    idPrefix: 'checkout',
    attributes: {
      maxlength: '500',
    },
    rows: 3,
  });

  const fields: Record<CheckoutFieldName, FormFieldElements> = {
    name: nameField,
    phone: phoneField,
    address: addressField,
    date: dateField,
    comment: commentField,
  };

  const fieldNames: CheckoutFieldName[] = ['name', 'phone', 'address', 'date', 'comment'];

  let isSubmitted = false;
  let orderSnapshot: OrderSnapshot | null = null;

  function createOrderItems(snapshot: OrderSnapshot): HTMLElement {
    const items = snapshot.items.map((item) => {
      const image = createElement('img', {
        className: styles.checkout__itemImage,
        attributes: {
          src: item.image,
          alt: item.name,
          loading: 'lazy',
        },
      });

      const name = createElement('p', {
        className: styles.checkout__itemName,
        textContent: item.name,
      });

      const quantity = createElement('p', {
        className: styles.checkout__itemInfo,
        textContent: `${formatMoney(item.price)} × ${formatWeight(item.quantity)}`,
      });

      const info = createElement('div', {
        className: styles.checkout__itemDetails,
        children: [name, quantity],
      });

      const total = createElement('p', {
        className: styles.checkout__itemTotal,
        textContent: formatMoney(item.total),
      });

      return createElement('li', {
        className: styles.checkout__item,
        children: [image, info, total],
      });
    });

    return createElement('ul', {
      className: styles.checkout__items,
      children: items,
    });
  }

  function createOrderGifts(snapshot: OrderSnapshot): HTMLElement | null {
    if (snapshot.gifts.length === 0) {
      return null;
    }

    const title = createElement('h4', {
      className: styles.checkout__sectionTitle,
      textContent: 'Подарки к заказу',
    });

    const gifts = snapshot.gifts.map((gift) => {
      const image = createElement('img', {
        className: styles.checkout__giftImage,
        attributes: {
          src: gift.image,
          alt: gift.name,
          loading: 'lazy',
        },
      });

      const name = createElement('p', {
        className: styles.checkout__giftName,
        textContent: gift.name,
      });

      const description = createElement('p', {
        className: styles.checkout__giftDescription,
        textContent: gift.description,
      });

      const info = createElement('div', {
        className: styles.checkout__giftDetails,
        children: [name, description],
      });

      const label = createElement('span', {
        className: styles.checkout__giftLabel,
        textContent: 'В подарок',
      });

      return createElement('li', {
        className: styles.checkout__gift,
        children: [image, info, label],
      });
    });

    const list = createElement('ul', {
      className: styles.checkout__gifts,
      children: gifts,
    });

    return createElement('section', {
      className: styles.checkout__giftSection,
      children: [title, list],
    });
  }

  function createOrderTotals(snapshot: OrderSnapshot): HTMLElement {
    const totalRows: HTMLElement[] = [];

    if (snapshot.discountAmount > 0) {
      totalRows.push(
        createElement('div', {
          className: styles.checkout__totalRow,
          children: [
            createElement('span', {
              textContent: `Скидка${snapshot.promoCode ? ` (${snapshot.promoCode})` : ''}`,
            }),
            createElement('span', {
              className: styles.checkout__discount,
              textContent: `−${formatMoney(snapshot.discountAmount)}`,
            }),
          ],
        }),
      );
    }

    const total = createElement('div', {
      className: `${styles.checkout__totalRow} ${styles.checkout__totalRowFinal}`,
      children: [
        createElement('span', {
          textContent: 'Итого',
        }),
        createElement('strong', {
          textContent: formatMoney(snapshot.total),
        }),
      ],
    });

    totalRows.push(total);

    const weight = createElement('div', {
      className: styles.checkout__weight,
      textContent: `Общий вес заказа: ${formatWeight(snapshot.totalWeight)}`,
    });

    const delivery = createElement('p', {
      className: styles.checkout__deliveryNote,
      textContent: 'Стоимость доставки уточняется менеджером при подтверждении заказа по телефону',
    });

    return createElement('div', {
      className: styles.checkout__totals,
      children: [...totalRows, weight, delivery],
    });
  }

  function createOrderSummary(snapshot: OrderSnapshot): HTMLElement {
    const title = createElement('h3', {
      className: styles.checkout__orderTitle,
      textContent: 'Ваш заказ',
    });

    const items = createOrderItems(snapshot);
    const gifts = createOrderGifts(snapshot);
    const totals = createOrderTotals(snapshot);

    const bodyChildren = [items];

    if (gifts) {
      bodyChildren.push(gifts);
    }

    const bodyContent = createElement('div', {
      className: styles.checkout__orderBodyContent,
      children: bodyChildren,
    });

    const body = createElement('div', {
      className: styles.checkout__orderBody,
      children: [bodyContent],
    });

    const details = createElement('details', {
      className: styles.checkout__orderDetails,
      children: [
        createElement('summary', {
          className: styles.checkout__orderSummary,
          textContent: 'Состав заказа',
        }),
        body,
      ],
    });

    details.open = !mobileMedia.matches;
    orderDetails = details;

    return createElement('section', {
      className: styles.checkout__order,
      children: [title, details, totals],
    });
  }

  const orderContainer = createElement('div', {
    className: styles.checkout__orderContainer,
  });

  function setOrderSnapshot(snapshot: OrderSnapshot): void {
    orderSnapshot = snapshot;
    orderContainer.replaceChildren(createOrderSummary(snapshot));
  }

  mobileMedia.addEventListener('change', () => {
    if (orderDetails) {
      orderDetails.open = !mobileMedia.matches;
    }
  });

  phoneField.input.addEventListener('input', () => {
    phoneField.input.value = formatPhone(phoneField.input.value);
  });

  fieldNames.forEach((name) => {
    const field = fields[name];

    field.input.addEventListener('input', () => {
      if (!isSubmitted) {
        return;
      }

      const result = checkoutSchema.shape[name].safeParse(field.input.value);

      setFieldError(field, result.success ? '' : result.error.issues[0].message);
    });
  });

  const form = createElement('form', {
    className: styles.checkout__form,
    attributes: {
      novalidate: 'true',
    },
    children: [
      createElement('div', {
        className: styles.checkout__layout,
        children: [
          createElement('div', {
            className: styles.checkout__fields,
            children: [
              nameField.wrapper,
              phoneField.wrapper,
              addressField.wrapper,
              dateField.wrapper,
              commentField.wrapper,
            ],
          }),
          orderContainer,
        ],
      }),
      Button({
        className: styles.checkout__submit,
        variant: 'secondary',
        size: 'm',
        textContent: 'Подтвердить заказ',
        type: 'submit',
      }),
    ],
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    isSubmitted = true;

    if (!orderSnapshot) {
      return;
    }

    const result = checkoutSchema.safeParse({
      name: nameField.input.value,
      phone: phoneField.input.value,
      address: addressField.input.value,
      date: dateField.input.value,
      comment: commentField.input.value,
    });

    if (!result.success) {
      applyFieldErrors(fields, fieldNames, result.error.issues);
      return;
    }

    clearFieldErrors(fields, fieldNames);
    clearCart();
    close();
    successElement.showModal();
  });

  const closeButton = Button({
    className: styles.checkout__close,
    variant: 'custom',
    size: 's',
    attributes: {
      'aria-label': 'Закрыть оформление заказа',
    },
  });

  const title = createElement('h2', {
    className: styles.checkout__title,
    attributes: {
      id: 'checkout-title',
    },
    textContent: 'Оформление заказа',
  });

  const description = createElement('p', {
    className: styles.checkout__description,
    textContent: 'Заполните данные для доставки.',
  });

  const content = createElement('div', {
    className: styles.checkout__content,
    children: [title, description, form],
  });

  const element = createElement('dialog', {
    className: styles.checkout,
    attributes: {
      'aria-labelledby': 'checkout-title',
    },
    children: [closeButton, content],
  });

  const successTitle = createElement('h2', {
    className: styles.checkout__successTitle,
    textContent: 'Оформление заказа',
  });

  const successText = createElement('p', {
    className: styles.checkout__successDescription,
    textContent:
      'Ваш заказ успешно оформлен! Ожидайте звонка менеджера для подтверждения заказа и уточнения деталей доставки.',
  });

  const successCloseButton = Button({
    variant: 'secondary',
    size: 'm',
    textContent: 'Закрыть',
    className: styles.checkout__successButton,
    onClick: () => successElement.close(),
  });

  const successElement = createElement('dialog', {
    className: styles.checkout__success,
    attributes: {
      'aria-labelledby': 'checkout-success-title',
    },
    children: [
      createElement('h2', {
        className: styles.checkout__successTitle,
        attributes: {
          id: 'checkout-success-title',
        },
        textContent: successTitle.textContent,
      }),
      successText,
      successCloseButton,
    ],
  });

  successElement.addEventListener('click', (event) => {
    if (event.target === successElement) {
      successElement.close();
    }
  });

  function open(): void {
    if (!element.open) {
      element.showModal();
    }
  }

  function close(): void {
    if (element.open) {
      element.close();
    }
  }

  closeButton.addEventListener('click', close);

  element.addEventListener('click', (event) => {
    if (event.target === element) {
      close();
    }
  });

  dateField.input.addEventListener('focus', () => {
    if (dateField.input instanceof HTMLInputElement) {
      dateField.input.min = getTodayISO();
    }
  });

  return {
    element,
    successElement,
    open,
    close,
    setOrderSnapshot,
  };
}

export { Checkout, type CheckoutElements, type OrderSnapshot };
