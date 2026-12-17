import path from 'node:path';
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const requiredViewports = [
  { width: 320, height: 640 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
] as const;

const shouldCaptureEvidence = process.env.CAPTURE_EVIDENCE === 'true';
const evidenceDir = process.env.EVIDENCE_DIR
  ? path.resolve(process.cwd(), process.env.EVIDENCE_DIR)
  : path.resolve(process.cwd(), 'artifacts/evidencias/etapa-2');

test.describe('Stage 2 Tailwind CSS v4 design system & reusable components', () => {
  test('renders demo page with compiled Tailwind utilities, shared tokens, and zero external CDNs', async ({
    page,
  }) => {
    const response = await page.goto('/demo-componentes');
    expect(response?.status()).toBe(200);

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex, nofollow',
    );

    // Verificar ausencia total de CDN externos (Tailwind CDN, Google Fonts, imágenes externas de Stitch)
    const externalResources = await page.evaluate(() => {
      const scripts = Array.from(document.querySelectorAll('script[src]')).map(
        (el) => el.getAttribute('src') ?? '',
      );
      const links = Array.from(document.querySelectorAll('link[href]')).map(
        (el) => el.getAttribute('href') ?? '',
      );
      const imgs = Array.from(document.querySelectorAll('img[src]')).map(
        (el) => el.getAttribute('src') ?? '',
      );
      return [...scripts, ...links, ...imgs].filter((url) => /^https?:\/\//i.test(url));
    });
    expect(externalResources).toEqual([]);

    // Verificar estilos compilados por Tailwind v4 a partir de design-tokens.css
    const computed = await page.evaluate(() => {
      const header = document.querySelector('header');
      const headerBg = header ? getComputedStyle(header).backgroundColor : '';
      const ctaLink = document.querySelector('main a[href^="mailto:"]');
      const ctaStyles = ctaLink ? getComputedStyle(ctaLink) : null;
      return {
        headerBg,
        ctaBg: ctaStyles?.backgroundColor ?? '',
        ctaRadius: ctaStyles?.borderRadius ?? '',
      };
    });

    expect(computed.headerBg).toBe('rgb(0, 78, 98)');
    expect(computed.ctaBg).toBe('rgb(199, 21, 23)');
    expect(computed.ctaRadius).toBe('8px');

    // Verificar altura mínima >= 44px en botones principales visibles
    const primaryCtaBox = await page.locator('main a[href^="mailto:"]').first().boundingBox();
    expect(primaryCtaBox?.height ?? 0).toBeGreaterThanOrEqual(44);
  });

  test('has zero horizontal overflow across 320px, 390px, 768px, 1024px, and 1440px', async ({
    page,
  }) => {
    for (const route of ['/', '/demo-componentes']) {
      for (const viewport of requiredViewports) {
        await page.setViewportSize(viewport);
        await page.goto(route);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth,
        );
        expect(overflow, `Overflow on ${route} at ${viewport.width}px`).toBe(false);
      }
    }
  });

  test('mobile menu supports keyboard open, focus management, Escape close, and aria-expanded', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/demo-componentes');

    const toggle = page.locator('#mobile-menu-toggle');
    const drawer = page.locator('#mobile-nav-drawer');

    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(drawer).toBeHidden();

    // Abrir menú con foco y teclado
    await toggle.focus();
    await page.keyboard.press('Enter');

    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(drawer).toBeVisible();

    const focusInsideDrawer = await page.evaluate(() => {
      const nav = document.getElementById('mobile-nav-drawer');
      return Boolean(nav && document.activeElement && nav.contains(document.activeElement));
    });
    expect(focusInsideDrawer).toBe(true);

    // Auditar accesibilidad con menú móvil abierto
    const mobileMenuAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(mobileMenuAxe.violations).toEqual([]);

    // Cerrar con Escape y verificar retorno de foco al botón hamburguesa
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(drawer).toBeHidden();

    const activeId = await page.evaluate(() => document.activeElement?.id);
    expect(activeId).toBe('mobile-menu-toggle');
  });

  test('accordion FAQ operates natively and passes WCAG 2.2 AA audit on desktop', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/demo-componentes');

    const firstDetails = page.locator('details').first();
    const firstSummary = firstDetails.locator('summary');
    await expect(firstDetails).not.toHaveAttribute('open', '');

    await firstSummary.click();
    await expect(firstDetails).toHaveAttribute('open', '');

    const axeResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(axeResults.violations).toEqual([]);
  });

  test('captures Stage 2 visual evidence PNGs when CAPTURE_EVIDENCE=true', async ({ page }) => {
    test.skip(!shouldCaptureEvidence, 'Set CAPTURE_EVIDENCE=true to regenerate PNG evidence.');

    fs.mkdirSync(evidenceDir, { recursive: true });

    // 1. Desktop 1440px (above-the-fold) y vista completa de componentes
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/demo-componentes', { waitUntil: 'networkidle' });
    await page.screenshot({
      path: path.join(evidenceDir, 'desktop-1440px.png'),
      fullPage: false,
    });
    await page.screenshot({
      path: path.join(evidenceDir, 'components-full-1440px.png'),
      fullPage: true,
    });

    // 2. Tablet 768px
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/demo-componentes', { waitUntil: 'networkidle' });
    await page.screenshot({
      path: path.join(evidenceDir, 'tablet-768px.png'),
      fullPage: false,
    });

    // 3. Mobile 390px y menú móvil abierto
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/demo-componentes', { waitUntil: 'networkidle' });
    await page.screenshot({
      path: path.join(evidenceDir, 'mobile-390px.png'),
      fullPage: false,
    });

    await page.locator('#mobile-menu-toggle').click();
    await expect(page.locator('#mobile-nav-drawer')).toBeVisible();
    await page.screenshot({
      path: path.join(evidenceDir, 'mobile-390px-menu-open.png'),
      fullPage: false,
    });
  });
});
