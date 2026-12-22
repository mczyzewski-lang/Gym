'use strict';
/* Ekran startowy: logo z płonącym płomieniem (three.js), z płaską wersją zapasową. */
const LOGO_FLAME = 'M270 30 C262 110 330 150 352 214 C366 190 364 160 356 136 C418 196 432 296 396 350 C368 392 318 412 258 412 C192 412 140 380 122 326 C104 270 128 222 160 186 C158 214 164 236 178 250 C170 196 190 150 216 116 C236 90 262 66 270 30 Z';
const LOGO_COLORS = ['#7a2bd6', '#d63384', '#ff7a1a', '#ffd23f'], LOGO_SCALES = [1, 0.74, 0.5, 0.3], LOGO_DX = [0, 6, 10, 12];
function logoLayer(i, size = 512) { // jedna warstwa płomienia na przezroczystym płótnie
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const c = cv.getContext('2d'); c.scale(size / 512, size / 512);
  c.translate(256 + LOGO_DX[i], 404); c.scale(LOGO_SCALES[i], LOGO_SCALES[i]); c.translate(-256, -404);
  c.fillStyle = LOGO_COLORS[i]; c.fill(new Path2D(LOGO_FLAME));
  return cv;
}
function logoBell(size = 512) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const c = cv.getContext('2d'); c.scale(size / 512, size / 512);
  c.translate(256, 304); c.scale(0.6, 0.6); c.rotate(-32 * Math.PI / 180); c.translate(-256, -250);
  const parts = [[150, 226, 212, 48, 14], [116, 158, 58, 184, 22], [338, 158, 58, 184, 22], [74, 194, 48, 112, 20], [390, 194, 48, 112, 20]];
  const draw = (col, dy) => { c.fillStyle = col; for (const [x, y, w, h, r] of parts) { c.beginPath(); c.roundRect(x, y + dy, w, h, r); c.fill(); } };
  draw('#5a1a7a', 14); draw('#ffffff', 0);
  return cv;
}

