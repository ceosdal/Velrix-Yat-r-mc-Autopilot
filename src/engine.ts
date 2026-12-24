import { composeOutreach } from './messaging/composer.js';
import { defaultSequence } from './sequence.js';
import { scoreInvestor } from './scoring.js';
import type { CampaignState, InvestorProfile, InvestorStateRecord, ScoredInvestor } from './types.js';
import { toIsoDate } from './utils.js';

export interface CampaignPlan {
  generatedAt: string;
  founderName: string;
  totalInvestors: number;
  rankedInvestors: ScoredInvestor[];
  recommendedSequence: typeof defaultSequence;
}

export function buildCampaignPlan(
  investors: InvestorProfile[],
  founderName = 'Ilkay'
): CampaignPlan {
  const rankedInvestors = investors
    .map((investor) => scoreInvestor(investor))
    .sort((left, right) => right.score - left.score);

  return {
    generatedAt: toIsoDate(),
    founderName,
    totalInvestors: rankedInvestors.length,
    rankedInvestors,
    recommendedSequence: defaultSequence
  };
}

export function buildCampaignState(
  investors: InvestorProfile[],
  founderName = 'Ilkay'
): CampaignState {
  const rankedInvestors = investors
    .map((investor) => scoreInvestor(investor))
    .sort((left, right) => right.score - left.score);

  const records: InvestorStateRecord[] = rankedInvestors.map((entry, index) => {
    const draft = composeOutreach(entry.investor, entry, founderName);
    const shouldAutoQueue = entry.score >= 70;

    return {
      investor: entry.investor,
      score: entry.score,
      fitReasons: entry.fitReasons,
      riskFlags: entry.riskFlags,
      status: shouldAutoQueue ? 'queued' : 'new',
      sequenceIndex: index,
      nextStepAt: shouldAutoQueue ? toIsoDate() : undefined,
      draft,
      notes: entry.nextAction
    };
  });

  return {
    generatedAt: toIsoDate(),
    founderName,
    totalInvestors: records.length,
    records
  };
}
