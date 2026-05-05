/**
 * `mcp-submit publish` — runs `npm publish` for the local package.
 *
 * Prerequisites: the user must be logged in to npm (`npm login`) and the
 * package name must be available. Also bumps a beta tag if `--tag` is set.
 */

import { execSync } from 'node:child_process';
import chalk from 'chalk';
import ora from 'ora';
import { loadMetadata } from '../metadata.js';

export async function runPublish({ dryRun, tag = 'latest' }) {
  const meta = loadMetadata();
  console.log(chalk.bold(`\n📦 Publishing ${meta.name}@${meta.version} to npm`));

  const cmd = dryRun
    ? `npm publish --dry-run --tag ${tag}`
    : `npm publish --tag ${tag} --access public`;

  const spinner = ora(`running: ${cmd}`).start();
  try {
    const out = execSync(cmd, { encoding: 'utf8', stdio: 'pipe' });
    spinner.succeed(chalk.green('npm publish ok'));
    console.log(chalk.dim(out.split('\n').slice(-6).join('\n')));
  } catch (e) {
    spinner.fail(chalk.red('npm publish failed'));
    const msg = e.stderr?.toString() ?? e.stdout?.toString() ?? e.message;
    console.error(msg);
    if (msg.includes('ENEEDAUTH') || msg.includes('401')) {
      console.error(chalk.yellow('\nRun `npm login` first.'));
    }
    throw e;
  }
}
