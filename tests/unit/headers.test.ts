import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildCloudflareHeadersFile,
  buildStrictCsp,
  extractInlineScriptHashesFromHtml,
  hasValidHttpsSiteUrl,
} from '@/lib/headers';

describe('HTTP security headers and environment isolation (preproduction vs production)', () => {
  it('computes SHA-256 hashes only for executable inline scripts and ignores JSON-LD or external scripts', () => {
    const sampleHtml = `
      <script type="application/ld+json">{"@type":"Organization"}</script>
      <script type="module" src="/_astro/app.js"></script>
      <script type="module">console.log("dualcom");</script>
    `;
    const hashes = extractInlineScriptHashesFromHtml(sampleHtml);
    expect(hashes).toHaveLength(1);
    expect(hashes[0]).toMatch(/^'sha256-[A-Za-z0-9+/=]+'$/);

    const csp = buildStrictCsp(hashes);
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain(`script-src 'self' ${hashes[0]}`);
    expect(csp).toContain("style-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).not.toContain('unsafe-eval');
  });

  it('emits X-Robots-Tag noindex and omits HSTS in preproduction/default mode', () => {
    const output = buildCloudflareHeadersFile({
      scriptHashes: ["'sha256-TESTHASH='"],
      allowIndexing: false,
      siteUrl: null,
      enableHsts: true,
    });

    expect(output).toContain('preproduction-noindex');
    expect(output).toContain('X-Robots-Tag: noindex, nofollow');
    expect(output).toContain('X-Content-Type-Options: nosniff');
    expect(output).toContain('Referrer-Policy: strict-origin-when-cross-origin');
    expect(output).toContain(
      'Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    );
    expect(output).not.toContain('interest-cohort');
    expect(output).toContain('X-Frame-Options: DENY');
    expect(output).not.toContain('Strict-Transport-Security');
  });

  it('prevents temporary preproduction global noindex from leaking into indexed production builds', () => {
    const prodNoHsts = buildCloudflareHeadersFile({
      scriptHashes: ["'sha256-TESTHASH='"],
      allowIndexing: true,
      siteUrl: 'https://www.dualcom-ejemplo.pe',
      enableHsts: false,
    });

    expect(prodNoHsts).toContain('production-indexed');
    const rootBlock = prodNoHsts.split('/_astro/*')[0] ?? '';
    expect(rootBlock).not.toContain('X-Robots-Tag: noindex, nofollow');
    expect(rootBlock).not.toContain('Strict-Transport-Security');
    // Restricted routes remain protected against indexing even in production
    expect(prodNoHsts).toContain('/privacidad\n  X-Robots-Tag: noindex, nofollow');
    expect(prodNoHsts).toContain('/blog\n  X-Robots-Tag: noindex, nofollow');
    expect(prodNoHsts).toContain('/404\n  X-Robots-Tag: noindex, nofollow');

    const prodWithHsts = buildCloudflareHeadersFile({
      scriptHashes: ["'sha256-TESTHASH='"],
      allowIndexing: true,
      siteUrl: 'https://www.dualcom-ejemplo.pe',
      enableHsts: true,
    });
    expect(prodWithHsts).toContain(
      'Strict-Transport-Security: max-age=31536000; includeSubDomains',
    );
    expect(prodWithHsts).not.toContain('preload');
  });

  it('enforces valid HTTPS site URLs and ensures no static public/_headers file hardcodes staging rules', () => {
    expect(hasValidHttpsSiteUrl('https://dualcom.pe')).toBe(true);
    expect(hasValidHttpsSiteUrl('http://dualcom.pe')).toBe(false);
    expect(hasValidHttpsSiteUrl('')).toBe(false);
    expect(fs.existsSync(path.resolve(process.cwd(), 'public/_headers'))).toBe(false);
  });
});
