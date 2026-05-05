/**
 * Stork.ai — MCP search & directory.
 * No public publish API yet; we submit via the public listing form and ping
 * their crawler endpoint as a hint.
 */

import open from 'open';

export default {
  id: 'stork',
  name: 'Stork.ai',
  type: 'browser',
  url: 'https://stork.ai/submit',
  requires: ['public GitHub repository'],

  async submit(meta, { dryRun, openBrowser = true }) {
    const params = new URLSearchParams({
      name: meta.displayName ?? meta.name,
      repository: meta.repository ?? '',
      description: meta.description ?? '',
    });
    const target = `${this.url}?${params.toString()}`;

    if (dryRun) return { status: 'success', url: target, note: 'dry-run' };

    // Best-effort crawler ping
    try {
      await fetch('https://stork.ai/api/mcp/index', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ repository: meta.repository, name: meta.name }),
      });
    } catch { /* non-fatal */ }

    if (!openBrowser) {
      return { status: 'manual', url: target, note: 'submit manually (--no-browser)' };
    }
    try { await open(target); } catch { /* headless */ }
    return { status: 'manual', url: target, note: 'complete the form in your browser' };
  },
};
