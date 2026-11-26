import { Header } from '@/components/Header';
import { Footer } from '../Footer';
import { initRouter } from '@/router';
import { createElement } from '@/utils';

function App(root: HTMLElement): void {
  const header = Header();
  const main = createElement('main');
  const footer = Footer();

  const wrapper = createElement('div', {
    className: 'wrapper',
    children: [header, main, footer],
  });

  root.replaceChildren(wrapper);

  initRouter(main, header, footer);
}

export { App };
