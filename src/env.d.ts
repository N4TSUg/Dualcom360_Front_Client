/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly PUBLIC_SITE_URL?: string;
  readonly PUBLIC_ALLOW_INDEXING?: string;
  readonly PUBLIC_ENABLE_HSTS?: string;
  readonly PUBLIC_DISABLE_DEMO?: string;
  readonly PUBLIC_DEPLOY_TARGET?: string;
  readonly PUBLIC_WHATSAPP_NUMBER?: string;
  readonly PUBLIC_BROCHURE_URL?: string;
  readonly PUBLIC_COMPANY_RUC?: string;
  readonly PUBLIC_LEGAL_ADDRESS?: string;
  readonly PUBLIC_BUSINESS_HOURS?: string;
  readonly PUBLIC_SOCIAL_LINKEDIN?: string;
  readonly PUBLIC_SOCIAL_FACEBOOK?: string;
  readonly PUBLIC_SOCIAL_INSTAGRAM?: string;
  readonly PUBLIC_SOCIAL_YOUTUBE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
