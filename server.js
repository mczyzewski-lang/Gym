// Serwer bez zależności: pliki statyczne PWA, konta użytkowników, dane każdego konta osobno,
// dostęp po opłaceniu (Stripe) albo z kodu zaproszenia, strona sprzedażowa z listą oczekujących.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const TOKEN = process.env.APP_TOKEN || ''; // hasło administratora do /api/admin/* i /api/leads
const DATA_DIR = process.env.DATA_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH || path.join(__dirname, 'data');
const PUBLIC = path.join(__dirname, 'public');
const MAX_BODY = 5 * 1024 * 1024;

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || '').trim().toLowerCase(); // to konto ma dostęp zawsze
const INVITE_CODE = process.env.INVITE_CODE || '8810'; // rejestracja z tym kodem daje dostęp bez płatności
const STRIPE_KEY = process.env.STRIPE_SECRET_KEY || '';
const STRIPE_PRICE = process.env.STRIPE_PRICE_ID || ''; // cena 49 zł / mies.
const STRIPE_COUPON = process.env.STRIPE_COUPON_ID || ''; // kupon „pierwszy miesiąc za 9 zł”
const STRIPE_WH = process.env.STRIPE_WEBHOOK_SECRET || '';
const PAY = !!(STRIPE_KEY && STRIPE_PRICE && STRIPE_WH);
const CHECKOUT_URL = /^https:\/\//.test(process.env.CHECKOUT_URL || '') ? process.env.CHECKOUT_URL : '';
const CONTACT_EMAIL = process.env.CONTACT_EMAIL || '';

const USERS_FILE = path.join(DATA_DIR, 'users.json');
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json');
const LEGACY_FILE = path.join(DATA_DIR, 'gym.json'); // kopia sprzed kont – trafia do pierwszego konta z dostępem
const LEADS_FILE = path.join(DATA_DIR, 'leads.jsonl');
const MAX_LEADS_BYTES = 2 * 1024 * 1024;
const SESSION_DAYS = 180;

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json', '.json': 'application/json',
};

/* ---------- Pliki ---------- */
function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}
function writeJson(file, value) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(file + '.tmp', typeof value === 'string' ? value : JSON.stringify(value));
  fs.renameSync(file + '.tmp', file);
}
const db = readJson(USERS_FILE, { users: {} });
let sessions = readJson(SESSIONS_FILE, {});
const saveUsers = () => writeJson(USERS_FILE, db);
const saveSessions = () => writeJson(SESSIONS_FILE, sessions);
const dataFile = (id) => path.join(DATA_DIR, `u_${id}.json`);
const byEmail = (email) => Object.values(db.users).find((u) => u.email === email);

/* ---------- Pomocnicze ---------- */
function json(res, code, body, headers) {
  res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...(headers || {}) });
  res.end(JSON.stringify(body));
}
function readBody(req, res, max, cb) {
  const chunks = [];
  let size = 0;
  req.on('data', (c) => {
    size += c.length;
    if (size > max) { if (!res.writableEnded) json(res, 413, { error: 'too large' }); req.destroy(); return; }
    chunks.push(c);
  });
  req.on('end', () => { if (!res.writableEnded) cb(Buffer.concat(chunks)); });
}
function readJsonBody(req, res, cb) {
  if (!/application\/json/i.test(req.headers['content-type'] || '')) return json(res, 415, { error: 'json only' });
  readBody(req, res, 20000, (buf) => {
    let body;
    try { body = JSON.parse(buf.toString('utf8')); } catch { return json(res, 400, { error: 'invalid' }); }
    if (!body || typeof body !== 'object') return json(res, 400, { error: 'invalid' });
    cb(body);
  });
}
const ipOf = (req) => String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
const isHttps = (req) => String(req.headers['x-forwarded-proto'] || '').split(',')[0] === 'https';
const baseUrl = (req) => `${isHttps(req) ? 'https' : 'http'}://${req.headers.host}`;
// Żądanie zmieniające dane musi przyjść z tej samej strony (ochrona przed CSRF razem z SameSite=Lax).
function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try { return new URL(origin).host === req.headers.host; } catch { return false; }
}
const hits = new Map();
function limited(key, max, windowMs) {
  const now = Date.now();
  const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (list.length >= max) { hits.set(key, list); return true; }
  list.push(now); hits.set(key, list);
  return false;
}
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (!v.some((t) => now - t < 3600e3)) hits.delete(k); }, 600e3).unref();
function safeEqual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
function isAdmin(req) {
  return !!TOKEN && safeEqual((req.headers.authorization || '').replace(/^Bearer\s+/i, ''), TOKEN);
}

