/**
 * Metadata extraction & validation.
 *
 * Loads, in order of precedence:
 *   1. ./mcp.json   — explicit MCP server descriptor (preferred)
 *   2. ./package.json — falls back to npm metadata + heuristics
 *
 * The merged object is the single source of truth passed to every registry
 * adapter. Schema is intentionally a superset of the official MCP server.json
 * schema so we can derive registry-specific payloads without re-prompting.
 */

import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const REQUIRED_FIELDS = ['name', 'description', 'version', 'repository', 'transport'];

/**
 * Load metadata from cwd. Throws a descriptive error if nothing is found.
 * @param {string} [cwd]
 * @returns {object}
 */
export function loadMetadata(cwd = process.cwd()) {
  const mcpPath = join(cwd, 'mcp.json');
  const pkgPath = join(cwd, 'package.json');

  let mcp = {};
  let pkg = {};

  if (existsSync(mcpPath)) {
    mcp = JSON.parse(readFileSync(mcpPath, 'utf8'));
  }
  if (existsSync(pkgPath)) {
    pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  }
  if (!existsSync(mcpPath) && !existsSync(pkgPath)) {
    throw new Error(
      'No mcp.json or package.json found in current directory. Run `mcp-submit init` first.'
    );
  }

  const repoUrl = normalizeRepo(mcp.repository ?? pkg.repository);

  const merged = {
    // Identity
    name: mcp.name ?? pkg.name,
    displayName: mcp.displayName ?? pkg.displayName ?? prettify(pkg.name),
    description: mcp.description ?? pkg.description,
    version: mcp.version ?? pkg.version,
    license: mcp.license ?? pkg.license ?? 'MIT',
    homepage: mcp.homepage ?? pkg.homepage,
    keywords: mcp.keywords ?? pkg.keywords ?? [],
    author: mcp.author ?? pkg.author,

    // Source
    repository: repoUrl,
    repositoryOwner: parseOwner(repoUrl),
    repositoryName: parseRepoName(repoUrl),

    // MCP-specific
    transport: normalizeTransport(mcp.transport ?? 'stdio'),
    runtime: mcp.runtime ?? detectRuntime(pkg),
    command: mcp.command ?? (pkg.bin ? Object.keys(pkg.bin)[0] : null),
    args: mcp.args ?? [],
    env: mcp.env ?? {},
    tools: mcp.tools ?? [],
    resources: mcp.resources ?? [],
    prompts: mcp.prompts ?? [],

    // Categorization
    categories: mcp.categories ?? deriveCategories(pkg.keywords ?? []),
    icon: mcp.icon ?? null,

    // Distribution
    npmPackage: pkg.name?.startsWith('@') || /^[a-z]/.test(pkg.name ?? '') ? pkg.name : null,
    dockerImage: mcp.dockerImage ?? null,
    remoteUrl: mcp.remoteUrl ?? null,
    remoteHeaders: Array.isArray(mcp.remoteHeaders) ? mcp.remoteHeaders : [],
  };

  return merged;
}

/**
 * Returns an array of {field, message} issues. Empty array means valid.
 */
export function validateMetadata(meta) {
  const issues = [];
  for (const field of REQUIRED_FIELDS) {
    if (!meta[field]) {
      issues.push({ field, message: `${field} is required` });
    }
  }
  if (meta.name && !/^[@a-z0-9][@a-z0-9._/-]*$/i.test(meta.name)) {
    issues.push({ field: 'name', message: 'must be a valid npm-style identifier' });
  }
  if (meta.repository && !/^https?:\/\//.test(meta.repository)) {
    issues.push({ field: 'repository', message: 'must be a full https URL' });
  }
  if (
    meta.transport &&
    !['stdio', 'http', 'streamable-http', 'sse', 'websocket'].includes(meta.transport)
  ) {
    issues.push({ field: 'transport', message: `unknown transport: ${meta.transport}` });
  }
  return issues;
}

/* ------------------------- helpers ------------------------- */

function normalizeRepo(repo) {
  if (!repo) return null;
  const url = typeof repo === 'string' ? repo : repo.url;
  if (!url) return null;
  return url
    .replace(/^git\+/, '')
    .replace(/\.git$/, '')
    .replace(/^git@github\.com:/, 'https://github.com/')
    .replace(/^ssh:\/\/git@github\.com\//, 'https://github.com/');
}

function parseOwner(url) {
  if (!url) return null;
  const m = url.match(/github\.com\/([^/]+)\/([^/]+)/);
  return m?.[1] ?? null;
}

function parseRepoName(url) {
  if (!url) return null;
  const m = url.match(/github\.com\/([^/]+)\/([^/]+)/);
  return m?.[2] ?? null;
}

function detectRuntime(pkg) {
  if (pkg?.engines?.node) return 'node';
  if (pkg?.dependencies?.python) return 'python';
  return 'node';
}

function normalizeTransport(transport) {
  if (transport === 'http') return 'streamable-http';
  return transport;
}

function prettify(name) {
  if (!name) return null;
  return name
    .replace(/^@[^/]+\//, '')
    .split(/[-_]/)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(' ');
}

function deriveCategories(keywords) {
  const map = {
    payment: 'finance',
    fx: 'finance',
    finance: 'finance',
    crypto: 'finance',
    stripe: 'finance',
    accounting: 'finance',
    audit: 'finance',
    database: 'data',
    sql: 'data',
    api: 'developer-tools',
    automation: 'productivity',
    ai: 'ai',
  };
  const cats = new Set();
  for (const kw of keywords) {
    const c = map[kw.toLowerCase()];
    if (c) cats.add(c);
  }
  return [...cats];
}
