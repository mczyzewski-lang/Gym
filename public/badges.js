'use strict';
const LOGO_FLAME = 'M270 30 C262 110 330 150 352 214 C366 190 364 160 356 136 C418 196 432 296 396 350 C368 392 318 412 258 412 C192 412 140 380 122 326 C104 270 128 222 160 186 C158 214 164 236 178 250 C170 196 190 150 216 116 C236 90 262 66 270 30 Z';
const LOGO_COLORS = ['#7a2bd6', '#d63384', '#ff7a1a', '#ffd23f'], LOGO_SCALES = [1, 0.74, 0.5, 0.3], LOGO_DX = [0, 6, 10, 12];
/* Odznaki-neony: rysunek (SVG do listy, canvas do tekstur) i podgląd 3D w three.js. */
const CIRCLE = 'M50 4 a46 46 0 1 0 .01 0 Z';
// tubes: [ścieżka, numer koloru]; plate: sylwetka płytki pod neonem; num: [y, rozmiar] dla liczby poziomu
const BADGE_ART = {
  flame: { plate: ['M50 7 C56 26 80 38 80 62 A30 30 0 0 1 20 62 C20 50 26 41 32 35 C34 44 39 49 44 51 C42 32 44 18 50 7 Z'],
    tubes: [['M50 7 C56 26 80 38 80 62 A30 30 0 0 1 20 62 C20 50 26 41 32 35 C34 44 39 49 44 51 C42 32 44 18 50 7 Z', 0], ['M78 14 V26 M72 20 H84', 1], ['M18 16 V24 M14 20 H22', 1]], num: [76, 25] },
  calendar: { plate: ['M28 22 H72 A12 12 0 0 1 84 34 V76 A12 12 0 0 1 72 88 H28 A12 12 0 0 1 16 76 V34 A12 12 0 0 1 28 22 Z'],
    tubes: [['M28 22 H72 A12 12 0 0 1 84 34 V76 A12 12 0 0 1 72 88 H28 A12 12 0 0 1 16 76 V34 A12 12 0 0 1 28 22 Z', 0], ['M24 42 H76', 0], ['M34 12 V29', 1], ['M66 12 V29', 1]], num: [78, 27] },
  shield: { plate: ['M50 8 L84 21 V50 C84 70 69 85 50 93 C31 85 16 70 16 50 V21 Z'],
    tubes: [['M50 8 L84 21 V50 C84 70 69 85 50 93 C31 85 16 70 16 50 V21 Z', 0], ['M40 34 H60', 1], ['M37 27 V41', 1], ['M63 27 V41', 1]], num: [74, 23] },
  bar: { plate: ['M12 10 H88 V94 H12 Z'],
    tubes: [['M8 18 H92', 0], ['M20 18 V92', 0], ['M80 18 V92', 0], ['M38 18 L43 42 H57 L62 18', 1], ['M50 23 a6 6 0 1 0 .01 0 Z', 1]], num: [82, 25] },
  kettle: { plate: ['M30 46 C20 58 18 72 24 82 C29 91 38 95 50 95 C62 95 71 91 76 82 C82 72 80 58 70 46 Z', 'M36 48 C28 28 36 10 50 10 C64 10 72 28 64 48 Z'],
    tubes: [['M30 46 C20 58 18 72 24 82 C29 91 38 95 50 95 C62 95 71 91 76 82 C82 72 80 58 70 46 Z', 0], ['M37 40 C31 26 38 11 50 11 C62 11 69 26 63 40', 1]], num: [82, 24] },
  watch: { plate: ['M50 26 a34 34 0 1 0 .01 0 Z', 'M40 6 H60 V30 H40 Z'],
    tubes: [['M50 26 a34 34 0 1 0 .01 0 Z', 0], ['M41 9 H59', 1], ['M50 9 V26', 1], ['M79 31 L86 24', 1], ['M21 31 L14 24', 1]], num: [70, 26] },
  heart: { plate: ['M50 90 C20 68 8 52 8 36 C8 22 19 11 32 11 C40 11 47 16 50 23 C53 16 60 11 68 11 C81 11 92 22 92 36 C92 52 80 68 50 90 Z'],
    tubes: [['M50 90 C20 68 8 52 8 36 C8 22 19 11 32 11 C40 11 47 16 50 23 C53 16 60 11 68 11 C81 11 92 22 92 36 C92 52 80 68 50 90 Z', 0], ['M68 22 C76 22 81 28 81 35', 1], ['M22 30 C23 25 27 22 31 22', 1]], num: [62, 24] },
  hex: { plate: ['M50 5 L89 27 V73 L50 95 L11 73 V27 Z'],
    tubes: [['M50 5 L89 27 V73 L50 95 L11 73 V27 Z', 0], ['M36 34 L50 22 L64 34', 1], ['M36 46 L50 34 L64 46', 1]], num: [78, 23] },
  sun: { plate: [CIRCLE], tubes: [['M10 68 H90', 0], ['M26 68 A24 24 0 0 1 74 68', 1], ['M50 22 V34 M24 34 L32 42 M76 34 L68 42 M12 56 H22 M78 56 H88', 1], ['M26 80 H74', 0], ['M38 90 H62', 0]] },
  moon: { plate: [CIRCLE], tubes: [['M56 14 A38 38 0 1 0 86 62 A30 30 0 0 1 56 14 Z', 0], ['M74 24 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z', 1], ['M40 46 V56 M35 51 H45', 1], ['M52 66 V72 M49 69 H55', 1]] },
  palm: { plate: [CIRCLE], tubes: [['M48 90 C45 70 49 54 56 40', 1], ['M56 40 C44 28 28 30 18 42', 0], ['M56 40 C50 24 36 16 24 18', 0], ['M56 40 C62 24 74 18 86 24', 0], ['M56 40 C68 36 80 40 88 52', 0], ['M26 90 H72', 1], ['M78 70 a6 6 0 1 0 .01 0 Z', 1]] },
  back: { plate: [CIRCLE], tubes: [['M80 50 A30 30 0 1 1 62 22', 0], ['M56 10 L64 23 L50 31', 0], ['M55 34 L42 54 H52 L46 70 L60 48 H50 Z', 1]] },
  star: { plate: [CIRCLE], tubes: [['M50 10 L60 37 L88 39 L66 57 L74 85 L50 69 L26 85 L34 57 L12 39 L40 37 Z', 0], ['M50 40 a8 8 0 1 0 .01 0 Z', 1]] },
  glass: { plate: [CIRCLE], tubes: [['M28 14 H72', 0], ['M28 86 H72', 0], ['M33 14 C33 36 47 42 50 50 C53 42 67 36 67 14', 0], ['M33 86 C33 64 47 58 50 50 C53 58 67 64 67 86', 0], ['M41 80 C44 73 56 73 59 80 Z', 1], ['M50 54 V66', 1]] },
};

