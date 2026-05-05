/**
 * Programmatic API entry point for @ipayx/mcp-submit.
 * Lets you embed the submission workflow in your own scripts or CI.
 */

export { loadMetadata, validateMetadata } from './metadata.js';
export { listRegistries, getRegistry } from './registries/index.js';
export { runSubmit } from './commands/submit.js';
export { runPublish } from './commands/publish.js';
export { logSubmission, readHistory } from './logger.js';
