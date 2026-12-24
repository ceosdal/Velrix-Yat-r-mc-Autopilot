import type { InvestorProfile, ScoredInvestor } from '../types.js';

function toneFromScore(score: number): string {
  if (score >= 85) return 'high-conviction';
  if (score >= 60) return 'warm';
  return 'introductory';
}

function buildOpening(investor: InvestorProfile, primaryReason: string): string {
  const contact = investor.contactName ?? investor.name;
  return `Hi ${contact},`;
}

export function composeOutreach(
  investor: InvestorProfile,
  scored: ScoredInvestor,
  founderName = 'Ilkay'
) {
  const tone = toneFromScore(scored.score);
  const primaryReason = scored.fitReasons[0] ?? 'your investment thesis';
  const riskContext = scored.riskFlags[0] ?? 'no major risk flags detected';

  const subject =
    tone === 'high-conviction'
      ? `Velrix — investor fit based on ${primaryReason.toLowerCase()}`
      : tone === 'warm'
        ? `Quick note on ${primaryReason.toLowerCase()}`
        : `Intro from a B2B AI founder`;

  const body = [
    buildOpening(investor, primaryReason),
    '',
    `I am ${founderName}, founder of Velrix. I am reaching out because ${primaryReason.toLowerCase()}.`,
    `Velrix is an AI operating system for fundraising and business execution, designed to help early-stage teams move from scattered notes to a trackable investor pipeline.`,
    `The investor record I built for you suggests ${riskContext}.`,
    '',
    `If the fit is directionally right, I would appreciate a quick look or the best next step from your side.`,
    '',
    `Best,`,
    `${founderName}`,
    'Velrix'
  ].join('\n');

  const followUpSubject = `Following up on Velrix`;
  const followUpBody = [
    buildOpening(investor, primaryReason),
    '',
    `Just following up in case my previous note got buried. I still believe the fit is strongest because ${primaryReason.toLowerCase()}.`,
    `If useful, I can send a sharper deck, traction note, or one-page memo tailored to your thesis.`,
    '',
    `Best,`,
    founderName
  ].join('\n');

  const breakupSubject = `Closing the loop on Velrix`;
  const breakupBody = [
    buildOpening(investor, primaryReason),
    '',
    `I do not want to keep your inbox busy, so I will close the loop here.`,
    `If the thesis is relevant later, I would be happy to reconnect with a tighter update.`,
    '',
    `Best,`,
    founderName
  ].join('\n');

  return { subject, body, followUpSubject, followUpBody, breakupSubject, breakupBody };
}
