// import marshmallowImg from '@/assets/marshmallow.webp';
// import raspberryImg from '@/assets/raspberry.webp';
import { Button } from '@/components/Button';
import { createElement, getPageUrl } from '@/utils';

import styles from './Promotions.module.scss';

const promotionsData = [
  {
    title: 'Малинка даром!',
    description:
      'При покупке 2 кг любого фруктового мороженого добавим в ваш заказ банку малинового варенья бесплатно.',
    imageClass: 'raspberry',
  },
  {
    title: 'Маршмеллоу даром!',
    description:
      'При покупке 2 кг пломбира добавим в ваш заказ упаковку нежных зефирок совершенно бесплатно.',
    imageClass: 'marshmallow',
  },
];

function Promotions(): HTMLElement {
  const title = createElement('h2', {
    className: styles.promotions__title,
    textContent: 'Заказывайте мороженое и получайте подарки!',
  });

  const list = createElement('ul', {
    className: styles.promotions__list,
    children: promotionsData.map((item) =>
      createElement('li', {
        className: `${styles.promotions__item} ${styles[`promotions__item--${item.imageClass}`]}`,
        children: [
          createElement('div', {
            className: styles.promotions__content,
            children: [
              createElement('h3', {
                className: styles.promotions__itemTitle,
                textContent: item.title,
              }),
              createElement('p', {
                className: styles.promotions__description,
                textContent: item.description,
              }),
              Button({
                as: 'a',
                href: getPageUrl('catalog'),
                variant: 'primary',
                size: 'm',
                textContent: 'Хочу подарок',
                className: styles.promotions__button,
              }),
            ],
          }),
        ],
      }),
    ),
  });

  return createElement('section', {
    className: styles.promotions,
    children: [title, list],
  });
}

export { Promotions };