// logo-płomień przeskalowany do pola 100×100
const fitPath = (d, k, dx, dy) => { let i = 0; return d.replace(/-?\d+(\.\d+)?/g, (v) => +(i++ % 2 ? (v - 404) * k + dy : (v - 256) * k + dx).toFixed(1)); };
const KEY_OUT = fitPath(LOGO_FLAME, 0.235, 50, 94), KEY_IN = fitPath(LOGO_FLAME, 0.235 * 0.42, 51, 46);
const ray = (r1, r2, n, off = 0) => Array.from({ length: n }, (_, k) => { const a = off + (k * 6.2832) / n, c = Math.cos(a), s = Math.sin(a); return `M${(50 + c * r1).toFixed(1)} ${(50 + s * r1).toFixed(1)} L${(50 + c * r2).toFixed(1)} ${(50 + s * r2).toFixed(1)}`; }).join(' ');
Object.assign(BADGE_ART, {
  trophy: { plate: ['M14 8 H86 V44 L68 62 V92 H32 V62 L14 44 Z'], tubes: [['M30 12 H70 V36 C70 52 62 60 50 60 C38 60 30 52 30 36 Z', 0], ['M30 20 H18 C18 34 24 40 32 43', 1], ['M70 20 H82 C82 34 76 40 68 43', 1], ['M50 60 V76 M40 76 H60', 0], ['M34 88 H66', 1]], num: [46, 20] },
  key: { plate: [KEY_OUT], tubes: [[KEY_OUT, 0], [KEY_IN, 1]], num: [84, 22] },
  plate: { plate: [CIRCLE], tubes: [['M50 12 a38 38 0 1 0 .01 0 Z', 0], ['M50 22 a28 28 0 1 0 .01 0 Z', 1]], num: [58, 22] },
  loop: { plate: [CIRCLE], tubes: [['M18 50 A32 32 0 0 1 78 34', 0], ['M68 28 L80 35 L80 20', 0], ['M82 50 A32 32 0 0 1 22 66', 1], ['M32 72 L20 65 L20 80', 1]], num: [59, 22] },
  barbell: { plate: ['M6 8 H94 V98 H6 Z'], tubes: [['M4 38 H96', 1], ['M22 22 V54', 0], ['M31 14 V62', 0], ['M78 22 V54', 0], ['M69 14 V62', 0]], num: [92, 24] },
  peak: { plate: ['M2 92 L36 20 L52 44 L64 28 L98 92 Z', 'M32 6 H58 V30 H32 Z'], tubes: [['M6 90 L38 30 L52 54 L64 38 L94 90 Z', 0], ['M38 30 V10 L54 16 L38 22', 1]], num: [84, 20] },
  ribbon: { plate: ['M50 38 a28 28 0 1 0 .01 0 Z', 'M22 4 H78 L66 46 H34 Z'], tubes: [['M50 38 a28 28 0 1 0 .01 0 Z', 0], ['M36 42 L26 8 H44 L50 24 L56 8 H74 L64 42', 1]], num: [75, 24] },
  gem: { plate: ['M26 18 H74 L94 42 L50 92 L6 42 Z'], tubes: [['M26 18 H74 L94 42 L50 92 L6 42 Z', 0], ['M6 42 H94', 1], ['M26 18 L38 42 M74 18 L62 42 M50 18 V42', 1]], num: [70, 18] },
  snow: { plate: [CIRCLE], tubes: [['M50 10 V90 M15 30 L85 70 M15 70 L85 30', 0], ['M42 18 L50 26 L58 18 M42 82 L50 74 L58 82', 1], ['M17 41 L28 38 L25 27 M83 59 L72 62 L75 73 M17 59 L28 62 L25 73 M83 41 L72 38 L75 27', 1], ['M50 41 L58 45.5 V54.5 L50 59 L42 54.5 V45.5 Z', 1]] },
  burst: { plate: [CIRCLE], tubes: [[ray(12, 30, 8), 0], [ray(20, 40, 8, 0.3927), 1], ['M50 46 a4 4 0 1 0 .01 0 Z', 1]] },
  rings: { plate: [CIRCLE], tubes: [['M36 26 a24 24 0 1 0 .01 0 Z', 0], ['M64 26 a24 24 0 1 0 .01 0 Z', 1]] },
});
// szczebel odznaki: rząd świecących punktów pod płytką
const tierDots = (x) => Array.from({ length: x.tier || 0 }, (_, k) => [`M${50 + (k - (x.tier - 1) / 2) * 8} 106.4 a1.6 1.6 0 1 0 .01 0 Z`, 1]);
const tubesOf = (x) => BADGE_ART[x.art].tubes.concat(tierDots(x));

