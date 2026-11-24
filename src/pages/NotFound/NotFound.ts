import { createElement, getPageUrl } from '@/utils';

function NotFound(container: HTMLElement): void {
  const heading = createElement('h1', {
    textContent: '404 — Страница не найдена',
  });

  const link = createElement('a', {
    textContent: 'Вернуться на главную',
    attributes: {
      href: getPageUrl(''),
    },
  });

  container.replaceChildren(heading, link);
}

export { NotFound };
