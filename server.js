// Serwer bez zależności: pliki statyczne PWA + opcjonalna kopia danych na serwerze.
// Kopia działa tylko, gdy ustawiona jest zmienna APP_TOKEN.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const TOKEN = process.env.APP_TOKEN || '';
const DATA_DIR = process.env.DATA_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH || path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'gym.json');
const PUBLIC = path.join(__dirname, 'public');
const MAX_BODY = 5 * 1024 * 1024;

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json', '.json': 'application/json',
};

function authorized(req) {
  const given = Buffer.from((req.headers.authorization || '').replace(/^Bearer\s+/i, ''));
  const want = Buffer.from(TOKEN);
  return TOKEN && given.length === want.length && crypto.timingSafeEqual(given, want);
}

function json(res, code, body) {
  res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

function api(req, res, url) {
  if (url === '/api/status') return json(res, 200, { sync: !!TOKEN });
  if (url !== '/api/data') return json(res, 404, { error: 'not found' });
  if (!TOKEN) return json(res, 404, { error: 'sync disabled' });
  if (!authorized(req)) return json(res, 401, { error: 'unauthorized' });

  if (req.method === 'GET') {
    fs.readFile(DATA_FILE, 'utf8', (err, text) => {
      if (err) return json(res, 200, { data: null });
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end('{"data":' + text + '}');
    });
    return;
  }
  if (req.method === 'PUT') {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) { json(res, 413, { error: 'too large' }); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      if (res.writableEnded) return;
      const text = Buffer.concat(chunks).toString('utf8');
      try {
        const data = JSON.parse(text);
        if (!data || !Array.isArray(data.sessions)) throw new Error('bad shape');
      } catch { return json(res, 400, { error: 'invalid data' }); }
      try {
        fs.mkdirSync(DATA_DIR, { recursive: true });
        fs.writeFileSync(DATA_FILE + '.tmp', text);
        fs.renameSync(DATA_FILE + '.tmp', DATA_FILE);
      } catch (e) { console.error(e); return json(res, 500, { error: 'write failed' }); }
      json(res, 200, { ok: true });
    });
    return;
  }
  json(res, 405, { error: 'method not allowed' });
}

http.createServer((req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);
  if (url.startsWith('/api/')) return api(req, res, url);

  let file = path.normalize(path.join(PUBLIC, url === '/' ? 'index.html' : url));
  if (!file.startsWith(PUBLIC + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, buf) => {
    if (err) {
      // nieznana ścieżka -> aplikacja
      return fs.readFile(path.join(PUBLIC, 'index.html'), (e2, html) => {
        if (e2) { res.writeHead(500); return res.end(); }
        res.writeHead(200, { 'Content-Type': TYPES['.html'], 'Cache-Control': 'no-cache' });
        res.end(html);
      });
    }
    res.writeHead(200, {
      'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(buf);
  });
}).listen(PORT, () => console.log(`Gym: http://localhost:${PORT} (kopia na serwerze: ${TOKEN ? 'włączona' : 'wyłączona'})`));
