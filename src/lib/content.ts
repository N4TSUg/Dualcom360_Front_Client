export interface OrderedPublishable {
  readonly slug: string;
  readonly status: 'draft' | 'published';
  readonly order: number;
}

export interface ServiceRelationNode extends OrderedPublishable {
  readonly title: string;
  readonly relatedSectorSlugs: readonly string[];
  readonly relatedServiceSlugs?: readonly string[];
}

export interface SectorRelationNode extends OrderedPublishable {
  readonly title: string;
  readonly applicableServiceSlugs: readonly string[];
}

export interface ContentIntegrityResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
}

export function filterPublishedAndSort<T extends OrderedPublishable>(entries: readonly T[]): T[] {
  return entries.filter((entry) => entry.status === 'published').sort((a, b) => a.order - b.order);
}

export function validateUniqueSlugs(
  collectionName: string,
  items: readonly { readonly slug: string }[],
): string[] {
  const seen = new Set<string>();
  const errors: string[] = [];
  for (const item of items) {
    if (seen.has(item.slug)) {
      errors.push(`Slug duplicado en ${collectionName}: "${item.slug}"`);
    }
    seen.add(item.slug);
  }
  return errors;
}

export function validateContentRelations(
  services: readonly ServiceRelationNode[],
  sectors: readonly SectorRelationNode[],
): ContentIntegrityResult {
  const errors: string[] = [
    ...validateUniqueSlugs('services', services),
    ...validateUniqueSlugs('sectors', sectors),
  ];

  const serviceSlugs = new Set(services.map((service) => service.slug));
  const sectorSlugs = new Set(sectors.map((sector) => sector.slug));

  for (const service of services) {
    for (const sectorSlug of service.relatedSectorSlugs) {
      if (!sectorSlugs.has(sectorSlug)) {
        errors.push(
          `El servicio "${service.slug}" referencia un sector inexistente: "${sectorSlug}"`,
        );
      }
    }

    for (const relatedServiceSlug of service.relatedServiceSlugs ?? []) {
      if (relatedServiceSlug === service.slug) {
        errors.push(`El servicio "${service.slug}" no puede autorreferenciarse como relacionado`);
      } else if (!serviceSlugs.has(relatedServiceSlug)) {
        errors.push(
          `El servicio "${service.slug}" referencia un servicio inexistente: "${relatedServiceSlug}"`,
        );
      }
    }
  }

  for (const sector of sectors) {
    for (const serviceSlug of sector.applicableServiceSlugs) {
      if (!serviceSlugs.has(serviceSlug)) {
        errors.push(
          `El sector "${sector.slug}" referencia un servicio inexistente: "${serviceSlug}"`,
        );
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
