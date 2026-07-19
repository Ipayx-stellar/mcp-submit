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

    const serverJson = buildOfficialServerJson(meta);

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

export function buildOfficialServerJson(meta) {
  const serverJson = {
    $schema: 'https://static.modelcontextprotocol.io/schemas/2025-09-29/server.schema.json',
    name: deriveOfficialName(meta),
    description: meta.description,
    title: meta.displayName,
    repository: {
      url: meta.repository,
      source: 'github',
    },
    version: meta.version,
  };

  if (meta.homepage) {
    serverJson.websiteUrl = meta.homepage;
  }

  const packages = buildPackages(meta);
  if (packages.length > 0) {
    serverJson.packages = packages;
  }

  const remotes = buildRemotes(meta);
  if (remotes.length > 0) {
    serverJson.remotes = remotes;
  }

  return serverJson;
}

function deriveOfficialName(meta) {
  const namespace = meta.name?.split('/', 1)[0];
  if (!meta.name?.startsWith('@') && namespace?.includes('.')) {
    return meta.name;
  }

  // Official registry uses reverse-DNS namespaces.
  // io.github.<owner>/<repo> for GitHub-namespaced servers.
  if (meta.repositoryOwner && meta.repositoryName) {
    return `io.github.${meta.repositoryOwner.toLowerCase()}/${meta.repositoryName.toLowerCase()}`;
  }
  return meta.name;
}

function buildPackages(meta) {
  if (meta.remoteUrl && toRemoteTransport(meta.transport)) {
    return [];
  }

  const pkgs = [];
  if (meta.npmPackage) {
    pkgs.push({
      registryType: 'npm',
      identifier: meta.npmPackage,
      version: meta.version,
      transport: { type: toOfficialTransport(meta.transport) },
    });
  }
  if (meta.dockerImage) {
    pkgs.push({
      registryType: 'oci',
      identifier: meta.dockerImage,
      version: meta.version,
      transport: { type: toOfficialTransport(meta.transport) },
    });
  }
  return pkgs;
}

function buildRemotes(meta) {
  if (!meta.remoteUrl) {
    return [];
  }

  const type = toRemoteTransport(meta.transport);
  if (!type) {
    return [];
  }

  const remote = {
    type,
    url: meta.remoteUrl,
  };

  if (Array.isArray(meta.remoteHeaders) && meta.remoteHeaders.length > 0) {
    remote.headers = meta.remoteHeaders;
  }

  return [remote];
}

function toOfficialTransport(transport) {
  if (transport === 'http') return 'streamable-http';
  return transport;
}

function toRemoteTransport(transport) {
  const normalized = toOfficialTransport(transport);
  if (normalized === 'streamable-http' || normalized === 'sse') {
    return normalized;
  }
  return null;
}
