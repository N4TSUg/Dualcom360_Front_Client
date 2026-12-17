export interface MailtoOptions {
  readonly email: string;
  readonly subject?: string;
  readonly body?: string;
}

export function buildMailtoUrl({ email, subject, body }: MailtoOptions): string {
  const params = new URLSearchParams();
  if (subject && subject.trim().length > 0) {
    params.set('subject', subject.trim());
  }
  if (body && body.trim().length > 0) {
    params.set('body', body.trim());
  }
  const query = params.toString();
  return query ? `mailto:${email}?${query}` : `mailto:${email}`;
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
