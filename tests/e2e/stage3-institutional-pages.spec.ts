import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const stage3Routes = [
  {
    route: '/',
    slug: 'inicio',
    expectedH1: 'Soluciones que protegen personas y fortalecen empresas.',
  },
  {
    route: '/nosotros',
    slug: 'nosotros',
    expectedH1: 'Ingeniería, prevención y formación técnica con solvencia real.',
  },
  {
    route: '/sectores',
    slug: 'sectores',
    expectedH1: 'Soluciones técnicas adaptadas a cada sector económico.',
  },
] as const;

const requiredViewports = [
  { width: 320, height: 640 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
] as const;

const shouldCaptureStage3 = process.env.CAPTURE_STAGE3_EVIDENCE === 'true';
const stage3EvidenceDir = path.resolve(process.cwd(), 'artifacts/evidencias/etapa-3');

test.describe('Stage 3 institutional pages (Inicio, Nosotros, Sectores)', () => {
  test('renders /, /nosotros, and /sectores with HTTP 200, proper headings, noindex, and zero broken internal links', async ({
    page,
    request,
  }) => {
    const checkedInternalPaths = new Set<string>();

    for (const item of stage3Routes) {
      const response = await page.goto(item.route);
      expect(response?.status(), `Expected 200 on ${item.route}`).toBe(200);

      // Exactamente un H1 por página y coincidencia con el título corporativo esperado
      const h1s = page.locator('h1');
      await expect(h1s).toHaveCount(1);
      await expect(h1s.first()).toHaveText(item.expectedH1);

      // Prevención de indexación activa por defecto
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        'noindex, nofollow',
      );

      // Ausencia de textos internos de prototipo o plantilla en contenido visible
      const bodyText = await page.locator('main').innerText();
      expect(bodyText).not.toMatch(
        /sprint\s*0|prototipo|fase\s*p0|plantilla\s+legal|lorem\s+ipsum/i,
      );

      // Ausencia de recursos externos CDN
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
      expect(externalUrls).toEqual([]);

      // Verificar que todos los enlaces internos respondan HTTP 200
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
            `Broken internal link "${targetPath}" on ${item.route}`,
          ).toBe(200);
          checkedInternalPaths.add(targetPath);
        }
      }
    }

    // Verificar lema oficial en /nosotros
    await page.goto('/nosotros');
    await expect(page.locator('main')).toContainText(
      'Gestión que construye • Experiencia que respalda • Capacitación que transforma',
    );

    // Verificar presencia de los 8 sectores en /sectores
    await page.goto('/sectores');
    for (const sectorName of [
      'Minería',
      'Construcción',
      'Industria',
      'Educación',
      'Transporte',
      'Comercio',
      'Hotelería',
      'Servicios',
    ]) {
      await expect(page.locator('#grilla-sectores')).toContainText(sectorName);
    }
  });

  test('navigates between Inicio, Nosotros, and Sectores with accurate aria-current and zero overflow across 320px–1440px', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(
      page.locator('header nav[aria-label="Navegación principal"] a[aria-current="page"]'),
    ).toHaveText('Inicio');

    await page
      .locator('header nav[aria-label="Navegación principal"] a', { hasText: 'Nosotros' })
      .click();
    await expect(page).toHaveURL(/\/nosotros\/?$/);
    await expect(
      page.locator('header nav[aria-label="Navegación principal"] a[aria-current="page"]'),
    ).toHaveText('Nosotros');

    await page
      .locator('header nav[aria-label="Navegación principal"] a', { hasText: 'Sectores' })
      .click();
    await expect(page).toHaveURL(/\/sectores\/?$/);
    await expect(
      page.locator('header nav[aria-label="Navegación principal"] a[aria-current="page"]'),
    ).toHaveText('Sectores');

    for (const item of stage3Routes) {
      for (const viewport of requiredViewports) {
        await page.setViewportSize(viewport);
        await page.goto(item.route);
        const hasOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth,
        );
        expect(hasOverflow, `Overflow detected on ${item.route} at ${viewport.width}px`).toBe(
          false,
        );
      }
    }
  });

  test('passes WCAG 2.2 AA axe-core audit and keyboard focus check on /, /nosotros, and /sectores', async ({
    page,
  }) => {
    for (const item of stage3Routes) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(item.route);

      const desktopAxe = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(desktopAxe.violations, `Desktop axe violations on ${item.route}`).toEqual([]);

      // Foco inicial por teclado al skip-link
      await page.keyboard.press('Tab');
      const skipHref = await page.evaluate(() => document.activeElement?.getAttribute('href'));
      expect(skipHref).toBe('#main-content');

      // Auditoría en móvil 390px
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(item.route);
      const mobileAxe = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(mobileAxe.violations, `Mobile axe violations on ${item.route}`).toEqual([]);
    }
  });

  test('captures all 9 Stage 3 full-page PNG evidences in artifacts/evidencias/etapa-3/', async ({
    page,
  }) => {
    test.skip(
      !shouldCaptureStage3,
      'Set CAPTURE_STAGE3_EVIDENCE=true to generate Stage 3 visual evidence PNGs.',
    );

    fs.mkdirSync(stage3EvidenceDir, { recursive: true });

    const captureMatrix = [
      { suffix: 'desktop-1440px', width: 1440, height: 900 },
      { suffix: 'tablet-768px', width: 768, height: 1024 },
      { suffix: 'mobile-390px', width: 390, height: 844 },
    ] as const;

    for (const item of stage3Routes) {
      for (const vp of captureMatrix) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.goto(item.route, { waitUntil: 'networkidle' });
        await page.screenshot({
          path: path.join(stage3EvidenceDir, `${item.slug}-${vp.suffix}.png`),
          fullPage: true,
        });
      }
    }
  });
});
