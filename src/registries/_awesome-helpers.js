/**
 * Shared helpers for "awesome-mcp-servers" style PRs that append a markdown
 * row to a README.
 */

import { submitFileViaPr } from '../github.js';

/**
 * Build a standard README list line.
 *   - [name](repo) — description.
 */
export function bulletLine(meta) {
  const name = meta.displayName ?? meta.name;
  const repo = meta.repository ?? meta.homepage ?? '#';
  const desc = (meta.description ?? '').trim().replace(/\s+/g, ' ');
  return `- [${name}](${repo}) - ${desc}`;
}

export async function appendToAwesomeList({
  upstreamOwner,
  upstreamRepo,
  baseBranch = 'main',
  readmePath = 'README.md',
  meta,
  sectionHint,
}) {
  const line = bulletLine(meta);
  const branch = `add-${(meta.repositoryName ?? meta.name).toLowerCase()}-${Date.now()}`;
  const body = `Adds **${meta.displayName ?? meta.name}** to the list.

> ${meta.description ?? ''}

- Repository: ${meta.repository}
- License: ${meta.license}
- Author: ${typeof meta.author === 'string' ? meta.author : meta.author?.name ?? meta.repositoryOwner}

${sectionHint ? `_Suggested section: **${sectionHint}**_\n\n` : ''}Submitted via [@ipayx/mcp-submit](https://www.npmjs.com/package/@ipayx/mcp-submit).`;

  return submitFileViaPr({
    upstreamOwner,
    upstreamRepo,
    baseBranch,
    filePath: readmePath,
    fileContent: line,
    commitMessage: `Add ${meta.displayName ?? meta.name}`,
    prTitle: `Add ${meta.displayName ?? meta.name}`,
    prBody: body,
    branchName: branch,
    appendIfExists: true,
  });
}
