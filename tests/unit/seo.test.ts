import { describe, expect, it } from 'vitest';
import {
  buildBreadcrumbJsonLd,
  buildOrganizationJsonLd,
  buildServiceJsonLd,
  isDemoRouteEnabled,
  resolveCanonicalUrl,
  resolveRobotsDirective,
  resolveSeoDirectives,
  serializeJsonLd,
} from '@/lib/seo';
import {
  DEFAULT_BROCHURE_URL,
  DEFAULT_COMPANY_RUC,
  DEFAULT_WHATSAPP_NUMBER,
  createSiteConfig,
} from '@/config/site';

describe('seo and siteConfig helpers', () => {
  it('blocks indexing by default while exposing confirmed corporate channels and keeping unconfirmed fields null', () => {
    const config = createSiteConfig({});
    expect(config.email).toBe('dualcomsrl@gmail.com');
    expect(config.allowIndexing).toBe(false);
    expect(config.siteUrl).toBeNull();
    expect(config.ruc).toBe(DEFAULT_COMPANY_RUC);
    expect(config.whatsappNumber).toBe(DEFAULT_WHATSAPP_NUMBER);
    expect(config.phoneDisplay).toBe('+51 944 326 402');
    expect(config.phoneHref).toBe('tel:+51944326402');
    expect(config.operatingBase).toBe('Cajamarca, Perú');
    expect(config.legalAddress).toBeNull();
    expect(config.businessHours).toBeNull();
    expect(config.brochureUrl).toBe(DEFAULT_BROCHURE_URL);

    const disabledBrochureConfig = createSiteConfig({ PUBLIC_BROCHURE_URL: 'none' });
    expect(disabledBrochureConfig.brochureUrl).toBeNull();

    const disabledPhoneConfig = createSiteConfig({ PUBLIC_WHATSAPP_NUMBER: 'none' });
    expect(disabledPhoneConfig.whatsappNumber).toBeNull();
    expect(disabledPhoneConfig.phoneHref).toBeNull();

    const seo = resolveSeoDirectives({
      pathname: '/',
      siteUrl: config.siteUrl,
      allowIndexing: config.allowIndexing,
    });
    expect(seo.canonicalUrl).toBeNull();
    expect(seo.robotsContent).toBe('noindex, nofollow');
  });

  it('enables canonical and index, follow only when both siteUrl and allowIndexing are enabled and page is indexable', () => {
    expect(resolveCanonicalUrl('/servicios', 'https://www.dualcom.pe')).toBe(
      'https://www.dualcom.pe/servicios',
    );
    expect(resolveRobotsDirective(true, true)).toBe('index, follow');
    expect(resolveRobotsDirective(true, false)).toBe('noindex, nofollow');
    expect(resolveRobotsDirective(false, true)).toBe('noindex, nofollow');
  });

  it('serializes JSON-LD safely by escaping script-breaking characters', () => {
    const raw = serializeJsonLd({
      name: 'DUALCOM </script><script>alert(1)</script> & Co',
    });
    expect(raw).not.toContain('</script>');
    expect(raw).not.toContain('<script>');
    expect(raw).toContain('\\u003c/script\\u003e');
    expect(raw).toContain('\\u0026');
  });

  it('builds organization and breadcrumb JSON-LD with confirmed RUC and phone but without unconfirmed data', () => {
    const config = createSiteConfig({});
    const org = buildOrganizationJsonLd(config);
    expect(org.name).toBe('DUALCOM INGENIEROS S.R.L.');
    expect(org.email).toBe('dualcomsrl@gmail.com');
    expect(org.taxID).toBe('20604438901');
    expect(org.telephone).toBe('+51 944 326 402');
    expect(org.url).toBeUndefined();
    expect(org.sameAs).toBeUndefined();

    expect(buildBreadcrumbJsonLd([{ label: 'Inicio', href: '/' }], null)).toBeNull();
    const crumbs = buildBreadcrumbJsonLd(
      [{ label: 'Inicio', href: '/' }, { label: 'Servicios' }],
      'https://www.dualcom.pe',
    );
    expect(crumbs?.['@type']).toBe('BreadcrumbList');

    const serviceLd = buildServiceJsonLd({
      name: 'Auditorías legales del SG-SST',
      description: 'Evaluación independiente con auditor autorizado MTPE.',
      category: 'Auditoría legal MTPE',
      pathname: '/servicios/auditoria-legal-sg-sst-mtpe',
      config,
    });
    expect(serviceLd['@type']).toBe('Service');
    expect(serviceLd.url).toBeUndefined();
  });

  it('excludes demo route in production or deployment builds even when indexing is disabled', () => {
    expect(isDemoRouteEnabled({})).toBe(true);
    expect(isDemoRouteEnabled({ PUBLIC_ALLOW_INDEXING: 'false' })).toBe(true);
    expect(isDemoRouteEnabled({ PUBLIC_ALLOW_INDEXING: 'true' })).toBe(false);
    expect(isDemoRouteEnabled({ PUBLIC_DISABLE_DEMO: 'true' })).toBe(false);
    expect(
      isDemoRouteEnabled({ PUBLIC_ALLOW_INDEXING: 'false', PUBLIC_DEPLOY_TARGET: 'staging' }),
    ).toBe(false);
    expect(
      isDemoRouteEnabled({ PUBLIC_ALLOW_INDEXING: 'false', PUBLIC_DEPLOY_TARGET: 'production' }),
    ).toBe(false);
    expect(
      isDemoRouteEnabled({ PUBLIC_ALLOW_INDEXING: 'false', PUBLIC_DEPLOY_TARGET: 'release' }),
    ).toBe(false);
  });
});
