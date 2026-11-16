const crypto = require('crypto');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }
  const cronSecret = process.env.CRON_SECRET;
  const apiUrl = process.env.RENDER_API_URL;
  const cleanupSecret = process.env.DEMO_CLEANUP_SECRET;
  if (!cronSecret || !apiUrl || !cleanupSecret) {
    return res.status(503).json({ error: 'Scheduled cleanup is not configured.' });
  }
  if (!matches(req.headers.authorization, `Bearer ${cronSecret}`)) {
    return res.status(401).json({ error: 'Unauthorized.' });
  }
  const response = await fetch(`${apiUrl.replace(/\/+$/, '')}/api/demo/cleanup`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cleanupSecret}` }
  });
  const body = await response.text();
  if (!response.ok) {
    console.error('Workspace cleanup failed:', response.status, body);
    return res.status(502).json({ error: 'Workspace cleanup failed.' });
  }
  res.status(200).send(body);
};

function matches(given, expected) {
  if (typeof given !== 'string') return false;
  const a = Buffer.from(given), b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
