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
// Strona sprzedażowa (/start): link do płatności i kontakt ustawiane zmiennymi, zapisy na listę trafiają do pliku.
const CHECKOUT_URL = /^https:\/\//.test(process.env.CHECKOUT_URL || '') ? process.env.CHECKOUT_URL : '';
const CONTACT_EMAIL = process.env.CONTACT_EMAIL || '';
const LEADS_FILE = path.join(DATA_DIR, 'leads.jsonl');
const MAX_LEADS_BYTES = 2 * 1024 * 1024;
const leadHits = new Map(); // ip -> [czasy], prosty limit zapisów

function lead(req, res) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  const now = Date.now();
  const hits = (leadHits.get(ip) || []).filter((t) => now - t < 3600e3);
  if (hits.length >= 5) return json(res, 429, { error: 'too many' });
  let text = '';
  req.on('data', (c) => { text += c; if (text.length > 2000) req.destroy(); });
  req.on('end', () => {
    let body;
    try { body = JSON.parse(text); } catch { return json(res, 400, { error: 'invalid' }); }
    const email = String(body.email || '').trim().toLowerCase();
    if (!/^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/.test(email)) return json(res, 400, { error: 'email' });
    const angle = String(body.k || '').replace(/[^a-z0-9-]/g, '').slice(0, 20);
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      const size = fs.existsSync(LEADS_FILE) ? fs.statSync(LEADS_FILE).size : 0;
      if (size > MAX_LEADS_BYTES) return json(res, 507, { error: 'full' });
      fs.appendFileSync(LEADS_FILE, JSON.stringify({ email, k: angle, at: new Date().toISOString() }) + '\n');
    } catch (e) { console.error(e); return json(res, 500, { error: 'write failed' }); }
    hits.push(now); leadHits.set(ip, hits);
    json(res, 200, { ok: true });
  });
}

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
  if (url === '/api/offer') return json(res, 200, { checkout: CHECKOUT_URL || null, contact: CONTACT_EMAIL || null });
  if (url === '/api/lead' && req.method === 'POST') return lead(req, res);
  if (url === '/api/leads') { // lista zapisanych – tylko z tokenem
    if (!authorized(req)) return json(res, 401, { error: 'unauthorized' });
    return fs.readFile(LEADS_FILE, 'utf8', (err, t) => { res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(err ? '' : t); });
  }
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

  const page = url === '/' ? 'index.html' : (url === '/start' || url === '/start/') ? 'start/index.html' : url;
  if (url === '/start') { res.writeHead(302, { Location: '/start/' + ((req.url || '').includes('?') ? '?' + req.url.split('?')[1] : '') }); return res.end(); }
  let file = path.normalize(path.join(PUBLIC, page));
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
