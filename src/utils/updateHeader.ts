const CATALOG_PATHNAME = '/catalog';
const CART_PAGES = new Set(['/home', '/catalog']);

function updateHeader(
  catalogLink: HTMLAnchorElement,
  cartButton: HTMLElement,
  menuCatalogLink: HTMLAnchorElement,
  pathname: string,
): void {
  const isCatalogPage = pathname === CATALOG_PATHNAME;

  catalogLink.classList.toggle('current', isCatalogPage);
  menuCatalogLink.classList.toggle('current', isCatalogPage);
  cartButton.hidden = !CART_PAGES.has(pathname);
}

export { updateHeader };