document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="nb-plate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#232f35"/><stop offset="1" stop-color="#0f1619"/></linearGradient>
  <linearGradient id="nb-bevel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5c66"/><stop offset=".45" stop-color="#1b252a"/><stop offset="1" stop-color="#05080a"/></linearGradient>
  <radialGradient id="nb-sheen" cx=".3" cy=".18" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".13"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <filter id="nb-halo" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="nb-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter>
  <filter id="nb-drop" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4"/></filter></defs></svg>`);

function badgeSvg(x, on, cls = '') {
  const a = BADGE_ART[x.art];
  const big = x.num != null && String(x.num).length > 2;
  const art = tubesOf(x).map(([d, c]) => `<path class="c${c}" d="${d}"/>`).join('') +
    (x.num != null && a.num ? `<text class="c1" x="50" y="${a.num[0]}" text-anchor="middle" font-size="${a.num[1] - (big ? 6 : 0)}">${x.num}</text>` : '');
  const plate = a.plate.map((d) => `<path d="${d}"/>`).join('');
  return `<svg class="nb ${on ? 'on' : 'off'} ${cls}" viewBox="-12 -12 124 124" style="--c0:${x.colors[0]};--c1:${x.colors[1]}" aria-hidden="true">
    <g class="drop" filter="url(#nb-drop)" transform="translate(0 5)">${plate}</g><g class="bevel">${plate}</g><g class="plate">${plate}</g>${on ? `<g class="wash">${plate}</g>` : ''}<g class="sheen">${plate}</g>
    ${on ? `<g class="sh" filter="url(#nb-soft)" transform="translate(0 2.2)">${art}</g><g class="halo" filter="url(#nb-halo)">${art}</g><g class="tube">${art}</g><g class="soft" filter="url(#nb-soft)">${art}</g><g class="core">${art}</g>`
      : `<g class="sh" filter="url(#nb-soft)" transform="translate(0 2.2)">${art}</g><g class="body">${art}</g><g class="lo" transform="translate(.4 1)">${art}</g><g class="hi" transform="translate(-.5 -1.1)">${art}</g>`}</svg>`;
}

