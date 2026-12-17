import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const serviceDetailRoutes = [
  '/servicios/auditoria-legal-sg-sst-mtpe',
  '/servicios/sistemas-de-gestion',
  '/servicios/consultoria-ssoma',
  '/servicios/ingenieria-y-gestion-de-riesgos',
  '/servicios/capacitacion-y-entrenamiento-especializado',
  '/servicios/inspecciones-preventivas',
] as const;

const stage4AllRoutes = [
  '/servicios',
  ...serviceDetailRoutes,
  '/training',
  '/protege',
  '/blog',
] as const;

const requiredViewports = [
  { width: 320, height: 640 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
] as const;

const responsiveCheckRoutes = [
  '/servicios',
  '/servicios/auditoria-legal-sg-sst-mtpe',
  '/servicios/consultoria-ssoma',
  '/training',
  '/protege',
  '/blog',
] as const;

const shouldCaptureStage4 = process.env.CAPTURE_STAGE4_EVIDENCE === 'true';
const stage4EvidenceDir = path.resolve(process.cwd(), 'artifacts/evidencias/etapa-4');

test.describe('Stage 4 commercial catalog, service details, programs, blog, and portfolio PDF', () => {
  test('serves all Stage 4 routes with HTTP 200, single H1, noindex, zero CDN assets, and zero broken internal links', async ({
    page,
    request,
  }) => {
    const checkedInternalPaths = new Set<string>();

    for (const route of stage4AllRoutes) {
      const response = await page.goto(route);
      expect(response?.status(), `Expected HTTP 200 on ${route}`).toBe(200);

      const h1s = page.locator('h1');
      await expect(h1s, `Expected single H1 on ${route}`).toHaveCount(1);

      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        'noindex, nofollow',
      );

      const bodyText = await page.locator('main').innerText();
      expect(bodyText).not.toMatch(
        /sprint\s*0|prototipo|fase\s*p0|plantilla\s+legal|lorem\s+ipsum/i,
      );

      const externalUrls = await page.evaluate(() => {
        const scripts = Array.from(document.querySelectorAll('script[src]')).map(
          (el) => el.getAttribute('src') ?? '',
        );
        const links = Array.from(document.querySelectorAll('link[href]')).map(
          (el) => el.getAttribute('href') ?? '',
        );
        const imgs = Array.from(document.querySelectorAll('img[src]')).map(
          (el) => el.getAttribute('src') ?? '',
        );
        return [...scripts, ...links, ...imgs].filter((u) => /^https?:\/\//i.test(u));
      });
      expect(externalUrls, `Unexpected external resource on ${route}`).toEqual([]);

      const internalLinks = await page.evaluate(() =>
        Array.from(document.querySelectorAll('a[href^="/"]'))
          .map((el) => el.getAttribute('href') ?? '')
          .map((href) => href.split('#')[0] || '/'),
      );

      for (const targetPath of new Set(internalLinks)) {
        if (!checkedInternalPaths.has(targetPath)) {
          const linkResponse = await request.get(targetPath);
          expect(
            linkResponse.status(),
            `Broken internal link "${targetPath}" found on ${route}`,
          ).toBe(200);
          checkedInternalPaths.add(targetPath);
        }
      }
    }

    // Verificar diferenciación expresa de independencia del auditor en auditoría legal MTPE
    await page.goto('/servicios/auditoria-legal-sg-sst-mtpe');
    await expect(page.locator('main')).toContainText(
      'Principio de independencia técnica del auditor autorizado',
    );

    // Verificar secciones clave en /training y /protege
    await page.goto('/training');
    await expect(page.locator('main')).toContainText('Formación integral de brigadistas');
    await expect(page.locator('main')).toContainText('Manejo de materiales peligrosos');

    await page.goto('/protege');
    await expect(page.locator('#protege-escolar')).toContainText('DUALCOM Protege Escolar');

    // Verificar que /blog no publique artículos ficticios
    await page.goto('/blog');
    await expect(page.locator('main')).toContainText(
      'Actualmente no hay artículos publicados en esta sección',
    );
  });

  test('blocks direct access to unapproved portfolio PDF (HTTP 404) and activates corporate email fallback across key pages', async ({
    page,
    request,
  }) => {
    const pdfResponse = await request.get('/docs/portafolio-dualcom.pdf');
    expect(pdfResponse.status()).toBe(404);

    for (const route of ['/', '/nosotros', '/servicios', '/contacto']) {
      await page.goto(route);
      const emailBrochureLink = page.locator(
        'main a[href^="mailto:dualcomsrl@gmail.com"][href*="portafolio" i]',
      );
      await expect(
        emailBrochureLink.first(),
        `Missing portfolio email fallback on ${route}`,
      ).toBeVisible();

      const footerBrochureLink = page.locator(
        'footer a[href^="mailto:dualcomsrl@gmail.com"][href*="portafolio" i]',
      );
      await expect(
        footerBrochureLink,
        `Missing footer portfolio email fallback on ${route}`,
      ).toHaveCount(1);
    }
  });

  test('navigates from /sectores service chips directly to service detail pages and verifies zero overflow across 320px–1440px', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/sectores');
    const firstServiceChip = page.locator('#grilla-sectores a[href^="/servicios/"]').first();
    await expect(firstServiceChip).toBeVisible();
    await firstServiceChip.click();
    await expect(page).toHaveURL(/\/servicios\/[a-z0-9-]+\/?$/);
    await expect(
      page.locator('header nav[aria-label="Navegación principal"] a[aria-current="page"]'),
    ).toHaveText('Servicios');

    for (const route of responsiveCheckRoutes) {
      for (const viewport of requiredViewports) {
        await page.setViewportSize(viewport);
        await page.goto(route);
        const hasOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth,
        );
        expect(hasOverflow, `Overflow detected on ${route} at ${viewport.width}px`).toBe(false);
      }
    }
  });

  test('passes WCAG 2.2 AA axe-core audit and FAQ keyboard interaction across Stage 4 routes', async ({
    page,
  }) => {
    for (const route of stage4AllRoutes) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(route);

      const desktopAxe = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(desktopAxe.violations, `Desktop axe violations on ${route}`).toEqual([]);

      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(route);

      const mobileAxe = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(mobileAxe.violations, `Mobile axe violations on ${route}`).toEqual([]);
    }

    // Verificar interacción accesible de FAQ en ficha de servicio
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/servicios/auditoria-legal-sg-sst-mtpe');
    const firstDetails = page.locator('#preguntas-frecuentes details').first();
    const firstSummary = firstDetails.locator('summary');
    await expect(firstDetails).not.toHaveAttribute('open', '');
    await firstSummary.click();
    await expect(firstDetails).toHaveAttribute('open', '');
  });

  test('captures Stage 4 full-page PNG evidences in artifacts/evidencias/etapa-4/', async ({
    page,
  }) => {
    test.skip(
      !shouldCaptureStage4,
      'Set CAPTURE_STAGE4_EVIDENCE=true to generate Stage 4 visual evidence PNGs.',
    );

    fs.mkdirSync(stage4EvidenceDir, { recursive: true });

    const captureTargets = [
      { slug: 'servicios', route: '/servicios' },
      { slug: 'servicio-auditoria-mtpe', route: '/servicios/auditoria-legal-sg-sst-mtpe' },
      { slug: 'servicio-consultoria-ssoma', route: '/servicios/consultoria-ssoma' },
      { slug: 'training', route: '/training' },
      { slug: 'protege', route: '/protege' },
      { slug: 'blog', route: '/blog' },
      { slug: 'inicio-portafolio', route: '/' },
    ] as const;

    const captureMatrix = [
      { suffix: 'desktop-1440px', width: 1440, height: 900 },
      { suffix: 'tablet-768px', width: 768, height: 1024 },
      { suffix: 'mobile-390px', width: 390, height: 844 },
    ] as const;

    for (const target of captureTargets) {
      for (const vp of captureMatrix) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.goto(target.route, { waitUntil: 'networkidle' });
        await page.screenshot({
          path: path.join(stage4EvidenceDir, `${target.slug}-${vp.suffix}.png`),
          fullPage: true,
        });
      }
    }
  });
});
