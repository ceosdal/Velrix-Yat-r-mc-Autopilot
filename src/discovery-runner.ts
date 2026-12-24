import { buildSearchBrief, assessDiscoveryCandidate, type DiscoveryTarget } from './discovery.js';
import { composeOutreach } from './messaging/composer.js';
import { scoreInvestor } from './scoring.js';
import { defaultSequence } from './sequence.js';
import { classifySendDecision, shouldRequireHumanReview } from './policy.js';
import type { InvestorProfile } from './types.js';
import { buildDefaultSourceAdapters } from './sources/index.js';

export interface DiscoveredInvestorResult {
  source: string;
  investor: InvestorProfile;
  score: number;
  decision: 'hold' | 'draft' | 'queue' | 'send';
  requiresHumanReview: boolean;
  fitReasons: string[];
  riskFlags: string[];
  draft: ReturnType<typeof composeOutreach>;
  sequence: typeof defaultSequence;
}

export interface DiscoveryRunResult {
  generatedAt: string;
  searchBrief: string;
  totalCandidates: number;
  results: DiscoveredInvestorResult[];
}

function candidateKey(candidate: InvestorProfile): string {
  return [candidate.email ?? '', candidate.website ?? '', candidate.linkedin ?? '', candidate.name].join('|').toLowerCase();
}

export async function runDiscovery(
  target: DiscoveryTarget,
  founderName = 'Ilkay'
): Promise<DiscoveryRunResult> {
  const adapters = buildDefaultSourceAdapters();
  const seen = new Set<string>();
  const results: DiscoveredInvestorResult[] = [];

  for (const adapter of adapters) {
    const candidates = await adapter.search(target);

    for (const candidate of candidates) {
      const key = candidateKey(candidate);
      if (seen.has(key)) continue;
      seen.add(key);

      const compliance = assessDiscoveryCandidate(candidate, {
        source: candidate.source,
        dataSource: candidate.source,
        publicRole: Boolean(candidate.email || candidate.website || candidate.linkedin),
        jurisdiction: target.geography.join(', '),
        optedOut: false,
        ...(candidate.email ? { email: candidate.email } : {})
      });

      if (!compliance.eligible) continue;

      const scored = scoreInvestor(candidate);
      const draft = composeOutreach(candidate, scored, founderName);
      const decision = classifySendDecision(scored.score);
      const requiresHumanReview = shouldRequireHumanReview(scored.score, scored.riskFlags.length > 0);

      results.push({
        source: adapter.name,
        investor: candidate,
        score: scored.score,
        decision,
        requiresHumanReview,
        fitReasons: scored.fitReasons,
        riskFlags: scored.riskFlags,
        draft,
        sequence: defaultSequence
      });
    }
  }

  results.sort((left, right) => right.score - left.score);

  return {
    generatedAt: new Date().toISOString(),
    searchBrief: buildSearchBrief(target),
    totalCandidates: results.length,
    results
  };
}
