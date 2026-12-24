export interface SequenceStep {
  dayOffset: number;
  channel: 'email';
  purpose: 'initial' | 'follow_up_1' | 'follow_up_2' | 'breakup';
  stopOnReply: boolean;
}

export const defaultSequence: SequenceStep[] = [
  {
    dayOffset: 0,
    channel: 'email',
    purpose: 'initial',
    stopOnReply: true
  },
  {
    dayOffset: 3,
    channel: 'email',
    purpose: 'follow_up_1',
    stopOnReply: true
  },
  {
    dayOffset: 7,
    channel: 'email',
    purpose: 'follow_up_2',
    stopOnReply: true
  },
  {
    dayOffset: 14,
    channel: 'email',
    purpose: 'breakup',
    stopOnReply: true
  }
];
