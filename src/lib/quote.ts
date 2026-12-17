import { buildMailtoUrl, buildWhatsAppUrl } from '@/lib/contact';

export interface QuoteOption {
  readonly value: string;
  readonly label: string;
  readonly group: 'servicio' | 'programa' | 'otro';
  readonly queryKey?: 'servicio' | 'programa';
  readonly queryValue?: string;
}

export const QUOTE_OPTIONS: readonly QuoteOption[] = [
  {
    value: 'auditoria-legal-sg-sst-mtpe',
    label: 'Auditorías legales del SG-SST con auditor autorizado MTPE',
    group: 'servicio',
    queryKey: 'servicio',
    queryValue: 'auditoria-legal-sg-sst-mtpe',
  },
  {
    value: 'sistemas-de-gestion',
    label: 'Implementación y evaluación de sistemas de gestión',
    group: 'servicio',
    queryKey: 'servicio',
    queryValue: 'sistemas-de-gestion',
  },
  {
    value: 'consultoria-ssoma',
    label: 'Consultoría y asesoramiento SSOMA',
    group: 'servicio',
    queryKey: 'servicio',
    queryValue: 'consultoria-ssoma',
  },
  {
    value: 'ingenieria-y-gestion-de-riesgos',
    label: 'Ingeniería y gestión de riesgos',
    group: 'servicio',
    queryKey: 'servicio',
    queryValue: 'ingenieria-y-gestion-de-riesgos',
  },
  {
    value: 'capacitacion-y-entrenamiento-especializado',
    label: 'Capacitación y entrenamiento especializado',
    group: 'servicio',
    queryKey: 'servicio',
    queryValue: 'capacitacion-y-entrenamiento-especializado',
  },
  {
    value: 'inspecciones-preventivas',
    label: 'Inspecciones preventivas empresariales',
    group: 'servicio',
    queryKey: 'servicio',
    queryValue: 'inspecciones-preventivas',
  },
  {
    value: 'training',
    label: 'DUALCOM TRAINING (Programa especializado de capacitación)',
    group: 'programa',
    queryKey: 'programa',
    queryValue: 'training',
  },
  {
    value: 'protege',
    label: 'DUALCOM Protege (MYPE, PYME, comercios y negocios)',
    group: 'programa',
    queryKey: 'programa',
    queryValue: 'protege',
  },
  {
    value: 'protege-escolar',
    label: 'DUALCOM Protege Escolar (Instituciones educativas)',
    group: 'programa',
    queryKey: 'programa',
    queryValue: 'protege-escolar',
  },
  {
    value: 'otros-sujeto-a-evaluacion',
    label: 'Otros requerimientos técnicos (sujetos a evaluación comercial)',
    group: 'otro',
  },
] as const;

export const ORGANIZATION_TYPES = [
  'Microempresa (MYPE)',
  'Pequeña o mediana empresa (PYME)',
  'Mediana o gran empresa',
  'Institución educativa',
  'Entidad pública u organización institucional',
  'Contratista o proveedor especializado',
] as const;

export const SECTOR_OPTIONS = [
  'Construcción',
  'Industria',
  'Educación',
  'Transporte',
  'Comercio',
  'Hotelería',
  'Servicios',
  'Minería',
  'Otro sector económico',
] as const;

export const PERU_DEPARTMENTS = [
  'Cajamarca',
  'Lima',
  'La Libertad',
  'Lambayeque',
  'Piura',
  'Áncash',
  'Arequipa',
  'Cusco',
  'Junín',
  'Ica',
  'Callao',
  'Amazonas',
  'Apurímac',
  'Ayacucho',
  'Huancavelica',
  'Huánuco',
  'Loreto',
  'Madre de Dios',
  'Moquegua',
  'Pasco',
  'Puno',
  'San Martín',
  'Tacna',
  'Tumbes',
  'Ucayali',
] as const;

export interface QuoteFormInput {
  readonly companyName: string;
  readonly organizationType: string;
  readonly sector: string;
  readonly ruc?: string;
  readonly department: string;
  readonly city: string;
  readonly serviceKey: string;
  readonly workersCount?: string;
  readonly sitesCount?: string;
  readonly description: string;
  readonly estimatedDate?: string;
  readonly contactName: string;
  readonly contactRole?: string;
  readonly contactEmail: string;
  readonly contactPhone?: string;
}

