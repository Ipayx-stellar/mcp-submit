/**
 * Glama.ai — auto-indexes any public GitHub MCP server.
 * Submission = posting the repo URL via the public submission form.
 * Glama also re-indexes anything in the official MCP registry, so most servers
 * appear automatically; we still ping their submission API for explicit listing.
 */

import open from 'open';

export default {
  id: 'glama',
  name: 'Glama',
  type: 'api',
  url: 'https://glama.ai/mcp/servers',
  requires: ['public GitHub repository'],

  async submit(meta, { dryRun, openBrowser = true }) {
    if (dryRun) {
      return { status: 'success', url: this.url, note: 'dry-run: would request indexing' };
    }
    if (!meta.repository) {
      return { status: 'error', error: 'glama requires a public GitHub repository URL' };
    }

    // Glama's submission UI accepts the repo URL as a query param.
    const submitUrl = `https://glama.ai/mcp/servers/add?repository=${encodeURIComponent(meta.repository)}`;

    // Fire-and-forget index hint
    try {
      await fetch('https://glama.ai/api/mcp/v1/servers:index', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ repository: meta.repository }),
      });
    } catch { /* non-fatal — Glama crawls anyway */ }

    if (openBrowser) {
      try { await open(submitUrl); } catch { /* headless env */ }
    }

    return {
      status: 'success',
      url: submitUrl,
      note: 'Glama indexes public repos automatically; submission speeds it up.',
    };
  },
};
