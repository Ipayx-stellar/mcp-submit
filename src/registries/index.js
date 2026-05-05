/**
 * Registry registry. Each adapter implements:
 *   { id, name, type, url, requires, submit(meta, opts) -> {status, url?, note?, error?} }
 *
 * type:
 *   - 'api'        — calls a REST endpoint
 *   - 'github-pr'  — opens a pull request
 *   - 'browser'    — opens a submission form in the user's browser
 */

import official from './official.js';
import smithery from './smithery.js';
import glama from './glama.js';
import mcpso from './mcpso.js';
import pulsemcp from './pulsemcp.js';
import storkAi from './stork.js';
import claudeDxt from './claude-dxt.js';
import awesomeServers from './awesome-servers.js';
import awesomePunkpeye from './awesome-punkpeye.js';
import awesomeAppcypher from './awesome-appcypher.js';
import awesomeWong2 from './awesome-wong2.js';
import clineMarketplace from './cline.js';
import vscodeGallery from './vscode.js';

const REGISTRIES = [
  official,
  smithery,
  glama,
  mcpso,
  pulsemcp,
  storkAi,
  claudeDxt,
  awesomeServers,
  awesomePunkpeye,
  awesomeAppcypher,
  awesomeWong2,
  clineMarketplace,
  vscodeGallery,
];

export function listRegistries() {
  return REGISTRIES.map(({ id, name, type, url, requires }) => ({
    id, name, type, url, requires: requires ?? [],
  }));
}

export function getRegistry(id) {
  return REGISTRIES.find((r) => r.id === id);
}

export function allRegistries() {
  return REGISTRIES;
}
