/**
 * Claude Desktop Extensions (.mcpb / DXT)
 * Anthropic's allowlist + community directory at milisp/awesome-claude-dxt.
 * We submit a manifest entry via PR.
 */

import { submitFileViaPr } from '../github.js';

export default {
  id: 'claude-dxt',
  name: 'Claude Desktop Extensions',
  type: 'github-pr',
  url: 'https://github.com/milisp/awesome-claude-dxt',
  requires: ['GITHUB_TOKEN', 'manifest.json describing the .mcpb bundle'],

  async submit(meta, { dryRun }) {
    if (dryRun) {
      return { status: 'success', url: this.url, note: 'dry-run: would open PR on awesome-claude-dxt' };
    }
    if (!meta.repositoryOwner) {
      return { status: 'error', error: 'requires a GitHub repository owner' };
    }

    const owner = meta.repositoryOwner;
    const repo = meta.repositoryName;

    const manifest = {
      dxt_version: '0.1',
      name: meta.name,
      display_name: meta.displayName,
      version: meta.version,
      description: meta.description,
      author: typeof meta.author === 'string' ? { name: meta.author } : (meta.author ?? { name: owner }),
      repository: { type: 'git', url: meta.repository },
      homepage: meta.homepage ?? meta.repository,
      license: meta.license,
      keywords: meta.keywords,
      server: {
        type: meta.runtime === 'python' ? 'python' : 'node',
        entry_point: meta.command ?? 'index.js',
        mcp_config: {
          command: meta.command ?? 'node',
          args: meta.args,
          env: meta.env,
        },
      },
    };

    const path = `servers/${owner}/${repo}/manifest.json`;

    try {
      const { prUrl } = await submitFileViaPr({
        upstreamOwner: 'milisp',
        upstreamRepo: 'awesome-claude-dxt',
        baseBranch: 'main',
        filePath: path,
        fileContent: JSON.stringify(manifest, null, 2) + '\n',
        commitMessage: `Add ${meta.name} v${meta.version}`,
        prTitle: `Add ${meta.displayName ?? meta.name}`,
        prBody: prBody(meta),
        branchName: `add-${owner}-${repo}-${meta.version}`,
      });
      return { status: 'success', url: prUrl, note: 'PR opened' };
    } catch (e) {
      return { status: 'error', error: e.message };
    }
  },
};

function prBody(meta) {
  return `## ${meta.displayName ?? meta.name}

${meta.description}

- **Repository**: ${meta.repository}
- **Version**: ${meta.version}
- **License**: ${meta.license}
- **Transport**: ${meta.transport}

Submitted via [@ipayx/mcp-submit](https://www.npmjs.com/package/@ipayx/mcp-submit).
`;
}
