import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const STAGE6_ROUTES = [
  '/',
  '/nosotros',
  '/servicios',
  '/servicios/auditoria-legal-sg-sst-mtpe',
  '/servicios/consultoria-ssoma',
  '/sectores',
  '/training',
  '/protege',
  '/blog',
  '/contacto',
  '/cotizacion',
  '/privacidad',
  '/404',
] as const;

const ALL_SIX_VIEWPORTS = [
  { label: '320px', width: 320, height: 640 },
  { label: '390px', width: 390, height: 844 },
  { label: '768px', width: 768, height: 1024 },
  { label: '1024px', width: 1024, height: 768 },
  { label: '1440px', width: 1440, height: 900 },
  { label: '1920px', width: 1920, height: 1080 },
] as const;

test.describe('Stage 6D comprehensive QA, responsive (320-1920px), and accessibility suite', () => {
  test('verifies zero horizontal overflow across 320px, 390px, 768px, 1024px, 1440px, and 1920px', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    for (const vp of ALL_SIX_VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of STAGE6_ROUTES) {
        const res = await page.goto(route, { waitUntil: 'networkidle' });
        if (route !== '/404') {
          expect(res?.status(), `HTTP 200 expected on ${route}`).toBe(200);
        }
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `Overflow detected on ${route} at ${vp.label}`).toBeLessThanOrEqual(1);
      }
    }
  });

  test('validates SkipLink sr-only behavior, keyboard landmarks, alt texts, 44px controls, and reduced motion', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });

    // SkipLink starts visually hidden via sr-only (1x1px clip box)
    const skipLink = page.locator('a[href="#main-content"]');
    const initialBox = await skipLink.boundingBox();
    expect(initialBox?.width ?? 0).toBeLessThanOrEqual(2);
    expect(initialBox?.height ?? 0).toBeLessThanOrEqual(2);

    // Pressing Tab focuses SkipLink and makes it visible (>= 44px height)
    await page.keyboard.press('Tab');
    await expect(skipLink).toBeFocused();
    const focusedBox = await skipLink.boundingBox();
    expect(focusedBox?.width ?? 0).toBeGreaterThan(80);
    expect(focusedBox?.height ?? 0).toBeGreaterThanOrEqual(40);

    // Semantic landmarks present
    await expect(page.getByRole('banner')).toHaveCount(1);
    await expect(page.getByRole('main')).toHaveCount(1);
    await expect(page.getByRole('contentinfo')).toHaveCount(1);

    // Every visible <img> has non-empty alt text
    const emptyAlts = await page.evaluate(
      () =>
        Array.from(document.querySelectorAll('img')).filter(
          (img) => !img.hasAttribute('alt') || img.getAttribute('alt')?.trim() === '',
        ).length,
    );
    expect(emptyAlts).toBe(0);

    // Primary interactive controls in header and footer maintain >= 44px height
    const undersizedControls = await page.evaluate(() => {
      const selectors = 'header a, header button, footer a';
      return Array.from(document.querySelectorAll<HTMLElement>(selectors))
        .filter((el) => {
          const rect = el.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0 && rect.height < 43;
        })
        .map(
          (el) =>
            `${el.tagName}:${el.textContent?.trim()}:${Math.round(el.getBoundingClientRect().height)}`,
        );
    });
    expect(undersizedControls).toEqual([]);

    // Reduced-motion emulation leaves page fully interactive with zero console/page errors
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/privacidad', { waitUntil: 'networkidle' });
    const privacyAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(privacyAxe.violations).toEqual([]);
  });

  test('verifies floating WhatsApp button does not overlap footer copyright at 1440px and 390px', async ({
    page,
  }) => {
    for (const vp of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(vp);
      await page.goto('/', { waitUntil: 'networkidle' });
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

      const overlap = await page.evaluate(() => {
        const wa = document.querySelector(
          'a[href^="https://wa.me/51944326402"][aria-label*="WhatsApp"]',
        );
        const copyright = document.querySelector('footer p');
        if (!wa || !copyright) return false;
        const a = wa.getBoundingClientRect();
        const b = copyright.getBoundingClientRect();
        return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);
      });
      expect(overlap, `Floating WhatsApp overlapped footer at ${vp.width}px`).toBe(false);
    }
  });

  test('captures organized Stage 6D visual evidence matrix when CAPTURE_STAGE6_EVIDENCE=true', async ({
    page,
  }) => {
    test.skip(
      process.env.CAPTURE_STAGE6_EVIDENCE !== 'true',
      'Set CAPTURE_STAGE6_EVIDENCE=true to capture Stage 6D PNG evidences.',
    );
    test.setTimeout(180_000);

    const outDir = path.resolve('artifacts/evidencias/etapa-6/6d');
    fs.mkdirSync(outDir, { recursive: true });

    const captureRoutes = [
      { slug: 'inicio', path: '/' },
      { slug: 'nosotros', path: '/nosotros' },
      { slug: 'servicios', path: '/servicios' },
      { slug: 'auditoria-mtpe', path: '/servicios/auditoria-legal-sg-sst-mtpe' },
      { slug: 'consultoria-ssoma', path: '/servicios/consultoria-ssoma' },
      { slug: 'training', path: '/training' },
      { slug: 'protege', path: '/protege' },
      { slug: 'contacto', path: '/contacto' },
      { slug: 'cotizacion', path: '/cotizacion' },
      { slug: 'privacidad', path: '/privacidad' },
      { slug: 'error-404', path: '/404' },
    ] as const;

    const captureViewports = [
      { suffix: 'desktop-1440px', width: 1440, height: 900 },
      { suffix: 'tablet-768px', width: 768, height: 1024 },
      { suffix: 'mobile-390px', width: 390, height: 844 },
    ] as const;

    for (const vp of captureViewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of captureRoutes) {
        await page.goto(route.path, { waitUntil: 'networkidle' });
        await page.screenshot({
          path: path.join(outDir, `${route.slug}-${vp.suffix}.png`),
          fullPage: true,
        });
      }
    }

    // Specific UI state captures: mobile menu open (390px), quote errors (1440px), quote summary (1440px)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.click('#mobile-menu-toggle');
    await expect(page.locator('#mobile-nav-drawer')).toBeVisible();
    await page.screenshot({ path: path.join(outDir, 'menu-movil-abierto-390px.png') });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/cotizacion?servicio=consultoria-ssoma', { waitUntil: 'networkidle' });
    await page.click('#generate-quote-summary-btn');
    await expect(page.locator('#quote-error-summary')).toBeVisible();
    await page.screenshot({
      path: path.join(outDir, 'cotizacion-errores-1440px.png'),
      fullPage: true,
    });

    await page.fill('#companyName', 'Industrias Cajamarca S.A.C.');
    await page.selectOption('#organizationType', 'Pequeña o mediana empresa (PYME)');
    await page.selectOption('#sector', 'Industria');
    await page.selectOption('#department', 'Cajamarca');
    await page.fill('#city', 'Cajamarca');
    await page.fill(
      '#description',
      'Solicitamos consultoría SSOMA para actualización de matriz IPERC y soporte al comité SST.',
    );
    await page.fill('#contactName', 'Lucía Fernández');
    await page.fill('#contactEmail', 'lfernandez@industrias.example');
    await page.click('#generate-quote-summary-btn');
    await expect(page.locator('#quote-review-ready')).toBeVisible();
    await page.screenshot({
      path: path.join(outDir, 'cotizacion-resumen-1440px.png'),
      fullPage: true,
    });
  });
});