/* ---------- tekstury do 3D ---------- */
function badgeCanvas(x, layer, size = 512) {
  const a = BADGE_ART[x.art], cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const ctx = cv.getContext('2d'), k = size / 124;
  ctx.scale(k, k); ctx.translate(12, 12);
  ctx.lineCap = ctx.lineJoin = 'round';
  const big = x.num != null && String(x.num).length > 2;
  const text = (fn) => { if (x.num == null || !a.num) return; ctx.font = `800 ${a.num[1] - (big ? 6 : 0)}px Nunito, sans-serif`; ctx.textAlign = 'center'; fn(String(x.num), 50, a.num[0]); };
  const each = (fn) => tubesOf(x).forEach(([d, c]) => fn(new Path2D(d), c));
  if (layer === 'face') {
    const g = ctx.createLinearGradient(0, 0, 0, 100); g.addColorStop(0, '#1d282e'); g.addColorStop(1, '#0c1215');
    ctx.fillStyle = g; ctx.fillRect(-12, -12, 124, 124);
    const pg = ctx.createLinearGradient(0, 0, 0, 100); pg.addColorStop(0, '#2b3941'); pg.addColorStop(1, '#141d22');
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 8 * k; ctx.shadowOffsetY = 4 * k;
    ctx.fillStyle = ctx.strokeStyle = pg; ctx.lineWidth = 12;
    a.plate.forEach((d) => { const p = new Path2D(d); ctx.fill(p); ctx.stroke(p); }); ctx.restore();
    ctx.save(); ctx.translate(0, 2); ctx.strokeStyle = ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 5; each((p) => ctx.stroke(p)); text((s, px, py) => ctx.fillText(s, px, py)); ctx.restore();
    ctx.strokeStyle = ctx.fillStyle = '#0b1114'; ctx.lineWidth = 4.2; each((p) => ctx.stroke(p)); text((s, px, py) => ctx.fillText(s, px, py));
    ctx.save(); ctx.translate(-0.5, -1.1); ctx.strokeStyle = 'rgba(120,145,158,.55)'; ctx.lineWidth = 0.9; each((p) => ctx.stroke(p)); ctx.restore();
  } else {
    for (const blur of [26, 10]) {
      ctx.save(); ctx.shadowBlur = blur * k; ctx.lineWidth = 4.2;
      each((p, c) => { ctx.shadowColor = ctx.strokeStyle = x.colors[c]; ctx.stroke(p); });
      ctx.shadowColor = ctx.fillStyle = x.colors[1]; text((s, px, py) => ctx.fillText(s, px, py)); ctx.restore();
    }
    ctx.strokeStyle = ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.lineWidth = 1.5; each((p) => ctx.stroke(p));
    text((s, px, py) => ctx.fillText(s, px, py));
  }
  return cv;
}

