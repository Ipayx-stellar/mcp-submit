/**
 * Persistent submission history.
 * Stored in ~/.mcp-submit/history.json — one record per (registry, version).
 */

import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import chalk from 'chalk';

const DIR = join(homedir(), '.mcp-submit');
const FILE = join(DIR, 'history.json');

function ensure() {
  if (!existsSync(DIR)) mkdirSync(DIR, { recursive: true });
  if (!existsSync(FILE)) writeFileSync(FILE, '[]', 'utf8');
}

export function readHistory() {
  ensure();
  try {
    return JSON.parse(readFileSync(FILE, 'utf8'));
  } catch {
    return [];
  }
}

export function logSubmission(record) {
  ensure();
  const history = readHistory();
  history.push({ ...record, timestamp: new Date().toISOString() });
  writeFileSync(FILE, JSON.stringify(history, null, 2));
}

export function printResult(result) {
  const icon =
    result.status === 'success' ? chalk.green('✓') :
    result.status === 'manual' ? chalk.yellow('→') :
    result.status === 'skipped' ? chalk.dim('·') :
    chalk.red('✗');
  const head = `${icon} ${chalk.bold(result.registry.padEnd(22))}`;
  const detail = result.url ? chalk.cyan(result.url) : '';
  const note = result.note ? chalk.dim(`  ${result.note}`) : '';
  console.log(`${head} ${detail}${note}`);
  if (result.status === 'error' && result.error) {
    console.log(chalk.red(`    ${result.error}`));
  }
}

export const HISTORY_FILE = FILE;
