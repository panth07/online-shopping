export type AppPage =
  | 'home'
  | 'about'
  | 'contact'
  | 'faq'
  | 'privacy'
  | 'terms'
  | 'shipping'
  | 'admin'
  | 'not-found';

const HASH_BY_PAGE: Record<Exclude<AppPage, 'not-found'>, string> = {
  home: '#top',
  about: '#/about',
  contact: '#/contact',
  faq: '#/faq',
  privacy: '#/privacy-policy',
  terms: '#/terms',
  shipping: '#/shipping-returns',
  admin: '#/admin',
};

const HOME_ANCHOR_HASHES = new Set([
  '',
  '#',
  '#top',
  '#categories',
  '#featured',
  '#new-arrivals',
  '#best-sellers',
  '#bundles',
  '#testimonials',
  '#instagram',
  '#recently-viewed',
  '#footer',
]);

export function resolveCurrentPage(): AppPage {
  const hash = window.location.hash.toLowerCase();
  const path = window.location.pathname.toLowerCase();

  if (
    hash === '#admin' ||
    hash === '#/admin' ||
    hash.startsWith('#/admin/') ||
    path === '/admin' ||
    path.endsWith('/admin')
  ) {
    return 'admin';
  }
  if (hash === '#/about' || path === '/about') return 'about';
  if (hash === '#/contact' || path === '/contact') return 'contact';
  if (hash === '#/faq' || path === '/faq') return 'faq';
  if (hash === '#/privacy-policy' || path === '/privacy-policy') return 'privacy';
  if (hash === '#/terms' || path === '/terms') return 'terms';
  if (hash === '#/shipping-returns' || path === '/shipping-returns') return 'shipping';

  if (path !== '/' && path !== '/index.html') {
    return 'not-found';
  }
  if (hash && !HOME_ANCHOR_HASHES.has(hash)) {
    return 'not-found';
  }
  return 'home';
}

export function getHashForPage(page: AppPage, sectionId?: string): string {
  if (page === 'not-found') return '#/404';
  if (page === 'home' && sectionId) {
    return sectionId.startsWith('#') ? sectionId : `#${sectionId}`;
  }
  return HASH_BY_PAGE[page];
}
