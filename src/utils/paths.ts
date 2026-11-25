const BASE_URL = import.meta.env.BASE_URL;

function getPageUrl(path: string): string {
  return `${BASE_URL}${path.replace(/^\/+/, '')}`;
}

function getHomeHashUrl(id: string): string {
  return `${getPageUrl('home')}#${encodeURIComponent(id)}`;
}

function getPathname(pathname: string): string {
  const basePath = BASE_URL.replace(/\/$/, '');

  if (pathname === basePath || pathname === `${basePath}/`) {
    return '/';
  }

  if (pathname.startsWith(`${basePath}/`)) {
    return pathname.slice(basePath.length).replace(/\/$/, '') || '/';
  }

  return pathname.replace(/\/$/, '') || '/';
}

export { getPageUrl, getHomeHashUrl, getPathname };
