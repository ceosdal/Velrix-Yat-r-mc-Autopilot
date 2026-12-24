import type { InvestorProfile, ScoredInvestor } from '../scoring.js';

export interface OutreachDraft {
  subject: string;
  body: string;
  followUpSubject: string;
  followUpBody: string;
}

function toneFromScore(score: number): string {
  if (score >= 80) return 'high-conviction';
  if (score >= 50) return 'warm';
  return 'introductory';
}

export function composeOutreach(
  investor: InvestorProfile,
  scored: ScoredInvestor,
  founderName = 'Ilkay'
): OutreachDraft {
  const tone = toneFromScore(scored.score);
  const primaryReason = scored.fitReasons[0] ?? 'your investment thesis';

  const subject =
    tone === 'high-conviction'
      ? `Intro from Velrix — ${investor.name} x early AI ops`
      : tone === 'warm'
        ? `Velrix / quick note on ${primaryReason.toLowerCase()}`
        : `Early-stage AI ops founder reaching out`;

  const body = [
    `Hi ${investor.name},`,
    '',
    `I am ${founderName}, founder of Velrix. I am reaching out because ${primaryReason.toLowerCase()}.`,
    `We are building an AI operating system for early-stage fundraising and operational workflow automation, with a focus on clear execution, measurable traction, and investor-ready updates.`,
    '',
    `I would value a brief look from you if this is aligned with your current focus.`,
    '',
    `Best,`,
    founderName,
    'Velrix'
  ].join('\n');

  const followUpSubject = `Following up on Velrix`;
  const followUpBody = [
    `Hi ${investor.name},`,
    '',
    `Just following up in case my previous note was buried. I believe the fit is strongest because ${primaryReason.toLowerCase()}.`,
    `If useful, I can send a tighter deck, traction summary, or a 1-page memo tailored to your thesis.`,
    '',
    `Best,`,
    founderName
  ].join('\n');

  return { subject, body, followUpSubject, followUpBody };
}
