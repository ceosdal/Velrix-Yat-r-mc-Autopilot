import path from 'node:path';

import { loadInvestorProfiles } from './importers.js';
import { buildCampaignPlan, buildCampaignState } from './engine.js';
import { runDiscovery } from './discovery-runner.js';
import { calculateCampaignMetrics } from './reporting.js';
import { defaultStorePaths, loadCampaignState, saveCampaignState } from './store.js';
import { GmailProvider } from './providers/gmail.js';
import { type DiscoveryTarget } from './discovery.js';

function printUsage(): void {
  console.log([
    'Velrix Investor Autopilot',
    '',
    'Commands:',
    '  discover           Find investor candidates from public sources',
    '  plan <input-file>   Build a ranked investor plan',
    '  run <input-file>    Generate campaign state and save it locally',
    '  drafts <input-file> Show personalized drafts without saving',
    '',
    'Supported input formats: .json, .jsonl, .csv',
    'Default local state path: .velrix/state.json',
    '',
    'Discovery env vars:',
    '  VELRIX_THESIS, VELRIX_STAGE, VELRIX_GEO, VELRIX_CHECK, VELRIX_KEYWORDS'
  ].join('\n'));
}

function getInputPath(argv: string[]): string | null {
  return argv.find((arg) => !arg.startsWith('-')) ?? null;
}

function parseList(value: string | undefined, fallback: string[]): string[] {
  if (!value) return fallback;
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function buildDiscoveryTargetFromEnv(): DiscoveryTarget {
  return {
    thesis: parseList(process.env.VELRIX_THESIS, ['ai', 'enterprise', 'workflow']),
    stage: parseList(process.env.VELRIX_STAGE, ['seed', 'pre-seed']),
    geography: parseList(process.env.VELRIX_GEO, ['global', 'europe']),
    checkSize: parseList(process.env.VELRIX_CHECK, ['50k', '100k', '250k']),
    keywords: parseList(process.env.VELRIX_KEYWORDS, ['investor', 'partner', 'fund'])
  };
}

export async function runCli(argv = process.argv.slice(2)): Promise<void> {
  const command = argv[0] ?? 'plan';
  const inputPath = getInputPath(argv.slice(1)) ?? 'data/investors.json';
  const founderName = process.env.VELRIX_FOUNDER_NAME ?? 'Ilkay';
  const baseDir = process.env.VELRIX_STATE_DIR ?? '.velrix';
  const paths = defaultStorePaths(baseDir);

  if (command === '--help' || command === '-h' || command === 'help') {
    printUsage();
    return;
  }

  if (command === 'discover') {
    const target = buildDiscoveryTargetFromEnv();
    const discovery = await runDiscovery(target, founderName);
    console.log(JSON.stringify(discovery, null, 2));
    return;
  }

  const investors = await loadInvestorProfiles(inputPath);

  if (command === 'plan') {
    const plan = buildCampaignPlan(investors, founderName);
    console.log(JSON.stringify(plan, null, 2));
    return;
  }

  if (command === 'drafts') {
    const state = buildCampaignState(investors, founderName);
    console.log(JSON.stringify(state.records.map((record) => ({
      name: record.investor.name,
      score: record.score,
      status: record.status,
      draft: record.draft,
      notes: record.notes
    })), null, 2));
    return;
  }

  if (command === 'run') {
    const state = buildCampaignState(investors, founderName);
    await saveCampaignState(paths.statePath, state);
    const persisted = await loadCampaignState(paths.statePath);
    const metrics = calculateCampaignMetrics(persisted);
    const gmail = new GmailProvider(false);

    const preview = persisted.records.slice(0, 3).map(async (record) => {
      if (!record.investor.email || !record.draft) return null;
      return gmail.createDraft({
        to: record.investor.email,
        subject: record.draft.subject,
        body: record.draft.body
      });
    });

    await Promise.all(preview);

    console.log(JSON.stringify({
      statePath: path.resolve(paths.statePath),
      metrics,
      state: persisted
    }, null, 2));
    return;
  }

  throw new Error(`Unknown command: ${command}`);
}
