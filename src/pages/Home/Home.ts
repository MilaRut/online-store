import { createElement } from '@/utils';

import { About } from './sections/About';
import { Contacts } from './sections/Contacts';
import { Delivery } from './sections/Delivery';
import { Hero } from './sections/Hero';
import { News } from './sections/News';
import { PopularProducts } from './sections/PopularProducts';
import { Promotions } from './sections/Promotions';

function Home(container: HTMLElement): void {
  const mainContainer = createElement('div', {
    className: 'container',
    children: [Hero(), Promotions(), PopularProducts(), About(), News(), Delivery(), Contacts()],
  });

  container.replaceChildren(mainContainer);
}

export { Home };