/* ---------- Hasła i sesje ---------- */
function hashPassword(password, salt, cb) {
  crypto.scrypt(String(password), salt, 64, (err, key) => cb(err, key && key.toString('hex')));
}
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
function startSession(req, uid) {
  const token = crypto.randomBytes(32).toString('base64url');
  sessions[sha(token)] = { uid, exp: Date.now() + SESSION_DAYS * 864e5 };
  saveSessions();
  return `sid=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_DAYS * 86400}${isHttps(req) ? '; Secure' : ''}`;
}
function sidOf(req) {
  const m = /(?:^|;\s*)sid=([^;]+)/.exec(req.headers.cookie || '');
  return m ? m[1] : '';
}
function userOf(req) {
  const sid = sidOf(req);
  if (!sid) return null;
  const s = sessions[sha(sid)];
  if (!s || s.exp < Date.now()) return null;
  return db.users[s.uid] || null;
}
function dropSessions(uid, exceptSid) {
  const keep = exceptSid ? sha(exceptSid) : '';
  for (const k of Object.keys(sessions)) if (sessions[k].uid === uid && k !== keep) delete sessions[k];
  saveSessions();
}
const PAID = ['active', 'trialing'];
function accessOf(u) {
  if (u.email === ADMIN_EMAIL || u.access === 'granted') return 'granted';
  if (u.stripe && PAID.includes(u.stripe.status)) return 'active';
  return 'none';
}
function publicUser(u) {
  const plan = accessOf(u);
  return { id: u.id, email: u.email, name: u.name, access: plan !== 'none', plan, pay: PAY, billing: !!(u.stripe && u.stripe.customer), status: (u.stripe && u.stripe.status) || null };
}
const cleanName = (v) => String(v || '').replace(/[<>&"'\u0000-\u001f]/g, '').trim().slice(0, 30);
const cleanEmail = (v) => String(v || '').trim().toLowerCase();
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/;

/* ---------- Konta ---------- */
function register(req, res) {
  if (limited('reg:' + ipOf(req), 8, 3600e3)) return json(res, 429, { error: 'too many' });
  readJsonBody(req, res, (b) => {
    const email = cleanEmail(b.email), name = cleanName(b.name), password = String(b.password || '');
    const code = String(b.code || '').trim();
    if (!name) return json(res, 400, { error: 'name' });
    if (!EMAIL_RE.test(email)) return json(res, 400, { error: 'email' });
    if (password.length < 8 || password.length > 200) return json(res, 400, { error: 'password' });
    const invited = !!code && safeEqual(code, INVITE_CODE);
    if (code && !invited) return json(res, 403, { error: 'code' });
    if (!PAY && !invited && email !== ADMIN_EMAIL) return json(res, 403, { error: 'closed' });
    if (byEmail(email)) return json(res, 409, { error: 'exists' });
    const salt = crypto.randomBytes(16).toString('hex');
    hashPassword(password, salt, (err, hash) => {
      if (err) return json(res, 500, { error: 'server' });
      if (byEmail(email)) return json(res, 409, { error: 'exists' });
      const id = crypto.randomBytes(9).toString('hex');
      const u = { id, email, name, salt, hash, created: new Date().toISOString(), access: invited ? 'granted' : null };
      db.users[id] = u;
      try { saveUsers(); } catch (e) { console.error(e); delete db.users[id]; return json(res, 500, { error: 'server' }); }
      json(res, 200, { user: publicUser(u) }, { 'Set-Cookie': startSession(req, id) });
    });
  });
}
function login(req, res) {
  readJsonBody(req, res, (b) => {
    const email = cleanEmail(b.email);
    if (limited('login:' + ipOf(req), 30, 900e3) || limited('login:' + email, 10, 900e3)) return json(res, 429, { error: 'too many' });
    const u = byEmail(email);
    // gdy konta nie ma, i tak liczymy skrót – żeby czas odpowiedzi nie zdradzał, czy adres istnieje
    hashPassword(String(b.password || ''), u ? u.salt : 'x', (err, hash) => {
      if (err) return json(res, 500, { error: 'server' });
      if (!u || !safeEqual(hash, u.hash)) return json(res, 401, { error: 'credentials' });
      json(res, 200, { user: publicUser(u) }, { 'Set-Cookie': startSession(req, u.id) });
    });
  });
}
function logout(req, res) {
  const sid = sidOf(req);
  if (sid && sessions[sha(sid)]) { delete sessions[sha(sid)]; saveSessions(); }
  json(res, 200, { ok: true }, { 'Set-Cookie': 'sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0' });
}
function updateMe(req, res, u) {
  readJsonBody(req, res, (b) => {
    const name = cleanName(b.name);
    if (!name) return json(res, 400, { error: 'name' });
    u.name = name; saveUsers();
    json(res, 200, { user: publicUser(u) });
  });
}
function changePassword(req, res, u) {
  if (limited('pass:' + u.id, 10, 900e3)) return json(res, 429, { error: 'too many' });
  readJsonBody(req, res, (b) => {
    const next = String(b.next || '');
    if (next.length < 8 || next.length > 200) return json(res, 400, { error: 'password' });
    hashPassword(String(b.current || ''), u.salt, (err, hash) => {
      if (err) return json(res, 500, { error: 'server' });
      if (!safeEqual(hash, u.hash)) return json(res, 401, { error: 'credentials' });
      const salt = crypto.randomBytes(16).toString('hex');
      hashPassword(next, salt, (e2, h2) => {
        if (e2) return json(res, 500, { error: 'server' });
        u.salt = salt; u.hash = h2; saveUsers();
        dropSessions(u.id, sidOf(req)); // inne urządzenia muszą zalogować się ponownie
        json(res, 200, { ok: true });
      });
    });
  });
}
function deleteMe(req, res, u) {
  readJsonBody(req, res, (b) => {
    hashPassword(String(b.password || ''), u.salt, (err, hash) => {
      if (err) return json(res, 500, { error: 'server' });
      if (!safeEqual(hash, u.hash)) return json(res, 401, { error: 'credentials' });
      if (u.stripe && PAID.includes(u.stripe.status)) return json(res, 409, { error: 'subscription' });
      delete db.users[u.id]; saveUsers(); dropSessions(u.id);
      try { fs.unlinkSync(dataFile(u.id)); } catch {}
      json(res, 200, { ok: true }, { 'Set-Cookie': 'sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0' });
    });
  });
}

/* ---------- Dane treningów ---------- */
function getData(res, u) {
  fs.readFile(dataFile(u.id), 'utf8', (err, text) => {
    if (!err) { res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); return res.end('{"data":' + text + '}'); }
    // kopia sprzed kont należy do właściciela aplikacji
    const owner = u.email === ADMIN_EMAIL || (!ADMIN_EMAIL && u.access === 'granted' && !db.legacyClaimed);
    if (!owner) return json(res, 200, { data: null });
    fs.readFile(LEGACY_FILE, 'utf8', (e2, legacy) => {
      if (e2) return json(res, 200, { data: null });
      if (!ADMIN_EMAIL) { db.legacyClaimed = u.id; saveUsers(); }
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end('{"data":' + legacy + '}');
    });
  });
}
function putData(req, res, u) {
  readBody(req, res, MAX_BODY, (buf) => {
    const text = buf.toString('utf8');
    try {
      const data = JSON.parse(text);
      if (!data || !Array.isArray(data.sessions)) throw new Error('bad shape');
    } catch { return json(res, 400, { error: 'invalid data' }); }
    try { writeJson(dataFile(u.id), text); } catch (e) { console.error(e); return json(res, 500, { error: 'write failed' }); }
    json(res, 200, { ok: true });
  });
}

/* ---------- Stripe ---------- */
async function stripe(pathname, params) {
  const r = await fetch('https://api.stripe.com/v1/' + pathname, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + STRIPE_KEY, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(params).toString(),
  });
  const body = await r.json();
  if (!r.ok) throw new Error((body.error && body.error.message) || 'stripe ' + r.status);
  return body;
}
async function checkout(req, res, u) {
  if (!PAY) return json(res, 503, { error: 'payments off' });
  if (accessOf(u) !== 'none') return json(res, 409, { error: 'has access' });
  if (limited('pay:' + u.id, 10, 3600e3)) return json(res, 429, { error: 'too many' });
  const p = {
    mode: 'subscription', 'line_items[0][price]': STRIPE_PRICE, 'line_items[0][quantity]': '1',
    client_reference_id: u.id, 'subscription_data[metadata][uid]': u.id, locale: 'pl',
    success_url: baseUrl(req) + '/?oplacono=1', cancel_url: baseUrl(req) + '/',
  };
  if (u.stripe && u.stripe.customer) p.customer = u.stripe.customer; else p.customer_email = u.email;
  // kupon „pierwszy miesiąc” tylko dla kogoś, kto jeszcze nie miał subskrypcji
  if (STRIPE_COUPON && !(u.stripe && u.stripe.sub)) p['discounts[0][coupon]'] = STRIPE_COUPON;
  try { json(res, 200, { url: (await stripe('checkout/sessions', p)).url }); } catch (e) { console.error('checkout', e.message); json(res, 502, { error: 'stripe' }); }
}
async function portal(req, res, u) {
  if (!PAY || !(u.stripe && u.stripe.customer)) return json(res, 404, { error: 'no billing' });
  try { json(res, 200, { url: (await stripe('billing_portal/sessions', { customer: u.stripe.customer, return_url: baseUrl(req) + '/' })).url }); } catch (e) { console.error('portal', e.message); json(res, 502, { error: 'stripe' }); }
}
function webhook(req, res) {
  if (!PAY) return json(res, 404, { error: 'payments off' });
  readBody(req, res, 1024 * 1024, (buf) => {
    const sig = Object.fromEntries(String(req.headers['stripe-signature'] || '').split(',').map((p) => p.split('=')));
    const want = crypto.createHmac('sha256', STRIPE_WH).update(`${sig.t}.`).update(buf).digest('hex');
    if (!sig.t || !sig.v1 || !safeEqual(want, sig.v1) || Math.abs(Date.now() / 1000 - +sig.t) > 300) return json(res, 400, { error: 'signature' });
    let ev;
    try { ev = JSON.parse(buf.toString('utf8')); } catch { return json(res, 400, { error: 'invalid' }); }
    const o = (ev.data && ev.data.object) || {};
    if (ev.type === 'checkout.session.completed' && o.mode === 'subscription') {
      const u = db.users[o.client_reference_id];
      if (u) { u.stripe = { ...(u.stripe || {}), customer: o.customer, sub: o.subscription, status: 'active' }; saveUsers(); }
    } else if (/^customer\.subscription\.(created|updated|deleted)$/.test(ev.type)) {
      const u = (o.metadata && db.users[o.metadata.uid]) || Object.values(db.users).find((x) => x.stripe && x.stripe.customer === o.customer);
      // zdarzenie o starej, anulowanej subskrypcji nie może wyłączyć nowej
      if (u && (!u.stripe || !u.stripe.sub || u.stripe.sub === o.id || PAID.includes(o.status))) {
        u.stripe = { ...(u.stripe || {}), customer: o.customer, sub: o.id, status: o.status, periodEnd: o.current_period_end || null, cancelAtEnd: !!o.cancel_at_period_end };
        saveUsers();
      }
    }
    json(res, 200, { received: true });
  });
}

