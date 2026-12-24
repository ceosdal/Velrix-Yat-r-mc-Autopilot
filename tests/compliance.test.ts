import { describe, expect, it } from 'vitest';

import {
  checkRecipientAllowlist,
  checkRecipientEligibility,
  defaultRecipientAllowlist,
  normalizeRecipientAllowlist
} from '../src/compliance.js';

describe('compliance guardrails', () => {
  it('rejects opted-out recipients', () => {
    const result = checkRecipientEligibility({
      email: 'investor@example.com',
      optedOut: true,
      publicRole: true,
      source: 'OpenVC'
    });

    expect(result.allowed).toBe(false);
    expect(result.reasons).toContain('Recipient has opted out.');
  });

  it('allows only allowlisted emails, domains, or sources', () => {
    const allowlist = normalizeRecipientAllowlist({
      emails: ['alice@northwind.example'],
      domains: ['southwind.example'],
      sources: ['OpenVC']
    });

    expect(checkRecipientAllowlist({ email: 'alice@northwind.example', source: 'other' }, allowlist).allowed).toBe(true);
    expect(checkRecipientAllowlist({ email: 'bob@southwind.example', source: 'other' }, allowlist).allowed).toBe(true);
    expect(checkRecipientAllowlist({ email: 'carol@other.example', source: 'openvc' }, allowlist).allowed).toBe(true);
    expect(checkRecipientAllowlist({ email: 'dave@unknown.example', source: 'other' }, allowlist).allowed).toBe(false);
  });

  it('returns a safe empty allowlist by default', () => {
    expect(defaultRecipientAllowlist()).toEqual({ emails: [], domains: [], sources: [] });
  });
});
