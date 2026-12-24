import type { EmailMessage, SendResult } from '../email.js';

export interface GmailApiConfig {
  accessToken: string;
  userId?: string;
}

export interface GmailApiResponse {
  id: string;
  threadId?: string;
  labelIds?: string[];
}

function normalizeAddressList(values: string[] | undefined): string {
  return (values ?? []).map((value) => value.trim()).filter(Boolean).join(', ');
}

function buildMimeMessage(message: EmailMessage): string {
  const headers = [
    `To: ${message.to}`,
    message.cc && message.cc.length > 0 ? `Cc: ${normalizeAddressList(message.cc)}` : null,
    message.bcc && message.bcc.length > 0 ? `Bcc: ${normalizeAddressList(message.bcc)}` : null,
    message.replyTo ? `Reply-To: ${message.replyTo}` : null,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: 8bit',
    `Subject: ${message.subject}`,
    '',
    message.body
  ].filter((line): line is string => Boolean(line));

  return headers.join('\r\n');
}

function toBase64Url(input: string): string {
  return Buffer.from(input, 'utf8').toString('base64url');
}

async function gmailRequest<T>(
  config: GmailApiConfig,
  path: string,
  body: unknown
): Promise<T> {
  const response = await fetch(`https://gmail.googleapis.com/gmail/v1/users/${config.userId ?? 'me'}${path}`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${config.accessToken}`,
      'content-type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Gmail API request failed: ${response.status} ${text}`);
  }

  return (await response.json()) as T;
}

export async function createGmailDraft(config: GmailApiConfig, message: EmailMessage): Promise<SendResult> {
  const payload = {
    message: {
      raw: toBase64Url(buildMimeMessage(message))
    }
  };

  const result = await gmailRequest<GmailApiResponse>(config, '/drafts', payload);
  return {
    provider: 'gmail',
    id: result.id,
    status: 'draft',
    message: `Draft created for ${message.to}`
  };
}

export async function sendGmailMessage(config: GmailApiConfig, message: EmailMessage): Promise<SendResult> {
  const payload = {
    raw: toBase64Url(buildMimeMessage(message))
  };

  const result = await gmailRequest<GmailApiResponse>(config, '/messages/send', payload);
  return {
    provider: 'gmail',
    id: result.id,
    status: 'sent',
    message: `Message sent to ${message.to}`
  };
}
