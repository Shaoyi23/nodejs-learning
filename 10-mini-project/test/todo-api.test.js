const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { after, before, test } = require('node:test');

let baseUrl;
let server;
let tempDir;

before(async () => {
  tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'nodejs-learning-todo-'));
  process.env.TODO_DATA_FILE = path.join(tempDir, 'todos.json');

  const { createServer } = require('../src/server');
  server = createServer();

  await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });

  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
  await fs.rm(tempDir, { recursive: true, force: true });
});

async function request(pathname, options) {
  const res = await fetch(`${baseUrl}${pathname}`, options);
  const body = await res.json();
  return { res, body };
}

test('todo API supports the main CRUD flow', async () => {
  const initial = await request('/api/todos');
  assert.equal(initial.res.status, 200);
  assert.deepEqual(initial.body, { data: [], total: 0 });

  const invalid = await request('/api/todos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: '' }),
  });
  assert.equal(invalid.res.status, 400);

  const created = await request('/api/todos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: '完成 Node 学习', tags: ['学习'] }),
  });
  assert.equal(created.res.status, 201);
  assert.equal(created.body.title, '完成 Node 学习');
  assert.equal(created.body.done, false);
  assert.deepEqual(created.body.tags, ['学习']);
  assert.ok(created.body.id);

  const list = await request('/api/todos?q=Node');
  assert.equal(list.body.total, 1);
  assert.equal(list.body.data[0].id, created.body.id);

  const updated = await request(`/api/todos/${created.body.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ done: true }),
  });
  assert.equal(updated.res.status, 200);
  assert.equal(updated.body.done, true);

  const stats = await request('/api/stats');
  assert.deepEqual(stats.body, { total: 1, done: 1, open: 0 });

  const removed = await request(`/api/todos/${created.body.id}`, { method: 'DELETE' });
  assert.equal(removed.res.status, 200);
  assert.deepEqual(removed.body, { ok: true });

  const missing = await request(`/api/todos/${created.body.id}`);
  assert.equal(missing.res.status, 404);
});
