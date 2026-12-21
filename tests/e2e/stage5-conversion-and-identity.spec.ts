import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const stage5Routes = ['/contacto', '/cotizacion', '/privacidad', '/404'] as const;

const requiredViewports = [
  { width: 320, height: 640 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
] as const;

const shouldCaptureStage5 = process.env.CAPTURE_STAGE5_EVIDENCE === 'true';
const stage5EvidenceDir = path.resolve(process.cwd(), 'artifacts/evidencias/etapa-5');

test.describe('Stage 5 corporate identity, contact, quote assistant, privacy, 404, and WhatsApp CTA', () => {
  test('renders /contacto, /cotizacion, /privacidad, and /404 with official logo, confirmed corporate data, zero secondary phone, and zero broken links', async ({
    page,
    request,
  }) => {
    const checkedInternalPaths = new Set<string>();

    for (const route of stage5Routes) {
      const response = await page.goto(route);
      expect(response?.status(), `Expected 200 on ${route}`).toBe(200);

      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        'noindex, nofollow',
      );

      // Verificar carga real del logotipo oficial local y ausencia del texto temporal de desarrollo
      const headerLogo = page.locator('header img[alt*="DUALCOM INGENIEROS S.R.L."]');
      await expect(headerLogo).toHaveCount(1);
      const logoLoaded = await headerLogo.evaluate(
        (img) => img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0,
      );
      expect(logoLoaded, `Header official logo did not load on ${route}`).toBe(true);

      const fullText = await page.locator('body').innerText();
      expect(fullText).not.toContain('Texto temporal (dev)');
      expect(fullText).not.toMatch(/928\s*876\s*259/);

      // Verificar ausencia de enlaces internos rotos
      const internalLinks = await page.evaluate(() =>
        Array.from(document.querySelectorAll('a[href^="/"]'))
          .map((el) => el.getAttribute('href') ?? '')
          .map((href) => href.split(/[?#]/)[0] || '/'),
      );

      for (const targetPath of new Set(internalLinks)) {
        if (!checkedInternalPaths.has(targetPath)) {
          const linkRes = await request.get(targetPath);
          expect(linkRes.status(), `Broken link ${targetPath} on ${route}`).toBe(200);
          checkedInternalPaths.add(targetPath);
        }
      }
    }

    // Verificar datos corporativos confirmados en /contacto y footer
    await page.goto('/contacto');
    await expect(page.locator('main')).toContainText('20604438901');
    await expect(page.locator('main')).toContainText('+51 944 326 402');
    await expect(page.locator('main')).toContainText('Cajamarca, Perú');
    await expect(page.locator('main')).toContainText('César Enrique Arana Narro');
    await expect(page.locator('main a[href="tel:+51944326402"]').first()).toBeVisible();
    await expect(page.locator('main a[href^="https://wa.me/51944326402"]').first()).toBeVisible();
    await expect(page.locator('main a[href^="mailto:dualcomsrl@gmail.com"]').first()).toBeVisible();

    // Verificar lema oficial legible como texto HTML en el pie de página
    await expect(page.getByRole('contentinfo')).toContainText(
      'Gestión que construye · Experiencia que respalda · Capacitación que transforma',
    );

    // Verificar botón flotante de WhatsApp
    const floatingWa = page.locator('[data-whatsapp-floating="true"]');
    await expect(floatingWa).toBeVisible();
    const waHref = await floatingWa.getAttribute('href');
    expect(waHref).toContain('https://wa.me/51944326402?text=');
    expect(decodeURIComponent(waHref ?? '')).toContain(
      'Hola, quisiera recibir información sobre los servicios de DUALCOM INGENIEROS.',
    );
    const waBox = await floatingWa.boundingBox();
    expect(waBox?.height ?? 0).toBeGreaterThanOrEqual(44);
    expect(waBox?.width ?? 0).toBeGreaterThanOrEqual(44);

    // Verificar aviso legal en /privacidad (Ley 29733 y D.S. 016-2024-JUS)
    await page.goto('/privacidad');
    await expect(page.locator('main')).toContainText('29733');
    await expect(page.locator('main')).toContainText('016-2024-JUS');
    await expect(page.locator('main')).toContainText('20604438901');

    // Verificar página 404 con las 3 acciones obligatorias
    await page.goto('/404');
    await expect(page.locator('main a[href="/"]')).toBeVisible();
    await expect(page.locator('main a[href="/servicios"]')).toBeVisible();
    await expect(page.locator('main a[href="/contacto"]')).toBeVisible();
  });

  test('supports contextual quote prefill, accessible validation, editable summary, channel links, clipboard copy, and zero unauthorized storage', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    // 0. Verificar que /cotizacion cargue sin datos ficticios precargados
    await page.goto('/cotizacion');
    await expect(page.locator('#companyName')).toHaveValue('');
    await expect(page.locator('#ruc')).toHaveValue('');
    await expect(page.locator('#contactName')).toHaveValue('');
    await expect(page.locator('#contactEmail')).toHaveValue('');

    // 1. Navegación contextual desde ficha de servicio MTPE -> /cotizacion?servicio=auditoria-legal-sg-sst-mtpe
    await page.goto('/servicios/auditoria-legal-sg-sst-mtpe');
    await page
      .locator('main a[href="/cotizacion?servicio=auditoria-legal-sg-sst-mtpe"]')
      .first()
      .click();
    await expect(page).toHaveURL(/\/cotizacion\?servicio=auditoria-legal-sg-sst-mtpe$/);
    await expect(page.locator('#serviceKey')).toHaveValue('auditoria-legal-sg-sst-mtpe');
    await expect(page.locator('#quote-prefill-notice')).toBeVisible();

    // 2. Ignorar parámetros no autorizados
    await page.goto('/cotizacion?servicio=no-autorizado&correo=fake@example.com');
    await expect(page.locator('#serviceKey')).toHaveValue('');
    await expect(page.locator('#quote-prefill-notice')).toBeHidden();

    // 3. Validación accesible ante envío incompleto
    await page.goto('/cotizacion?programa=training');
    await expect(page.locator('#serviceKey')).toHaveValue('training');
    await page.locator('#generate-quote-summary-btn').click();
    await expect(page.locator('#quote-error-summary')).toBeVisible();
    await expect(page.locator('#companyName')).toHaveAttribute('aria-invalid', 'true');

    // Auditar accesibilidad con errores de validación visibles
    const errorsAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(errorsAxe.violations).toEqual([]);

    // 4. Completar formulario y generar resumen editable
    await page.fill('#companyName', 'Industrias Cajamarca S.A.C.');
    await page.selectOption('#organizationType', 'Pequeña o mediana empresa (PYME)');
    await page.selectOption('#sector', 'Industria');
    await page.fill('#ruc', '20555666777');
    await page.selectOption('#department', 'Cajamarca');
    await page.fill('#city', 'Cajamarca');
    await page.fill('#workersCount', '35 trabajadores');
    await page.fill('#sitesCount', '1');
    await page.fill(
      '#description',
      'Solicitamos programa de formación de brigadas y respuesta ante emergencias para nuestra planta.',
    );
    await page.fill('#contactName', 'Lucía Fernández');
    await page.fill('#contactRole', 'Coordinadora de SST');
    await page.fill('#contactEmail', 'lfernandez@industrias.example');
    await page.fill('#contactPhone', '+51 987 654 321');

    await page.locator('#generate-quote-summary-btn').click();
    await expect(page.locator('#quote-error-summary')).toBeHidden();
    await expect(page.locator('#quote-review-ready')).toBeVisible();

    // Verificar gestión automática de foco en el resumen editable generado
    await expect(page.locator('#quote-summary-textarea')).toBeFocused();

    const summaryValue = await page.locator('#quote-summary-textarea').inputValue();
    expect(summaryValue).toContain('SOLICITUD DE COTIZACIÓN — DUALCOM INGENIEROS');
    expect(summaryValue).toContain('Empresa: Industrias Cajamarca S.A.C.');
    expect(summaryValue).toContain('RUC: 20555666777');
    expect(summaryValue).toContain('DUALCOM TRAINING');
    expect(summaryValue).not.toContain('Fecha estimada:');

    // Verificar que editar el resumen actualiza dinámicamente los enlaces de WhatsApp y correo (RFC 6068)
    const editedNote = `${summaryValue}\nNota adicional: Atención en turno mañana & tarde (100% presencial) #2? +51 987 654 321`;
    await page.locator('#quote-summary-textarea').fill(editedNote);

    const waHref = await page.locator('#quote-whatsapp-link').getAttribute('href');
    expect(waHref).toMatch(/^https:\/\/wa\.me\/51944326402\?text=/);
    expect(decodeURIComponent(waHref ?? '')).toContain('Nota adicional: Atención en turno mañana');
    const mailHref = await page.locator('#quote-email-link').getAttribute('href');
    expect(mailHref).toMatch(/^mailto:dualcomsrl@gmail\.com\?subject=.*&body=/);
    expect(mailHref).not.toContain('+');
    expect(mailHref).toContain('%20');
    expect(mailHref).toContain('%0D%0A');
    expect(mailHref).toContain('%2B51%20987%20654%20321');
    expect(mailHref).toContain('%26');
    expect(mailHref).toContain('100%25');
    expect(mailHref).toContain('%232%3F');
    const mailQuery = (mailHref ?? '').split('?')[1] ?? '';
    const mailParams = Object.fromEntries(mailQuery.split('&').map((p) => p.split('=')));
    expect(mailParams.subject).not.toMatch(/%0[DA]/i);
    expect(decodeURIComponent(mailParams.body ?? '')).toContain(
      'Nota adicional: Atención en turno mañana & tarde (100% presencial) #2? +51 987 654 321',
    );

    // Probar copia al portapapeles
    await page.locator('#quote-copy-btn').click();
    await expect(page.locator('#quote-copy-feedback')).toBeVisible();

    // Auditar accesibilidad con resumen generado
    const summaryAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(summaryAxe.violations).toEqual([]);

    // Verificar ausencia total de almacenamiento local o cookies comerciales
    const storageState = await page.evaluate(() => ({
      localStorageLength: window.localStorage.length,
      sessionStorageLength: window.sessionStorage.length,
      cookies: document.cookie,
    }));
    expect(storageState).toEqual({
      localStorageLength: 0,
      sessionStorageLength: 0,
      cookies: '',
    });
  });

  test('passes responsive 320px–1440px overflow check and WCAG 2.2 AA audit across Stage 5 routes', async ({
    page,
  }) => {
    for (const route of ['/', ...stage5Routes]) {
      for (const viewport of requiredViewports) {
        await page.setViewportSize(viewport);
        await page.goto(route);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth,
        );
        expect(overflow, `Overflow detected on ${route} at ${viewport.width}px`).toBe(false);
      }
    }

    for (const route of stage5Routes) {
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
  });

  test('captures Stage 5 visual evidence PNGs in artifacts/evidencias/etapa-5/', async ({
    page,
  }) => {
    test.skip(
      !shouldCaptureStage5,
      'Set CAPTURE_STAGE5_EVIDENCE=true to generate Stage 5 visual evidence PNGs.',
    );

    fs.mkdirSync(stage5EvidenceDir, { recursive: true });

    const responsivePages = [
      { slug: 'inicio-logo-oficial', route: '/' },
      { slug: 'contacto', route: '/contacto' },
      { slug: 'cotizacion', route: '/cotizacion' },
      { slug: 'privacidad', route: '/privacidad' },
      { slug: 'error-404', route: '/404' },
      { slug: 'training', route: '/training' },
    ] as const;

    const matrix = [
      { suffix: 'desktop-1440px', width: 1440, height: 900 },
      { suffix: 'tablet-768px', width: 768, height: 1024 },
      { suffix: 'mobile-390px', width: 390, height: 844 },
    ] as const;

    for (const target of responsivePages) {
      for (const vp of matrix) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.goto(target.route, { waitUntil: 'networkidle' });
        await page.screenshot({
          path: path.join(stage5EvidenceDir, `${target.slug}-${vp.suffix}.png`),
          fullPage: true,
        });
      }
    }

    // Cabecera + menú móvil abierto + botón flotante WhatsApp (viewport)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.locator('#mobile-menu-toggle').click();
    await expect(page.locator('#mobile-nav-drawer')).toBeVisible();
    await page.screenshot({
      path: path.join(stage5EvidenceDir, 'cabecera-menu-movil-390px.png'),
      fullPage: false,
    });

    // Integración del portafolio corporativo en Inicio
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.locator('#portafolio').scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(stage5EvidenceDir, 'portafolio-integracion-1440px.png'),
      fullPage: false,
    });

    // Pie de página actualizado y botón flotante WhatsApp en escritorio
    await page.getByRole('contentinfo').scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(stage5EvidenceDir, 'footer-y-whatsapp-flotante-1440px.png'),
      fullPage: false,
    });

    // Cotización con servicio precargado
    await page.goto('/cotizacion?servicio=auditoria-legal-sg-sst-mtpe', {
      waitUntil: 'networkidle',
    });
    await page.screenshot({
      path: path.join(stage5EvidenceDir, 'cotizacion-precargada-desktop-1440px.png'),
      fullPage: true,
    });

    // Errores de validación
    await page.locator('#generate-quote-summary-btn').click();
    await expect(page.locator('#quote-error-summary')).toBeVisible();
    await page.screenshot({
      path: path.join(stage5EvidenceDir, 'cotizacion-errores-validacion-1440px.png'),
      fullPage: true,
    });

    // Resumen generado
    await page.fill('#companyName', 'Industrias Cajamarca S.A.C.');
    await page.selectOption('#organizationType', 'Pequeña o mediana empresa (PYME)');
    await page.selectOption('#sector', 'Industria');
    await page.fill('#ruc', '20555666777');
    await page.selectOption('#department', 'Cajamarca');
    await page.fill('#city', 'Cajamarca');
    await page.fill('#workersCount', '35 trabajadores');
    await page.fill('#sitesCount', '1');
    await page.fill(
      '#description',
      'Solicitamos auditoría legal periódica del SG-SST con auditor autorizado MTPE para nuestra sede principal.',
    );
    await page.fill('#contactName', 'Lucía Fernández');
    await page.fill('#contactRole', 'Coordinadora de SST');
    await page.fill('#contactEmail', 'lfernandez@industrias.example');
    await page.fill('#contactPhone', '+51 987 654 321');
    await page.locator('#generate-quote-summary-btn').click();
    await expect(page.locator('#quote-review-ready')).toBeVisible();
    await page.screenshot({
      path: path.join(stage5EvidenceDir, 'cotizacion-resumen-generado-1440px.png'),
      fullPage: true,
    });
  });
});
