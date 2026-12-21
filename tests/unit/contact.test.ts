import { describe, expect, it } from 'vitest';
import {
  buildMailtoUrl,
  buildTelUrl,
  buildWhatsAppUrl,
  isApprovedBrochurePath,
} from '@/lib/contact';

describe('contact helpers', () => {
  it('builds a clean RFC 6068 mailto URL with %20 spaces, %2B literal plus, and %0D%0A CRLF line breaks', () => {
    expect(buildMailtoUrl({ email: 'dualcomsrl@gmail.com' })).toBe('mailto:dualcomsrl@gmail.com');

    const withParams = buildMailtoUrl({
      email: 'dualcomsrl@gmail.com',
      subject: 'Solicitud de cotización',
      body: 'Hola equipo DUALCOM',
    });
    expect(withParams).toBe(
      'mailto:dualcomsrl@gmail.com?subject=Solicitud%20de%20cotizaci%C3%B3n&body=Hola%20equipo%20DUALCOM',
    );
    expect(withParams).not.toContain('+');
  });

  it('encodes special characters (&, ?, #, %, +, accents) without double encoding and strips line breaks from subject', () => {
    const url = buildMailtoUrl({
      email: 'dualcomsrl@gmail.com',
      subject: 'Auditoría SG-SST\r\nSede #1 & 100% + MTPE?\nRevisión',
      body: 'Línea 1: Teléfono +51 944 326 402\nLínea 2: Seguridad & Salud (100%)\r\nLínea 3: Sede #2? Consulta\rLínea 4: Área técnica',
    });

    const [prefix, rawQuery] = url.split('?');
    expect(prefix).toBe('mailto:dualcomsrl@gmail.com');
    expect(rawQuery).toBeDefined();
    // Ningún "+" crudo debe aparecer en el query RFC 6068
    expect(rawQuery).not.toContain('+');

    const parts = Object.fromEntries((rawQuery ?? '').split('&').map((p) => p.split('=')));
    const encodedSubject = parts.subject ?? '';
    const encodedBody = parts.body ?? '';

    // El asunto no admite saltos de línea (%0D o %0A)
    expect(encodedSubject).not.toMatch(/%0[DA]/i);
    expect(encodedSubject).toContain('%20');
    expect(encodedSubject).toContain('%2B');
    expect(encodedSubject).toContain('%26');
    expect(encodedSubject).toContain('%3F');
    expect(encodedSubject).toContain('%23');
    expect(encodedSubject).toContain('%25');
    // Sin doble codificación (%2520 solo aparecería si se re-codificara)
    expect(encodedSubject).not.toContain('%2520');
    expect(decodeURIComponent(encodedSubject)).toBe(
      'Auditoría SG-SST Sede #1 & 100% + MTPE? Revisión',
    );

    // El cuerpo normaliza \n, \r\n y \r a %0D%0A (CRLF) sin %0A sueltos
    expect(encodedBody).toContain('%0D%0A');
    expect(encodedBody.replace(/%0D%0A/g, '')).not.toMatch(/%0[DA]/i);
    expect(encodedBody).toContain('%2B51%20944%20326%20402');
    expect(encodedBody).toContain('100%25');
    expect(encodedBody).toContain('%26');
    expect(encodedBody).toContain('%232%3F');
    expect(encodedBody).not.toContain('%2520');
    expect(decodeURIComponent(encodedBody)).toBe(
      'Línea 1: Teléfono +51 944 326 402\r\nLínea 2: Seguridad & Salud (100%)\r\nLínea 3: Sede #2? Consulta\r\nLínea 4: Área técnica',
    );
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