/* ---------- Lista oczekujących ---------- */
function lead(req, res) {
  if (limited('lead:' + ipOf(req), 5, 3600e3)) return json(res, 429, { error: 'too many' });
  readJsonBody(req, res, (body) => {
    const email = cleanEmail(body.email);
    if (!EMAIL_RE.test(email)) return json(res, 400, { error: 'email' });
    const angle = String(body.k || '').replace(/[^a-z0-9-]/g, '').slice(0, 20);
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      const size = fs.existsSync(LEADS_FILE) ? fs.statSync(LEADS_FILE).size : 0;
      if (size > MAX_LEADS_BYTES) return json(res, 507, { error: 'full' });
      const sex = /^[km]$/.test(body.sex) ? body.sex : '', goal = /^(cut|build|both)$/.test(body.goal) ? body.goal : '';
      fs.appendFileSync(LEADS_FILE, JSON.stringify({ email, k: angle, sex, goal, at: new Date().toISOString() }) + '\n');
    } catch (e) { console.error(e); return json(res, 500, { error: 'write failed' }); }
    json(res, 200, { ok: true });
  });
}

/* ---------- Administrator (nagłówek Authorization: Bearer APP_TOKEN) ---------- */
function admin(req, res, url) {
  if (!isAdmin(req)) return json(res, 401, { error: 'unauthorized' });
  if (url === '/api/admin/users' && req.method === 'GET') {
    return json(res, 200, { users: Object.values(db.users).map((u) => ({ email: u.email, name: u.name, created: u.created, plan: accessOf(u), status: (u.stripe && u.stripe.status) || null })) });
  }
  if (req.method !== 'POST') return json(res, 405, { error: 'method not allowed' });
  readJsonBody(req, res, (b) => {
    const u = byEmail(cleanEmail(b.email));
    if (!u) return json(res, 404, { error: 'no user' });
    if (url === '/api/admin/access') { u.access = b.access ? 'granted' : null; saveUsers(); return json(res, 200, { ok: true, plan: accessOf(u) }); }
    if (url === '/api/admin/password') {
      const next = String(b.password || '');
      if (next.length < 8) return json(res, 400, { error: 'password' });
      const salt = crypto.randomBytes(16).toString('hex');
      return hashPassword(next, salt, (err, hash) => {
        if (err) return json(res, 500, { error: 'server' });
        u.salt = salt; u.hash = hash; saveUsers(); dropSessions(u.id);
        json(res, 200, { ok: true });
      });
    }
    json(res, 404, { error: 'not found' });
  });
}

