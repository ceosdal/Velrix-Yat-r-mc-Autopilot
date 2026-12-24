import { checkRecipientEligibility, type RecipientSignals } from './compliance.js';
import type { InvestorProfile } from './types.js';

export interface DiscoveryTarget {
  thesis: string[];
  stage: string[];
  geography: string[];
  checkSize: string[];
  keywords: string[];
}

export interface DiscoverySourceAdapter {
  name: string;
  search(target: DiscoveryTarget): Promise<InvestorProfile[]>;
}

export interface DiscoveryOutcome {
  source: string;
  investor: InvestorProfile;
  eligible: boolean;
  reasons: string[];
}

export function buildSearchBrief(target: DiscoveryTarget): string {
  return [
    `thesis:${target.thesis.join(', ')}`,
    `stage:${target.stage.join(', ')}`,
    `geo:${target.geography.join(', ')}`,
    `check:${target.checkSize.join(', ')}`,
    `keywords:${target.keywords.join(', ')}`
  ].join(' | ');
}

export function normalizeInvestor(input: InvestorProfile): InvestorProfile {
  return {
    ...input,
    name: input.name.trim(),
    thesisTags: input.thesisTags.map((tag) => tag.trim()).filter(Boolean),
    stage: input.stage.trim() || 'unknown',
    geography: input.geography.trim() || 'unknown',
    checkSize: input.checkSize.trim() || 'unknown',
    source: input.source.trim() || 'public-web',
    notes: input.notes.trim()
  };
}

export function assessDiscoveryCandidate(investor: InvestorProfile, signals: RecipientSignals): DiscoveryOutcome {
  const check = checkRecipientEligibility(signals);
  return {
    source: investor.source,
    investor: normalizeInvestor(investor),
    eligible: check.allowed,
    reasons: check.reasons
  };
}
