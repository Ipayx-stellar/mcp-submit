/**
 * Cline Marketplace — Cline (VS Code MCP client) curates a marketplace.
 * Submission via PR on cline/mcp-marketplace.
 */

import { submitFileViaPr } from '../github.js';

export default {
  id: 'cline',
  name: 'Cline Marketplace',
  type: 'github-pr',
  url: 'https://github.com/cline/mcp-marketplace',
  requires: ['GITHUB_TOKEN'],

  async submit(meta, { dryRun }) {
    if (dryRun) return { status: 'success', url: this.url, note: 'dry-run' };
    if (!meta.repositoryOwner) {
      return { status: 'error', error: 'requires GitHub repository' };
    }

    const id = `${meta.repositoryOwner}-${meta.repositoryName}`.toLowerCase();
    const entry = {
      mcpId: id,
      githubUrl: meta.repository,
      name: meta.displayName ?? meta.name,
      author: meta.repositoryOwner,
      description: meta.description,
      codiconIcon: 'plug',
      logoUrl: meta.icon ?? '',
      category: meta.categories?.[0] ?? 'other',
      tags: meta.keywords ?? [],
      requiresApiKey: Object.keys(meta.env ?? {}).length > 0,
      readmeContent: '',
      llmsInstallationContent: '',
      isRecommended: false,
      githubStars: 0,
      downloadCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      const { prUrl } = await submitFileViaPr({
        upstreamOwner: 'cline',
        upstreamRepo: 'mcp-marketplace',
        baseBranch: 'main',
        filePath: `submissions/${id}.json`,
        fileContent: JSON.stringify(entry, null, 2) + '\n',
        commitMessage: `Submit ${meta.displayName ?? meta.name}`,
        prTitle: `Add ${meta.displayName ?? meta.name}`,
        prBody: `Submission for [${meta.displayName ?? meta.name}](${meta.repository}).\n\n${meta.description}\n\nSubmitted via @ipayx/mcp-submit.`,
        branchName: `submit-${id}-${Date.now()}`,
      });
      return { status: 'success', url: prUrl, note: 'PR opened' };
    } catch (e) {
      return { status: 'error', error: e.message };
    }
  },
};
