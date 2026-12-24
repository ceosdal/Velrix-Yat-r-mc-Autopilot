import { randomUUID } from 'node:crypto';
import path from 'node:path';

import { readJsonFile, toIsoDate, writeJsonFile } from './utils.js';
import type { CampaignState } from './types.js';

export interface AuditEvent {
  id: string;
  createdAt: string;
  type: 'discovery' | 'draft' | 'send' | 'reply' | 'meeting' | 'opt_out' | 'note';
  investorName?: string;
  subject?: string;
  details: Record<string, unknown>;
}

export interface VelrixDatabase {
  campaignState: CampaignState;
  auditLog: AuditEvent[];
}

function defaultCampaignState(): CampaignState {
  return {
    generatedAt: toIsoDate(),
    founderName: 'Ilkay',
    totalInvestors: 0,
    records: []
  };
}

export function defaultDbPaths(baseDir = '.velrix'): { dbPath: string } {
  return {
    dbPath: path.join(baseDir, 'db.json')
  };
}

function defaultDatabase(): VelrixDatabase {
  return {
    campaignState: defaultCampaignState(),
    auditLog: []
  };
}

export async function loadDatabase(dbPath: string): Promise<VelrixDatabase> {
  return readJsonFile<VelrixDatabase>(dbPath, defaultDatabase());
}

export async function saveDatabase(dbPath: string, db: VelrixDatabase): Promise<void> {
  await writeJsonFile(dbPath, db);
}

export function recordAuditEvent(
  db: VelrixDatabase,
  event: Omit<AuditEvent, 'id' | 'createdAt'>
): VelrixDatabase {
  return {
    ...db,
    auditLog: [
      {
        id: `evt_${randomUUID()}`,
        createdAt: toIsoDate(),
        ...event
      },
      ...db.auditLog
    ]
  };
}

export function setCampaignState(db: VelrixDatabase, campaignState: CampaignState): VelrixDatabase {
  return {
    ...db,
    campaignState
  };
}
