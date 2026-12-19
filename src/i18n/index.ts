/**
 * Two languages: English (default, no prefix) and Turkish (/tr/ with Turkish slugs).
 * The MYZ 310E course pages are English only (the course is taught in English); the Turkish
 * teaching page summarises the course and links to them.
 */
export type Lang = 'en' | 'tr';
export const langs: readonly Lang[] = ['en', 'tr'];

export const routes = {
  home: { en: '/', tr: '/tr/' },
  research: { en: '/research/', tr: '/tr/arastirma/' },
  projects: { en: '/projects/', tr: '/tr/projeler/' },
  publications: { en: '/publications/', tr: '/tr/yayinlar/' },
  teaching: { en: '/teaching/', tr: '/tr/ogretim/' },
  outreach: { en: '/outreach/', tr: '/tr/bilim-iletisimi/' },
  about: { en: '/about/', tr: '/tr/hakkinda/' },
  contact: { en: '/contact/', tr: '/tr/iletisim/' },
} as const satisfies Record<string, Record<Lang, string>>;

export const companionRoutes = {
  en: '/projects/gravitational-backreaction/',
  tr: '/tr/projeler/kutlecekimsel-geri-tepki/',
} as const;
export const oneLoopRoutes = {
  en: '/projects/one-loop-gravity/',
  tr: '/tr/projeler/tek-ilmekli-kutlecekim/',
} as const;
export const conformalRoutes = {
  en: '/projects/conformal-scalar/',
  tr: '/tr/projeler/konformal-skaler/',
} as const;
export const rotationRoutes = {
  en: '/projects/rotation-experts/',
  tr: '/tr/projeler/donus-uzmanlari/',
} as const;
export const splitRoutes = {
  en: '/projects/split-or-enrich/',
  tr: '/tr/projeler/bolmek-mi-zenginlestirmek-mi/',
} as const;
export const yearRoutes = {
  en: '/projects/gpt2-year-swap/',
  tr: '/tr/projeler/gpt2-yil-degisimi/',
} as const;
export const translatedRoutes = {
  ...routes, oneLoop: oneLoopRoutes, conformal: conformalRoutes, rotation: rotationRoutes,
  split: splitRoutes, year: yearRoutes, backreaction: companionRoutes,
};

export type RouteId = keyof typeof routes;
export type NavId = Exclude<RouteId, 'home'>;
export const navOrder: readonly NavId[] = ['research', 'projects', 'publications', 'teaching', 'outreach', 'about', 'contact'];

export const href = (lang: Lang, id: RouteId, hash = '') => `${routes[id][lang]}${hash ? `#${hash}` : ''}`;

/** Language of a path: everything under /tr/ is Turkish. */
export const langOf = (pathname: string): Lang => (pathname === '/tr' || pathname.startsWith('/tr/') ? 'tr' : 'en');

/** The same page in the other language (course pages map to the Turkish teaching page). */
export function counterpart(pathname: string): { lang: Lang; href: string } {
  const current = langOf(pathname);
  const other: Lang = current === 'en' ? 'tr' : 'en';
  const normalised = pathname.endsWith('/') ? pathname : `${pathname}/`;
  for (const pair of Object.values(translatedRoutes)) {
    if (pair[current] === normalised) return { lang: other, href: pair[other] };
  }
  if (normalised.startsWith('/teaching/')) return { lang: 'tr', href: routes.teaching.tr };
  return { lang: other, href: routes.home[other] };
}

/** Which nav item is current for a path (course pages belong to Teaching). */
export function currentRoute(pathname: string): NavId | null {
  const lang = langOf(pathname);
  for (const id of navOrder) {
    const base = routes[id][lang];
    if (pathname === base || pathname.startsWith(base)) return id;
  }
  return pathname.startsWith('/teaching/') ? 'teaching' : null;
}

export const htmlLang: Record<Lang, string> = { en: 'en', tr: 'tr' };
export const ogLocale: Record<Lang, string> = { en: 'en_GB', tr: 'tr_TR' };
