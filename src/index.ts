import { runCli } from './cli.js';

void runCli().catch((error) => {
  console.error('Velrix Investor Autopilot failed to start.');
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
