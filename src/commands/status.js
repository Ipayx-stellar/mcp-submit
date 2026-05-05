/**
 * `mcp-submit status` — prints submission history and per-registry coverage.
 */

import chalk from 'chalk';
import { readHistory, HISTORY_FILE } from '../logger.js';
import { listRegistries } from '../registries/index.js';

export async function runStatus({ json }) {
  const history = readHistory();
  if (json) {
    console.log(JSON.stringify(history, null, 2));
    return;
  }

  console.log(chalk.bold(`\n📜 ${HISTORY_FILE}`));
  if (!history.length) {
    console.log(chalk.dim('No submissions yet. Run `mcp-submit submit --all` first.'));
    return;
  }

  const lastByRegistry = new Map();
  for (const entry of history) {
    lastByRegistry.set(entry.registry, entry);
  }

  console.log(chalk.bold(`\nLast submission per registry:\n`));
  for (const reg of listRegistries()) {
    const last = lastByRegistry.get(reg.id);
    if (!last) {
      console.log(`  ${chalk.dim('—')} ${reg.id.padEnd(22)} ${chalk.dim('never submitted')}`);
      continue;
    }
    const icon =
      last.status === 'success' ? chalk.green('✓') :
      last.status === 'manual' ? chalk.yellow('→') :
      chalk.red('✗');
    const ts = new Date(last.timestamp).toISOString().slice(0, 19).replace('T', ' ');
    console.log(`  ${icon} ${reg.id.padEnd(22)} v${last.version ?? '?'}  ${chalk.dim(ts)}`);
    if (last.url) console.log(`      ${chalk.cyan(last.url)}`);
  }

  console.log(chalk.bold(`\nTotal events: ${history.length}\n`));
}
