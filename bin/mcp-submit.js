#!/usr/bin/env node
/**
 * mcp-submit — One-click CLI to publish an MCP server everywhere.
 * (c) iPayX Protocol — MIT License
 */

import { Command } from 'commander';
import chalk from 'chalk';
import dotenv from 'dotenv';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import { runInit } from '../src/commands/init.js';
import { runPublish } from '../src/commands/publish.js';
import { runSubmit } from '../src/commands/submit.js';
import { runStatus } from '../src/commands/status.js';
import { listRegistries } from '../src/registries/index.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const pkg = JSON.parse(readFileSync(join(__dirname, '..', 'package.json'), 'utf8'));

const program = new Command();

program
  .name('mcp-submit')
  .description('One-click CLI to submit your MCP server to all major registries.')
  .version(pkg.version);

program
  .command('init')
  .description('Generate or refresh mcp.json metadata interactively')
  .option('-y, --yes', 'Accept all defaults from package.json without prompting')
  .action(async (opts) => {
    try {
      await runInit(opts);
    } catch (err) {
      console.error(chalk.red('init failed:'), err.message);
      process.exit(1);
    }
  });

program
  .command('publish')
  .description('Run `npm publish` for the current MCP server package')
  .option('--dry-run', 'Pack without publishing')
  .option('--tag <tag>', 'npm dist-tag', 'latest')
  .action(async (opts) => {
    try {
      await runPublish(opts);
    } catch (err) {
      console.error(chalk.red('publish failed:'), err.message);
      process.exit(1);
    }
  });

program
  .command('submit')
  .description('Submit the MCP server to one or more registries')
  .option('--all', 'Submit to every supported registry')
  .option('--only <list>', 'Comma-separated registry ids (e.g. registry,smithery,glama)')
  .option('--skip <list>', 'Comma-separated registry ids to skip')
  .option('--dry-run', 'Show what would happen without making network calls or PRs')
  .option('--no-browser', 'Skip registries that require opening a browser form')
  .action(async (opts) => {
    try {
      await runSubmit(opts);
    } catch (err) {
      console.error(chalk.red('submit failed:'), err.message);
      process.exit(1);
    }
  });

program
  .command('status')
  .description('Show submission history and registry coverage')
  .option('--json', 'Print raw JSON history')
  .action(async (opts) => {
    try {
      await runStatus(opts);
    } catch (err) {
      console.error(chalk.red('status failed:'), err.message);
      process.exit(1);
    }
  });

program
  .command('list')
  .description('List all supported registries')
  .action(() => {
    const regs = listRegistries();
    console.log(chalk.bold(`\n${regs.length} supported registries:\n`));
    for (const r of regs) {
      const badge =
        r.type === 'api' ? chalk.green('[API]') :
        r.type === 'github-pr' ? chalk.blue('[GH-PR]') :
        chalk.yellow('[BROWSER]');
      console.log(`  ${badge} ${chalk.bold(r.id.padEnd(22))} ${r.name} — ${chalk.dim(r.url)}`);
    }
    console.log();
  });

program
  .command('all', { isDefault: false })
  .description('Shortcut: publish to npm then submit everywhere')
  .action(async () => {
    await runPublish({});
    await runSubmit({ all: true });
  });

program.parseAsync(process.argv).catch((err) => {
  console.error(chalk.red(err.stack || err.message));
  process.exit(1);
});
