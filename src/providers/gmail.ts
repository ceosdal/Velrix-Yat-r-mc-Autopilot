import { randomUUID } from 'node:crypto';

import { createGmailDraft, sendGmailMessage } from '../google/gmail.js';
import type { EmailMessage, SendResult } from '../email.js';

export interface GmailProviderOptions {
  allowSend?: boolean;
  userId?: string;
  getAccessToken?: () => Promise<string> | string;
}

export class GmailProvider {
  private readonly allowSend: boolean;
  private readonly userId: string | undefined;
  private readonly getAccessToken: (() => Promise<string> | string) | undefined;

  constructor(options: GmailProviderOptions = {}) {
    this.allowSend = options.allowSend ?? false;
    this.userId = options.userId;
    this.getAccessToken = options.getAccessToken;
  }

  private async resolveAccessToken(): Promise<string | null> {
    if (!this.getAccessToken) return null;
    const token = await this.getAccessToken();
    return token.trim() ? token : null;
  }

  private buildApiConfig(accessToken: string): { accessToken: string; userId?: string } {
    return this.userId ? { accessToken, userId: this.userId } : { accessToken };
  }

  async createDraft(message: EmailMessage): Promise<SendResult> {
    const token = await this.resolveAccessToken();
    if (!token) {
      return {
        provider: 'gmail',
        id: `draft_${randomUUID()}`,
        status: 'draft',
        message: `Draft prepared for ${message.to}`
      };
    }

    return createGmailDraft(this.buildApiConfig(token), message);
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

    const token = await this.resolveAccessToken();
    if (!token) {
      throw new Error('Gmail send requested but no Google access token is configured.');
    }

    return sendGmailMessage(this.buildApiConfig(token), message);
  }
}
