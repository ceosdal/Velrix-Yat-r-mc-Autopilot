import { scoreInvestor, type InvestorProfile, type ScoredInvestor } from './scoring.js';

export interface InvestorPlan {
  generatedAt: string;
  totalInvestors: number;
  rankedInvestors: ScoredInvestor[];
  recommendedSequence: string[];
}

function normalizeInvestor(input: unknown): InvestorProfile {
  if (typeof input !== 'object' || input === null) {
    return {
      name: 'Unknown investor',
      thesisTags: [],
      stage: 'unknown',
      geography: 'unknown',
      checkSize: 'unknown',
      source: 'manual-import',
      notes: ''
    };
  }

  const record = input as Record<string, unknown>;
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
  };
}

export function buildInvestorPlan(input: unknown[]): InvestorPlan {
  const normalized = input.map(normalizeInvestor);
  const rankedInvestors = normalized
    .map((investor) => scoreInvestor(investor))
    .sort((a, b) => b.score - a.score);

  const recommendedSequence = rankedInvestors.slice(0, 10).map((entry) => {
    const opener = entry.fitReasons[0] ?? 'General fundraising fit';
    return `${entry.investor.name}: ${opener}`;
  });

  return {
    generatedAt: new Date().toISOString(),
    totalInvestors: rankedInvestors.length,
    rankedInvestors,
    recommendedSequence
  };
}
