/**
 * PulseMCP — pulsemcp.com
 * Submission via the public form at pulsemcp.com/submit.
 */

import open from 'open';

export default {
  id: 'pulsemcp',
  name: 'PulseMCP',
  type: 'browser',
  url: 'https://www.pulsemcp.com/submit',
  requires: ['none — browser form'],

  async submit(meta, { dryRun, openBrowser = true }) {
    const params = new URLSearchParams({
      name: meta.displayName ?? meta.name,
      repo: meta.repository ?? '',
      description: meta.description ?? '',
      website: meta.homepage ?? '',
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
