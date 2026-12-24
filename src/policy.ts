export interface SendPolicy {
  dailySendCap: number;
  minimumScoreToQueue: number;
  minimumScoreToAutoDraft: number;
  minimumScoreToAutoSend: number;
  requirePublicEmailSource: boolean;
  requireOptOutSupport: boolean;
  requireHumanReviewBelowThreshold: boolean;
}

export const defaultSendPolicy: SendPolicy = {
  dailySendCap: 50,
  minimumScoreToQueue: 40,
  minimumScoreToAutoDraft: 70,
  minimumScoreToAutoSend: 90,
  requirePublicEmailSource: true,
  requireOptOutSupport: true,
  requireHumanReviewBelowThreshold: true
};

export function classifySendDecision(score: number): 'hold' | 'draft' | 'queue' | 'send' {
  if (score >= defaultSendPolicy.minimumScoreToAutoSend) return 'send';
  if (score >= defaultSendPolicy.minimumScoreToAutoDraft) return 'queue';
  if (score >= defaultSendPolicy.minimumScoreToQueue) return 'draft';
  return 'hold';
}

export function canAutoSend(score: number): boolean {
  return score >= defaultSendPolicy.minimumScoreToAutoSend;
}

export function shouldRequireHumanReview(score: number, hasRiskFlags: boolean): boolean {
  return score < defaultSendPolicy.minimumScoreToAutoSend || hasRiskFlags;
}
