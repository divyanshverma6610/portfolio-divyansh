import type { Project } from '../projects';

const ownerId = 260626388;
const repo = '/repos/divyanshverma6610/portfolio-divyansh';
const branch = 'main';
const file = 'src/project-data.json';
const conflict = 'The portfolio changed on GitHub. Reload the panel to see the latest version before editing again.';

export type Upload = { path: string; preview: string };
type Revision = { sha: string; tree: string };
type TreeEntry = { path: string; mode: '100644'; type: 'blob' } & ({ sha: string | null } | { content: string });

export function projectURL(input: string) {
  try {
    const url = new URL(input.trim());
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
  } catch { /* Invalid or incomplete input */ }
  return '';
}

// This is a direct GitHub client. Only GitHub authorizes writes, with the
// signed-in owner's repository-scoped token. There is no shared write key.
export async function connect(token: string) {
  if (!token.startsWith('github_pat_')) throw new Error('Use a fine-grained GitHub token for portfolio-divyansh.');

  async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
    let response: Response;
    try {
      response = await fetch('https://api.github.com' + path, {
        method, cache: 'no-store', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
        headers: {
          Authorization: 'Bearer ' + token,
          Accept: 'application/vnd.github+json',
          ...(body ? { 'Content-Type': 'application/json' } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(30000),
      });
    } catch {
      throw new Error('Could not reach GitHub. Check your connection and try again.');
    }
    if (response.status === 401) throw new Error('This token is invalid or expired. Sign in with a new token.');
    if (response.status === 429 || response.headers.get('x-ratelimit-remaining') === '0' && !response.ok)
      throw new Error('GitHub is temporarily limiting requests. Try again later.');
    if (response.status === 403 || response.status === 404)
      throw new Error('Check that the token has Contents read and write access to portfolio-divyansh.');
    if (response.status === 409 || (method === 'PATCH' && response.status === 422)) throw new Error(conflict);
    if (!response.ok) throw new Error('GitHub could not complete this change. Try again or check the branch settings.');
    return response.json();
  }

  const account = await request<{ id: number }>('/user');
  if (account.id !== ownerId) throw new Error('Only the portfolio owner can sign in.');

  async function revision(): Promise<Revision> {
    const head = await request<{ sha: string; commit: { tree: { sha: string } } }>(repo + '/commits/' + branch);
    return { sha: head.sha, tree: head.commit.tree.sha };
  }
  let head = await revision();
  const data = await request<{ content: string }>(repo + '/contents/' + file + '?ref=' + head.sha);
  const bytes = Uint8Array.from(atob(data.content), char => char.charCodeAt(0));
  const { projects }: { projects: Project[] } = JSON.parse(new TextDecoder().decode(bytes));
  if (!Array.isArray(projects) || projects.some(p => !projectURL(p.link) || !/^\/showcase\/[\w-]+\.webp$/.test(p.cover))) {
    throw new Error('Unexpected project data. Check the project file on GitHub.');
  }

  // A single fast-forward publishes the JSON and cover together. A concurrent
  // change cannot be overwritten, even if it lands while the upload runs.
  async function publish(next: Project[], message: string, upload?: Upload, remove?: string) {
    if (next.some(p => !p.title || !p.description || !projectURL(p.link) || !p.cover)) {
      throw new Error('Include the name, description, HTTPS link and cover for each project.');
    }
    if ((await revision()).sha !== head.sha) throw new Error(conflict);
    const updated = new Date().toISOString().slice(0, 10);
    const tree: TreeEntry[] = [{
      path: file, mode: '100644', type: 'blob',
      content: JSON.stringify({ updated, projects: next }, null, 2) + '\n',
    }];
    if (upload) {
      const blob = await request<{ sha: string }>(repo + '/git/blobs', 'POST', {
        content: upload.preview.split(',')[1], encoding: 'base64',
      });
      tree.push({ path: 'public' + upload.path, mode: '100644', type: 'blob', sha: blob.sha });
    }
    // Only clean up covers generated here. Original assets may be used elsewhere.
    if (remove && /^\/showcase\/upload-[a-f0-9-]+\.webp$/.test(remove) &&
        !next.some(p => p.cover === remove || p.src === remove)) {
      tree.push({ path: 'public' + remove, mode: '100644', type: 'blob', sha: null });
    }
    const created = await request<{ sha: string }>(repo + '/git/trees', 'POST', { base_tree: head.tree, tree });
    const commit = await request<{ sha: string }>(repo + '/git/commits', 'POST', {
      message, tree: created.sha, parents: [head.sha],
    });
    await request(repo + '/git/refs/heads/' + branch, 'PATCH', { sha: commit.sha, force: false });
    head = { sha: commit.sha, tree: created.sha };
  }

  return { projects, publish, revision: head.sha };
}

export type Session = Awaited<ReturnType<typeof connect>>;
