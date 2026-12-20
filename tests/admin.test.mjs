// Run on Node 24 with node --test tests/admin.test.mjs. No GitHub credentials needed.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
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
    assert.equal(init.credentials, 'omit');
    assert.equal(init.cache, 'no-store');
    assert.equal(init.referrerPolicy, 'no-referrer');
    assert.equal(init.signal.aborted, false);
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
  const project = { ...data.projects[0], title: 'Illustrations', description: 'Prints', link: 'https://example.com/', cover, src: cover };
  const image = readFileSync(new URL('../public' + data.projects[0].cover, import.meta.url)).toString('base64');
  await session.publish([...session.projects, project], 'Add Illustrations', {
    path: cover, preview: 'data:image/webp;base64,' + image,
  });
  assert.equal(calls[2].path, '/repos/divyanshverma6610/portfolio-divyansh/contents/src/project-data.json?ref=revision');
  const [blob, tree, commit, update] = calls.slice(4);
  assert.equal(blob.body.content, image);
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

test('signing out ends the session before any further GitHub requests', async t => {
  const calls = mockGitHub(t, [{ id: 260626388 }, head, initial]);
  const session = await connect(credential);
  session.disconnect();
  await assert.rejects(session.publish(session.projects, 'Reorder'), /Signed out/);
  assert.equal(calls.length, 3);
});

test('invalid project links and non-local images are rejected on read and publish', async t => {
  const invalid = [
    { link: 'http://example.org/' },
    { cover: '/showcase/../other.webp' },
    { src: 'https://example.org/other.webp' },
    { fallback: 'data:text/plain,test' },
  ].map(fields => ({ ...data.projects[0], ...fields }));
  const malformed = { content: Buffer.from(JSON.stringify({ projects: invalid })).toString('base64') };
  const calls = mockGitHub(t, [{ id: 260626388 }, head, malformed, { id: 260626388 }, head, initial]);
  await assert.rejects(connect(credential), /Unexpected project data/);
  const session = await connect(credential);
  for (const project of invalid) {
    await assert.rejects(session.publish([project], 'Update'), /HTTPS link and cover/);
  }
  assert.equal(calls.length, 6);
});

test('uploads must be generated WebP covers referenced by a project', async t => {
  const calls = mockGitHub(t, [{ id: 260626388 }, head, initial]);
  const session = await connect(credential);
  const cover = '/showcase/upload-abc.webp';
  const next = [{ ...session.projects[0], cover, src: cover }];
  for (const path of ['/unrelated.webp', '/showcase/upload-123.webp', cover]) {
    await assert.rejects(session.publish(next, 'Update', { path, preview: 'data:image/webp;base64,QUJD' }), /cover/);
  }
  assert.equal(calls.length, 3);
});
