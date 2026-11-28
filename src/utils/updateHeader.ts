const CATALOG_PATHNAME = '/catalog';
const CART_PAGES = new Set(['/home', '/catalog']);

function updateHeader(
  catalogLink: HTMLAnchorElement,
  cartButton: HTMLElement,
  pathname: string,
): void {
  catalogLink.classList.toggle('current', pathname === CATALOG_PATHNAME);
  cartButton.hidden = !CART_PAGES.has(pathname);
}

export { updateHeader };