/* ---------- podgląd 3D / animacja zdobycia ---------- */
let THREE_MOD = null;
const loadThree = () => (THREE_MOD = THREE_MOD || import('./vendor/three.module.min.js').catch(() => null));

// items: [{...odznaka, on}], unlock: true = pełna animacja zapalenia
async function badgeShow(items, unlock, onBeep) {
  const old = document.getElementById('unlock'); if (old) old.remove();
  const el = document.createElement('div'); el.id = 'unlock';
  el.innerHTML = `<div class="unlock-flash"></div><div class="unlock-stage"><canvas></canvas><div class="unlock-svg"></div></div>
    <div class="unlock-text"><p class="eyebrow"></p><h2></h2><p class="muted"></p><button class="btn" data-action="unlock-next"></button></div>`;
  document.body.appendChild(el);
  const stage = el.querySelector('.unlock-stage'), cv = el.querySelector('canvas');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = await loadThree();
  let gl = null;
  if (T) { try { gl = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); } catch (e) { gl = null; } }
  if (!el.isConnected) { if (gl) gl.dispose(); return; }
  let i = 0, stop = null;

  function text(x, lit) {
    el.querySelector('.eyebrow').textContent = unlock ? 'Nowa odznaka' : x.on ? 'Zdobyta' : 'Do zdobycia';
    el.querySelector('.eyebrow').style.color = lit ? 'var(--gold)' : 'var(--muted)';
    el.querySelector('h2').textContent = x.title;
    el.querySelector('.muted').textContent = x.desc;
    el.querySelector('button').textContent = i < items.length - 1 ? 'Następna' : unlock ? 'Super!' : 'Zamknij';
    el.classList.toggle('lit', true);
  }
  function flash() { const f = el.querySelector('.unlock-flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }

  function play(x) {
    el.classList.remove('lit');
    if (stop) stop();
    if (!gl) { // bez WebGL: ten sam neon jako SVG
      cv.style.display = 'none';
      el.querySelector('.unlock-svg').innerHTML = badgeSvg(x, x.on, unlock ? 'flicker' : '');
      text(x, x.on); if (unlock && onBeep) onBeep();
      stop = null; return;
    }
    const W = stage.clientWidth, H = stage.clientHeight;
    gl.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1)); gl.setSize(W, H, false);
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, W / H, 0.1, 50); cam.position.z = 6.4;
    scene.add(new T.AmbientLight(0xffffff, 0.9));
    const key = new T.DirectionalLight(0xffffff, 2.2); key.position.set(-2, 3, 4); scene.add(key);
    const lamp = new T.PointLight(new T.Color(x.colors[0]), 0, 12); lamp.position.set(0, 0, 2.2); scene.add(lamp);
    const tex = (c) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
    const coin = new T.Group(); scene.add(coin);
    const metal = new T.MeshStandardMaterial({ color: 0x1a2429, metalness: 0.6, roughness: 0.35 });
    const body = new T.Mesh(new T.CylinderGeometry(1.3, 1.3, 0.2, 80), metal); body.rotation.x = Math.PI / 2; coin.add(body);
    const rimM = new T.MeshStandardMaterial({ color: 0x55676f, metalness: 0.8, roughness: 0.25 });
    for (const z of [0.1, -0.1]) { const r = new T.Mesh(new T.TorusGeometry(1.3, 0.045, 16, 96), rimM); r.position.z = z; coin.add(r); }
    const faceT = tex(badgeCanvas(x, 'face')), neonT = tex(badgeCanvas(x, 'neon'));
    const faceM = new T.MeshStandardMaterial({ map: faceT, metalness: 0.25, roughness: 0.55 });
    const face = new T.Mesh(new T.CircleGeometry(1.26, 80), faceM); face.position.z = 0.101; coin.add(face);
    const backF = new T.Mesh(new T.CircleGeometry(1.26, 80), faceM); backF.position.z = -0.101; backF.rotation.y = Math.PI; coin.add(backF);
    const neonM = new T.MeshBasicMaterial({ map: neonT, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0 });
    const neon = new T.Mesh(new T.PlaneGeometry(2.52, 2.52), neonM); neon.position.z = 0.2; coin.add(neon);   // rurki unoszą się nad płytką
    const bloomM = neonM.clone(); const bloom = new T.Mesh(new T.PlaneGeometry(2.52, 2.52), bloomM); bloom.position.z = 0.25; coin.add(bloom);
    // iskry
    const N = 220, pos = new Float32Array(N * 3), vel = [], col = new Float32Array(N * 3);
    const c0 = new T.Color(x.colors[0]), c1 = new T.Color(x.colors[1]);
    for (let n = 0; n < N; n++) { const a = Math.random() * 6.283, s = 1.5 + Math.random() * 4.5; vel.push([Math.cos(a) * s, Math.sin(a) * s, (Math.random() - 0.3) * 3]); (n % 2 ? c0 : c1).toArray(col, n * 3); }
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3)); pg.setAttribute('color', new T.BufferAttribute(col, 3));
    const pm = new T.PointsMaterial({ size: 0.09, vertexColors: true, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false });
    scene.add(new T.Points(pg, pm));

    const full = unlock && !reduced, IN = 0.9, IGN = full ? 1.9 : 0.7;
    let drag = { x: 0, y: 0 }, down = null, raf = 0, fired = false, last = 0;
    const t0 = performance.now();
    const move = (e) => { if (down) { drag.x = Math.max(-1.2, Math.min(1.2, down.dx + (e.clientX - down.x) / 90)); drag.y = Math.max(-0.6, Math.min(0.6, down.dy + (e.clientY - down.y) / 140)); } };
    const dn = (e) => { down = { x: e.clientX, y: e.clientY, dx: drag.x, dy: drag.y }; }, up = () => { down = null; };
    cv.addEventListener('pointerdown', dn); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
    const ease = (v) => 1 - Math.pow(1 - Math.min(1, Math.max(0, v)), 3);
    function frame(now) {
      const t = (now - t0) / 1000, dt = Math.min(0.05, t - last); last = t;
      const e = ease(t / IN);
      coin.position.set(0, (1 - e) * -2.2, (1 - e) * -9);
      let ry = (1 - e) * Math.PI * 5, rx = 0, power = 0, s = 1;
      if (t > IN && t < IGN && full) { const c = (t - IN) / (IGN - IN); coin.position.x = (Math.random() - 0.5) * 0.07 * c; coin.position.y += (Math.random() - 0.5) * 0.07 * c; power = Math.random() < 0.18 + c * 0.3 ? 0.25 + c * 0.5 : 0; }
      if (t >= IGN) {
        if (!fired) { fired = true; text(x, x.on); if (x.on && unlock) { flash(); if (onBeep) onBeep(); } }
        const u = t - IGN;
        power = x.on ? 0.93 + 0.07 * Math.sin(t * 9) * Math.sin(t * 23) : 0;
        s = 1 + (x.on && unlock ? 0.28 * Math.exp(-u * 5) : 0);
        ry += Math.sin(u * 0.9) * 0.42; rx = Math.sin(u * 0.6) * 0.1;
        if (x.on && unlock && !reduced) { pm.opacity = Math.max(0, 1 - u / 1.5); for (let n = 0; n < N; n++) { const v = vel[n]; pos[n * 3] = v[0] * u; pos[n * 3 + 1] = v[1] * u - 2.2 * u * u; pos[n * 3 + 2] = v[2] * u; } pg.attributes.position.needsUpdate = true; }
      }
      coin.rotation.set(rx + drag.y, ry + drag.x, 0); coin.scale.setScalar(s);
      neonM.opacity = power; bloomM.opacity = power * 0.35; lamp.intensity = power * 14;
      faceM.emissive = faceM.emissive || new T.Color(0); faceM.emissive.copy(c0).multiplyScalar(power * 0.06);
      gl.render(scene, cam); raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    stop = () => { cancelAnimationFrame(raf); cv.removeEventListener('pointerdown', dn); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
      scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); faceT.dispose(); neonT.dispose(); };
  }
  el._next = () => { if (++i < items.length) play(items[i]); else { if (stop) stop(); if (gl) { gl.dispose(); gl.forceContextLoss(); } el.remove(); } };
  play(items[0]);
}