/* ---------- API ---------- */
function api(req, res, url) {
  const m = req.method;
  if (url === '/api/stripe/webhook' && m === 'POST') return webhook(req, res);
  if (m !== 'GET' && !sameOrigin(req)) return json(res, 403, { error: 'origin' });
  if (url === '/api/config') return json(res, 200, { accounts: true, pay: PAY, invite: !PAY });
  if (url === '/api/offer') return json(res, 200, { checkout: CHECKOUT_URL || (PAY ? '/?rejestracja=1' : null), contact: CONTACT_EMAIL || null });
  if (url === '/api/lead' && m === 'POST') return lead(req, res);
  if (url === '/api/leads') {
    if (!isAdmin(req)) return json(res, 401, { error: 'unauthorized' });
    return fs.readFile(LEADS_FILE, 'utf8', (err, t) => { res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(err ? '' : t); });
  }
  if (url.startsWith('/api/admin/')) return admin(req, res, url);
  if (url === '/api/register' && m === 'POST') return register(req, res);
  if (url === '/api/login' && m === 'POST') return login(req, res);
  if (url === '/api/logout' && m === 'POST') return logout(req, res);

  const u = userOf(req);
  if (!u) return json(res, 401, { error: 'unauthorized' });
  if (url === '/api/me' && m === 'GET') return json(res, 200, { user: publicUser(u) });
  if (url === '/api/me' && m === 'PATCH') return updateMe(req, res, u);
  if (url === '/api/me' && m === 'DELETE') return deleteMe(req, res, u);
  if (url === '/api/password' && m === 'POST') return changePassword(req, res, u);
  if (url === '/api/checkout' && m === 'POST') return checkout(req, res, u);
  if (url === '/api/portal' && m === 'POST') return portal(req, res, u);
  if (url === '/api/data') {
    if (accessOf(u) === 'none') return json(res, 402, { error: 'payment required' });
    if (m === 'GET') return getData(res, u);
    if (m === 'PUT') return putData(req, res, u);
    return json(res, 405, { error: 'method not allowed' });
  }
  json(res, 404, { error: 'not found' });
}

