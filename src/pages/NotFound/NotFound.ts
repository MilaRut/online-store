import iceCream from '@/assets/404.webp';
import { Button } from '@/components/Button';
import { Logo } from '@/components/Logo';
import { SocialLinks } from '@/components/SocialLinks';
import { createElement, getPageUrl } from '@/utils';

import styles from './NotFound.module.scss';

function NotFound(container: HTMLElement): void {
  const heading = createElement('h1', {
    textContent: '404',
    className: styles.notFound__title,
  });

  const subtitle = createElement('h2', {
    textContent: 'Кажется, мы растаяли...',
    className: styles.notFound__subtitle,
  });

  const description = createElement('p', {
    className: styles.notFound__description,
    children: ['Такой страницы нет', createElement('br'), 'Но любимое мороженое все еще на месте'],
  });

  const link = Button({
    as: 'a',
    href: getPageUrl('home'),
    variant: 'primary',
    size: 'm',
    textContent: 'На главную →',
  });

  const image = createElement('img', {
    className: styles.notFound__image,
    attributes: {
      src: iceCream,
      alt: 'Упавшее мороженое',
    },
  });

  const imageWrapper = createElement('div', {
    className: styles.notFound__imageWrapper,
    children: [image],
  });

  const content = createElement('div', {
    className: styles.notFound__content,
    children: [heading, subtitle, description, link],
  });

  const main = createElement('main', {
    className: styles.notFound__main,
    children: [imageWrapper, content],
  });

  const page = createElement('div', {
    className: styles.notFound,
    children: [Logo(), main, SocialLinks()],
  });

  container.replaceChildren(page);
}

export { NotFound };
