export interface ComplianceCheck {
  allowed: boolean;
  reasons: string[];
}

export interface RecipientSignals {
  email?: string;
  optedOut?: boolean;
  source?: string;
  jurisdiction?: string;
  dataSource?: string;
  publicRole?: boolean;
}

export interface RecipientAllowlist {
  emails: string[];
  domains: string[];
  sources: string[];
}

function normalizeList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === 'string' ? item.trim().toLowerCase() : ''))
    .filter(Boolean);
}

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

function normalizeDomain(value: string): string {
  return value.trim().toLowerCase().replace(/^@/, '');
}

export function defaultRecipientAllowlist(): RecipientAllowlist {
  return {
    emails: [],
    domains: [],
    sources: []
  };
}

export function normalizeRecipientAllowlist(input: unknown): RecipientAllowlist {
  if (typeof input !== 'object' || input === null) {
    return defaultRecipientAllowlist();
  }

  const record = input as Record<string, unknown>;
  return {
    emails: normalizeList(record.emails),
    domains: normalizeList(record.domains),
    sources: normalizeList(record.sources)
  };
}

export function checkRecipientEligibility(input: RecipientSignals): ComplianceCheck {
  const reasons: string[] = [];
  let allowed = true;

  if (input.optedOut === true) {
    allowed = false;
    reasons.push('Recipient has opted out.');
  }

  if (!input.email) {
    allowed = false;
    reasons.push('No email address available.');
  }

  if (input.source && /private|leaked|scraped-from-protected/i.test(input.source)) {
    allowed = false;
    reasons.push('Source is not acceptable for outreach.');
  }

  if (input.jurisdiction && /eea|eu|uk/i.test(input.jurisdiction)) {
    reasons.push('Requires lawful-basis review before sending.');
  }

  if (!input.publicRole && !input.email) {
    allowed = false;
    reasons.push('Insufficient public contact basis.');
  }

  return { allowed, reasons };
}

export function checkRecipientAllowlist(input: RecipientSignals, allowlist: RecipientAllowlist): ComplianceCheck {
  const email = input.email?.trim().toLowerCase() ?? '';
  if (!email) {
    return {
      allowed: false,
      reasons: ['No email address available.']
    };
  }

  const emailDomain = email.split('@')[1]?.trim().toLowerCase() ?? '';
  const source = input.source?.trim().toLowerCase() ?? '';
  const allowlistedEmails = allowlist.emails.map(normalizeEmail);
  const allowlistedDomains = allowlist.domains.map(normalizeDomain);
  const allowlistedSources = allowlist.sources.map(normalizeDomain);

  if (
    allowlistedEmails.includes(email) ||
    (emailDomain && allowlistedDomains.includes(emailDomain)) ||
    (source && allowlistedSources.includes(source))
  ) {
    return {
      allowed: true,
      reasons: ['Recipient matches the allowlist.']
    };
  }

  return {
    allowed: false,
    reasons: ['Recipient is not on the allowlist.']
  };
}

export function redactSensitiveNotes(notes: string): string {
  return notes
    .replace(/\b(?:client secret|api key|token|password)\b/gi, '[redacted]')
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[redacted-email]');
}

export function shouldQueueForHumanReview(reasons: string[]): boolean {
  return reasons.some((reason) => /lawful-basis|review|unclear|insufficient/i.test(reason));
}