export type QuoteFieldErrors = Partial<Record<keyof QuoteFormInput, string>>;

export interface QuoteValidationResult {
  readonly valid: boolean;
  readonly errors: QuoteFieldErrors;
  readonly sanitized: QuoteFormInput;
}

export const MAX_WHATSAPP_URL_LENGTH = 1900;
export const MAX_MAILTO_URL_LENGTH = 1800;

const ALLOWED_SERVICE_VALUES = new Set(
  QUOTE_OPTIONS.filter((opt) => opt.queryKey === 'servicio').map((opt) => opt.queryValue),
);
const ALLOWED_PROGRAM_VALUES = new Set(
  QUOTE_OPTIONS.filter((opt) => opt.queryKey === 'programa').map((opt) => opt.queryValue),
);

function sanitizeSingleLine(value: string | undefined, maxLen = 140): string {
  if (!value) {
    return '';
  }
  return value
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function sanitizeMultiline(value: string | undefined, maxLen = 900): string {
  if (!value) {
    return '';
  }
  const normalized = value.replace(/\r\n/g, '\n');
  let cleaned = '';
  for (const ch of normalized) {
    const code = ch.charCodeAt(0);
    if (code === 10 || code >= 32) {
      cleaned += ch;
    }
  }
  return cleaned.trim().slice(0, maxLen);
}

/**
 * Resuelve únicamente parámetros contextuales permitidos (?servicio=... o ?programa=...).
 * Ignora cualquier otro parámetro o valor no autorizado para evitar inyección o datos personales en URL.
 */
export function resolveQuoteContext(searchParams: URLSearchParams): string {
  const rawService = searchParams.get('servicio')?.trim().toLowerCase() ?? '';
  if (rawService && ALLOWED_SERVICE_VALUES.has(rawService)) {
    return rawService;
  }

  const rawProgram = searchParams.get('programa')?.trim().toLowerCase() ?? '';
  if (rawProgram && ALLOWED_PROGRAM_VALUES.has(rawProgram)) {
    return rawProgram;
  }

  return '';
}

export function getQuoteOptionLabel(serviceKey: string): string {
  const found = QUOTE_OPTIONS.find((opt) => opt.value === serviceKey);
  return found ? found.label : serviceKey;
}

export function validateQuoteInput(raw: QuoteFormInput): QuoteValidationResult {
  const sanitized: QuoteFormInput = {
    companyName: sanitizeSingleLine(raw.companyName, 140),
    organizationType: sanitizeSingleLine(raw.organizationType, 80),
    sector: sanitizeSingleLine(raw.sector, 80),
    ruc: sanitizeSingleLine(raw.ruc, 20).replace(/\s+/g, ''),
    department: sanitizeSingleLine(raw.department, 60),
    city: sanitizeSingleLine(raw.city, 80),
    serviceKey: sanitizeSingleLine(raw.serviceKey, 80),
    workersCount: sanitizeSingleLine(raw.workersCount, 40),
    sitesCount: sanitizeSingleLine(raw.sitesCount, 20),
    description: sanitizeMultiline(raw.description, 900),
    estimatedDate: sanitizeSingleLine(raw.estimatedDate, 30),
    contactName: sanitizeSingleLine(raw.contactName, 120),
    contactRole: sanitizeSingleLine(raw.contactRole, 100),
    contactEmail: sanitizeSingleLine(raw.contactEmail, 140),
    contactPhone: sanitizeSingleLine(raw.contactPhone, 30),
  };

  const errors: QuoteFieldErrors = {};

  if (sanitized.companyName.length < 2) {
    errors.companyName = 'Ingresa el nombre de tu empresa o institución.';
  }
  if (!sanitized.organizationType) {
    errors.organizationType = 'Selecciona el tipo de organización.';
  }
  if (!sanitized.sector) {
    errors.sector = 'Selecciona el sector económico.';
  }
  if (sanitized.ruc && !/^\d{11}$/.test(sanitized.ruc)) {
    errors.ruc = 'Si ingresas RUC, debe contener exactamente 11 dígitos numéricos.';
  }
  if (!sanitized.department) {
    errors.department = 'Selecciona el departamento o región.';
  }
  if (sanitized.city.length < 2) {
    errors.city = 'Indica la ciudad o ubicación del servicio.';
  }
  if (!QUOTE_OPTIONS.some((opt) => opt.value === sanitized.serviceKey)) {
    errors.serviceKey = 'Selecciona un servicio o programa autorizado.';
  }
  if (sanitized.sitesCount && !/^\d{1,4}$/.test(sanitized.sitesCount)) {
    errors.sitesCount = 'Ingresa un número válido de sedes (solo dígitos).';
  }
  if (sanitized.description.length < 15) {
    errors.description =
      'Describe brevemente el requerimiento (mínimo 15 caracteres para orientar la cotización).';
  }
  if (sanitized.estimatedDate && !/^\d{4}-\d{2}-\d{2}$/.test(sanitized.estimatedDate)) {
    errors.estimatedDate = 'Selecciona una fecha estimada válida.';
  }
  if (sanitized.contactName.length < 3) {
    errors.contactName = 'Ingresa el nombre de la persona de contacto.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(sanitized.contactEmail)) {
    errors.contactEmail = 'Ingresa un correo electrónico válido.';
  }
  if (sanitized.contactPhone) {
    const digits = sanitized.contactPhone.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      errors.contactPhone = 'Si ingresas teléfono o WhatsApp, indica entre 7 y 15 dígitos.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized,
  };
}

/**
 * Construye el mensaje estructurado oficial de solicitud de cotización.
 * Omite limpiamente cualquier campo opcional vacío.
 */
export function formatQuoteMessage(data: QuoteFormInput): string {
  const lines: string[] = ['SOLICITUD DE COTIZACIÓN — DUALCOM INGENIEROS'];

  const orgText = data.organizationType
    ? `${data.companyName} (${data.organizationType})`
    : data.companyName;
  lines.push(`Empresa: ${orgText}`);

  if (data.ruc) {
    lines.push(`RUC: ${data.ruc}`);
  }

  lines.push(`Sector: ${data.sector}`);

  const locationText = [data.city, data.department].filter(Boolean).join(', ');
  lines.push(`Ubicación: ${locationText}`);

  lines.push(`Servicio requerido: ${getQuoteOptionLabel(data.serviceKey)}`);

  if (data.workersCount) {
    lines.push(`Cantidad de trabajadores: ${data.workersCount}`);
  }
  if (data.sitesCount) {
    lines.push(`Número de sedes: ${data.sitesCount}`);
  }

  lines.push(`Descripción: ${data.description}`);

  if (data.estimatedDate) {
    lines.push(`Fecha estimada: ${data.estimatedDate}`);
  }

  lines.push(`Persona de contacto: ${data.contactName}`);

  if (data.contactRole) {
    lines.push(`Cargo: ${data.contactRole}`);
  }

  lines.push(`Correo: ${data.contactEmail}`);

  if (data.contactPhone) {
    lines.push(`Teléfono: ${data.contactPhone}`);
  }

  return lines.join('\n');
}

export interface QuoteChannelLinks {
  readonly whatsappHref: string | null;
  readonly mailtoHref: string;
  readonly whatsappExceedsLimit: boolean;
  readonly mailtoExceedsLimit: boolean;
}

export function buildQuoteChannelLinks(params: {
  readonly message: string;
  readonly email: string;
  readonly whatsappNumber: string | null;
  readonly serviceLabel: string;
}): QuoteChannelLinks {
  const subject = `Solicitud de cotización: ${params.serviceLabel} — DUALCOM INGENIEROS`;
  const rawWhatsapp = buildWhatsAppUrl(params.whatsappNumber, params.message);
  const rawMailto = buildMailtoUrl({
    email: params.email,
    subject,
    body: params.message,
  });

  const whatsappExceedsLimit = Boolean(rawWhatsapp && rawWhatsapp.length > MAX_WHATSAPP_URL_LENGTH);
  const mailtoExceedsLimit = rawMailto.length > MAX_MAILTO_URL_LENGTH;

  return {
    whatsappHref: whatsappExceedsLimit ? null : rawWhatsapp,
    mailtoHref: mailtoExceedsLimit ? buildMailtoUrl({ email: params.email, subject }) : rawMailto,
    whatsappExceedsLimit,
    mailtoExceedsLimit,
  };
}
