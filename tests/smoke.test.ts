import { describe, expect, it } from 'vitest';

import { composeOutreach } from '../src/messaging/composer.js';
import { defaultSequence } from '../src/sequence.js';
import { scoreInvestor } from '../src/scoring.js';
import type { InvestorProfile } from '../src/types.js';

const sampleInvestor: InvestorProfile = {
  name: 'Northwind Ventures',
  firm: 'Northwind Ventures',
  contactName: 'Aylin',
  email: 'aylin@northwind.example',
  linkedin: 'https://linkedin.com/in/aylin',
  website: 'https://northwind.example',
  thesisTags: ['AI', 'enterprise', 'workflow'],
  stage: 'seed',
  geography: 'global',
  checkSize: '100k-250k',
  source: 'openvc',
  notes: 'Early-stage AI and enterprise workflow focus.'
};

describe('Velrix investor autopilot core workflow', () => {
  it('scores a relevant investor highly', () => {
    const result = scoreInvestor(sampleInvestor);

    expect(result.score).toBeGreaterThan(0);
    expect(result.fitReasons.length).toBeGreaterThan(0);
    expect(result.nextAction).toContain('Draft');
  });

  it('builds a personalized outreach draft', () => {
    const scored = scoreInvestor(sampleInvestor);
    const draft = composeOutreach(sampleInvestor, scored, 'Ilkay');

    expect(draft.subject.length).toBeGreaterThan(0);
    expect(draft.body).toContain('Velrix');
    expect(draft.followUpSubject).toContain('Velrix');
    expect(draft.breakupSubject).toContain('Velrix');
  });

  it('keeps a four-step follow-up sequence', () => {
    expect(defaultSequence).toHaveLength(4);
    expect(defaultSequence[0]?.purpose).toBe('initial');
    expect(defaultSequence[3]?.purpose).toBe('breakup');
  });
});
