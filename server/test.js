const assert = require('assert');
const { createApp } = require('./server');

const DAY = 24 * 60 * 60 * 1000;
const id = 'a4d49b5c-01d2-4c7a-8bb9-000000000001';
const expiredId = 'a4d49b5c-01d2-4c7a-8bb9-000000000002';

class FakePool {
  constructor() { this.rows = new Map(); }
  async query(sql, values = []) {
    const q = sql.replace(/\s+/g, ' ').trim();
    if (q === 'SELECT 1') return { rows: [{ '?column?': 1 }] };
    if (q.startsWith('DELETE FROM demo_workspaces WHERE id = $1')) {
      const row = this.rows.get(values[0]);
      if (row && Date.now() - row.last_activity.getTime() >= DAY) this.rows.delete(values[0]);
      return { rowCount: row && !this.rows.has(values[0]) ? 1 : 0 };
    }
    if (q.startsWith('UPDATE demo_workspaces SET last_activity = now()')) {
      const row = this.rows.get(values[0]);
      if (!row) return { rows: [] };
      row.last_activity = new Date();
      return { rows: [{ project: row.project, users: row.users, last_activity: row.last_activity }] };
    }
    if (q.startsWith('INSERT INTO demo_workspaces')) {
      this.rows.set(values[0], {
        project: values[1] == null ? null : JSON.parse(values[1]),
        users: values[2] == null ? null : JSON.parse(values[2]),
        last_activity: new Date()
      });
      return { rowCount: 1 };
    }
    if (q.startsWith('DELETE FROM demo_workspaces WHERE last_activity')) {
      let rowCount = 0;
      for (const [key, row] of this.rows) {
        if (Date.now() - row.last_activity.getTime() >= DAY) {
          this.rows.delete(key);
          rowCount++;
        }
      }
      return { rowCount };
    }
    throw new Error(`Unexpected SQL in fake pool: ${q}`);
  }
  age(key, milliseconds) {
    this.rows.get(key).last_activity = new Date(Date.now() - milliseconds);
  }
}

async function main() {
  const pool = new FakePool();
  const server = createApp(pool, { webOrigins: 'https://demo.test', cleanupSecret: 'cleanup-secret' })
    .listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const request = (path, options = {}) => fetch(base + path, options);

  try {
    const health = await request('/healthz');
    assert.deepStrictEqual(await health.json(), { ok: true });

    const invalid = await request('/api/demo/not-a-uuid');
    assert.strictEqual(invalid.status, 400);

    const invalidBody = await request(`/api/demo/${id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ project: [], users: null })
    });
    assert.strictEqual(invalidBody.status, 400);

    const saved = await request(`/api/demo/${id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json', Origin: 'https://demo.test' },
      body: JSON.stringify({ project: { name: 'Demo Tower' }, users: { list: [] } })
    });
    assert.strictEqual(saved.status, 200);
    assert.strictEqual(saved.headers.get('access-control-allow-origin'), 'https://demo.test');
    const loaded = await request(`/api/demo/${id}`);
    const workspace = (await loaded.json()).workspace;
    assert.strictEqual(workspace.project.name, 'Demo Tower');
    assert.deepStrictEqual(workspace.users, { list: [] });
    assert.ok(Date.parse(workspace.expiresAt) > Date.now());

    pool.age(id, DAY + 1000);
    const expired = await request(`/api/demo/${id}`);
    assert.strictEqual((await expired.json()).workspace, null);
    assert.strictEqual(pool.rows.has(id), false);

    pool.rows.set(expiredId, { project: null, users: null, last_activity: new Date(Date.now() - DAY - 1) });
    const unauthorized = await request('/api/demo/cleanup', { method: 'POST' });
    assert.strictEqual(unauthorized.status, 401);
    const cleaned = await request('/api/demo/cleanup', {
      method: 'POST', headers: { Authorization: 'Bearer cleanup-secret' }
    });
    assert.deepStrictEqual(await cleaned.json(), { ok: true, deleted: 1 });
    assert.strictEqual(pool.rows.has(expiredId), false);

    const deniedOrigin = await request(`/api/demo/${id}`, { headers: { Origin: 'https://other.test' } });
    assert.strictEqual(deniedOrigin.status, 403);
    console.log('Demo API tests passed.');
  } finally {
    await new Promise((resolve, reject) => server.close(err => err ? reject(err) : resolve()));
  }

  const limitedServer = createApp(new FakePool(), { webOrigins: '*', maxRequestsPerMinute: 2 })
    .listen(0, '127.0.0.1');
  await new Promise(resolve => limitedServer.once('listening', resolve));
  const limitedUrl = `http://127.0.0.1:${limitedServer.address().port}/api/demo/invalid`;
  try {
    assert.strictEqual((await fetch(limitedUrl)).status, 400);
    assert.strictEqual((await fetch(limitedUrl)).status, 400);
    const limited = await fetch(limitedUrl);
    assert.strictEqual(limited.status, 429);
    assert.ok(limited.headers.get('retry-after'));
  } finally {
    await new Promise((resolve, reject) => limitedServer.close(err => err ? reject(err) : resolve()));
  }
  console.log('Demo API rate limit test passed.');
}

main().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
