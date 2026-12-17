import type { SiteConfig } from '@/config/site';

export interface SeoResolutionInput {
  readonly pathname: string;
  readonly siteUrl: string | null;
  readonly allowIndexing: boolean;
  readonly pageIndexable?: boolean;
}

export interface ResolvedSeoDirectives {
  readonly canonicalUrl: string | null;
  readonly robotsContent: 'index, follow' | 'noindex, nofollow';
}

export interface BreadcrumbItem {
  readonly label: string;
  readonly href?: string;
}

export function resolveCanonicalUrl(pathname: string, siteUrl: string | null): string | null {
  if (!siteUrl) {
    return null;
  }
  const normalizedPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  try {
    return new URL(normalizedPath, `${siteUrl}/`).toString();
  } catch {
    return null;
  }
}

export function resolveRobotsDirective(
  allowIndexing: boolean,
  pageIndexable = true,
): 'index, follow' | 'noindex, nofollow' {
  return allowIndexing && pageIndexable ? 'index, follow' : 'noindex, nofollow';
}

export function resolveSeoDirectives(input: SeoResolutionInput): ResolvedSeoDirectives {
  return {
    canonicalUrl: resolveCanonicalUrl(input.pathname, input.siteUrl),
    robotsContent: resolveRobotsDirective(input.allowIndexing, input.pageIndexable ?? true),
  };
}

/**
 * Serializa datos JSON-LD escapando caracteres que podrían romper la etiqueta <script>.
 */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function buildOrganizationJsonLd(config: SiteConfig): Record<string, unknown> {
  const socialUrls = Object.values(config.social).filter(
    (value): value is string => typeof value === 'string' && value.length > 0,
  );

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: config.legalName,
    alternateName: config.brandName,
    email: config.email,
    ...(config.ruc ? { taxID: config.ruc } : {}),
    ...(config.phoneDisplay ? { telephone: config.phoneDisplay } : {}),
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Cajamarca',
      addressCountry: 'PE',
      ...(config.legalAddress ? { streetAddress: config.legalAddress } : {}),
    },
    areaServed: {
      '@type': 'Country',
      name: 'Perú',
    },
    ...(config.siteUrl ? { url: config.siteUrl } : {}),
    ...(socialUrls.length > 0 ? { sameAs: socialUrls } : {}),
  };
}

export function buildBreadcrumbJsonLd(
  items: readonly BreadcrumbItem[],
  siteUrl: string | null,
): Record<string, unknown> | null {
  if (!siteUrl || items.length === 0) {
    return null;
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      ...(item.href ? { item: resolveCanonicalUrl(item.href, siteUrl) } : {}),
    })),
  };
}

export function buildServiceJsonLd(input: {
  readonly name: string;
  readonly description: string;
  readonly category: string;
  readonly pathname: string;
  readonly config: SiteConfig;
}): Record<string, unknown> {
  const serviceUrl = resolveCanonicalUrl(input.pathname, input.config.siteUrl);

  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: input.name,
    description: input.description,
    serviceType: input.category,
    provider: {
      '@type': 'Organization',
      name: input.config.legalName,
      email: input.config.email,
      ...(input.config.siteUrl ? { url: input.config.siteUrl } : {}),
    },
    ...(serviceUrl ? { url: serviceUrl } : {}),
  };
}

export function isDemoRouteEnabled(env: Record<string, string | undefined>): boolean {
  const deployTarget = env.PUBLIC_DEPLOY_TARGET?.trim().toLowerCase();
  if (
    env.PUBLIC_ALLOW_INDEXING === 'true' ||
    env.PUBLIC_DISABLE_DEMO === 'true' ||
    deployTarget === 'staging' ||
    deployTarget === 'production' ||
    deployTarget === 'release'
  ) {
    return false;
  }
  return true;
}
