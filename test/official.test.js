import assert from 'node:assert/strict';
import test from 'node:test';

import { buildOfficialServerJson } from '../src/registries/official.js';

test('buildOfficialServerJson emits hosted remotes with headers', () => {
  const serverJson = buildOfficialServerJson({
    name: 'com.xquik/mcp',
    displayName: 'Xquik MCP Server',
    description: 'X data platform with REST, webhooks, monitoring, and MCP tools.',
    version: '2.4.8',
    repository: 'https://github.com/Xquik-dev/x-twitter-scraper',
    repositoryOwner: 'Xquik-dev',
    repositoryName: 'x-twitter-scraper',
    homepage: 'https://docs.xquik.com/mcp/overview',
    transport: 'streamable-http',
    remoteUrl: 'https://xquik.com/mcp',
    remoteHeaders: [
      {
        name: 'Authorization',
        value: 'Bearer {XQUIK_API_KEY}',
        isSecret: true,
        variables: {
          XQUIK_API_KEY: {
            description: 'Your Xquik API key',
            isSecret: true,
          },
        },
      },
    ],
  });

  assert.equal(serverJson.name, 'io.github.xquik-dev/x-twitter-scraper');
  assert.equal(serverJson.websiteUrl, 'https://docs.xquik.com/mcp/overview');
  assert.equal(serverJson.packages, undefined);
  assert.deepEqual(serverJson.remotes, [
    {
      type: 'streamable-http',
      url: 'https://xquik.com/mcp',
      headers: [
        {
          name: 'Authorization',
          value: 'Bearer {XQUIK_API_KEY}',
          isSecret: true,
          variables: {
            XQUIK_API_KEY: {
              description: 'Your Xquik API key',
              isSecret: true,
            },
          },
        },
      ],
    },
  ]);
});
