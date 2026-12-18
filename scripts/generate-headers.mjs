import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');

function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath));
    } else {
      results.push(fullPath);
    }
  }
  return results;
}

function hasValidHttpsSiteUrl(rawUrl) {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

function collectInlineScriptHashes(htmlFiles) {
  const hashes = new Set();
  const scriptRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;

  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, 'utf8');
    let match;
    while ((match = scriptRegex.exec(html)) !== null) {
      const attrs = match[1] ?? '';
      const body = match[2] ?? '';
      if (/type\s*=\s*["']application\/ld\+json["']/i.test(attrs)) continue;
      if (/\bsrc\s*=\s*["'][^"']+["']/i.test(attrs)) continue;
      if (body.trim().length === 0) continue;

      const digest = crypto.createHash('sha256').update(body, 'utf8').digest('base64');
      hashes.add(`'sha256-${digest}'`);
    }
  }

  return [...hashes].sort((a, b) => a.localeCompare(b));
}

function assertReleaseInvariants() {
  if (!fs.existsSync(distDir)) {
    console.error('ERROR: dist/ directory does not exist. Run astro build first.');
    process.exit(1);
  }
  if (fs.existsSync(path.join(distDir, 'demo-componentes'))) {
    console.error('ERROR: Technical demo route dist/demo-componentes must not exist in release.');
    process.exit(1);
  }
  const brochureConfigured = Boolean(
    process.env.PUBLIC_BROCHURE_URL?.trim() && process.env.PUBLIC_BROCHURE_URL.trim() !== 'none',
  );
  if (!brochureConfigured && fs.existsSync(path.join(distDir, 'docs', 'portafolio-dualcom.pdf'))) {
    console.error('ERROR: Unapproved portfolio PDF must not exist in dist/docs/.');
    process.exit(1);
  }
  if (!fs.existsSync(path.join(distDir, '404.html'))) {
    console.error('ERROR: Static dist/404.html is missing.');
    process.exit(1);
  }
}

assertReleaseInvariants();

const htmlFiles = walkFiles(distDir).filter((file) => file.endsWith('.html'));
const scriptHashes = collectInlineScriptHashes(htmlFiles);
const allowIndexing = process.env.PUBLIC_ALLOW_INDEXING === 'true';
const siteUrl = process.env.PUBLIC_SITE_URL?.trim() ?? '';
const enableHsts = process.env.PUBLIC_ENABLE_HSTS === 'true';
const isProductionIndexed = allowIndexing && hasValidHttpsSiteUrl(siteUrl);

const scriptSrc = ["'self'", ...scriptHashes].join(' ');
const csp = [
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

const rootHeaders = [
  `  Content-Security-Policy: ${csp}`,
  '  X-Content-Type-Options: nosniff',
  '  Referrer-Policy: strict-origin-when-cross-origin',
  '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  '  X-Frame-Options: DENY',
  '  Cross-Origin-Opener-Policy: same-origin',
];

if (!isProductionIndexed) {
  rootHeaders.push('  X-Robots-Tag: noindex, nofollow');
} else if (enableHsts) {
  rootHeaders.push('  Strict-Transport-Security: max-age=31536000; includeSubDomains');
}

const lines = [
  `# Generated automatically at build time (${isProductionIndexed ? 'production-indexed' : 'preproduction-noindex'})`,
  '/*',
  ...rootHeaders,
  '',
  '/_astro/*',
  '  Cache-Control: public, max-age=31536000, immutable',
];

if (isProductionIndexed) {
  for (const restrictedPath of [
    '/privacidad',
    '/privacidad/*',
    '/blog',
    '/blog/*',
    '/404',
    '/404.html',
  ]) {
    lines.push('', restrictedPath, '  X-Robots-Tag: noindex, nofollow');
  }
}

const outputContent = `${lines.join('\n')}\n`;

// Validate Cloudflare Pages _headers limits (max 100 rules, max 2000 chars per header line)
const ruleLines = lines.filter((line) => line.startsWith('/'));
if (ruleLines.length > 100) {
  console.error(`ERROR: _headers rule count (${ruleLines.length}) exceeds Cloudflare limit (100).`);
  process.exit(1);
}
for (const line of lines) {
  if (line.length > 2000) {
    console.error(`ERROR: _headers line exceeds Cloudflare 2000-character limit.`);
    process.exit(1);
  }
}

const outPath = path.join(distDir, '_headers');
fs.writeFileSync(outPath, outputContent, 'utf8');
console.log(
  `[headers] Generated dist/_headers (${isProductionIndexed ? 'production-indexed' : 'preproduction-noindex'}, ${scriptHashes.length} CSP script hash(es), ${htmlFiles.length} HTML files scanned).`,
);
