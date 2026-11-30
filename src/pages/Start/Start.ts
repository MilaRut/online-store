import hayseImg from '@/assets/hayse.webp';
import milarutImg from '@/assets/milarut.webp';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { heroSlides } from '@/data/heroSlides';
import type { HowItem } from '@/types/start.types';
import { createElement, getPageUrl } from '@/utils';

import styles from './Start.module.scss';

function Start(container: HTMLElement): void {
  const heroTitle = createElement('h1', {
    className: styles.hero__title,
    textContent: 'О нас',
  });

  const heroSubitle = createElement('p', {
    className: styles.hero__subtitle,
    textContent: 'Нежное мороженое собственного производства',
  });

  const heroText = createElement('p', {
    className: styles.hero__text,
    textContent:
      'GllacyShop — учебный онлайн-магазин мороженого на развес. Выбирайте вкус, добавляйте в корзину и узнавайте итоговую стоимость заказа. Цены указаны за килограмм.',
  });

  const heroBtn = Button({
    as: 'a',
    href: getPageUrl('home'),
    variant: 'primary',
    size: 'm',
    textContent: 'Перейти в приложение',
    className: styles.hero__btn,
  });

  const heroContent = createElement('div', {
    className: styles.hero__content,
    children: [heroTitle, heroSubitle, heroText, heroBtn],
  });

  const heroImage = createElement('img', {
    className: styles.hero__image,
    attributes: {
      src: heroSlides[0].image,
      alt: heroSlides[0].alt,
      width: '306',
      height: '507',
    },
  });

  const heroImageBackground = createElement('div', {
    className: styles.hero__imageBackground,
  });

  const heroVisual = createElement('div', {
    className: styles.hero__visual,
    children: [heroImageBackground, heroImage],
  });

  const heroSection = createElement('section', {
    className: styles.hero,
    children: [heroContent, heroVisual],
  });

  const featuresTitle = createElement('h2', {
    className: styles.features__title,
    textContent: 'Что умеет приложение',
  });

  const featuresData = [
    {
      title: 'Каталог',
      desc: '36 карточек товаров с названием, описанием и ценой',
      icon: 'catalog',
    },
    {
      title: 'Фильтры и сортировка',
      desc: 'Подбор по цене, жирности и наполнителям, сортировка по популярности и цене.',
      icon: 'filter',
    },
    {
      title: 'Корзина',
      desc: 'Добавление и удаление товара, корректировка веса с шагом 100г, применение промокода итоговая стоимость.',
      icon: 'cart',
    },
  ];

  const featuresList = createElement('ul', {
    className: styles.features__list,
    children: featuresData.map((item) =>
      createElement('li', {
        className: styles.features__item,
        children: [
          Icon({ name: item.icon, className: styles.features__icon }),
          createElement('h3', { textContent: item.title, className: styles.features__itemTitle }),
          createElement('p', { textContent: item.desc, className: styles.features__descr }),
        ],
      }),
    ),
  });

  const featuresSection = createElement('section', {
    className: styles.features,
    children: [featuresTitle, featuresList],
  });

  const teamTitle = createElement('h2', {
    className: styles.team__title,
    textContent: 'Команда',
  });

  const teamData = [
    {
      img: hayseImg,
      discord: '@everysecounts',
      desc: [
        'Настройка проекта: Vite, TypeScript, ESLint, Stylelint, Prettier, Vitest, Husky, lint-staged, Commitlint, Perfectionist; конфигурация сборки;',
        'Маршрутизация и страницы: маршрутизация всех страниц, навигация, обработка несуществующих маршрутов; разработка страницы 404; разработка и доработка макета главной страницы, Hero-слайдер и секции Promotions, Popular Products, About, Contacts; адаптивная реализация страниц, мобильное меню;',
        'Корзина: добавление, удаление, изменение количества товаров, localStorage, промокоды, расчёт стоимости, автоматическое начисление подарков;',
        'Формы: валидация доставки и обратной связи, форматирование телефона, расчёт даты доставки, отображение результата отправки;',
        'Юнит-тестирование: тесты корзины и подарков.',
      ],
    },
    {
      img: milarutImg,
      discord: '@MilaRut',
      desc: [
        'Настройка проекта: плагины для оптимизации и конвертации изображений, сборки SVG-спрайта, структура SCSS и шрифты;',
        'Переиспользуемые компоненты: Button, Icon, Input, Select, Range, Fieldset, Product, Pagination, EmptyState, Dialog, ProductDialog, Article, Subscription, Header и Footer;',
        'Каталог: данные товаров в JSON, динамический рендер карточек, фильтрация, сортировка, адаптивная пагинация;',
        'Страницы и функциональность: доработка макетов и разработка стартовой страницы и каталога, секция News с компонентами Subscription и Article на главной, модальное окно товара, валидация email в форме подписки, адаптив страниц, фиксированный хедер с blur при скролле',
        'Юнит-тестирование: фильтрация и сортировка;',
        'Документация и деплой: readme.md c информацией о проекте с инструкциями, workflows для ci и deploy.',
      ],
    },
  ];

  const teamList = createElement('ul', {
    className: styles.team__list,
    children: teamData.map((item) =>
      createElement('li', {
        className: styles.team__item,
        children: [
          createElement('div', {
            className: styles.team__image,
            children: [
              createElement('img', {
                attributes: {
                  src: item.img,
                  alt: item.discord,
                  width: '200',
                  height: '200',
                },
                className: styles.team__img,
              }),
            ],
          }),
          createElement('div', {
            className: styles.team__info,
            children: [
              createElement('h3', { textContent: item.discord, className: styles.team__discord }),
              createElement('ul', {
                className: styles.team__descr,
                children: item.desc.map((line) =>
                  createElement('li', { textContent: line, className: styles.team__descrLine }),
                ),
              }),
            ],
          }),
        ],
      }),
    ),
  });

  const teamSection = createElement('section', {
    className: styles.team,
    children: [teamTitle, teamList],
  });

  const howTitle = createElement('h2', {
    className: styles.how__title,
    textContent: 'Как это сделано',
  });

  const howData: HowItem[] = [
    { title: 'TypeScript', icon: 'typescript' },
    { title: 'Vite', icon: 'vite' },
    { title: 'Vitest', icon: 'vitest' },
    { title: 'ESLint', icon: 'eslint' },
    { title: 'Stylelint', icon: 'stylelint' },
    { title: 'Prettier', icon: 'prettier' },
    { title: 'Husky', icon: 'husky' },
    { title: 'vite-imagetools' },
    { title: 'SVG Sprite' },
    { title: 'Sass', icon: 'sass' },
    { title: 'GitHub Projects', icon: 'github' },
  ];

  const howList = createElement('ul', {
    className: styles.how__list,
    children: howData.map((item) =>
      createElement('li', {
        className: styles.how__item,
        children: [
          ...(item.icon ? [Icon({ name: item.icon, className: styles.how__icon })] : []),
          createElement('p', { textContent: item.title, className: styles.how__itemText }),
        ],
      }),
    ),
  });

  const repoLink = Button({
    as: 'a',
    href: 'https://github.com/MilaRut/online-store',
    target: '_blank',
    rel: 'noreferrer',
    variant: 'secondary',
    size: 'l',
    textContent: 'Репозиторий',
  });

  const taskTrackerLink = Button({
    as: 'a',
    href: 'https://github.com/users/MilaRut/projects/3/views/1',
    target: '_blank',
    rel: 'noreferrer',
    variant: 'custom',
    size: 'l',
    textContent: 'Доска задач',
    className: styles.how__customBtn,
  });

  const howLinks = createElement('div', {
    className: styles.how__links,
    children: [repoLink, taskTrackerLink],
  });

  const howContent = createElement('div', {
    className: styles.how__content,
    children: [howTitle, howList, howLinks],
  });

  const howSection = createElement('section', {
    className: styles.how,
    children: [howContent],
  });

  const mainContainer = createElement('div', {
    className: 'container',
    children: [heroSection, featuresSection, teamSection, howSection],
  });

  container.replaceChildren(mainContainer);
}

export { Start };
