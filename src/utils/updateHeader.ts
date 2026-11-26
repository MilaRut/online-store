const CATALOG_PATHNAME = '/catalog';
const CART_PAGES = new Set(['/home', '/catalog']);

function updateHeader(header: HTMLElement, pathname: string): void {
  const catalogLink = header.querySelector<HTMLAnchorElement>('[data-nav="catalog"]');
  const cartButton = header.querySelector<HTMLElement>('[data-header="cart"]');
  catalogLink?.classList.toggle('current', pathname === CATALOG_PATHNAME);

  if (cartButton) {
    cartButton.hidden = !CART_PAGES.has(pathname);
  }
}

export { updateHeader };
