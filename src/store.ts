import path from 'node:path';

import type { CampaignState, InvestorStateRecord } from './types.js';
import { readJsonFile, toIsoDate, writeJsonFile } from './utils.js';

export interface StorePaths {
  statePath: string;
}

export function defaultStorePaths(baseDir = '.velrix'): StorePaths {
  return {
    statePath: path.join(baseDir, 'state.json')
  };
}

function defaultState(): CampaignState {
  return {
    generatedAt: toIsoDate(),
    founderName: 'Ilkay',
    totalInvestors: 0,
    records: []
  };
}

export async function loadCampaignState(statePath: string): Promise<CampaignState> {
  return readJsonFile<CampaignState>(statePath, defaultState());
}

export async function saveCampaignState(statePath: string, state: CampaignState): Promise<void> {
  await writeJsonFile(statePath, state);
}

export function upsertInvestorRecord(
  state: CampaignState,
  record: InvestorStateRecord
): CampaignState {
  const records = state.records.filter((entry) => entry.investor.name !== record.investor.name);
  records.push(record);

  return {
    ...state,
    generatedAt: toIsoDate(),
    totalInvestors: records.length,
    records
  };
}
