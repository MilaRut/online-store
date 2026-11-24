import { Header } from '@/components/Header';
import { initRouter } from '@/router';
import { createElement } from '@/utils';

function App(root: HTMLElement): void {
  const header = Header();
  const main = createElement('main');

  root.replaceChildren(header, main);

  initRouter(main, header);
}

export { App };