/* ---------- iskry: żarzące się drobiny w kolorach logo, zamiast (albo obok) konfetti ----------
   Lekkie z założenia: płótno w rozdzielczości 1×, bez rozmycia (shadowBlur na dużym płótnie potrafi
   zawiesić przeglądarkę), limit liczby iskier i wyłącznik, gdy klatki robią się wolne. */
const SPARKS = { list: [], cv: null, raf: 0, slow: 0, off: false };
const SPARKS_MAX = 160;
function sparks(x, y, opt = {}) {
  if (SPARKS.off || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const { power = 1, spread = Math.PI * 2, dir = -Math.PI / 2 } = opt;
  const count = Math.min(opt.count || 26, SPARKS_MAX - SPARKS.list.length);
  if (count <= 0) return;
  if (!SPARKS.cv || !SPARKS.cv.isConnected) {
    SPARKS.cv = document.createElement('canvas'); SPARKS.cv.id = 'sparks'; document.body.appendChild(SPARKS.cv);
  }
  const cv = SPARKS.cv;
  if (cv.width !== innerWidth || cv.height !== innerHeight) { cv.width = innerWidth; cv.height = innerHeight; }
  const colors = ['#ffd23f', '#ff9f1a', '#ff7a1a', '#ff6bd6', '#fff3b0'];
  for (let i = 0; i < count; i++) {
    const a = dir + (Math.random() - 0.5) * spread, v = (2 + Math.random() * 7) * power;
    SPARKS.list.push({ x, y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 0.6 + Math.random() * 0.8, r: 1.2 + Math.random() * 1.6, c: colors[i % colors.length], w: Math.random() * 6.28 });
  }
  if (SPARKS.raf) return;
  const ctx = cv.getContext('2d'); let last = performance.now(); SPARKS.slow = 0;
  const end = () => { SPARKS.raf = 0; SPARKS.list = []; ctx.clearRect(0, 0, cv.width, cv.height); cv.remove(); SPARKS.cv = null; };
  SPARKS.raf = requestAnimationFrame(function frame(now) {
    const real = now - last, dt = Math.min(0.04, real / 1000); last = now;
    // bezpiecznik: kilka wolnych klatek z rzędu = urządzenie nie wyrabia, wyłączamy iskry do końca sesji
    SPARKS.slow = real > 70 ? SPARKS.slow + 1 : 0;
    if (SPARKS.slow > 6) { SPARKS.off = true; return end(); }
    ctx.clearRect(0, 0, cv.width, cv.height); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    SPARKS.list = SPARKS.list.filter((p) => (p.life += dt) < p.max);
    for (const p of SPARKS.list) {
      p.px = p.x; p.py = p.y;
      p.vx *= 0.94; p.vy = p.vy * 0.94 - 5 * dt + 2.5 * dt * (p.life / p.max); // najpierw wybuch, potem żar unosi się w górę
      p.x += p.vx + Math.sin(now / 130 + p.w) * 0.35; p.y += p.vy;
      const f = Math.pow(1 - p.life / p.max, 1.4) * (0.75 + 0.25 * Math.sin(now / 40 + p.w));
      ctx.strokeStyle = p.c;
      ctx.globalAlpha = f * 0.22; ctx.lineWidth = p.r * 3.2; ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke(); // tania poświata
      ctx.globalAlpha = f; ctx.lineWidth = p.r; ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (SPARKS.list.length) SPARKS.raf = requestAnimationFrame(frame); else end();
  });
}
const sparksAt = (el, opt) => { if (!el) return; const r = el.getBoundingClientRect(); sparks(r.left + r.width / 2, r.top + r.height / 2, opt); };
