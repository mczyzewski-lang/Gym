'use strict';
/* Sceny 3D na ekranie „ćwiczenie zaliczone”: prawdziwe bryły z odbiciami zamiast płaskich ikon. */
const PARTY_SCENES = {
  dumbbell(T, M) {
    const g = new T.Group(), cyl = (r, h, m, x) => { const c = new T.Mesh(new T.CylinderGeometry(r, r, h, 48), m); c.rotation.z = Math.PI / 2; c.position.x = x; g.add(c); return c; };
    cyl(0.11, 1.5, M.chrome, 0);
    for (const s of [-1, 1]) {
      cyl(0.66, 0.24, M.rubber, s * 0.8); cyl(0.52, 0.2, M.rubber, s * 1.03); cyl(0.17, 0.1, M.chrome, s * 1.18);
      for (const [x, r] of [[0.8, 0.66], [1.03, 0.52]]) { const t = new T.Mesh(new T.TorusGeometry(r, 0.03, 12, 64), M.orange); t.rotation.y = Math.PI / 2; t.position.x = s * x; g.add(t); }
      const hub = cyl(0.3, 0.26, M.purple, s * 0.8); hub.scale.set(1, 1, 1);
    }
    return { obj: g, tick: (t) => { g.rotation.set(0.25, t * 1.3, 0.45 + Math.sin(t * 2.4) * 0.18); } };
  },
  kettlebell(T, M) {
    const g = new T.Group();
    const body = new T.Mesh(new T.SphereGeometry(0.82, 48, 32), M.purple); body.scale.y = 0.9; body.position.y = -0.3; g.add(body);
    const base = new T.Mesh(new T.CylinderGeometry(0.5, 0.56, 0.14, 48), M.purple); base.position.y = -1.0; g.add(base);
    const handle = new T.Mesh(new T.TorusGeometry(0.44, 0.115, 20, 64), M.chrome); handle.position.y = 0.52; handle.scale.y = 1.1; g.add(handle);
    for (const z of [1, -1]) { const ring = new T.Mesh(new T.TorusGeometry(0.33, 0.035, 12, 48), M.gold); ring.position.set(0, -0.3, z * 0.745); g.add(ring);
      const dot = new T.Mesh(new T.CircleGeometry(0.3, 40), M.orange); dot.position.set(0, -0.3, z * 0.762); if (z < 0) dot.rotation.y = Math.PI; g.add(dot); }
    return { obj: g, tick: (t) => { g.rotation.set(0.12, t * 1.2, Math.sin(t * 2) * 0.12); } };
  },
  trophy(T, M) {
    const g = new T.Group();
    const pts = [[0, -1.05], [0.58, -1.05], [0.58, -0.92], [0.2, -0.84], [0.1, -0.35], [0.15, -0.24], [0.6, 0.25], [0.74, 1.0], [0.67, 1.0], [0.55, 0.32], [0, -0.12]].map(([x, y]) => new T.Vector2(x, y));
    g.add(new T.Mesh(new T.LatheGeometry(pts, 64), M.gold));
    for (const s of [-1, 1]) { const h = new T.Mesh(new T.TorusGeometry(0.3, 0.06, 14, 40, Math.PI * 1.15), M.gold); h.position.set(s * 0.72, 0.58, 0); h.rotation.z = s > 0 ? -Math.PI * 0.62 : Math.PI * 0.47 + Math.PI; if (s < 0) h.rotation.z = Math.PI * 0.47; g.add(h); }
    const band = new T.Mesh(new T.TorusGeometry(0.59, 0.03, 10, 64), M.purple); band.rotation.x = Math.PI / 2; band.position.y = -0.98; g.add(band);
    return { obj: g, tick: (t) => { g.rotation.set(0.14, t * 1.3, 0); } };
  },
  star(T, M) {
    const sh = new T.Shape();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.45 : 1; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, -Math.sin(a) * r); }
    const geo = new T.ExtrudeGeometry(sh, { depth: 0.26, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.09, bevelSegments: 5 }); geo.center();
    const m = new T.Mesh(geo, M.gold);
    return { obj: m, tick: (t) => { m.rotation.set(Math.sin(t * 1.3) * 0.2, t * 1.6, 0); } };
  },
  bolt(T, M) {
    const sh = new T.Shape(); [[0.2, 1.1], [-0.6, -0.12], [-0.08, -0.12], [-0.3, -1.1], [0.6, 0.22], [0.08, 0.22], [0.42, 1.1]].forEach(([x, y], i) => sh[i ? 'lineTo' : 'moveTo'](x, y));
    const geo = new T.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.07, bevelSegments: 4 }); geo.center();
    const m = new T.Mesh(geo, M.orange);
    return { obj: m, tick: (t) => { m.rotation.set(0, t * 1.7, Math.sin(t * 3) * 0.08); } };
  },
  flame(T) { // płomień z logo: cztery falujące warstwy na różnych głębokościach
    const g = new T.Group(), BASE = (0.5 - 404 / 512) * 4;
    const vert = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
    const frag = `uniform sampler2D map; uniform float t; uniform float amp; uniform float ph; varying vec2 vUv;
      void main(){ float h = smoothstep(0.22, 1.0, vUv.y); vec2 u = vUv;
        u.x += (sin(vUv.y * 9.0 - t * 5.0 + ph) * 0.035 + sin(vUv.y * 23.0 - t * 9.0 + ph * 2.0) * 0.012) * h * amp;
        u.y -= (sin(t * 7.0 + ph) * 0.02 + sin(t * 13.0 + ph * 3.0) * 0.01) * h * amp; gl_FragColor = texture2D(map, u); }`;
    const layers = LOGO_COLORS.map((_, i) => { const m = new T.ShaderMaterial({ uniforms: { map: { value: new T.CanvasTexture(logoLayer(i)) }, t: { value: 0 }, amp: { value: 0.8 + i * 0.4 }, ph: { value: i * 1.7 } }, vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false });
      const mesh = new T.Mesh(new T.PlaneGeometry(4, 4), m); mesh.position.z = i * 0.2; g.add(mesh); return mesh; });
    g.scale.setScalar(0.74); g.position.y = -BASE * 0.2;
    return { obj: g, flat: true, tick: (t) => { layers.forEach((l) => { l.material.uniforms.t.value = t; }); g.rotation.y = Math.sin(t * 1.4) * 0.35; } };
  },
};

