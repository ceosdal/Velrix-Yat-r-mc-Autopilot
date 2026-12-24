import type { InvestorProfile, ScoredInvestor } from './types.js';

function keywordMatch(text: string, keywords: string[]): boolean {
  const lower = text.toLowerCase();
  return keywords.some((keyword) => lower.includes(keyword.toLowerCase()));
}

function hasAny(text: string, tokens: string[]): boolean {
  return keywordMatch(text, tokens);
}

export function scoreInvestor(investor: InvestorProfile): ScoredInvestor {
  let score = 0;
  const fitReasons: string[] = [];
  const riskFlags: string[] = [];

  const joinedTags = investor.thesisTags.join(' ');
  const joined = [
    investor.name,
    investor.firm ?? '',
    joinedTags,
    investor.stage,
    investor.geography,
    investor.checkSize,
    investor.source,
    investor.notes,
    investor.website ?? '',
    investor.linkedin ?? ''
  ].join(' ');

  if (hasAny(joined, ['ai', 'artificial intelligence', 'automation', 'workflow', 'enterprise', 'b2b', 'software', 'data'])) {
    score += 28;
    fitReasons.push('Aligned with AI / enterprise workflow software');
  }

  if (hasAny(joined, ['pre-seed', 'seed', 'angel', 'seed+', 'early', 'series a'])) {
    score += 20;
    fitReasons.push('Matches early-stage fundraising window');
  }

  if (hasAny(joined, ['europe', 'turkey', 'mena', 'middle east', 'global', 'remote', 'european'])) {
    score += 10;
    fitReasons.push('Geography appears compatible');
  }

  if (hasAny(joined, ['25k', '50k', '100k', '250k', '500k', '1m', '2m'])) {
    score += 12;
    fitReasons.push('Possible check-size compatibility');
  }

  if (hasAny(joined, ['founder', 'operator', 'ex-founder', 'venture', 'angel', 'solo'])) {
    score += 8;
    fitReasons.push('Likely founder-friendly investor profile');
  }

  if (hasAny(joined, ['climate', 'consumer', 'marketplace', 'crypto', 'gaming', 'bio', 'hardware']) && !hasAny(joined, ['ai', 'automation', 'workflow', 'enterprise'])) {
    score -= 8;
    riskFlags.push('Possible thesis mismatch versus B2B AI focus');
  }

  if (hasAny(joined, ['fund of funds', 'growth only', 'later stage only'])) {
    score -= 15;
    riskFlags.push('Later-stage mandate may not suit early fundraising');
  }

  if (score < 0) score = 0;
  if (score > 100) score = 100;

  if (fitReasons.length === 0) fitReasons.push('Needs manual review');
  if (riskFlags.length === 0) riskFlags.push('No major risk flags detected');

  const nextAction = score >= 70
    ? 'Draft highly personalized intro and enqueue sequence'
    : score >= 40
      ? 'Draft light personalization and review before send'
      : 'Hold for manual research or exclude';

  return { investor, score, fitReasons, nextAction, riskFlags };
}
