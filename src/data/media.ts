import type { ImageMetadata } from 'astro';

export type MediaApprovalStatus = 'approved' | 'pending-approval';

export interface CorporatePhotoSlot {
  readonly id: string;
  readonly page: string;
  readonly section: string;
  readonly recommendedDimensions: string;
  readonly aspectRatio: '16:9' | '4:3' | '3:2';
  readonly alt: string;
  readonly caption?: string;
  readonly approvalStatus: MediaApprovalStatus;
  readonly image: ImageMetadata | null;
}

/**
 * Registro centralizado para la integración modular de fotografías corporativas
 * locales optimizadas mediante `astro:assets`.
 *
 * Regla de gobernanza:
 * - No importar fotografías sin licencia comercial verificada.
 * - No presentar imágenes genéricas como proyectos ejecutados por DUALCOM.
 * - Cuando Gerencia apruebe una fotografía local en `src/assets/images/`,
 *   importarla aquí y actualizar `approvalStatus` a `'approved'`.
 */
export const corporateMediaSlots = {
  homeHero: {
    id: 'home-hero',
    page: '/',
    section: 'Hero principal comercial',
    recommendedDimensions: '1600 × 1066 px (WebP/JPG local)',
    aspectRatio: '3:2',
    alt: 'Equipo técnico de DUALCOM INGENIEROS S.R.L. brindando asesoría corporativa en seguridad y salud en el trabajo',
    caption: 'Cobertura técnica multisectorial con base operativa en Cajamarca y alcance nacional',
    approvalStatus: 'pending-approval',
    image: null,
  },
  trainingFeature: {
    id: 'training-feature',
    page: '/training',
    section: 'Bloque comercial DUALCOM TRAINING',
    recommendedDimensions: '1200 × 800 px (WebP/JPG local)',
    aspectRatio: '3:2',
    alt: 'Sesión práctica de entrenamiento empresarial de DUALCOM TRAINING',
    approvalStatus: 'pending-approval',
    image: null,
  },
  protegeFeature: {
    id: 'protege-feature',
    page: '/protege',
    section: 'Bloque comercial DUALCOM Protege',
    recommendedDimensions: '1200 × 800 px (WebP/JPG local)',
    aspectRatio: '3:2',
    alt: 'Inspección preventiva y acompañamiento técnico de DUALCOM Protege para empresas e instituciones educativas',
    approvalStatus: 'pending-approval',
    image: null,
  },
} as const satisfies Record<string, CorporatePhotoSlot>;

export function getApprovedPhoto(slot: CorporatePhotoSlot): ImageMetadata | null {
  return slot.approvalStatus === 'approved' ? slot.image : null;
}
