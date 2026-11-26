import { getPathname, updateHeader } from '@/utils';

import { routes } from './routes';

function scrollToHash(hash: string): void {
  if (!hash) {
    window.scrollTo(0, 0);
    return;
  }

  const id = decodeURIComponent(hash.slice(1));
  const section = document.getElementById(id);

  section?.scrollIntoView({
    behavior: 'smooth',
    block: 'start',
  });
}

function updatePage(
  container: HTMLElement,
  header: HTMLElement,
  footer: HTMLElement,
  hash = '',
): void {
  const pathname = getPathname(window.location.pathname);
  const route = routes[pathname] ?? routes['*'];

  header.hidden = route === routes['*'];
  footer.hidden = route === routes['*'];
  updateHeader(header, pathname);

  document.title = route.title;
  route.page(container);

  requestAnimationFrame(() => {
    scrollToHash(hash);
  });
}

function navigate(
  path: string,
  container: HTMLElement,
  header: HTMLElement,
  footer: HTMLElement,
): void {
  const url = new URL(path, window.location.origin);
  const currentPathname = getPathname(window.location.pathname);
  const nextPathname = getPathname(url.pathname);

  if (url.href !== window.location.href) {
    window.history.pushState(null, '', url);
  }

  if (currentPathname === nextPathname) {
    scrollToHash(url.hash);
    return;
  }

  updatePage(container, header, footer, url.hash);
}

function initRouter(container: HTMLElement, header: HTMLElement, footer: HTMLElement): void {
  document.addEventListener('click', (event: MouseEvent) => {
    const target = event.target;

    if (!(target instanceof Element)) {
      return;
    }

    const link = target.closest('a');

    if (!(link instanceof HTMLAnchorElement)) {
      return;
    }

    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.metaKey ||
      (link.target && link.target !== '_self') ||
      link.hasAttribute('download')
    ) {
      return;
    }

    const url = new URL(link.href);

    if (url.origin !== window.location.origin) {
      return;
    }

    event.preventDefault();

    navigate(`${url.pathname}${url.search}${url.hash}`, container, header, footer);
  });

  window.addEventListener('popstate', () => {
    updatePage(container, header, footer, window.location.hash);
  });

  updatePage(container, header, footer, window.location.hash);
}

export { initRouter };
