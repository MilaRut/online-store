import { Icon } from '@/components/Icon';
import { createElement } from '@/utils';

import styles from './About.module.scss';

const aboutItems = [
  {
    icon: 'ice-cream',
    text: 'Всё наше мороженое изготавливается на собственном производстве с использованием современного оборудования и проверенных временем технологий.',
  },
  {
    icon: 'cow',
    text: 'Закупка ингредиентов производится только у проверенных фермерских хозяйств, с которыми нас связывает долговременное сотрудничество.',
  },
  {
    icon: 'milk',
    text: 'Для приготовления мороженого используются сливки и молоко высочайшего качества. Все ингредиенты и добавки произведены из натурального сырья.',
  },
  {
    icon: 'temperature',
    text: 'Доставка нашего мороженого осуществляется в специальном термопаке, который не даёт мороженому растаять и позволяет сохранить превосходный вкус.',
  },
] as const;

function About(): HTMLElement {
  const title = createElement('h2', {
    className: styles.about__title,
    textContent:
      'Магазин Глейси – это онлайн и офлайн-магазин по продаже мороженого собственного производства на развес',
  });

  const list = createElement('ul', {
    className: styles.about__list,
    children: aboutItems.map((item) =>
      createElement('li', {
        className: styles.about__item,
        children: [
          createElement('div', {
            className: styles.about__iconWrapper,
            children: [
              Icon({
                name: item.icon,
                className: styles.about__icon,
              }),
            ],
          }),
          createElement('p', {
            className: styles.about__text,
            textContent: item.text,
          }),
        ],
      }),
    ),
  });

  return createElement('section', {
    className: styles.about,
    attributes: {
      id: 'about',
    },
    children: [
      createElement('div', {
        className: styles.about__container,
        children: [title, list],
      }),
    ],
  });
}

export { About };
