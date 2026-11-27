import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { initRouter } from '@/router';
import { createElement } from '@/utils';

function App(root: HTMLElement): void {
  const header = Header();
  const main = createElement('main');
  const footer = Footer();

  const wrapper = createElement('div', {
    className: 'wrapper',
    children: [header.element, main, footer],
  });

  root.replaceChildren(wrapper);

  initRouter(main, header, footer);
}

export { App };
