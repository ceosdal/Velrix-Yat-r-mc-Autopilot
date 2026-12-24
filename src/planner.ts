import { buildCampaignPlan } from './engine.js';
import type { InvestorProfile, ScoredInvestor } from './types.js';
import { scoreInvestor } from './scoring.js';

export interface InvestorPlan {
  generatedAt: string;
  totalInvestors: number;
  rankedInvestors: ScoredInvestor[];
  recommendedSequence: string[];
}

export function buildInvestorPlan(input: unknown[]): InvestorPlan {
  const normalized = input.map((item) => {
    if (typeof item !== 'object' || item === null) {
      return {
        name: 'Unknown investor',
        thesisTags: [],
        stage: 'unknown',
        geography: 'unknown',
        checkSize: 'unknown',
        source: 'manual-import',
        notes: ''
      } satisfies InvestorProfile;
    }

    const record = item as Record<string, unknown>;
    return {
      name: String(record.name ?? 'Unknown investor'),
      thesisTags: Array.isArray(record.thesisTags)
        ? record.thesisTags.map((tag) => String(tag))
        : [],
      stage: String(record.stage ?? 'unknown'),
      geography: String(record.geography ?? 'unknown'),
      checkSize: String(record.checkSize ?? 'unknown'),
      source: String(record.source ?? 'manual-import'),
      notes: String(record.notes ?? '')
    } satisfies InvestorProfile;
  });

  const plan = buildCampaignPlan(normalized);
  const rankedInvestors = plan.rankedInvestors;
  const recommendedSequence = rankedInvestors.slice(0, 10).map((entry) => {
    const opener = entry.fitReasons[0] ?? 'General fundraising fit';
    return `${entry.investor.name}: ${opener}`;
  });

  return {
    generatedAt: plan.generatedAt,
    totalInvestors: plan.totalInvestors,
    rankedInvestors,
    recommendedSequence
  };
}

export { scoreInvestor };
