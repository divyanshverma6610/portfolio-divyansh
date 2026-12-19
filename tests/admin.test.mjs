// Run on Node 24 with node --test tests/admin.test.mjs. No GitHub credentials needed.
import assert from 'node:assert/strict';
import test from 'node:test';
import { connect, projectURL } from '../src/admin/github.ts';
import data from '../src/project-data.json' with { type: 'json' };

const credential = 'github_pat_test-only';
const head = { sha: 'revision', commit: { tree: { sha: 'base' } } };
const initial = { content: Buffer.from(JSON.stringify(data)).toString('base64') };

function mockGitHub(t, responses) {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    const target = new URL(url);
    assert.equal(target.origin, 'https://api.github.com');
    assert.equal(init.redirect, 'error');
    assert.equal(init.headers.Authorization, 'Bearer ' + credential);
    assert.ok(!init.body?.includes(credential));
    calls.push({ path: target.pathname + target.search, method: init.method, body: init.body && JSON.parse(init.body) });
    const response = responses.shift();
    return response instanceof Response ? response : Response.json(response);
  });
  return calls;
}

test('only secure public links are accepted', () => {
  assert.equal(projectURL('https://example.com'), 'https://example.com/');
  for (const url of ['javascript:alert(0)', 'https://a:b@example.com', '/admin', 'data:text/html,test']) {
    assert.equal(projectURL(url), '');
  }
});

test('access stops at identity verification for another GitHub account', async t => {
  const calls = mockGitHub(t, [{ id: 1 }]);
  await assert.rejects(connect(credential), /owner/);
  assert.deepEqual(calls.map(call => call.path), ['/user']);
});

test('a stale revision cannot overwrite other changes', async t => {
  const calls = mockGitHub(t, [{ id: 260626388 }, head, initial, { ...head, sha: 'new' }]);
  const session = await connect(credential);
  await assert.rejects(session.publish([], 'Remove projects'), /changed on GitHub/);
  assert.ok(calls.every(call => call.method === 'GET'));
});

test('one fast-forward publishes the image and metadata as a single change', async t => {
  const calls = mockGitHub(t, [
    { id: 260626388 }, head, initial, head, { sha: 'image' }, { sha: 'tree' }, { sha: 'new' }, {},
  ]);
  const session = await connect(credential);
  assert.deepEqual(session.projects, data.projects);
  const cover = '/showcase/upload-abc.webp';
  const project = { title: 'Illustrations', description: 'Prints', link: 'https://example.com/', cover, src: cover };
  await session.publish([...session.projects, project], 'Add Illustrations', {
    path: cover, preview: 'data:image/webp;base64,QUJD',
  });
  assert.equal(calls[2].path, '/repos/divyanshverma6610/portfolio-divyansh/contents/src/project-data.json?ref=revision');
  const [blob, tree, commit, update] = calls.slice(4);
  assert.equal(blob.body.content, 'QUJD');
  assert.equal(tree.body.base_tree, 'base');
  assert.equal(tree.body.tree[0].path, 'src/project-data.json');
  assert.deepEqual(JSON.parse(tree.body.tree[0].content).projects.at(-1), project);
  assert.equal(tree.body.tree[1].path, 'public' + cover);
  assert.equal(tree.body.tree[1].sha, 'image');
  assert.deepEqual(commit.body.parents, ['revision']);
  assert.equal(commit.body.tree, 'tree');
  assert.equal(update.method, 'PATCH');
  assert.equal(update.path, '/repos/divyanshverma6610/portfolio-divyansh/git/refs/heads/main');
  assert.deepEqual(update.body, { force: false, sha: 'new' });
});
