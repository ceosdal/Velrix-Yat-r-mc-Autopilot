import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { buildInvestorPlan } from './planner.js';

async function main(): Promise<void> {
  const argv = process.argv.slice(2);
  const inputPath = argv[0] ?? 'data/investors.json';

  try {
    const raw = await readFile(inputPath, 'utf8');
    const investors = JSON.parse(raw) as unknown[];
    const plan = buildInvestorPlan(investors);

    console.log(JSON.stringify(plan, null, 2));
  } catch (error) {
    const currentFile = fileURLToPath(import.meta.url);
    const currentDir = path.dirname(currentFile);
    console.error('Velrix Investor Autopilot failed to start.');
    console.error(`Entrypoint: ${currentDir}`);
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}

void main();
