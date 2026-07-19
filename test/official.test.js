import assert from 'node:assert/strict';
import test from 'node:test';

import { buildOfficialServerJson } from '../src/registries/official.js';

test('buildOfficialServerJson emits hosted remotes with headers', () => {
  const serverJson = buildOfficialServerJson({
    name: 'com.xquik/mcp',
    displayName: 'Xquik MCP Server',
    description: '126 REST operations, 118 MCP operations through 2 tools.',
    version: '2.5.4',
    repository: 'https://github.com/Xquik-dev/x-twitter-scraper',
    repositoryOwner: 'Xquik-dev',
    repositoryName: 'x-twitter-scraper',
    homepage: 'https://docs.xquik.com/mcp/overview',
    transport: 'streamable-http',
    npmPackage: '@xquik/mcp',
    remoteUrl: 'https://xquik.com/mcp',
    remoteHeaders: [
      {
        name: 'x-api-key',
        value: '{XQUIK_API_KEY}',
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

  assert.equal(serverJson.name, 'com.xquik/mcp');
  assert.equal(serverJson.websiteUrl, 'https://docs.xquik.com/mcp/overview');
  assert.equal(serverJson.packages, undefined);
  assert.deepEqual(serverJson.remotes, [
    {
      type: 'streamable-http',
      url: 'https://xquik.com/mcp',
      headers: [
        {
          name: 'x-api-key',
          value: '{XQUIK_API_KEY}',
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

test('buildOfficialServerJson keeps packages for local transports', () => {
  const serverJson = buildOfficialServerJson({
    name: '@example/local-server',
    description: 'Local MCP server.',
    version: '1.0.0',
    repository: 'https://github.com/example/local-server',
    repositoryOwner: 'example',
    repositoryName: 'local-server',
    transport: 'stdio',
    npmPackage: '@example/local-server',
  });

  assert.deepEqual(serverJson.packages, [
    {
      registryType: 'npm',
      identifier: '@example/local-server',
      version: '1.0.0',
      transport: { type: 'stdio' },
    },
  ]);
  assert.equal(serverJson.remotes, undefined);
});

test('buildOfficialServerJson keeps remote-transport packages without a remote URL', () => {
  const serverJson = buildOfficialServerJson({
    name: '@example/http-server',
    description: 'Package-distributed HTTP MCP server.',
    version: '1.0.0',
    repository: 'https://github.com/example/http-server',
    repositoryOwner: 'example',
    repositoryName: 'http-server',
    transport: 'streamable-http',
    npmPackage: '@example/http-server',
  });

  assert.deepEqual(serverJson.packages, [
    {
      registryType: 'npm',
      identifier: '@example/http-server',
      version: '1.0.0',
      transport: { type: 'streamable-http' },
    },
  ]);
  assert.equal(serverJson.remotes, undefined);
});

test('buildOfficialServerJson derives names for dotted npm scopes', () => {
  const serverJson = buildOfficialServerJson({
    name: '@acme.com/mcp',
    description: 'Scoped MCP server.',
    version: '1.0.0',
    repository: 'https://github.com/acme/mcp',
    repositoryOwner: 'acme',
    repositoryName: 'mcp',
    transport: 'stdio',
    npmPackage: '@acme.com/mcp',
  });

  assert.equal(serverJson.name, 'io.github.acme/mcp');
});
