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

export function redactSensitiveNotes(notes: string): string {
  return notes
    .replace(/\b(?:client secret|api key|token|password)\b/gi, '[redacted]')
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[redacted-email]');
}

export function shouldQueueForHumanReview(reasons: string[]): boolean {
  return reasons.some((reason) => /lawful-basis|review|unclear|insufficient/i.test(reason));
}
