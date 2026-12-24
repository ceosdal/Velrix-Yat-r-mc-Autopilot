import { randomUUID } from 'node:crypto';
import path from 'node:path';

import { loadInvestorProfiles } from './importers.js';
import { buildCampaignPlan, buildCampaignState } from './engine.js';
import { runDiscovery } from './discovery-runner.js';
import { calculateCampaignMetrics } from './reporting.js';
import { defaultStorePaths, loadCampaignState, saveCampaignState } from './store.js';
import { defaultDbPaths, loadDatabase, recordAuditEvent, saveDatabase, setCampaignState } from './db.js';
import { GmailProvider } from './providers/gmail.js';
import { type DiscoveryTarget } from './discovery.js';
import { buildGoogleAuthUrl, exchangeGoogleCodeForToken, refreshGoogleAccessToken } from './google/auth.js';

function printUsage(): void {
  console.log([
    'Velrix Investor Autopilot',
    '',
    'Commands:',
    '  discover               Find investor candidates from public sources',
    '  plan <input-file>      Build a ranked investor plan',
    '  run <input-file>       Generate campaign state and save it locally',
    '  drafts <input-file>    Show personalized drafts without saving',
    '  gmail-auth-url         Print the Google OAuth authorization URL',
    '  gmail-exchange <code>  Exchange an OAuth code for tokens',
    '',
    'Supported input formats: .json, .jsonl, .csv',
    'Default local state path: .velrix/state.json',
    'Default investor file: data/investors.sample.json',
    '',
    'Discovery env vars:',
    '  VELRIX_THESIS, VELRIX_STAGE, VELRIX_GEO, VELRIX_CHECK, VELRIX_KEYWORDS',
    '',
    'Google env vars:',
    '  GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI, GOOGLE_REFRESH_TOKEN, GOOGLE_ACCESS_TOKEN',
    '  GOOGLE_USER_ID=me',
    '  VELRIX_ALLOW_SEND=true to allow live Gmail sending'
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

function googleConfig(): { clientId: string; clientSecret: string; redirectUri: string; scopes: string[] } {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const redirectUri = process.env.GOOGLE_REDIRECT_URI?.trim();

  if (!clientId || !clientSecret || !redirectUri) {
    throw new Error('Google OAuth env vars missing. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REDIRECT_URI.');
  }

  return {
    clientId,
    clientSecret,
    redirectUri,
    scopes: ['https://www.googleapis.com/auth/gmail.send', 'https://www.googleapis.com/auth/gmail.compose']
  };
}

async function gmailAccessToken(): Promise<string> {
  const directToken = process.env.GOOGLE_ACCESS_TOKEN?.trim();
  if (directToken) return directToken;

  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN?.trim();
  if (!refreshToken) {
    throw new Error('No Gmail access token configured. Set GOOGLE_ACCESS_TOKEN or GOOGLE_REFRESH_TOKEN.');
  }

  const config = googleConfig();
  const tokenSet = await refreshGoogleAccessToken(config.clientId, config.clientSecret, refreshToken);
  return tokenSet.access_token;
}

export async function runCli(argv = process.argv.slice(2)): Promise<void> {
  const command = argv[0] ?? 'plan';
  const inputPath = getInputPath(argv.slice(1)) ?? process.env.INVESTOR_DATA_PATH?.trim() ?? 'data/investors.sample.json';
  const founderName = process.env.VELRIX_FOUNDER_NAME ?? 'Ilkay';
  const baseDir = process.env.VELRIX_STATE_DIR ?? '.velrix';
  const paths = defaultStorePaths(baseDir);
  const dbPaths = defaultDbPaths(baseDir);

  if (command === '--help' || command === '-h' || command === 'help') {
    printUsage();
    return;
  }

  if (command === 'gmail-auth-url') {
    const authUrl = buildGoogleAuthUrl(googleConfig(), randomUUID());
    console.log(authUrl);
    return;
  }

  if (command === 'gmail-exchange') {
    const code = argv[1] ?? argv.find((arg) => arg.startsWith('code='))?.split('=')[1] ?? '';
    if (!code) {
      throw new Error('Missing authorization code. Usage: gmail-exchange <code>');
    }
    const tokenSet = await exchangeGoogleCodeForToken(googleConfig(), code);
    console.log(JSON.stringify(tokenSet, null, 2));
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

    let db = await loadDatabase(dbPaths.dbPath);
    db = setCampaignState(db, state);
    db = recordAuditEvent(db, {
      type: 'note',
      investorName: founderName,
      subject: 'Campaign run initialized',
      details: {
        inputPath,
        totalInvestors: state.totalInvestors
      }
    });

    const persisted = await loadCampaignState(paths.statePath);
    const metrics = calculateCampaignMetrics(persisted);
    const googleUserId = process.env.GOOGLE_USER_ID?.trim();
    const gmail = new GmailProvider({
      allowSend: process.env.VELRIX_ALLOW_SEND === 'true',
      ...(googleUserId ? { userId: googleUserId } : {}),
      getAccessToken: gmailAccessToken
    });

    const processedDeliveries: Array<{ investorName: string; result: { id: string; status: 'draft' | 'sent' } }> = [];
    for (const record of persisted.records.slice(0, 3)) {
      if (!record.investor.email || !record.draft) continue;

      const result = await gmail.send({
        to: record.investor.email,
        subject: record.draft.subject,
        body: record.draft.body
      });

      db = recordAuditEvent(db, {
        type: result.status === 'sent' ? 'send' : 'draft',
        investorName: record.investor.name,
        subject: record.draft.subject,
        details: {
          gmailMessageId: result.id,
          score: record.score,
          status: result.status
        }
      });

      processedDeliveries.push({ investorName: record.investor.name, result });
    }

    await saveDatabase(dbPaths.dbPath, db);

    console.log(JSON.stringify({
      statePath: path.resolve(paths.statePath),
      dbPath: path.resolve(dbPaths.dbPath),
      metrics,
      deliveries: processedDeliveries,
      state: persisted
    }, null, 2));
    return;
  }

  throw new Error(`Unknown command: ${command}`);
}
