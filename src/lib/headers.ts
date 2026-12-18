import crypto from 'node:crypto';

export interface HeadersBuildOptions {
  readonly scriptHashes: readonly string[];
  readonly allowIndexing: boolean;
  readonly siteUrl?: string | null;
  readonly enableHsts?: boolean;
}

const NON_INDEXABLE_PRODUCTION_PATHS = [
  '/privacidad',
  '/privacidad/*',
  '/blog',
  '/blog/*',
  '/404',
  '/404.html',
] as const;

export function hasValidHttpsSiteUrl(siteUrl?: string | null): boolean {
  if (!siteUrl) return false;
  try {
    const parsed = new URL(siteUrl.trim());
    return parsed.protocol === 'https:' && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export function extractInlineScriptHashesFromHtml(html: string): string[] {
  const hashes = new Set<string>();
  const scriptRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;

  let match: RegExpExecArray | null;
  while ((match = scriptRegex.exec(html)) !== null) {
    const attrs = match[1] ?? '';
    const body = match[2] ?? '';

    if (/type\s*=\s*["']application\/ld\+json["']/i.test(attrs)) continue;
    if (/\bsrc\s*=\s*["'][^"']+["']/i.test(attrs)) continue;
    if (body.trim().length === 0) continue;

    const digest = crypto.createHash('sha256').update(body, 'utf8').digest('base64');
    hashes.add(`'sha256-${digest}'`);
  }

  return [...hashes].sort((a, b) => a.localeCompare(b));
}

export function buildStrictCsp(scriptHashes: readonly string[]): string {
  const uniqueSortedHashes = [...new Set(scriptHashes)].sort((a, b) => a.localeCompare(b));
  const scriptSrc = ["'self'", ...uniqueSortedHashes].join(' ');

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    'upgrade-insecure-requests',
  ].join('; ');
}

export function buildCloudflareHeadersFile(options: HeadersBuildOptions): string {
  const isProductionIndexed = options.allowIndexing && hasValidHttpsSiteUrl(options.siteUrl);
  const csp = buildStrictCsp(options.scriptHashes);

  const rootHeaders: string[] = [
    `  Content-Security-Policy: ${csp}`,
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
    '  X-Frame-Options: DENY',
    '  Cross-Origin-Opener-Policy: same-origin',
  ];

  if (!isProductionIndexed) {
    rootHeaders.push('  X-Robots-Tag: noindex, nofollow');
  } else if (options.enableHsts === true) {
    // Nunca utilizar preload sin autorización expresa de Gerencia
    rootHeaders.push('  Strict-Transport-Security: max-age=31536000; includeSubDomains');
  }

  const blocks: string[] = [
    `# Generated automatically at build time (${isProductionIndexed ? 'production-indexed' : 'preproduction-noindex'})`,
    '/*',
    ...rootHeaders,
    '',
    '/_astro/*',
    '  Cache-Control: public, max-age=31536000, immutable',
  ];

  if (isProductionIndexed) {
    for (const restrictedPath of NON_INDEXABLE_PRODUCTION_PATHS) {
      blocks.push('', restrictedPath, '  X-Robots-Tag: noindex, nofollow');
    }
  }

  return `${blocks.join('\n')}\n`;
}
