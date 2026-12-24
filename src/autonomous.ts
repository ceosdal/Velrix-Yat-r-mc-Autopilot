import { buildInvestorPlan } from './planner.js';
import { composeOutreach } from './messaging/composer.js';
import { defaultSequence } from './sequence.js';
import type { CampaignState, InvestorProfile, InvestorStateRecord } from './types.js';

export interface AutonomousRunResult {
  state: CampaignState;
  sequence: typeof defaultSequence;
}

export function runAutonomousCampaign(investors: InvestorProfile[], founderName = 'Ilkay'): AutonomousRunResult {
  const plan = buildInvestorPlan(investors);
  const records: InvestorStateRecord[] = plan.rankedInvestors.map((entry, index) => {
    const status: InvestorStateRecord['status'] = entry.score >= 40 ? 'queued' : 'new';

    return {
      investor: entry.investor,
      score: entry.score,
      fitReasons: entry.fitReasons,
      riskFlags: entry.riskFlags,
      status,
      sequenceIndex: index,
      draft: composeOutreach(entry.investor, entry, founderName),
      notes: entry.nextAction
    };
  });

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
