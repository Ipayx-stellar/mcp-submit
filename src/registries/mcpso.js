/**
 * mcp.so — community MCP directory.
 * Submission is via a Google Form / contact endpoint; we open the browser
 * pre-filled with metadata.
 */

import open from 'open';

export default {
  id: 'mcpso',
  name: 'mcp.so',
  type: 'browser',
  url: 'https://mcp.so/submit',
  requires: ['none — browser form'],

  async submit(meta, { dryRun, openBrowser = true }) {
    const params = new URLSearchParams({
      name: meta.displayName ?? meta.name,
      url: meta.repository ?? meta.homepage ?? '',
      description: meta.description ?? '',
    });
    const target = `${this.url}?${params.toString()}`;

    if (dryRun) return { status: 'success', url: target, note: 'dry-run' };
    if (!openBrowser) {
      return { status: 'manual', url: target, note: 'submit manually (--no-browser)' };
    }
    try { await open(target); } catch { /* headless */ }
    return { status: 'manual', url: target, note: 'complete the form in your browser' };
  },
};
