import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

import { loadMetadata, validateMetadata } from '../src/metadata.js';

test('loadMetadata keeps hosted server fields from mcp.json', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'mcp-submit-metadata-'));
  t.after(() => rmSync(dir, { recursive: true }));

  writeFileSync(
    join(dir, 'mcp.json'),
    JSON.stringify({
      name: 'com.xquik/mcp',
      description: '126 REST operations, 118 MCP operations through 2 tools.',
      version: '2.5.4',
      repository: 'https://github.com/Xquik-dev/x-twitter-scraper',
      transport: 'http',
      remoteUrl: 'https://xquik.com/mcp',
      remoteHeaders: [
        {
          name: 'x-api-key',
          value: '{XQUIK_API_KEY}',
          isSecret: true,
        },
      ],
    }),
  );
  writeFileSync(
    join(dir, 'package.json'),
    JSON.stringify({
      name: '@xquik/mcp',
      version: '2.5.4',
    }),
  );

  const meta = loadMetadata(dir);

  assert.equal(meta.npmPackage, '@xquik/mcp');
  assert.equal(meta.transport, 'streamable-http');
  assert.equal(meta.remoteUrl, 'https://xquik.com/mcp');
  assert.deepEqual(meta.remoteHeaders, [
    {
      name: 'x-api-key',
      value: '{XQUIK_API_KEY}',
      isSecret: true,
    },
  ]);
  assert.deepEqual(validateMetadata(meta), []);
});
