import type { HeaderElements } from '@/components/Header/Header';
import { getPathname, getRegisteredElement, setNavigationHandler, updateHeader } from '@/utils';

import { routes } from './routes';

function scrollToHash(hash: string): void {
  if (!hash) {
    window.scrollTo(0, 0);
    return;
  }

  const id = decodeURIComponent(hash.slice(1));
  const section = getRegisteredElement(id);

  section?.scrollIntoView({
    behavior: 'smooth',
    block: 'start',
  });
}

function updatePage(
  container: HTMLElement,
  header: HeaderElements,
  footer: HTMLElement,
  hash = '',
): void {
  const pathname = getPathname(window.location.pathname);
  const route = routes[pathname] ?? routes['*'];

  header.element.hidden = route === routes['*'];
  footer.hidden = route === routes['*'];
  container.classList.toggle('main--not-found', route === routes['*']);

  updateHeader(header.catalogLink, header.cartButton.element, header.menu.catalogLink, pathname);

  document.title = route.title;
  route.page(container);

  requestAnimationFrame(() => {
    scrollToHash(hash);
  });
}

function navigate(
  path: string,
  container: HTMLElement,
  header: HeaderElements,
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

function initRouter(container: HTMLElement, header: HeaderElements, footer: HTMLElement): void {
  setNavigationHandler((link) => {
    navigate(`${link.pathname}${link.search}${link.hash}`, container, header, footer);
  });

  window.addEventListener('popstate', () => {
    header.menu.close(false);
    updatePage(container, header, footer, window.location.hash);
  });

  updatePage(container, header, footer, window.location.hash);
}

export { initRouter };
