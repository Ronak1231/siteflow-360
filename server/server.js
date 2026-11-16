const crypto = require('crypto');
const express = require('express');
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const route = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function createApp(pool, config = {}) {
  const origins = new Set((config.webOrigins || process.env.WEB_ORIGINS || '').split(',').map(x => x.trim()).filter(Boolean));
  const cleanupSecret = config.cleanupSecret || process.env.DEMO_CLEANUP_SECRET;
  const app = express();
  app.set('trust proxy', 1);

  app.use((req, res, next) => {
    const origin = req.get('origin');
    if (origin && !origins.has('*') && !origins.has(origin)) {
      return res.status(403).json({ error: 'Web origin is not allowed.' });
    }
    if (origin) {
      res.set('Access-Control-Allow-Origin', origins.has('*') ? '*' : origin);
      res.set('Vary', 'Origin');
    }
    res.set('Access-Control-Allow-Methods', 'GET, PUT, POST, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });
  app.use('/api/demo', createDemoRateLimiter(config.maxRequestsPerMinute || 120));
  app.use(express.json({ limit: '5mb', strict: true }));

  app.get('/healthz', route(async (req, res) => {
    await pool.query('SELECT 1');
    res.json({ ok: true });
  }));

  app.get('/api/demo/:id', route(async (req, res) => {
    if (!isUuid(req.params.id)) return res.status(400).json({ error: 'Invalid workspace id.' });
    await pool.query(
      `DELETE FROM demo_workspaces
       WHERE id = $1 AND last_activity <= now() - interval '24 hours'`,
      [req.params.id]
    );
    const result = await pool.query(
      `UPDATE demo_workspaces SET last_activity = now()
       WHERE id = $1 RETURNING project, users, last_activity`,
      [req.params.id]
    );
    const row = result.rows[0];
    res.set('Cache-Control', 'no-store');
    res.json({
      workspace: row ? {
        project: row.project,
        users: row.users,
        lastActivity: row.last_activity,
        expiresAt: new Date(new Date(row.last_activity).getTime() + 24 * 60 * 60 * 1000).toISOString()
      } : null
    });
  }));

  app.put('/api/demo/:id', route(async (req, res) => {
    if (!isUuid(req.params.id)) return res.status(400).json({ error: 'Invalid workspace id.' });
    const { project, users } = req.body || {};
    if (!validJsonValue(project) || !validJsonValue(users)) {
      return res.status(400).json({ error: 'Project and users must be JSON objects or null.' });
    }
    await pool.query(
      `INSERT INTO demo_workspaces (id, project, users, last_activity)
       VALUES ($1, $2::jsonb, $3::jsonb, now())
       ON CONFLICT (id) DO UPDATE SET
         project = EXCLUDED.project,
         users = EXCLUDED.users,
         last_activity = now()`,
      [req.params.id, project == null ? null : JSON.stringify(project), users == null ? null : JSON.stringify(users)]
    );
    res.set('Cache-Control', 'no-store');
    res.json({ ok: true, expiresInSeconds: 86400 });
  }));

  app.post('/api/demo/cleanup', route(async (req, res) => {
    if (!cleanupSecret) return res.status(503).json({ error: 'Cleanup is not configured.' });
    if (!safeSecret(req.get('authorization'), `Bearer ${cleanupSecret}`)) {
      return res.status(401).json({ error: 'Unauthorized.' });
    }
    const result = await pool.query(
      `DELETE FROM demo_workspaces
       WHERE last_activity <= now() - interval '24 hours'`
    );
    res.json({ ok: true, deleted: result.rowCount });
  }));

  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    console.error('API request failed:', err);
    const status = err.status === 413 ? 413 : err.status === 400 ? 400 : 500;
    res.status(status).json({ error: status === 413 ? 'Request body is too large.' : status === 400 ? 'Invalid JSON body.' : 'Internal server error.' });
  });
  return app;
}

async function start() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: true },
    max: 5,
    idleTimeoutMillis: 30000
  });
  pool.on('error', err => console.error('Unexpected PostgreSQL pool error:', err));
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await pool.query(schema);
  const port = Number(process.env.PORT) || 10000;
  createApp(pool).listen(port, '0.0.0.0', () => console.log(`SiteFlow 360 demo API listening on ${port}`));
}

function isUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}
function validJsonValue(value) {
  return value == null || (typeof value === 'object' && !Array.isArray(value));
}
function safeSecret(given, expected) {
  if (typeof given !== 'string') return false;
  const a = Buffer.from(given), b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function createDemoRateLimiter(maxRequests) {
  const clients = new Map(), windowMs = 60 * 1000;
  return (req, res, next) => {
    if (req.path === '/cleanup') return next();
    const now = Date.now(), key = req.ip || req.socket.remoteAddress || 'unknown';
    let client = clients.get(key);
    if (!client || now >= client.resetAt) {
      if (!client && clients.size >= 10000) {
        for (const [ip, bucket] of clients) if (now >= bucket.resetAt) clients.delete(ip);
        if (clients.size >= 10000) {
          res.set('Retry-After', '60');
          return res.status(429).json({ error: 'Demo API is busy. Try again shortly.' });
        }
      }
      client = { count: 0, resetAt: now + windowMs };
      clients.set(key, client);
    }
    if (client.count >= maxRequests) {
      res.set('Retry-After', String(Math.ceil((client.resetAt - now) / 1000)));
      return res.status(429).json({ error: 'Too many demo requests. Try again shortly.' });
    }
    client.count++;
    next();
  };
}

if (require.main === module) {
  start().catch(err => {
    console.error('Could not start the demo API:', err);
    process.exitCode = 1;
  });
}
module.exports = { createApp };
