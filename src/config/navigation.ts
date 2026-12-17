export type RouteImplementationStatus = 'implemented' | 'planned';

export type FooterSectionGroup = 'quickLinks' | 'servicesLines' | 'contactResources';

export interface SiteRoute {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly status: RouteImplementationStatus;
  readonly publishable: boolean;
  readonly inHeader?: boolean;
  readonly footerGroup?: FooterSectionGroup;
  readonly footerLabel?: string;
  readonly isDynamicTemplate?: boolean;
}

/**
 * Mapa centralizado de rutas del portal público DUALCOM 360 (P0).
 * Diferencia explícitamente rutas implementadas, planificadas (Etapas 3-5) y habilitadas para publicación.
 * No incluye /verificar-certificado (fuera de alcance P0).
 */
export const siteRoutes: readonly SiteRoute[] = [
  {
    id: 'home',
    label: 'Inicio',
    href: '/',
    status: 'implemented',
    publishable: true,
    inHeader: true,
    footerGroup: 'quickLinks',
  },
  {
    id: 'about',
    label: 'Nosotros',
    href: '/nosotros',
    status: 'implemented',
    publishable: true,
    inHeader: true,
    footerGroup: 'quickLinks',
  },
  {
    id: 'services',
    label: 'Servicios',
    href: '/servicios',
    status: 'implemented',
    publishable: true,
    inHeader: true,
    footerGroup: 'servicesLines',
    footerLabel: 'Catálogo de servicios',
  },
  {
    id: 'service-detail',
    label: 'Detalle de servicio',
    href: '/servicios/[slug]',
    status: 'implemented',
    publishable: true,
    inHeader: false,
    isDynamicTemplate: true,
  },
  {
    id: 'sectors',
    label: 'Sectores',
    href: '/sectores',
    status: 'implemented',
    publishable: true,
    inHeader: true,
    footerGroup: 'quickLinks',
  },
  {
    id: 'training',
    label: 'DUALCOM TRAINING',
    href: '/training',
    status: 'implemented',
    publishable: true,
    inHeader: true,
    footerGroup: 'servicesLines',
  },
  {
    id: 'protege',
    label: 'DUALCOM Protege',
    href: '/protege',
    status: 'implemented',
    publishable: true,
    inHeader: true,
    footerGroup: 'servicesLines',
  },
  {
    id: 'blog',
    label: 'Blog',
    href: '/blog',
    status: 'implemented',
    // No indexar contenido editorial vacío hasta contar con artículos aprobados
    publishable: false,
    inHeader: true,
    footerGroup: 'quickLinks',
  },
  {
    id: 'contact',
    label: 'Contacto',
    href: '/contacto',
    status: 'implemented',
    publishable: true,
    inHeader: true,
    footerGroup: 'contactResources',
    footerLabel: 'Canales de contacto',
  },
  {
    id: 'quote',
    label: 'Solicitar cotización',
    href: '/cotizacion',
    status: 'implemented',
    publishable: true,
    inHeader: false,
    footerGroup: 'contactResources',
  },
  {
    id: 'privacy',
    label: 'Aviso de privacidad',
    href: '/privacidad',
    status: 'implemented',
    // Documento legal sujeto a validación final de Gerencia antes de indexar
    publishable: false,
    inHeader: false,
    footerGroup: 'contactResources',
  },
] as const;

export const headerNavigationItems: readonly SiteRoute[] = siteRoutes.filter(
  (route) => route.inHeader && !route.isDynamicTemplate,
);

export function getFooterRoutes(group: FooterSectionGroup): readonly SiteRoute[] {
  return siteRoutes.filter((route) => route.footerGroup === group && !route.isDynamicTemplate);
}

export function getRouteById(id: string): SiteRoute | undefined {
  return siteRoutes.find((route) => route.id === id);
}

export function normalizePathname(pathname: string): string {
  const withoutQuery = pathname.split(/[?#]/)[0] ?? '/';
  if (withoutQuery === '/' || withoutQuery === '') {
    return '/';
  }
  return withoutQuery.replace(/\/+$/, '');
}

export function isRouteActive(currentPathname: string, targetHref: string): boolean {
  const current = normalizePathname(currentPathname);
  const target = normalizePathname(targetHref);
  if (target === '/') {
    return current === '/';
  }
  return current === target || current.startsWith(`${target}/`);
}

export interface QuoteActionContext {
  readonly serviceSlug?: string;
  readonly program?: 'training' | 'protege' | 'protege-escolar';
}

export function resolveQuoteActionHref(
  fallbackMailto: string,
  context?: QuoteActionContext,
): string {
  const quoteRoute = getRouteById('quote');
  if (quoteRoute && quoteRoute.status === 'implemented') {
    const params = new URLSearchParams();
    if (context?.serviceSlug) {
      params.set('servicio', context.serviceSlug);
    } else if (context?.program) {
      params.set('programa', context.program);
    }
    const query = params.toString();
    return query ? `${quoteRoute.href}?${query}` : quoteRoute.href;
  }
  return fallbackMailto;
}
