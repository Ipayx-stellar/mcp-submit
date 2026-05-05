import { appendToAwesomeList } from './_awesome-helpers.js';

export default {
  id: 'awesome-appcypher',
  name: 'appcypher/awesome-mcp-servers',
  type: 'github-pr',
  url: 'https://github.com/appcypher/awesome-mcp-servers',
  requires: ['GITHUB_TOKEN'],

  async submit(meta, { dryRun }) {
    if (dryRun) return { status: 'success', url: this.url, note: 'dry-run' };
    try {
      const { prUrl } = await appendToAwesomeList({
        upstreamOwner: 'appcypher',
        upstreamRepo: 'awesome-mcp-servers',
        meta,
        sectionHint: meta.categories?.[0],
      });
      return { status: 'success', url: prUrl, note: 'PR opened' };
    } catch (e) {
      return { status: 'error', error: e.message };
    }
  },
};
