/**
 * modelcontextprotocol/servers — official examples & community list.
 * Submission: PR adding the server to the README's "Community Servers" list.
 */

import { appendToAwesomeList } from './_awesome-helpers.js';

export default {
  id: 'awesome-mcp-official',
  name: 'modelcontextprotocol/servers',
  type: 'github-pr',
  url: 'https://github.com/modelcontextprotocol/servers',
  requires: ['GITHUB_TOKEN'],

  async submit(meta, { dryRun }) {
    if (dryRun) return { status: 'success', url: this.url, note: 'dry-run' };
    try {
      const { prUrl } = await appendToAwesomeList({
        upstreamOwner: 'modelcontextprotocol',
        upstreamRepo: 'servers',
        baseBranch: 'main',
        readmePath: 'README.md',
        meta,
        sectionHint: 'Community Servers',
      });
      return { status: 'success', url: prUrl, note: 'PR opened' };
    } catch (e) {
      return { status: 'error', error: e.message };
    }
  },
};
