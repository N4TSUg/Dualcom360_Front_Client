export interface MailtoOptions {
  readonly email: string;
  readonly subject?: string;
  readonly body?: string;
}

export function buildMailtoUrl({ email, subject, body }: MailtoOptions): string {
  const cleanEmail = email.trim();
  const queryParts: string[] = [];

  // RFC 6068: usar codificación porcentual (%20 para espacios, %2B para "+", %0D%0A para CRLF)
  // en lugar de URLSearchParams (application/x-www-form-urlencoded), que Outlook muestra como "+".
  const normalizedSubject = subject
    ?.replace(/[\r\n]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (normalizedSubject && normalizedSubject.length > 0) {
    queryParts.push(`subject=${encodeURIComponent(normalizedSubject)}`);
  }

  const trimmedBody = body?.trim();
  if (trimmedBody && trimmedBody.length > 0) {
    const crlfBody = trimmedBody.replace(/\r\n|\r|\n/g, '\r\n');
    queryParts.push(`body=${encodeURIComponent(crlfBody)}`);
  }

  return queryParts.length > 0
    ? `mailto:${cleanEmail}?${queryParts.join('&')}`
    : `mailto:${cleanEmail}`;
}

export function buildWhatsAppUrl(phoneDigits: string | null, message?: string): string | null {
  if (!phoneDigits) {
    return null;
  }
  const cleanDigits = phoneDigits.replace(/\D/g, '');
  if (cleanDigits.length < 8 || cleanDigits.length > 15) {
    return null;
  }
  const trimmedMessage = message?.trim();
  if (trimmedMessage && trimmedMessage.length > 0) {
    return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(trimmedMessage)}`;
  }
  return `https://wa.me/${cleanDigits}`;
}

export function buildTelUrl(phoneDigits: string | null): string | null {
  if (!phoneDigits) {
    return null;
  }
  const cleanDigits = phoneDigits.replace(/\D/g, '');
  if (cleanDigits.length < 8 || cleanDigits.length > 15) {
    return null;
  }
  return `tel:+${cleanDigits}`;
}

export function isApprovedBrochurePath(brochureUrl: string | null): boolean {
  if (!brochureUrl) {
    return false;
  }
  return /^\/docs\/[a-z0-9._-]+\.pdf$/i.test(brochureUrl);
}
