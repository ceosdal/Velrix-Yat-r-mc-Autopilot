import type { CampaignState } from './types.js';

export interface CampaignMetrics {
  totalInvestors: number;
  queued: number;
  drafted: number;
  sent: number;
  replied: number;
  meetings: number;
  passed: number;
  averageScore: number;
  highFitCount: number;
}

export function calculateCampaignMetrics(state: CampaignState): CampaignMetrics {
  const totalInvestors = state.records.length;
  const sums = state.records.reduce(
    (acc, record) => {
      acc.score += record.score;
      acc[record.status] += 1;
      if (record.score >= 70) acc.highFitCount += 1;
      return acc;
    },
    {
      score: 0,
      new: 0,
      queued: 0,
      drafted: 0,
      sent: 0,
      replied: 0,
      meeting: 0,
      passed: 0,
      highFitCount: 0
    }
  );

  return {
    totalInvestors,
    queued: sums.queued,
    drafted: sums.drafted,
    sent: sums.sent,
    replied: sums.replied,
    meetings: sums.meeting,
    passed: sums.passed,
    averageScore: totalInvestors === 0 ? 0 : Number((sums.score / totalInvestors).toFixed(2)),
    highFitCount: sums.highFitCount
  };
}
