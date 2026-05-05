/**
 * Minimal GitHub REST helper using fetch — no octokit dependency.
 *
 * Used by registry adapters that propagate via fork + branch + commit + PR
 * (e.g. modelcontextprotocol/servers, awesome-mcp-servers, awesome-claude-dxt).
 */

const API = 'https://api.github.com';

function token() {
  const t = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (!t) throw new Error('Set GITHUB_TOKEN to enable GitHub PR submissions.');
  return t;
}

async function gh(path, init = {}) {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      'Authorization': `Bearer ${token()}`,
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': '@ipayx/mcp-submit',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init.headers ?? {}),
    },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitHub ${init.method ?? 'GET'} ${path} → ${res.status}: ${body.slice(0, 300)}`);
  }
  return res.json();
}

export async function whoami() {
  return gh('/user');
}

export async function fork(owner, repo) {
  return gh(`/repos/${owner}/${repo}/forks`, { method: 'POST' });
}

export async function getRef(owner, repo, ref) {
  return gh(`/repos/${owner}/${repo}/git/ref/${ref}`);
}

export async function createBranch(owner, repo, branch, sha) {
  return gh(`/repos/${owner}/${repo}/git/refs`, {
    method: 'POST',
    body: JSON.stringify({ ref: `refs/heads/${branch}`, sha }),
  });
}

export async function getFile(owner, repo, path, ref) {
  try {
    return await gh(`/repos/${owner}/${repo}/contents/${path}?ref=${ref}`);
  } catch (e) {
    if (e.message.includes('404')) return null;
    throw e;
  }
}

export async function putFile(owner, repo, path, { content, message, branch, sha }) {
  return gh(`/repos/${owner}/${repo}/contents/${path}`, {
    method: 'PUT',
    body: JSON.stringify({
      message,
      content: Buffer.from(content, 'utf8').toString('base64'),
      branch,
      ...(sha ? { sha } : {}),
    }),
  });
}

export async function openPr(owner, repo, { title, body, head, base }) {
  return gh(`/repos/${owner}/${repo}/pulls`, {
    method: 'POST',
    body: JSON.stringify({ title, body, head, base }),
  });
}

/**
 * High-level helper: fork → branch → write file → open PR.
 * Returns { prUrl }.
 */
export async function submitFileViaPr({
  upstreamOwner,
  upstreamRepo,
  baseBranch = 'main',
  filePath,
  fileContent,
  commitMessage,
  prTitle,
  prBody,
  branchName,
  appendIfExists = false,
}) {
  const me = await whoami();
  const myLogin = me.login;

  // Ensure fork
  try {
    await gh(`/repos/${myLogin}/${upstreamRepo}`);
  } catch {
    await fork(upstreamOwner, upstreamRepo);
    // wait briefly for fork to become available
    await new Promise((r) => setTimeout(r, 4000));
  }

  // Get base SHA from upstream
  const baseRef = await getRef(upstreamOwner, upstreamRepo, `heads/${baseBranch}`);
  const baseSha = baseRef.object.sha;

  // Create branch on fork
  const branch = branchName || `mcp-submit/${Date.now()}`;
  try {
    await createBranch(myLogin, upstreamRepo, branch, baseSha);
  } catch (e) {
    if (!e.message.includes('422')) throw e; // 422 = exists
  }

  // Read existing file (if appending)
  let existing = null;
  if (appendIfExists) {
    existing = await getFile(myLogin, upstreamRepo, filePath, branch);
  }

  let finalContent = fileContent;
  let sha;
  if (existing) {
    sha = existing.sha;
    if (appendIfExists) {
      const decoded = Buffer.from(existing.content, 'base64').toString('utf8');
      // Avoid duplicate insertions
      if (!decoded.includes(fileContent.trim())) {
        finalContent = `${decoded.trimEnd()}\n${fileContent}\n`;
      } else {
        finalContent = decoded;
      }
    }
  }

  await putFile(myLogin, upstreamRepo, filePath, {
    content: finalContent,
    message: commitMessage,
    branch,
    sha,
  });

  const pr = await openPr(upstreamOwner, upstreamRepo, {
    title: prTitle,
    body: prBody,
    head: `${myLogin}:${branch}`,
    base: baseBranch,
  });

  return { prUrl: pr.html_url, prNumber: pr.number };
}
