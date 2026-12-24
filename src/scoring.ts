export interface InvestorProfile {
  name: string;
  thesisTags: string[];
  stage: string;
  geography: string;
  checkSize: string;
  source: string;
  notes: string;
}

export interface ScoredInvestor {
  investor: InvestorProfile;
  score: number;
  fitReasons: string[];
  nextAction: string;
}

function keywordMatch(text: string, keywords: string[]): boolean {
  const lower = text.toLowerCase();
  return keywords.some((keyword) => lower.includes(keyword.toLowerCase()));
}

export function scoreInvestor(investor: InvestorProfile): ScoredInvestor {
  let score = 0;
  const fitReasons: string[] = [];
  const joinedTags = investor.thesisTags.join(' ');
  const joined = [investor.name, joinedTags, investor.stage, investor.geography, investor.checkSize, investor.source, investor.notes].join(' ');

  if (keywordMatch(joined, ['ai', 'enterprise', 'workflow', 'b2b', 'software'])) {
    score += 30;
    fitReasons.push('Matches AI / enterprise software focus');
  }

  if (keywordMatch(joined, ['seed', 'pre-seed', 'angel', 'early'])) {
    score += 20;
    fitReasons.push('Fits early-stage fundraising');
  }

  if (keywordMatch(joined, ['europe', 'turkey', 'mena', 'middle east', 'global', 'remote'])) {
    score += 10;
    fitReasons.push('Geography appears compatible');
  }

  if (keywordMatch(joined, ['50k', '100k', '250k', '500k', '1m'])) {
    score += 15;
    fitReasons.push('Possible check-size alignment');
  }

  if (fitReasons.length === 0) {
    fitReasons.push('Needs manual review');
  }

  const nextAction = score >= 40 ? 'Send personalized intro email and follow-up sequence' : 'Queue for manual research';

  return {
    investor,
    score: Math.min(score, 100),
    fitReasons,
    nextAction
  };
}
