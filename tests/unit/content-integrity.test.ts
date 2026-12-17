import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  filterPublishedAndSort,
  validateContentRelations,
  type SectorRelationNode,
  type ServiceRelationNode,
} from '@/lib/content';

function loadJsonDir<T>(relativeDir: string): T[] {
  const dirPath = path.resolve(process.cwd(), relativeDir);
  const files = fs.readdirSync(dirPath).filter((name) => name.endsWith('.json'));
  return files.map((file) => JSON.parse(fs.readFileSync(path.join(dirPath, file), 'utf-8')) as T);
}

describe('typed content collections integrity', () => {
  const services = loadJsonDir<ServiceRelationNode & Record<string, unknown>>(
    'src/content/services',
  );
  const sectors = loadJsonDir<SectorRelationNode & Record<string, unknown>>('src/content/sectors');

  it('contains the 6 approved published services and 8 approved published sectors', () => {
    const publishedServices = filterPublishedAndSort(services);
    const publishedSectors = filterPublishedAndSort(sectors);

    expect(publishedServices).toHaveLength(6);
    expect(publishedSectors).toHaveLength(8);
  });

  it('validates unique slugs and valid cross-collection relations', () => {
    const result = validateContentRelations(services, sectors);
    expect(result.errors).toEqual([]);
    expect(result.valid).toBe(true);
  });

  it('excludes draft items from published queries', () => {
    const filtered = filterPublishedAndSort([
      { slug: 'draft-item', status: 'draft', order: 1 },
      { slug: 'pub-2', status: 'published', order: 2 },
      { slug: 'pub-1', status: 'published', order: 1 },
    ]);
    expect(filtered.map((item) => item.slug)).toEqual(['pub-1', 'pub-2']);
  });

  it('keeps blog collection free of fictional articles while no approved posts exist', () => {
    const blogDir = path.resolve(process.cwd(), 'src/content/blog');
    const mdFiles = fs.readdirSync(blogDir).filter((name) => name.endsWith('.md'));
    expect(mdFiles).toEqual([]);
  });

  it('marks all 6 services as implemented with rich metadata, FAQs, methodology, and auditor independence', () => {
    for (const service of services) {
      expect(service.routeStatus).toBe('implemented');
      expect(Array.isArray(service.methodologySteps)).toBe(true);
      expect((service.methodologySteps as unknown[]).length).toBe(4);
      expect(Array.isArray(service.faqs)).toBe(true);
      expect((service.faqs as unknown[]).length).toBeGreaterThanOrEqual(2);
      expect(Array.isArray(service.relatedServiceSlugs)).toBe(true);
      expect((service.relatedServiceSlugs as unknown[]).length).toBeGreaterThanOrEqual(2);
    }

    const auditService = services.find((item) => item.slug === 'auditoria-legal-sg-sst-mtpe');
    expect(auditService).toBeDefined();
    expect(typeof auditService?.independenceNotice).toBe('string');
    expect(String(auditService?.independenceNotice).length).toBeGreaterThan(40);
  });

  it('physically excludes unapproved portfolio PDF from public/docs/ until management approval', () => {
    const pdfPath = path.resolve(process.cwd(), 'public/docs/portafolio-dualcom.pdf');
    expect(fs.existsSync(pdfPath)).toBe(false);
  });

  it('includes official corporate logo PNG and derived favicon and excludes secondary phone number across src/', () => {
    const logoPath = path.resolve(process.cwd(), 'src/assets/brand/logo-dualcom.png');
    const faviconPath = path.resolve(process.cwd(), 'public/favicon.png');
    expect(fs.existsSync(logoPath)).toBe(true);
    expect(fs.existsSync(faviconPath)).toBe(true);

    const walk = (dir: string): string[] => {
      const results: string[] = [];
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          results.push(...walk(full));
        } else if (/\.(astro|ts|json|css|md)$/i.test(entry.name)) {
          results.push(full);
        }
      }
      return results;
    };

    const srcFiles = walk(path.resolve(process.cwd(), 'src'));
    for (const file of srcFiles) {
      const content = fs.readFileSync(file, 'utf-8');
      expect(content, `Secondary phone found in ${file}`).not.toMatch(/928\s*876\s*259/);
      expect(content, `Temporary dev logo text found in ${file}`).not.toContain(
        'Texto temporal (dev)',
      );
    }
  });

  it('contains no unapproved services or prototype markers in content JSON files', () => {
    const combinedText = JSON.stringify({ services, sectors });
    const forbiddenPatterns = [
      /monitoreos?\s+ocupacionales?/i,
      /análisis\s+de\s+laboratorio/i,
      /estudios?\s+de\s+agua/i,
      /suministro\s+de\s+señalética/i,
      /sprint\s*0/i,
      /prototipo/i,
      /fase\s*p0/i,
      /lorem\s+ipsum/i,
    ];

    for (const pattern of forbiddenPatterns) {
      expect(combinedText).not.toMatch(pattern);
    }
  });
});
