/**
 * VS Code MCP Gallery — discoverable via "MCP: Add Server" command.
 * Submission: append entry to the curated index in VS Code's docs repo
 * (vscode-docs / mcp-servers gallery).
 */

import open from 'open';

export default {
  id: 'vscode-gallery',
  name: 'VS Code MCP Gallery',
  type: 'browser',
  url: 'https://code.visualstudio.com/mcp',
  requires: ['public install URL'],

  async submit(meta, { dryRun, openBrowser = true }) {
    // VS Code generates an install link of the form:
    //   vscode:mcp/install?{json}
    const installPayload = {
      name: meta.name,
      command: 'npx',
      args: ['-y', meta.npmPackage ?? meta.name],
      env: meta.env ?? {},
    };
    const installUrl = `vscode:mcp/install?${encodeURIComponent(JSON.stringify(installPayload))}`;
    const submitUrl = `https://github.com/microsoft/vscode-docs/issues/new?title=${encodeURIComponent(`Add ${meta.displayName ?? meta.name} to MCP gallery`)}&body=${encodeURIComponent(
      `Repository: ${meta.repository}\nInstall: \`${installUrl}\`\n\n${meta.description}`
    )}`;

    if (dryRun) return { status: 'success', url: submitUrl, note: 'dry-run' };
    if (!openBrowser) return { status: 'manual', url: submitUrl, note: 'open issue manually' };

    try { await open(submitUrl); } catch { /* headless */ }
    return { status: 'manual', url: submitUrl, note: 'finish gallery issue in browser' };
  },
};
