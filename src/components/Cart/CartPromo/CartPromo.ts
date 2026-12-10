import { Button } from '@/components/Button';
import { PROMO_CODES } from '@/data/promocodes';
import { createElement } from '@/utils';

import styles from '../Cart.module.scss';

import { getActivePromoCode, setActivePromoCode } from '../cartStore';

type PromoCode = keyof typeof PROMO_CODES;

type CartPromoOptions = {
  onApply: () => void;
};

function isPromoCode(value: string): value is PromoCode {
  return Object.hasOwn(PROMO_CODES, value);
}

function CartPromo({ onApply }: CartPromoOptions): HTMLElement {
  const restoredPromoCode = getActivePromoCode();

  let inputValue: string = restoredPromoCode;
  let feedback = restoredPromoCode
    ? `Промокод применён. Скидка ${PROMO_CODES[restoredPromoCode].discountPercent}%`
    : '';

  const label = createElement('label', {
    className: styles.cart__promoLabel,
    textContent: 'Промокод',
    attributes: {
      for: 'cart-promo-code',
    },
  });

  const input = createElement('input', {
    className: styles.cart__promoInput,
    attributes: {
      id: 'cart-promo-code',
      type: 'text',
      placeholder: 'Введите промокод',
      value: inputValue,
      autocomplete: 'off',
      maxlength: '20',
    },
  });

  const message = createElement('p', {
    className: styles.cart__promoMessage,
    textContent: feedback,
  });

  message.hidden = !feedback;

  input.addEventListener('input', () => {
    inputValue = input.value.toUpperCase();
    input.value = inputValue;
  });

  const applyButton = Button({
    className: styles.cart__promoApply,
    variant: 'custom',
    size: 's',
    textContent: 'Применить',
    onClick: () => {
      const code = inputValue.trim();

      if (!isPromoCode(code)) {
        setActivePromoCode('');
        inputValue = '';
        input.value = '';
        feedback = 'Промокод не найден';
      } else {
        setActivePromoCode(code);
        inputValue = code;
        feedback = `Промокод применён. Скидка ${PROMO_CODES[code].discountPercent}%`;
      }

      message.textContent = feedback;
      message.hidden = !feedback;

      onApply();
    },
  });

  const controls = createElement('div', {
    className: styles.cart__promoControls,
    children: [input, applyButton],
  });

  return createElement('div', {
    className: styles.cart__promo,
    children: [label, controls, message],
  });
}

export { CartPromo };
