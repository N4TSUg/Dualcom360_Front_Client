export interface SocialLinksConfig {
  readonly linkedin: string | null;
  readonly facebook: string | null;
  readonly instagram: string | null;
  readonly youtube: string | null;
}

export interface BrochureMeta {
  readonly format: 'PDF';
  readonly pages: number;
  readonly sizeLabel: string;
  readonly downloadFileName: string;
}

export interface SiteConfig {
  readonly brandShortName: string;
  readonly legalName: string;
  readonly email: string;
  readonly siteUrl: string | null;
  readonly allowIndexing: boolean;
  readonly whatsappNumber: string | null;
  readonly brochureUrl: string | null;
  readonly brochureMeta: BrochureMeta;
  readonly ruc: string | null;
  readonly legalAddress: string | null;
  readonly social: SocialLinksConfig;
}

export const DEFAULT_BROCHURE_URL: string | null = null;

export const DEFAULT_BROCHURE_META: BrochureMeta = {
  format: 'PDF',
  pages: 6,
  sizeLabel: '160 KB',
  downloadFileName: 'DUALCOM-Portafolio-Corporativo.pdf',
};

function normalizeOptionalString(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : null;
}

function normalizeOptionalHttpUrl(value: string | undefined): string | null {
  const normalized = normalizeOptionalString(value);
  if (!normalized || !/^https?:\/\/[^/\s]+/i.test(normalized)) {
    return null;
  }
  return normalized.replace(/\/+$/, '');
}

function resolveBrochureUrl(value: string | undefined): string | null {
  if (value === undefined) {
    return DEFAULT_BROCHURE_URL;
  }
  const trimmed = value.trim();
  if (trimmed === '') {
    return DEFAULT_BROCHURE_URL;
  }
  if (trimmed.toLowerCase() === 'none' || trimmed.toLowerCase() === 'disabled') {
    return null;
  }
  return trimmed.startsWith('/') ? trimmed : null;
}

function normalizeOptionalDigits(value: string | undefined): string | null {
  const normalized = normalizeOptionalString(value);
  if (!normalized) {
    return null;
  }
  const digits = normalized.replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

export function createSiteConfig(env: Record<string, string | undefined>): SiteConfig {
  return {
    brandShortName: 'DUALCOM',
    legalName: 'DUALCOM INGENIEROS S.R.L.',
    email: 'dualcomsrl@gmail.com',
    siteUrl: normalizeOptionalHttpUrl(env.PUBLIC_SITE_URL),
    allowIndexing: env.PUBLIC_ALLOW_INDEXING === 'true',
    whatsappNumber: normalizeOptionalDigits(env.PUBLIC_WHATSAPP_NUMBER),
    brochureUrl: resolveBrochureUrl(env.PUBLIC_BROCHURE_URL),
    brochureMeta: DEFAULT_BROCHURE_META,
    ruc: normalizeOptionalDigits(env.PUBLIC_COMPANY_RUC),
    legalAddress: normalizeOptionalString(env.PUBLIC_LEGAL_ADDRESS),
    social: {
      linkedin: normalizeOptionalHttpUrl(env.PUBLIC_SOCIAL_LINKEDIN),
      facebook: normalizeOptionalHttpUrl(env.PUBLIC_SOCIAL_FACEBOOK),
      instagram: normalizeOptionalHttpUrl(env.PUBLIC_SOCIAL_INSTAGRAM),
      youtube: normalizeOptionalHttpUrl(env.PUBLIC_SOCIAL_YOUTUBE),
    },
  };
}

export const siteConfig: SiteConfig = createSiteConfig({
  PUBLIC_SITE_URL: import.meta.env.PUBLIC_SITE_URL,
  PUBLIC_ALLOW_INDEXING: import.meta.env.PUBLIC_ALLOW_INDEXING,
  PUBLIC_WHATSAPP_NUMBER: import.meta.env.PUBLIC_WHATSAPP_NUMBER,
  PUBLIC_BROCHURE_URL: import.meta.env.PUBLIC_BROCHURE_URL,
  PUBLIC_COMPANY_RUC: import.meta.env.PUBLIC_COMPANY_RUC,
  PUBLIC_LEGAL_ADDRESS: import.meta.env.PUBLIC_LEGAL_ADDRESS,
  PUBLIC_SOCIAL_LINKEDIN: import.meta.env.PUBLIC_SOCIAL_LINKEDIN,
  PUBLIC_SOCIAL_FACEBOOK: import.meta.env.PUBLIC_SOCIAL_FACEBOOK,
  PUBLIC_SOCIAL_INSTAGRAM: import.meta.env.PUBLIC_SOCIAL_INSTAGRAM,
  PUBLIC_SOCIAL_YOUTUBE: import.meta.env.PUBLIC_SOCIAL_YOUTUBE,
});
