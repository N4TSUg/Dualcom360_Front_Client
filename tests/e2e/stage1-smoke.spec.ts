import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Stage 1 technical verification page', () => {
  test('serves HTTP 200, blocks indexing in local environment, and loads shared tokens', async ({
    page,
    request,
  }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);

    const robotsMeta = page.locator('meta[name="robots"]');
    await expect(robotsMeta).toHaveAttribute('content', 'noindex, nofollow');

    const robotsTxt = await request.get('/robots.txt');
    expect(robotsTxt.status()).toBe(200);
    expect(await robotsTxt.text()).toContain('Disallow: /');

    const tokens = await page.evaluate(() => {
      const styles = getComputedStyle(document.documentElement);
      return {
        petroleum: styles.getPropertyValue('--brand-petroleum').trim(),
        primary: styles.getPropertyValue('--color-primary').trim(),
        cta: styles.getPropertyValue('--color-cta').trim(),
        controlMinHeight: styles.getPropertyValue('--control-min-height').trim(),
      };
    });

    expect(tokens.petroleum.toUpperCase()).toBe('#004E62');
    expect(tokens.primary.toUpperCase()).toBe('#00717D');
    expect(tokens.cta.toUpperCase()).toBe('#C71517');
    expect(tokens.controlMinHeight).toBe('2.75rem');

    // Verificar altura mínima de 44px en controles interactivos
    const ctaBox = await page.locator('.verify-action--cta').boundingBox();
    expect(ctaBox?.height ?? 0).toBeGreaterThanOrEqual(44);
  });

  test('passes automated WCAG 2.2 AA accessibility audit and keyboard focus check', async ({
    page,
  }) => {
    await page.goto('/');

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();

    expect(accessibilityScanResults.violations).toEqual([]);

    // Verificar foco inicial por teclado hacia el skip-link
    await page.keyboard.press('Tab');
    const activeHref = await page.evaluate(() => document.activeElement?.getAttribute('href'));
    expect(activeHref).toBe('#main-content');
  });

  test('has no horizontal overflow at mobile (390px) and desktop (1440px)', async ({ page }) => {
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/');
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(hasOverflow, `Overflow detected at ${width}px`).toBe(false);
    }
  });
});
