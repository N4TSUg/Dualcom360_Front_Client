import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const tokensDir = path.resolve(process.cwd(), 'src/styles/tokens');
const tokensFile = path.join(tokensDir, 'design-tokens.css');
const manifestFile = path.join(tokensDir, 'tokens-manifest.json');

interface TokensManifest {
  readonly version: string;
  readonly file: string;
  readonly sha256: string;
}

describe('corporate design tokens integrity', () => {
  it('matches the approved Sprint 0 SHA-256 checksum byte-for-byte', () => {
    const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf-8')) as TokensManifest;
    const rawBuffer = fs.readFileSync(tokensFile);
    const actualHash = crypto.createHash('sha256').update(rawBuffer).digest('hex').toUpperCase();

    expect(manifest.file).toBe('design-tokens.css');
    expect(actualHash).toBe(manifest.sha256.toUpperCase());
  });
});
