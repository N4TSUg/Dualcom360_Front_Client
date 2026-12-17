import { describe, expect, it } from 'vitest';
import {
  getFooterRoutes,
  getRouteById,
  headerNavigationItems,
  isRouteActive,
  normalizePathname,
  resolveQuoteActionHref,
  siteRoutes,
} from '@/config/navigation';

describe('navigation configuration', () => {
  it('contains all 11 approved P0 routes and excludes /verificar-certificado', () => {
    const hrefs = siteRoutes.map((route) => route.href);
    expect(hrefs).toEqual([
      '/',
      '/nosotros',
      '/servicios',
      '/servicios/[slug]',
      '/sectores',
      '/training',
      '/protege',
      '/blog',
      '/contacto',
      '/cotizacion',
      '/privacidad',
    ]);
    expect(hrefs).not.toContain('/verificar-certificado');
  });

  it('excludes dynamic templates from header and footer lists', () => {
    expect(headerNavigationItems.some((item) => item.href.includes('['))).toBe(false);
    expect(getFooterRoutes('quickLinks').some((item) => item.href.includes('['))).toBe(false);
    expect(getFooterRoutes('servicesLines').some((item) => item.href.includes('['))).toBe(false);
    expect(getFooterRoutes('contactResources').some((item) => item.href.includes('['))).toBe(false);
  });

  it('normalizes pathnames and evaluates active state accurately', () => {
    expect(normalizePathname('/servicios/')).toBe('/servicios');
    expect(normalizePathname('/servicios?ref=home')).toBe('/servicios');
    expect(isRouteActive('/', '/')).toBe(true);
    expect(isRouteActive('/servicios', '/')).toBe(false);
    expect(isRouteActive('/servicios/auditoria-legal-sg-sst-mtpe', '/servicios')).toBe(true);
    expect(isRouteActive('/sectores', '/servicios')).toBe(false);
  });

  it('routes quote actions to /cotizacion with validated contextual query parameters', () => {
    const quoteRoute = getRouteById('quote');
    expect(quoteRoute?.status).toBe('implemented');
    expect(resolveQuoteActionHref('mailto:dualcomsrl@gmail.com')).toBe('/cotizacion');
    expect(
      resolveQuoteActionHref('mailto:dualcomsrl@gmail.com', {
        serviceSlug: 'auditoria-legal-sg-sst-mtpe',
      }),
    ).toBe('/cotizacion?servicio=auditoria-legal-sg-sst-mtpe');
    expect(resolveQuoteActionHref('mailto:dualcomsrl@gmail.com', { program: 'training' })).toBe(
      '/cotizacion?programa=training',
    );
  });

  it('marks all 11 P0 routes as implemented in Stage 5', () => {
    const implemented = siteRoutes
      .filter((route) => route.status === 'implemented')
      .map((route) => route.href);
    expect(implemented).toEqual([
      '/',
      '/nosotros',
      '/servicios',
      '/servicios/[slug]',
      '/sectores',
      '/training',
      '/protege',
      '/blog',
      '/contacto',
      '/cotizacion',
      '/privacidad',
    ]);
  });

  it('marks empty blog and unapproved privacy as non-publishable by default', () => {
    expect(getRouteById('blog')?.publishable).toBe(false);
    expect(getRouteById('privacy')?.publishable).toBe(false);
  });
});
