import { buildInvestorPlan } from './planner.js';
import { composeOutreach } from './messaging/composer.js';
import { defaultSequence } from './sequence.js';
import type { InvestorProfile, CampaignState } from './types.js';

export interface AutonomousRunResult {
  state: CampaignState;
  sequence: typeof defaultSequence;
}

export function runAutonomousCampaign(investors: InvestorProfile[], founderName = 'Ilkay'): AutonomousRunResult {
  const plan = buildInvestorPlan(investors);
  const records = plan.rankedInvestors.map((entry, index) => ({
    investor: entry.investor,
    score: entry.score,
    fitReasons: entry.fitReasons,
    riskFlags: entry.riskFlags,
    status: entry.score >= 40 ? 'queued' : 'new',
    sequenceIndex: index,
    draft: composeOutreach(entry.investor, entry, founderName),
    notes: entry.nextAction
  }));

  return {
    state: {
      generatedAt: plan.generatedAt,
      founderName,
      totalInvestors: plan.totalInvestors,
      records
    },
    sequence: defaultSequence
  };
}
