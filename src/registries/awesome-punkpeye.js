import { appendToAwesomeList } from './_awesome-helpers.js';

export default {
  id: 'awesome-punkpeye',
  name: 'punkpeye/awesome-mcp-servers',
  type: 'github-pr',
  url: 'https://github.com/punkpeye/awesome-mcp-servers',
  requires: ['GITHUB_TOKEN'],

  async submit(meta, { dryRun }) {
    if (dryRun) return { status: 'success', url: this.url, note: 'dry-run' };
    try {
      const { prUrl } = await appendToAwesomeList({
        upstreamOwner: 'punkpeye',
        upstreamRepo: 'awesome-mcp-servers',
        meta,
        sectionHint: meta.categories?.[0] ?? 'Other',
      });
      return { status: 'success', url: prUrl, note: 'PR opened' };
    } catch (e) {
      return { status: 'error', error: e.message };
    }
  },
};
