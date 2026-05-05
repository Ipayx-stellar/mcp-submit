/**
 * `mcp-submit submit` — main propagation command.
 *
 * Walks every configured registry, calls submit(), prints results, and writes
 * each outcome to ~/.mcp-submit/history.json.
 */

import chalk from 'chalk';
import ora from 'ora';
import { loadMetadata, validateMetadata } from '../metadata.js';
import { allRegistries, getRegistry } from '../registries/index.js';
import { logSubmission, printResult } from '../logger.js';

export async function runSubmit(opts) {
  const meta = loadMetadata();
  const issues = validateMetadata(meta);
  if (issues.length) {
    console.error(chalk.red('Metadata validation failed:'));
    for (const i of issues) console.error(`  - ${i.field}: ${i.message}`);
    throw new Error('Run `mcp-submit init` to fix metadata.');
  }

  const targets = pickTargets(opts);
  if (!targets.length) {
    console.log(chalk.yellow('No registries selected. Use --all or --only <ids>.'));
    return;
  }

  console.log(chalk.bold(`\n🚀 Submitting ${meta.name}@${meta.version} to ${targets.length} registries\n`));

  const browserAllowed = opts.browser !== false;
  const dryRun = !!opts.dryRun;
  const results = [];

  for (const reg of targets) {
    if (!browserAllowed && reg.type === 'browser') {
      const r = { registry: reg.id, status: 'skipped', note: 'browser disabled' };
      results.push(r);
      printResult(r);
      continue;
    }

    const spinner = ora(`${reg.id} · ${reg.name}`).start();
    try {
      const res = await reg.submit(meta, { dryRun, openBrowser: browserAllowed });
      const record = {
        registry: reg.id,
        registryName: reg.name,
        version: meta.version,
        status: res.status,
        url: res.url,
        note: res.note,
        error: res.error,
      };
      if (res.status === 'success') spinner.succeed(`${reg.id}`);
      else if (res.status === 'manual') spinner.warn(`${reg.id} (manual)`);
      else if (res.status === 'skipped') spinner.info(`${reg.id} skipped`);
      else spinner.fail(`${reg.id}`);
      printResult(record);
      logSubmission(record);
      results.push(record);
    } catch (e) {
      spinner.fail(`${reg.id}`);
      const record = {
        registry: reg.id,
        version: meta.version,
        status: 'error',
        error: e.message,
      };
      printResult(record);
      logSubmission(record);
      results.push(record);
    }
  }

  // Summary
  const ok = results.filter((r) => r.status === 'success').length;
  const manual = results.filter((r) => r.status === 'manual').length;
  const err = results.filter((r) => r.status === 'error').length;
  console.log(chalk.bold(`\n📊 Summary: ${chalk.green(`${ok} ok`)} · ${chalk.yellow(`${manual} manual`)} · ${chalk.red(`${err} errors`)}`));
  if (err > 0) process.exitCode = 1;
}

function pickTargets({ all, only, skip }) {
  let list = allRegistries();
  if (only) {
    const ids = only.split(',').map((s) => s.trim());
    list = ids.map((id) => getRegistry(id)).filter(Boolean);
  } else if (!all) {
    return [];
  }
  if (skip) {
    const skipIds = new Set(skip.split(',').map((s) => s.trim()));
    list = list.filter((r) => !skipIds.has(r.id));
  }
  return list;
}
