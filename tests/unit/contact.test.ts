import { describe, expect, it } from 'vitest';
import {
  buildMailtoUrl,
  buildTelUrl,
  buildWhatsAppUrl,
  isApprovedBrochurePath,
} from '@/lib/contact';

describe('contact helpers', () => {
  it('builds a clean mailto URL with optional subject and body', () => {
    expect(buildMailtoUrl({ email: 'dualcomsrl@gmail.com' })).toBe('mailto:dualcomsrl@gmail.com');

    const withParams = buildMailtoUrl({
      email: 'dualcomsrl@gmail.com',
      subject: 'Solicitud de cotización',
      body: 'Hola equipo DUALCOM',
    });
    expect(withParams).toContain('mailto:dualcomsrl@gmail.com?');
    expect(withParams).toContain('subject=Solicitud+de+cotizaci%C3%B3n');
    expect(withParams).toContain('body=Hola+equipo+DUALCOM');
  });

  it('returns null for unconfigured or invalid WhatsApp numbers', () => {
    expect(buildWhatsAppUrl(null)).toBeNull();
    expect(buildWhatsAppUrl('')).toBeNull();
    expect(buildWhatsAppUrl('12345')).toBeNull();
  });

  it('builds a valid WhatsApp URL when a phone number is configured', () => {
    expect(buildWhatsAppUrl('+51 999-888-777')).toBe('https://wa.me/51999888777');
    expect(buildWhatsAppUrl('51999888777', 'Consulta técnica')).toBe(
      'https://wa.me/51999888777?text=Consulta%20t%C3%A9cnica',
    );
  });

  it('builds a valid tel URL and rejects invalid inputs', () => {
    expect(buildTelUrl('51944326402')).toBe('tel:+51944326402');
    expect(buildTelUrl('+51 944 326 402')).toBe('tel:+51944326402');
    expect(buildTelUrl(null)).toBeNull();
    expect(buildTelUrl('123')).toBeNull();
  });

  it('validates brochure PDF paths strictly inside /docs/', () => {
    expect(isApprovedBrochurePath('/docs/portafolio-corporativo-dualcom.pdf')).toBe(true);
    expect(isApprovedBrochurePath('/docs/brochure-2026.PDF')).toBe(true);
    expect(isApprovedBrochurePath(null)).toBe(false);
    expect(isApprovedBrochurePath('https://example.com/file.pdf')).toBe(false);
    expect(isApprovedBrochurePath('/docs/../secret.pdf')).toBe(false);
  });
});
