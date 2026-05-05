/**
 * Smithery — smithery.ai
 * Two paths:
 *   1. URL-based publish via API (preferred for hosted servers)
 *   2. CLI fallback `smithery mcp publish`
 */

import { execSync } from 'node:child_process';

export default {
  id: 'smithery',
  name: 'Smithery MCPC',
  type: 'api',
  url: 'https://smithery.ai',
  requires: ['SMITHERY_API_KEY (or `smithery` CLI logged-in)'],

  async submit(meta, { dryRun }) {
    if (dryRun) {
      return { status: 'success', url: `${this.url}/server/${meta.name}`, note: 'dry-run' };
    }

    const apiKey = process.env.SMITHERY_API_KEY;

    // Path 1: REST API (requires hosted/remote URL)
    if (apiKey && meta.remoteUrl) {
      const qualifiedName = meta.name.startsWith('@')
        ? meta.name
        : `@${meta.repositoryOwner ?? 'community'}/${meta.repositoryName ?? meta.name}`;
      try {
        const res = await fetch(
          `https://registry.smithery.ai/servers/${encodeURIComponent(qualifiedName)}/releases/deploy`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${apiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              payload: {
                url: meta.remoteUrl,
                description: meta.description,
                version: meta.version,
              },
            }),
          }
        );
        if (!res.ok) {
          return { status: 'error', error: `${res.status} ${await res.text()}`.slice(0, 200) };
        }
        const data = await res.json();
        return {
          status: 'success',
          url: data.mcpUrl ?? `${this.url}/server/${qualifiedName}`,
          note: `deployment ${data.deploymentId}`,
        };
      } catch (e) {
        return { status: 'error', error: e.message };
      }
    }

    // Path 2: CLI fallback
    try {
      execSync('smithery --version', { stdio: 'ignore' });
    } catch {
      return {
        status: 'manual',
        url: 'https://smithery.ai/new',
        note: 'install `npm i -g @smithery/cli` then `smithery mcp publish`',
      };
    }

    try {
      const target = meta.remoteUrl ?? meta.npmPackage;
      const name = meta.name.startsWith('@')
        ? meta.name
        : `@${meta.repositoryOwner ?? 'community'}/${meta.repositoryName ?? meta.name}`;
      const out = execSync(`smithery mcp publish "${target}" -n ${name}`, {
        encoding: 'utf8',
      });
      return { status: 'success', url: `${this.url}/server/${name}`, note: out.split('\n')[0] };
    } catch (e) {
      return { status: 'error', error: e.stderr?.toString?.() ?? e.message };
    }
  },
};
