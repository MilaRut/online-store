import { GIFT_PROMOTIONS } from '@/data/gifts';
import { createElement } from '@/utils';

import styles from '../Cart.module.scss';

import { getCartItems } from '../cartStore';

type CartPromotionsOptions = {
  activeIndex: number;
  onIndexChange: (index: number) => void;
};

type CartPromotionsElements = {
  element: HTMLElement;
  update: () => void;
};

function CartPromotions({
  activeIndex,
  onIndexChange,
}: CartPromotionsOptions): CartPromotionsElements {
  const promotions = Object.values(GIFT_PROMOTIONS);
  let currentIndex = Math.min(Math.max(activeIndex, 0), promotions.length - 1);

  const card = createElement('div', {
    className: styles.cart__promotion,
  });

  const name = createElement('h3', {
    className: styles.cart__promotionName,
  });

  const description = createElement('p', {
    className: styles.cart__promotionDescription,
  });

  const quantity = createElement('span', {
    className: styles.cart__promotionQuantity,
  });

  const percentage = createElement('span', {
    className: styles.cart__promotionPercentage,
  });

  const progressBar = createElement('div', {
    className: styles.cart__promotionProgressBar,
  });

  const progressTrack = createElement('div', {
    className: styles.cart__promotionProgress,
    children: [progressBar],
  });

  const status = createElement('div', {
    className: styles.cart__promotionStatus,
  });

  const progressInfo = createElement('div', {
    className: styles.cart__promotionProgressInfo,
    children: [quantity, percentage],
  });

  card.append(name, description, progressInfo, progressTrack, status);

  const previousButton = createElement('button', {
    className: styles.cart__promotionArrow,
    textContent: '‹',
    attributes: {
      type: 'button',
      'aria-label': 'Предыдущая акция',
    },
  });

  const nextButton = createElement('button', {
    className: styles.cart__promotionArrow,
    textContent: '›',
    attributes: {
      type: 'button',
      'aria-label': 'Следующая акция',
    },
  });

  const dots = createElement('div', {
    className: styles.cart__promotionDots,
  });

  function setActiveIndex(index: number): void {
    if (index < 0 || index >= promotions.length || currentIndex === index) {
      return;
    }

    currentIndex = index;
    onIndexChange(index);
    update();
  }

  const dotButtons = promotions.map((_, index) => {
    const dot = createElement('button', {
      className: styles.cart__promotionDot,
      attributes: {
        type: 'button',
        'aria-label': `Показать акцию ${index + 1}`,
      },
    });

    dot.addEventListener('click', () => setActiveIndex(index));
    dots.append(dot);

    return dot;
  });

  function update(): void {
    const promotion = promotions[currentIndex];

    if (!promotion) {
      return;
    }

    const currentQuantity = getCartItems().reduce((total, item) => {
      if (!item.product.giftCategories.includes(promotion.category)) {
        return total;
      }

      return total + Math.round(item.quantity * 10);
    }, 0);

    const requiredQuantity = promotion.requiredQuantity;
    const displayedQuantity = Math.min(currentQuantity, requiredQuantity);
    const isCompleted = currentQuantity >= requiredQuantity;
    const progress = Math.min((currentQuantity / requiredQuantity) * 100, 100);

    card.style.backgroundImage = `url("${promotion.image}")`;

    name.textContent = promotion.name;
    description.textContent = promotion.description;
    quantity.textContent = `${(displayedQuantity / 10).toFixed(1)} из ${(requiredQuantity / 10).toFixed(1)} кг`;
    percentage.textContent = `${Math.round(progress)}%`;

    progressBar.style.width = `${progress}%`;
    progressBar.classList.toggle(styles.cart__promotionProgressBar_completed, isCompleted);

    status.classList.toggle(styles.cart__promotionStatus_completed, isCompleted);
    status.textContent = isCompleted
      ? '✓ Подарок получен'
      : `Ещё ${((requiredQuantity - currentQuantity) / 10).toFixed(1)} кг до подарка`;

    previousButton.disabled = currentIndex === 0;
    nextButton.disabled = currentIndex === promotions.length - 1;

    dotButtons.forEach((dot, index) => {
      dot.classList.toggle(styles.cart__promotionDot_active, index === currentIndex);
      dot.setAttribute('aria-current', String(index === currentIndex));
    });
  }

  previousButton.addEventListener('click', () => setActiveIndex(currentIndex - 1));
  nextButton.addEventListener('click', () => setActiveIndex(currentIndex + 1));

  const element = createElement('section', {
    className: styles.cart__promotions,
    children: [previousButton, card, nextButton, dots],
  });

  update();

  return {
    element,
    update,
  };
}

export { CartPromotions, type CartPromotionsElements };