http.createServer((req, res) => {
  let url;
  try { url = decodeURIComponent((req.url || '/').split('?')[0]); } catch { res.writeHead(400); return res.end(); }
  if (url.startsWith('/api/')) {
    try { return api(req, res, url); } catch (e) { console.error(e); if (!res.writableEnded) json(res, 500, { error: 'server' }); return; }
  }

  if (url === '/start') { res.writeHead(302, { Location: '/start/' + ((req.url || '').includes('?') ? '?' + req.url.split('?')[1] : '') }); return res.end(); }
  const page = url === '/' ? 'index.html' : url === '/start/' ? 'start/index.html' : url;
  const file = path.normalize(path.join(PUBLIC, page));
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
    const type = TYPES[path.extname(file)] || 'application/octet-stream';
    // iOS odtwarza wideo tylko wtedy, gdy serwer obsługuje zakresy bajtów
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (range && (range[1] || range[2])) {
      let start = range[1] ? +range[1] : Math.max(0, buf.length - +range[2]);
      let end = range[1] && range[2] ? Math.min(+range[2], buf.length - 1) : buf.length - 1;
      if (start >= buf.length || start > end) { res.writeHead(416, { 'Content-Range': `bytes */${buf.length}` }); return res.end(); }
      res.writeHead(206, { 'Content-Type': type, 'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${buf.length}`, 'Content-Length': end - start + 1 });
      return res.end(buf.subarray(start, end + 1));
    }
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes' });
    res.end(buf);
  });
}).listen(PORT, () => console.log(`Gym: http://localhost:${PORT} (płatności: ${PAY ? 'włączone' : 'wyłączone – rejestracja z kodem zaproszenia'}, dane: ${DATA_DIR})`));
