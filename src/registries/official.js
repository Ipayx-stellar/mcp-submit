/**
 * Official MCP Registry — registry.modelcontextprotocol.io
 * API freeze v0.1 (stable since 2025-10-24).
 *
 * Auth: GitHub OAuth or GitHub OIDC (GitHub Actions).
 * The official path is the `mcp-publisher` Go CLI; we shell out to it when
 * available so namespace verification is handled correctly.
 */

import { execSync } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export default {
  id: 'registry',
  name: 'Official MCP Registry',
  type: 'api',
  url: 'https://registry.modelcontextprotocol.io',
  requires: ['mcp-publisher CLI (or GITHUB_TOKEN with namespace ownership)'],

  async submit(meta, { dryRun }) {
    if (dryRun) {
      return { status: 'success', url: this.url, note: 'dry-run: would call mcp-publisher publish' };
    }

    // Build server.json payload (v0 schema)
    const serverJson = {
      $schema: 'https://static.modelcontextprotocol.io/schemas/2025-09-29/server.schema.json',
      name: deriveOfficialName(meta),
      description: meta.description,
      repository: {
        url: meta.repository,
        source: 'github',
      },
      version: meta.version,
      packages: buildPackages(meta),
    };

    const dir = mkdtempSync(join(tmpdir(), 'mcp-submit-'));
    const file = join(dir, 'server.json');
    writeFileSync(file, JSON.stringify(serverJson, null, 2));

    try {
      // Prefer the official CLI if installed
      try {
        execSync('mcp-publisher --version', { stdio: 'ignore' });
      } catch {
        return {
          status: 'manual',
          url: 'https://github.com/modelcontextprotocol/registry/releases',
          note: `Install mcp-publisher then run: mcp-publisher publish ${file}`,
        };
      }

      const out = execSync(`mcp-publisher publish ${file}`, {
        encoding: 'utf8',
      });
      return {
        status: 'success',
        url: `${this.url}/v0.1/servers/${encodeURIComponent(serverJson.name)}/versions/latest`,
        note: out.split('\n').slice(-3).join(' ').trim().slice(0, 120),
      };
    } catch (e) {
      return { status: 'error', error: e.stderr?.toString?.() ?? e.message };
    }
  },
};

function deriveOfficialName(meta) {
  // Official registry uses reverse-DNS namespaces.
  // io.github.<owner>/<repo> for GitHub-namespaced servers.
  if (meta.repositoryOwner && meta.repositoryName) {
    return `io.github.${meta.repositoryOwner.toLowerCase()}/${meta.repositoryName.toLowerCase()}`;
  }
  return meta.name;
}

function buildPackages(meta) {
  const pkgs = [];
  if (meta.npmPackage) {
    pkgs.push({
      registryType: 'npm',
      identifier: meta.npmPackage,
      version: meta.version,
      transport: { type: meta.transport },
    });
  }
  if (meta.dockerImage) {
    pkgs.push({
      registryType: 'oci',
      identifier: meta.dockerImage,
      version: meta.version,
      transport: { type: meta.transport },
    });
  }
  return pkgs;
}
