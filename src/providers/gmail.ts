import { randomUUID } from 'node:crypto';

export interface EmailMessage {
  to: string;
  subject: string;
  body: string;
  cc?: string[];
  bcc?: string[];
}

export interface SendResult {
  provider: 'gmail';
  id: string;
  status: 'draft' | 'sent';
  message: string;
}

export class GmailProvider {
  constructor(private readonly allowSend = false) {}

  async createDraft(message: EmailMessage): Promise<SendResult> {
    const id = `draft_${randomUUID()}`;
    return {
      provider: 'gmail',
      id,
      status: 'draft',
      message: `Draft prepared for ${message.to}`
    };
  }

  async send(message: EmailMessage): Promise<SendResult> {
    if (!this.allowSend) {
      const draft = await this.createDraft(message);
      return {
        ...draft,
        status: 'draft',
        message: 'Sending is disabled. Draft created instead.'
      };
    }

    return {
      provider: 'gmail',
      id: `sent_${randomUUID()}`,
      status: 'sent',
      message: `Message sent to ${message.to}`
    };
  }
}
