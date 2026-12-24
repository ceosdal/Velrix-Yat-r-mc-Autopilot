export type OutreachChannel = 'email';

export type SequencePurpose = 'initial' | 'follow_up_1' | 'follow_up_2' | 'breakup';

export type InvestorStage = 'pre-seed' | 'seed' | 'series-a' | 'series-b' | 'growth' | 'unknown';

export interface InvestorProfile {
  name: string;
  thesisTags: string[];
  stage: string;
  geography: string;
  checkSize: string;
  source: string;
  notes: string;
  website?: string | undefined;
  email?: string | undefined;
  linkedin?: string | undefined;
  firm?: string | undefined;
  contactName?: string | undefined;
}

export interface ScoredInvestor {
  investor: InvestorProfile;
  score: number;
  fitReasons: string[];
  nextAction: string;
  riskFlags: string[];
}

export interface SequenceStep {
  dayOffset: number;
  channel: OutreachChannel;
  purpose: SequencePurpose;
  stopOnReply: boolean;
}

export interface OutreachDraft {
  subject: string;
  body: string;
  followUpSubject: string;
  followUpBody: string;
  breakupSubject: string;
  breakupBody: string;
}

export interface InvestorStateRecord {
  investor: InvestorProfile;
  score: number;
  fitReasons: string[];
  riskFlags: string[];
  status: 'new' | 'queued' | 'drafted' | 'sent' | 'replied' | 'meeting' | 'passed';
  lastTouchedAt?: string | undefined;
  nextStepAt?: string | undefined;
  sequenceIndex?: number | undefined;
  draft?: OutreachDraft | undefined;
  notes?: string | undefined;
}

export interface CampaignState {
  generatedAt: string;
  founderName: string;
  totalInvestors: number;
  records: InvestorStateRecord[];
}