// Rysuje losową scenę w podanym kontenerze; bez WebGL zostaje to, co było w nim wcześniej.
async function partyScene(box) {
  const T = await loadThree();
  if (!T || !box.isConnected) return;
  const cv = document.createElement('canvas');
  let gl; try { gl = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); } catch (e) { return; }
  box.innerHTML = ''; box.appendChild(cv); box.classList.add('gl');
  const W = box.clientWidth, H = box.clientHeight;
  gl.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1)); gl.setSize(W, H, false);
  gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, W / H, 0.1, 50); cam.position.set(0, 0.1, 6.6);
  // małe „studio” z kolorowymi lampami: z niego biorą się odbicia na metalu
  const studio = new T.Scene(); studio.background = new T.Color(0x070a0c);
  const lampAt = (hex, k, x, y, z, s) => { const m = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshBasicMaterial({ color: new T.Color(hex).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m); };
  lampAt(0xffffff, 9, 0, 6, 3, 6); lampAt(0xff8a2a, 7, -6, 1, 2, 4); lampAt(0xb56bff, 7, 6, 0, 2, 4); lampAt(0xff6bd6, 4, 0, -5, 3, 4); lampAt(0xffffff, 6, 0, 1.5, 7, 4); lampAt(0xfff1c2, 5, 3, 4, 5, 3);
  const pmrem = new T.PMREMGenerator(gl), env = pmrem.fromScene(studio, 0.05).texture; scene.environment = env;
  const key = new T.DirectionalLight(0xffffff, 1.6); key.position.set(-2, 4, 5); scene.add(key);
  const std = (color, metalness, roughness) => new T.MeshStandardMaterial({ color, metalness, roughness });
  const M = { chrome: std(0xe8eef2, 1, 0.16), rubber: std(0x14191c, 0.3, 0.5), gold: std(0xffc93a, 1, 0.26), purple: std(0x8a35ea, 0.55, 0.22), orange: std(0xff8a1f, 0.6, 0.25) };
  const names = Object.keys(PARTY_SCENES), it = PARTY_SCENES[names[Math.floor(Math.random() * names.length)]](T, M);
  const holder = new T.Group(); holder.add(it.obj); scene.add(holder);
  // miękka poświata za bryłą
  const gc = document.createElement('canvas'); gc.width = gc.height = 128; const c2 = gc.getContext('2d'), gr = c2.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,138,42,.5)'); gr.addColorStop(0.5, 'rgba(181,107,255,.16)'); gr.addColorStop(0.9, 'rgba(0,0,0,0)'); c2.fillStyle = gr; c2.fillRect(0, 0, 128, 128);
  const glow = new T.Mesh(new T.PlaneGeometry(5.2, 5.2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(gc), transparent: true, blending: T.AdditiveBlending, depthWrite: false })); glow.position.z = -1.2; scene.add(glow);
  const back = (v) => { v = Math.min(1, Math.max(0, v)); const k = 2.2; return 1 + (k + 1) * Math.pow(v - 1, 3) + k * Math.pow(v - 1, 2); };
  const t0 = performance.now();
  (function frame(now) {
    if (!cv.isConnected) { scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); env.dispose(); pmrem.dispose(); gl.dispose(); gl.forceContextLoss(); return; }
    const t = (now - t0) / 1000;
    it.tick(t); holder.scale.setScalar(Math.max(0.001, back(t / 0.6))); holder.position.y = Math.sin(t * 2.2) * 0.07;
    glow.material.opacity = 0.8 + 0.2 * Math.sin(t * 5);
    gl.render(scene, cam); requestAnimationFrame(frame);
  })(t0);
}
