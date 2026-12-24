export interface EmailMessage {
  to: string;
  subject: string;
  body: string;
  cc?: string[];
  bcc?: string[];
  replyTo?: string;
}

export type DeliveryStatus = 'draft' | 'sent';

export interface SendResult {
  provider: 'gmail';
  id: string;
  status: DeliveryStatus;
  message: string;
}
