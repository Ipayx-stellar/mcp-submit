import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

import { loadMetadata, validateMetadata } from '../src/metadata.js';

test('loadMetadata keeps hosted server fields from mcp.json', () => {
  const dir = mkdtempSync(join(tmpdir(), 'mcp-submit-metadata-'));
  writeFileSync(
    join(dir, 'mcp.json'),
    JSON.stringify({
      name: 'com.xquik/mcp',
      description: 'X data platform with REST, webhooks, monitoring, and MCP tools.',
      version: '2.4.8',
      repository: 'https://github.com/Xquik-dev/x-twitter-scraper',
      transport: 'http',
      remoteUrl: 'https://xquik.com/mcp',
      remoteHeaders: [
        {
          name: 'Authorization',
          value: 'Bearer {XQUIK_API_KEY}',
          isSecret: true,
        },
      ],
    }),
  );

  const meta = loadMetadata(dir);

  assert.equal(meta.transport, 'streamable-http');
  assert.equal(meta.remoteUrl, 'https://xquik.com/mcp');
  assert.deepEqual(meta.remoteHeaders, [
    {
      name: 'Authorization',
      value: 'Bearer {XQUIK_API_KEY}',
      isSecret: true,
    },
  ]);
  assert.deepEqual(validateMetadata(meta), []);
});