(async function splash() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = document.createElement('div'); el.id = 'splash';
  el.innerHTML = '<div class="splash-stage"><img src="favicon.svg" alt=""><canvas></canvas></div><p>Gym Marka</p>';
  document.body.appendChild(el);
  let done = false, stop = null;
  const close = () => { if (done) return; done = true; el.classList.add('out'); setTimeout(() => { if (stop) stop(); el.remove(); }, 450); };
  el.addEventListener('click', close);
  if (reduced) { setTimeout(close, 700); return; }
  const T = await loadThree();
  const cv = el.querySelector('canvas'), stage = el.querySelector('.splash-stage');
  let gl = null;
  if (T && !done) { try { gl = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); } catch (e) { gl = null; } }
  if (!gl) { el.classList.add('flat'); setTimeout(close, 1500); return; }
  el.classList.add('gl');
  const W = stage.clientWidth, H = stage.clientHeight;
  gl.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); gl.setSize(W, H, false);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, W / H, 0.1, 50); cam.position.z = 8;
  const BASE = (0.5 - 404 / 512) * 4; // podstawa płomienia w układzie płaszczyzny 4×4
  const tex = (c) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
  const vert = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  // im wyżej, tym mocniej płomień faluje i „liże” na boki
  const frag = `uniform sampler2D map; uniform float t; uniform float amp; uniform float ph; varying vec2 vUv;
    void main(){ float h = smoothstep(0.22, 1.0, vUv.y);
      vec2 u = vUv; u.x += (sin(vUv.y * 9.0 - t * 5.0 + ph) * 0.035 + sin(vUv.y * 23.0 - t * 9.0 + ph * 2.0) * 0.012) * h * amp;
      u.y -= (sin(t * 7.0 + ph) * 0.02 + sin(t * 13.0 + ph * 3.0) * 0.01) * h * amp;
      gl_FragColor = texture2D(map, u); }`;
  const group = new T.Group(); scene.add(group);
  const layers = LOGO_COLORS.map((_, i) => {
    const m = new T.ShaderMaterial({ uniforms: { map: { value: new T.CanvasTexture(logoLayer(i)) }, t: { value: 0 }, amp: { value: 0.7 + i * 0.35 }, ph: { value: i * 1.7 } }, vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false });
    const g = new T.PlaneGeometry(4, 4); g.translate(0, -BASE, 0);
    const mesh = new T.Mesh(g, m); mesh.position.set(0, BASE, i * 0.16); mesh.scale.setScalar(0.001); group.add(mesh);
    return mesh;
  });
  const bell = new T.Mesh(new T.PlaneGeometry(4, 4), new T.MeshBasicMaterial({ map: tex(logoBell()), transparent: true, depthWrite: false, opacity: 0 }));
  bell.position.z = 0.8; group.add(bell);
  const glowC = document.createElement('canvas'); glowC.width = glowC.height = 128;
  const gc = glowC.getContext('2d'), gr = gc.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,122,26,.55)'); gr.addColorStop(0.45, 'rgba(214,51,132,.16)'); gr.addColorStop(0.85, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); gc.fillStyle = gr; gc.fillRect(0, 0, 128, 128);
  const glow = new T.Mesh(new T.PlaneGeometry(4.7, 4.7), new T.MeshBasicMaterial({ map: tex(glowC), transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0 }));
  glow.position.set(0, -0.2, -0.5); group.add(glow);
  // iskry lecące w górę
  const N = 70, pos = new Float32Array(N * 3), seed = Array.from({ length: N }, () => [Math.random(), Math.random(), Math.random(), Math.random()]);
  const col = new Float32Array(N * 3); seed.forEach((s, n) => new T.Color(LOGO_COLORS[2 + (n % 2)]).toArray(col, n * 3));
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3)); pg.setAttribute('color', new T.BufferAttribute(col, 3));
  const pm = new T.PointsMaterial({ size: 0.07, vertexColors: true, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false });
  group.add(new T.Points(pg, pm));
  group.scale.setScalar(0.92); group.position.y = 0.15;
  const back = (v) => { v = Math.min(1, Math.max(0, v)); const c = 1.9; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };
  const t0 = performance.now(); let raf = 0;
  function frame(now) {
    const t = (now - t0) / 1000;
    layers.forEach((m, i) => { m.material.uniforms.t.value = t; const s = back((t - 0.1 - i * 0.14) / 0.55); m.scale.set(Math.max(0.001, s), Math.max(0.001, s * (1 + 0.03 * Math.sin(t * 8 + i))), 1); });
    const b = back((t - 0.75) / 0.45); bell.material.opacity = Math.min(1, Math.max(0, (t - 0.75) / 0.25)); bell.scale.setScalar(Math.max(0.001, 0.6 + 0.4 * b));
    glow.material.opacity = Math.min(1, t / 0.8) * (0.85 + 0.15 * Math.sin(t * 11));
    pm.opacity = Math.min(1, Math.max(0, (t - 0.4) / 0.4));
    for (let n = 0; n < N; n++) { const s = seed[n], life = ((t * (0.35 + s[2] * 0.5) + s[3]) % 1);
      pos[n * 3] = (s[0] - 0.5) * 2.2 * (1 - life * 0.5) + Math.sin(t * 3 + s[1] * 9) * 0.12; pos[n * 3 + 1] = -0.9 + life * 3.6; pos[n * 3 + 2] = s[1] * 0.9; }
    pg.attributes.position.needsUpdate = true;
    group.rotation.y = Math.sin(t * 1.3) * 0.22 * Math.min(1, t); group.rotation.x = Math.sin(t * 0.9) * 0.06;
    gl.render(scene, cam);
    if (t > 2.6) close();
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  stop = () => { cancelAnimationFrame(raf); scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map) o.material.map.dispose(); }); gl.dispose(); gl.forceContextLoss(); };
})();
