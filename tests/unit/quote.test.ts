import { describe, expect, it } from 'vitest';
import {
  buildQuoteChannelLinks,
  formatQuoteMessage,
  resolveQuoteContext,
  validateQuoteInput,
  type QuoteFormInput,
} from '@/lib/quote';

const validSample: QuoteFormInput = {
  companyName: 'Constructora Andina S.A.C.',
  organizationType: 'Pequeña o mediana empresa (PYME)',
  sector: 'Construcción',
  ruc: '20123456789',
  department: 'Cajamarca',
  city: 'Cajamarca',
  serviceKey: 'auditoria-legal-sg-sst-mtpe',
  workersCount: '45 colaboradores',
  sitesCount: '2',
  description: 'Requerimos auditoría periódica del SG-SST con auditor autorizado ante el MTPE.',
  estimatedDate: '2026-12-28',
  contactName: 'María López',
  contactRole: 'Jefa de Operaciones',
  contactEmail: 'mlopez@constructora.example',
  contactPhone: '+51 999 111 222',
};

describe('quote assistant logic', () => {
  it('accepts only allowlisted contextual query parameters and ignores arbitrary or personal params', () => {
    expect(resolveQuoteContext(new URLSearchParams('servicio=auditoria-legal-sg-sst-mtpe'))).toBe(
      'auditoria-legal-sg-sst-mtpe',
    );
    expect(resolveQuoteContext(new URLSearchParams('programa=protege-escolar'))).toBe(
      'protege-escolar',
    );
    expect(resolveQuoteContext(new URLSearchParams('programa=training'))).toBe('training');
    expect(
      resolveQuoteContext(new URLSearchParams('servicio=<script>alert(1)</script>&email=a@b.com')),
    ).toBe('');
    expect(resolveQuoteContext(new URLSearchParams('programa=desconocido'))).toBe('');
  });

  it('validates required fields, RUC digits, email format, and optional numeric fields', () => {
    const ok = validateQuoteInput(validSample);
    expect(ok.valid).toBe(true);
    expect(ok.errors).toEqual({});

    const bad = validateQuoteInput({
      companyName: '',
      organizationType: '',
      sector: '',
      ruc: '12345',
      department: '',
      city: '',
      serviceKey: 'no-existe',
      sitesCount: 'abc',
      description: 'muy corto',
      contactName: 'A',
      contactEmail: 'correo-invalido',
      contactPhone: '12',
    });

    expect(bad.valid).toBe(false);
    expect(bad.errors.companyName).toBeDefined();
    expect(bad.errors.ruc).toBeDefined();
    expect(bad.errors.serviceKey).toBeDefined();
    expect(bad.errors.sitesCount).toBeDefined();
    expect(bad.errors.description).toBeDefined();
    expect(bad.errors.contactEmail).toBeDefined();
    expect(bad.errors.contactPhone).toBeDefined();
  });

  it('formats the official structured quote message and omits empty optional fields', () => {
    const fullMsg = formatQuoteMessage(validSample);
    expect(fullMsg).toContain('SOLICITUD DE COTIZACIÓN — DUALCOM INGENIEROS');
    expect(fullMsg).toContain(
      'Empresa: Constructora Andina S.A.C. (Pequeña o mediana empresa (PYME))',
    );
    expect(fullMsg).toContain('RUC: 20123456789');
    expect(fullMsg).toContain(
      'Servicio requerido: Auditorías legales del SG-SST con auditor autorizado MTPE',
    );
    expect(fullMsg).toContain('Cargo: Jefa de Operaciones');

    const minimalMsg = formatQuoteMessage({
      companyName: 'Comercial Norte E.I.R.L.',
      organizationType: 'Microempresa (MYPE)',
      sector: 'Comercio',
      department: 'Cajamarca',
      city: 'Cajamarca',
      serviceKey: 'protege',
      description: 'Solicitamos diagnóstico preventivo inicial para nuestra tienda principal.',
      contactName: 'Carlos Pérez',
      contactEmail: 'cperez@comercial.example',
    });

    expect(minimalMsg).not.toContain('RUC:');
    expect(minimalMsg).not.toContain('Cantidad de trabajadores:');
    expect(minimalMsg).not.toContain('Número de sedes:');
    expect(minimalMsg).not.toContain('Fecha estimada:');
    expect(minimalMsg).not.toContain('Cargo:');
    expect(minimalMsg).not.toContain('Teléfono:');
  });

  it('builds safe WhatsApp and mailto links and flags excessive message lengths for manual copy', () => {
    const message = formatQuoteMessage(validSample);
    const links = buildQuoteChannelLinks({
      message,
      email: 'dualcomsrl@gmail.com',
      whatsappNumber: '51944326402',
      serviceLabel: 'Auditorías legales del SG-SST',
    });

    expect(links.whatsappHref).toMatch(/^https:\/\/wa\.me\/51944326402\?text=/);
    expect(links.mailtoHref).toMatch(/^mailto:dualcomsrl@gmail\.com\?/);
    expect(links.whatsappExceedsLimit).toBe(false);
    expect(links.mailtoExceedsLimit).toBe(false);

    const hugeLinks = buildQuoteChannelLinks({
      message: 'Detalle extenso '.repeat(250),
      email: 'dualcomsrl@gmail.com',
      whatsappNumber: '51944326402',
      serviceLabel: 'Consultoría SSOMA',
    });

    expect(hugeLinks.whatsappExceedsLimit).toBe(true);
    expect(hugeLinks.whatsappHref).toBeNull();
    expect(hugeLinks.mailtoExceedsLimit).toBe(true);
  });

  it('preserves edited quote summary in RFC 6068 mailto without + spaces while keeping WhatsApp intact', () => {
    const baseMessage = formatQuoteMessage(validSample);
    const editedSummary = `${baseMessage}\nNota adicional: Sedes #1 & #2 (100% presencial)? Contacto +51 944 326 402`;

    const links = buildQuoteChannelLinks({
      message: editedSummary,
      email: 'dualcomsrl@gmail.com',
      whatsappNumber: '51944326402',
      serviceLabel: 'Auditorías legales del SG-SST\nMTPE',
    });

    expect(links.mailtoHref).toMatch(/^mailto:dualcomsrl@gmail\.com\?subject=.*&body=/);
    expect(links.mailtoHref).not.toContain('+');
    expect(links.mailtoHref).toContain('%20');
    expect(links.mailtoHref).toContain('%0D%0A');
    expect(links.mailtoHref).toContain('%2B51%20944%20326%20402');
    expect(links.mailtoHref).toContain('%231%20%26%20%232');
    expect(links.mailtoHref).toContain('100%25');
    expect(links.mailtoHref).toContain('%3F');

    const query = links.mailtoHref.split('?')[1] ?? '';
    const params = Object.fromEntries(query.split('&').map((p) => p.split('=')));
    expect(params.subject).not.toMatch(/%0[DA]/i);
    expect(decodeURIComponent(params.subject ?? '')).toBe(
      'Solicitud de cotización: Auditorías legales del SG-SST MTPE — DUALCOM INGENIEROS',
    );
    expect(decodeURIComponent(params.body ?? '')).toBe(editedSummary.replace(/\n/g, '\r\n'));

    // WhatsApp no se altera y conserva su codificación original
    expect(links.whatsappHref).toMatch(/^https:\/\/wa\.me\/51944326402\?text=/);
    expect(decodeURIComponent((links.whatsappHref ?? '').split('?text=')[1] ?? '')).toBe(
      editedSummary,
    );
  });
});
