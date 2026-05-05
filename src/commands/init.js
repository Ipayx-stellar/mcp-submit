/**
 * `mcp-submit init` — generate or refresh ./mcp.json
 */

import prompts from 'prompts';
import chalk from 'chalk';
import { writeFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export async function runInit({ yes }) {
  const cwd = process.cwd();
  const pkgPath = join(cwd, 'package.json');
  const mcpPath = join(cwd, 'mcp.json');

  if (!existsSync(pkgPath)) {
    throw new Error('package.json not found. Run this from your MCP server project root.');
  }

  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  const existing = existsSync(mcpPath) ? JSON.parse(readFileSync(mcpPath, 'utf8')) : {};

  const defaults = {
    name: existing.name ?? pkg.name,
    displayName: existing.displayName ?? prettify(pkg.name),
    description: existing.description ?? pkg.description ?? '',
    version: existing.version ?? pkg.version,
    repository: typeof pkg.repository === 'string'
      ? pkg.repository
      : pkg.repository?.url?.replace(/^git\+/, '').replace(/\.git$/, ''),
    transport: existing.transport ?? 'stdio',
    runtime: existing.runtime ?? 'node',
    command: existing.command ?? (pkg.bin ? Object.keys(pkg.bin)[0] : 'index.js'),
    license: existing.license ?? pkg.license ?? 'MIT',
    homepage: existing.homepage ?? pkg.homepage ?? '',
    keywords: existing.keywords ?? pkg.keywords ?? [],
    categories: existing.categories ?? [],
  };

  let answers = defaults;

  if (!yes) {
    answers = await prompts([
      { type: 'text', name: 'name', message: 'name', initial: defaults.name },
      { type: 'text', name: 'displayName', message: 'display name', initial: defaults.displayName },
      { type: 'text', name: 'description', message: 'description', initial: defaults.description },
      { type: 'text', name: 'version', message: 'version', initial: defaults.version },
      { type: 'text', name: 'repository', message: 'repository URL', initial: defaults.repository },
      {
        type: 'select',
        name: 'transport',
        message: 'transport',
        choices: [
          { title: 'stdio', value: 'stdio' },
          { title: 'http', value: 'http' },
          { title: 'sse', value: 'sse' },
        ],
        initial: ['stdio', 'http', 'sse'].indexOf(defaults.transport),
      },
      { type: 'text', name: 'homepage', message: 'homepage (optional)', initial: defaults.homepage },
    ]);
    answers = { ...defaults, ...answers };
  }

  writeFileSync(mcpPath, JSON.stringify(answers, null, 2) + '\n');
  console.log(chalk.green(`✓ wrote ${mcpPath}`));
  console.log(chalk.dim('Edit it directly to add tools, env vars, icon, etc.'));
}

function prettify(name) {
  if (!name) return '';
  return name.replace(/^@[^/]+\//, '').split(/[-_]/)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join(' ');
}
