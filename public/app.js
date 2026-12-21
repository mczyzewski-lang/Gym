'use strict';

/* ---------- Plan treningowy ---------- */
const E = (id, name, sets, min, max, opt) => Object.assign({ id, name, sets, min, max }, opt);
const DAYS = [
  { id: 'goraA', dow: 1, name: 'Góra A', type: 'strength', color: 'green', blocks: [
    { rest: 150, restLabel: '2–3 min', ex: [E('pullup-over', 'Podciąganie nachwytem', 3, 4, 8, { bw: true })] },
    { rest: 150, restLabel: '2–3 min', ex: [E('incline-db', 'Hantle na ławce skośnej', 4, 8, 12)] },
    { rest: 120, restLabel: '2 min', ex: [E('seated-row', 'Wiosłowanie siedząc na wyciągu', 3, 8, 12)] },
    { rest: 120, restLabel: '2 min', ex: [E('ohp-machine', 'Wyciskanie nad głowę na maszynie', 3, 8, 12)] },
    { rest: 90, restLabel: '90 s', ex: [E('lateral-db', 'Unoszenie hantli bokiem', 3, 12, 20), E('incline-curl', 'Biceps na ławce skośnej', 3, 10, 15)] },
    { rest: 75, restLabel: '75 s', ex: [E('triceps-rope', 'Triceps na wyciągu z liną', 2, 10, 15)] },
  ] },
  { id: 'interwaly', dow: 2, name: 'Interwały', type: 'intervals', color: 'teal', meta: 'Bieżnia · 25–33 min' },
  { id: 'goraB', dow: 3, name: 'Góra B', type: 'strength', color: 'orange', blocks: [
    { rest: 150, restLabel: '2–3 min', ex: [E('pullup-neutral', 'Podciąganie chwytem neutralnym', 3, 4, 8, { bw: true })] },
    { rest: 150, restLabel: '2–3 min', ex: [E('bench', 'Sztanga na ławce płaskiej', 4, 6, 10)] },
    { rest: 120, restLabel: '2 min', ex: [E('chest-row', 'Wiosłowanie z podparciem klatki', 3, 8, 12)] },
    { rest: 120, restLabel: '2 min', ex: [E('dips', 'Dipy na poręczach', 2, 8, 12, { bw: true }), E('hammer-curl', 'Uginanie młotkowe z hantlami', 2, 10, 15)] },
    { rest: 90, restLabel: '90 s', ex: [E('reverse-fly', 'Odwrotne rozpiętki na maszynie', 3, 12, 20), E('triceps-oh', 'Triceps nad głową na wyciągu', 3, 10, 15)] },
    { rest: 75, restLabel: '75 s', ex: [E('lateral-cable', 'Wznosy bokiem na lince (na stronę)', 3, 12, 20)] },
  ] },
  { id: 'cardio', dow: 4, name: 'Cardio', type: 'cardio', color: 'teal', meta: '50 min' },
  { id: 'nogi', dow: 5, name: 'Nogi i brzuch', type: 'strength', color: 'blue', blocks: [
    { rest: 150, restLabel: '2–3 min', ex: [E('leg-press', 'Wypychanie na suwnicy', 4, 8, 12)] },
    { rest: 120, restLabel: '2 min', ex: [E('hip-thrust', 'Hip thrust na maszynie', 3, 8, 12)] },
    { rest: 90, restLabel: '90 s', ex: [E('leg-curl', 'Uginanie nóg siedząc', 4, 10, 15), E('calf-raise', 'Wspięcia na palce stojąc', 4, 12, 20)] },
    { rest: 90, restLabel: '90 s', ex: [E('leg-ext', 'Prostowanie nóg na maszynie', 3, 10, 15), E('dead-bug', 'Dead bug na plecach', 3, 10, 10, { bw: true, per: ' / str.' })] },
    { rest: 75, restLabel: '75 s', ex: [E('cable-crunch', 'Spięcia brzucha na wyciągu', 3, 10, 15)] },
  ] },
];
const DOW = ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'];
const DOW_FULL = ['Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota', 'Niedziela'];
const GOAL_EX = 'pullup-over';
const GOAL_REPS = 12;

const dayById = (id) => DAYS.find((d) => d.id === id);
const allEx = (day) => day.blocks.flatMap((b) => b.ex);
const EX_BY_ID = {};
DAYS.filter((d) => d.blocks).forEach((d) => allEx(d).forEach((e) => { EX_BY_ID[e.id] = Object.assign({ day: d }, e); }));
const target = (e) => `${e.sets} × ${e.min === e.max ? e.min : e.min + '–' + e.max}${e.per || ''}`;
const repRange = (e) => (e.min === e.max ? e.min : e.min + '–' + e.max) + (e.per || '') + ' powt.';

/* ---------- Stan i zapis ---------- */
const KEY = 'gym.v1';
const TOKEN_KEY = 'gym.token';
let state = loadState();
const ui = { view: 'plan', tab: 'plan', sel: null, exId: null, tip: null, rounds: 6, histAll: false };
let draft = null; // { key, w, r } — wartości wpisywane dla bieżącej serii

function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Array.isArray(s.sessions)) return s;
  } catch {}
  return { v: 1, sessions: [], active: null, itv: null, updatedAt: 0 };
}
function save() {
  state.updatedAt = Date.now();
  localStorage.setItem(KEY, JSON.stringify(state));
  scheduleSync();
}

/* ---------- Pomocnicze ---------- */
const $ = (sel) => document.querySelector(sel);
const pad = (n) => String(n).padStart(2, '0');
const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => isoDate(new Date());
const fmtNum = (n) => String(Math.round(n * 100) / 100).replace('.', ',');
const parseNum = (s) => { const n = parseFloat(String(s).replace(',', '.')); return isFinite(n) && n > 0 ? n : 0; };
const fmtDate = (iso) => { const [, m, d] = iso.split('-'); return `${d}.${m}`; };
const fmtClock = (sec) => { sec = Math.max(0, Math.ceil(sec)); return `${Math.floor(sec / 60)}:${pad(sec % 60)}`; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function weekDates(ref = new Date()) {
  const d = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => { const x = new Date(d); x.setDate(d.getDate() + i); return x; });
}
function fmtSet(s, e) {
  if (s.w > 0) return `${e && e.bw ? '+' : ''}${fmtNum(s.w)} kg × ${s.r}`;
  return `${s.r} powt.`;
}
const fmtSetShort = (s) => (s.w > 0 ? `${fmtNum(s.w)}×${s.r}` : `${s.r}`);
const score = (s) => (s.w > 0 ? s.w * (1 + s.r / 30) : s.r);
const bestSet = (sets) => sets.reduce((a, b) => (score(b) > score(a) ? b : a));

function history(exId) { // najstarsze -> najnowsze
  return state.sessions
    .filter((s) => s.sets && s.sets[exId] && s.sets[exId].length)
    .sort((a, b) => a.start - b.start)
    .map((s) => ({ date: s.date, sets: s.sets[exId] }));
}
const lastOf = (exId) => history(exId).pop();

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------- Dźwięk, wibracja, ekran ---------- */
let audio;
function unlockAudio() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
  } catch {}
}
function beep(times = 2, freq = 880) {
  if (navigator.vibrate) navigator.vibrate(times > 1 ? [200, 100, 200] : 150);
  if (!audio) return;
  for (let i = 0; i < times; i++) {
    const o = audio.createOscillator(), g = audio.createGain();
    const t = audio.currentTime + i * 0.28;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.4, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g).connect(audio.destination);
    o.start(t); o.stop(t + 0.25);
  }
}
let wakeLock = null;
async function keepAwake(on) {
  try {
    if (on && !wakeLock && navigator.wakeLock && document.visibilityState === 'visible') {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch {}
}

/* ---------- Logika treningu siłowego ---------- */
function steps(day) {
  const out = [];
  for (const b of day.blocks) {
    const n = Math.max(...b.ex.map((e) => e.sets));
    for (let i = 0; i < n; i++) {
      b.ex.forEach((e, k) => {
        if (i < e.sets) out.push({ ex: e, rest: k === b.ex.length - 1 ? b.rest : 0, letter: b.ex.length > 1 ? 'AB'[k] : '' });
      });
    }
  }
  return out;
}
const doneCount = (a, exId) => (a.sets[exId] || []).length;
// Krok jest "otwarty", jeśli jego ćwiczenie ma jeszcze serie do zrobienia.
function nextOpen(a, st, from) {
  const seen = {};
  // policz, ile kroków danego ćwiczenia minęło przed "from", żeby nie wracać do zrobionych
  for (let k = 1; k <= st.length; k++) {
    const i = (from + k) % st.length;
    const id = st[i].ex.id;
    if (seen[id]) continue;
    seen[id] = true;
    if (doneCount(a, id) < st[i].ex.sets) return i;
  }
  return -1;
}
function startWorkout(dayId) {
  if (state.active && !confirm('Masz niedokończony trening. Zacząć nowy i porzucić tamten?')) return;
  const day = dayById(dayId);
  state.active = { id: Date.now().toString(36), dayId, date: today(), start: Date.now(), sets: {}, cur: 0, edit: null, restEnd: 0, restTotal: 0, restDone: false };
  allEx(day).forEach((e) => { state.active.sets[e.id] = []; });
  draft = null;
  save();
  go('workout');
}
function currentTarget(a) {
  const st = steps(dayById(a.dayId));
  if (a.edit) return { ex: EX_BY_ID[a.edit.ex], set: a.edit.set, editing: true, letter: (st.find((s) => s.ex.id === a.edit.ex) || {}).letter };
  const s = st[a.cur];
  if (doneCount(a, s.ex.id) >= s.ex.sets) {
    const n = nextOpen(a, st, a.cur);
    if (n === -1) return null;
    a.cur = n;
    return currentTarget(a);
  }
  return { ex: s.ex, set: doneCount(a, s.ex.id), letter: s.letter, rest: s.rest };
}
function ensureDraft(a, t) {
  const key = `${t.ex.id}:${t.set}:${t.editing ? 'e' : 'n'}`;
  if (draft && draft.key === key) return;
  const mine = a.sets[t.ex.id] || [];
  let w = 0, r = t.ex.min;
  if (t.editing) ({ w, r } = mine[t.set]);
  else {
    const last = lastOf(t.ex.id);
    const ref = last ? last.sets[Math.min(t.set, last.sets.length - 1)] : null;
    if (ref) ({ w, r } = ref);
    if (mine.length) w = mine[mine.length - 1].w; // w tym treningu trzymaj ciężar z poprzedniej serii
  }
  draft = { key, w, r };
}
function completeSet() {
  const a = state.active;
  const t = currentTarget(a);
  if (!t) return;
  readDraftInputs();
  const w = draft.w, r = Math.round(draft.r);
  if (!(r > 0)) return toast('Podaj liczbę powtórzeń');
  if (t.editing) {
    Object.assign(a.sets[t.ex.id][t.set], { w, r });
    a.edit = null;
  } else {
    a.sets[t.ex.id].push({ w, r, t: Date.now() });
    const st = steps(dayById(a.dayId));
    const n = nextOpen(a, st, a.cur);
    if (t.rest && n !== -1) { a.restEnd = Date.now() + t.rest * 1000; a.restTotal = t.rest; a.restDone = false; }
    else { a.restEnd = 0; }
    if (n !== -1) a.cur = n;
  }
  draft = null;
  save();
  render();
  window.scrollTo(0, 0);
}
function finishWorkout() {
  const a = state.active;
  const day = dayById(a.dayId);
  const total = allEx(day).reduce((n, e) => n + e.sets, 0);
  const done = allEx(day).reduce((n, e) => n + doneCount(a, e.id), 0);
  if (done === 0) {
    if (!confirm('Nie zapisano żadnej serii. Porzucić trening?')) return;
  } else {
    if (done < total && !confirm(`Zrobione ${done} z ${total} serii. Zakończyć trening?`)) return;
    state.sessions.push({ id: a.id, dayId: a.dayId, date: a.date, start: a.start, end: Date.now(), sets: a.sets });
    toast('Trening zapisany');
  }
  state.active = null;
  draft = null;
  save();
  go('plan');
}

/* ---------- Interwały ---------- */
function phases(rounds) {
  const p = [{ label: 'Rozgrzewka', hint: 'Marsz i lekki trucht, 6–8 km/h', sec: 480 }];
  for (let i = 1; i <= rounds; i++) {
    p.push({ label: `Bieg ${i} / ${rounds}`, hint: 'Szybko, ale z zapasem', sec: 30, fast: true });
    p.push({ label: `Marsz ${i} / ${rounds}`, hint: '6 km/h', sec: 90 });
  }
  p.push({ label: 'Schłodzenie', hint: 'Spokojny marsz', sec: 300 });
  return p;
}
const itvElapsed = (it) => it.base + (it.startedAt ? (Date.now() - it.startedAt) / 1000 : 0);
function itvNow(it) {
  const ps = phases(it.rounds);
  let t = itvElapsed(it);
  for (let i = 0; i < ps.length; i++) {
    if (t < ps[i].sec) return { i, phase: ps[i], left: ps[i].sec - t, next: ps[i + 1], total: ps.reduce((s, p) => s + p.sec, 0) };
    t -= ps[i].sec;
  }
  return null;
}
function logCardio(dayId, cardio) {
  state.sessions.push({ id: Date.now().toString(36), dayId, date: today(), start: Date.now(), end: Date.now(), cardio });
  save();
  toast('Zapisane');
}

/* ---------- Nawigacja i render ---------- */
function go(view) {
  ui.view = view;
  if (view === 'plan' || view === 'progress') ui.tab = view;
  ui.tip = null;
  render();
  window.scrollTo(0, 0);
}
function render() {
  const full = ui.view === 'workout' || ui.view === 'interval';
  document.body.classList.toggle('fullscreen', full);
  keepAwake(full);
  document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === ui.tab));
  const views = { plan: viewPlan, workout: viewWorkout, interval: viewInterval, progress: viewProgress, exercise: viewExercise, settings: viewSettings };
  $('#view').innerHTML = views[ui.view]();
  tick();
}

function weekDone(dayId, dates) {
  const from = isoDate(dates[0]), to = isoDate(dates[6]);
  return state.sessions.some((s) => s.dayId === dayId && s.date >= from && s.date <= to);
}

function viewPlan() {
  const dates = weekDates();
  const todayIdx = (new Date().getDay() + 6) % 7;
  if (ui.sel == null) ui.sel = todayIdx;
  const day = DAYS.find((d) => d.dow === ui.sel + 1);

  const strip = dates.map((d, i) => {
    const pd = DAYS.find((x) => x.dow === i + 1);
    const done = pd && weekDone(pd.id, dates);
    const mark = pd ? `<span class="m ${done ? 'done' : 'plan'}" data-color="${pd.color}">${done ? '✓' : ''}</span>` : '<span class="m"></span>';
    return `<button data-action="sel" data-i="${i}" class="${i === todayIdx ? 'today' : ''} ${i === ui.sel ? 'sel' : ''}" aria-label="${DOW_FULL[i]}${done ? ', zrobione' : ''}">
      <span class="d">${DOW[i]}</span><span class="n">${d.getDate()}</span>${mark}</button>`;
  }).join('');

  let body;
  if (!day) {
    body = `<div class="card"><p class="eyebrow">${DOW_FULL[ui.sel]}</p><h2 style="color:var(--text);margin:4px 0 6px">Dzień wolny</h2>
      <p class="muted">Regeneracja. Jeśli chcesz nadrobić trening, wybierz jego dzień powyżej i zacznij go dziś.</p></div>`;
  } else if (day.type === 'strength') body = planStrength(day, dates);
  else body = planCardio(day, dates);

  const a = state.active;
  const resume = a ? `<button class="banner" data-color="${dayById(a.dayId).color}" data-action="resume"><span>Trening w toku: ${dayById(a.dayId).name}</span><span>Wróć ›</span></button>` : '';
  const itv = state.itv ? `<button class="banner" data-color="teal" data-action="open-interval"><span>Interwały w toku</span><span>Wróć ›</span></button>` : '';

  return `<div class="top"><h1>Trening</h1><button class="icon-btn" data-action="settings" aria-label="Ustawienia">⚙</button></div>
    ${resume}${itv}<div class="week">${strip}</div>${body}
    <details class="card"><summary>Superserie A → B</summary>
      <p>Bez przerwy między ćwiczeniami A i B. Odpocznij po B. Powtórz parę tyle razy, ile jest serii. Solo odpoczywaj po każdej serii.</p></details>
    <details class="card"><summary>Powrót i progresja</summary>
      <p>Siła, tyg. 1–2: po 2 serie, z zapasem 3 powtórzeń. Potem stopniowo dojdź do serii z tabeli, zostawiając 1–2 powtórzenia w zapasie.</p>
      <p>Gdy osiągniesz górny zakres w każdej serii, dołóż mały ciężar.</p>
      <p>Na drążku po 3 × 8 wydłużaj pierwszą serię do 12 powtórzeń.</p></details>`;
}

function planStrength(day, dates) {
  const rows = day.blocks.map((b) => {
    const pair = b.ex.length > 1;
    const inner = b.ex.map((e, k) => {
      const last = lastOf(e.id);
      const lastTxt = last ? `Ostatnio ${fmtDate(last.date)}: ${last.sets.map(fmtSetShort).join(' · ')}` : 'Brak zapisów';
      return `<div class="ex">${pair ? `<span class="badge">${'AB'[k]}</span>` : '<span class="dot">•</span>'}
        <span class="name">${e.name}<small>${lastTxt}</small></span>
        <span class="target">${target(e)}</span>
        <span class="rest">${!pair || k === 1 ? b.restLabel : ''}</span></div>`;
    }).join('');
    return pair ? `<div class="pair">${inner}</div>` : inner;
  }).join('');
  const done = weekDone(day.id, dates);
  const isActive = state.active && state.active.dayId === day.id;
  return `<div class="card" data-color="${day.color}">
    <div class="row spread"><h2>${day.name}</h2><span class="eyebrow">${DOW_FULL[day.dow - 1]}${done ? ' · zrobione ✓' : ''}</span></div>
    <div class="ex-list">${rows}</div>
    <button class="btn" data-action="${isActive ? 'resume' : 'start'}" data-day="${day.id}">${isActive ? 'Wróć do treningu' : done ? 'Zrób jeszcze raz' : 'Zacznij trening'}</button>
  </div>`;
}

function planCardio(day, dates) {
  const done = weekDone(day.id, dates);
  const head = `<div class="row spread"><h2>${day.name}</h2><span class="eyebrow">${day.meta}${done ? ' · zrobione ✓' : ''}</span></div>`;
  if (day.type === 'intervals') {
    const mins = Math.round(phases(ui.rounds).reduce((s, p) => s + p.sec, 0) / 60);
    return `<div class="card tint stack" data-color="${day.color}">${head}
      <p>Rozgrzewka 8 min: marsz i lekki trucht, 6–8 km/h.</p>
      <p><b style="color:var(--acc)">30 s szybkiego biegu + 90 s marszu (6 km/h)</b></p>
      <p class="muted">Na start spróbuj 11–12 km/h lub wolniej. Biegnij z zapasem. Na koniec 5 min marszu. Zacznij od 6 rund, potem 8 i 10.</p>
      <div><p class="eyebrow" style="margin-bottom:6px">Liczba rund</p>
      <div class="seg">${[6, 8, 10].map((n) => `<button data-action="rounds" data-n="${n}" class="${ui.rounds === n ? 'on' : ''}">${n}</button>`).join('')}</div></div>
      <button class="btn" data-action="start-interval">Start stopera · ${mins} min</button>
      <button class="btn ghost" data-action="log-intervals">Zrobione bez stopera</button></div>`;
  }
  return `<div class="card tint stack" data-color="${day.color}">${head}
    <p>50 min spokojnie na rowerze, w marszu lub w lekkim biegu.</p>
    <p class="muted">Utrzymuj tempo, w którym możesz mówić pełnymi zdaniami.</p>
    <div class="field"><label class="eyebrow" for="cardio-min">Czas (min)</label>
    <input id="cardio-min" class="set-input" inputmode="numeric" value="50"></div>
    <button class="btn" data-action="log-cardio">Zapisz cardio</button></div>`;
}

function viewWorkout() {
  const a = state.active;
  if (!a) { ui.view = 'plan'; return viewPlan(); }
  const day = dayById(a.dayId);
  const t = currentTarget(a);

  let rest = '';
  if (a.restEnd && t && !t.editing) {
    rest = `<div class="restbar" id="rest"><div class="row spread">
      <div><p class="eyebrow" id="rest-label" style="color:inherit">Przerwa</p><div class="time" id="rest-time"></div></div>
      <div class="row"><button class="chip" data-action="rest-add" data-s="30">+30 s</button><button class="chip" data-action="rest-skip">Pomiń</button></div>
      </div><i class="fill" id="rest-fill"></i></div>`;
  }

  let now;
  if (!t) {
    now = `<div class="card now"><h2>Wszystkie serie zrobione</h2><p class="muted" style="margin-top:6px">Dobra robota. Zapisz trening.</p>
      <button class="btn" data-action="finish">Zakończ i zapisz</button></div>`;
  } else {
    ensureDraft(a, t);
    const e = t.ex;
    const last = lastOf(e.id);
    now = `<div class="card now">
      <div class="row">${t.letter ? `<span class="badge">${t.letter}</span>` : ''}<h2>${e.name}</h2></div>
      <p class="setno">${t.editing ? 'Poprawka: seria' : 'Seria'} ${t.set + 1} z ${e.sets} · cel ${repRange(e)}</p>
      <p class="muted small">${last ? `Ostatnio ${fmtDate(last.date)}: ${last.sets.map(fmtSetShort).join(' · ')}` : 'Pierwszy raz — zacznij ostrożnie.'}</p>
      <div class="field"><label class="eyebrow" for="in-w">${e.bw ? 'Dodatkowe obciążenie (kg)' : 'Obciążenie (kg)'}</label>
        <div class="stepper"><button data-action="step" data-f="w" data-d="-2.5">−2,5</button><button data-action="step" data-f="w" data-d="-1">−1</button>
        <input id="in-w" inputmode="decimal" autocomplete="off" value="${fmtNum(draft.w)}">
        <button data-action="step" data-f="w" data-d="1">+1</button><button data-action="step" data-f="w" data-d="2.5">+2,5</button></div></div>
      <div class="field"><label class="eyebrow" for="in-r">Powtórzenia</label>
        <div class="stepper"><button data-action="step" data-f="r" data-d="-1">−1</button>
        <input id="in-r" inputmode="numeric" autocomplete="off" value="${draft.r}">
        <button data-action="step" data-f="r" data-d="1">+1</button></div></div>
      <button class="btn" data-action="done">${t.editing ? 'Zapisz poprawkę' : 'Seria zrobiona ✓'}</button>
      ${t.editing ? '<button class="btn danger" data-action="del-set">Usuń tę serię</button><button class="btn ghost" data-action="cancel-edit">Anuluj</button>' : ''}
    </div>`;
  }

  const list = day.blocks.map((b) => {
    const pair = b.ex.length > 1;
    const inner = b.ex.map((e, k) => {
      const sets = a.sets[e.id] || [];
      const chips = Array.from({ length: Math.max(e.sets, sets.length) }, (_, i) => sets[i]
        ? `<button data-action="edit-set" data-ex="${e.id}" data-i="${i}" aria-label="Popraw serię ${i + 1}">${fmtSetShort(sets[i])}</button>`
        : `<span class="todo">${i + 1}</span>`).join('');
      const cur = t && t.ex.id === e.id;
      return `<div class="ex ${cur ? 'cur' : ''}" data-action="jump" data-ex="${e.id}" role="button">
        ${pair ? `<span class="badge">${'AB'[k]}</span>` : '<span class="dot">•</span>'}
        <span class="name">${e.name}<div class="chips">${chips}</div></span></div>`;
    }).join('');
    return pair ? `<div class="pair">${inner}</div>` : inner;
  }).join('');

  return `<div data-color="${day.color}">
    <div class="top"><button class="icon-btn" data-action="tab" data-tab="plan" aria-label="Wróć do planu">‹</button>
      <h1>${day.name}</h1><span class="sub" id="elapsed"></span>
      <button class="btn ghost slim" data-action="finish">Zakończ</button></div>
    ${rest}${now}
    <div class="card"><p class="eyebrow">Przebieg · dotknij ćwiczenia, aby je zrobić teraz</p><div class="prog" style="margin-top:8px">${list}</div></div>
  </div>`;
}

function viewInterval() {
  const it = state.itv;
  if (!it) { ui.view = 'plan'; return viewPlan(); }
  return `<div data-color="teal">
    <div class="top"><button class="icon-btn" data-action="tab" data-tab="plan" aria-label="Wróć do planu">‹</button><h1>Interwały</h1><span class="sub" id="itv-total"></span></div>
    <div class="card phase" id="itv-card"><p class="label" id="itv-label"></p><div class="big" id="itv-time"></div><p class="muted" id="itv-hint"></p></div>
    <div class="card"><p class="eyebrow">Następnie</p><p id="itv-next" style="margin-top:4px"></p></div>
    <div class="stack"><button class="btn" data-action="itv-toggle" id="itv-toggle">${it.startedAt ? 'Pauza' : 'Wznów'}</button>
    <button class="btn danger" data-action="itv-stop">Przerwij</button></div></div>`;
}

function viewProgress() {
  const dates = weekDates();
  const from = isoDate(dates[0]), to = isoDate(dates[6]);
  const week = new Set(state.sessions.filter((s) => s.date >= from && s.date <= to).map((s) => s.dayId)).size;
  const d30 = new Date(); d30.setDate(d30.getDate() - 30);
  const month = state.sessions.filter((s) => s.date >= isoDate(d30)).length;

  const pulls = history(GOAL_EX);
  const bwBest = (sets) => Math.max(0, ...sets.filter((s) => !s.w).map((s) => s.r));
  const best = Math.max(0, ...pulls.map((h) => bwBest(h.sets)));
  const lastPull = pulls.length ? bwBest(pulls[pulls.length - 1].sets) : 0;
  const goal = `<div class="card goal"><p class="eyebrow">Cel: ${GOAL_REPS} podciągnięć → 1 muscle-up</p>
    <div class="row" style="align-items:baseline;margin-top:8px"><span class="num">${best}</span><span class="muted">/ ${GOAL_REPS} nachwytem w jednej serii</span></div>
    <div class="bar"><i style="width:${Math.min(100, (best / GOAL_REPS) * 100)}%"></i></div>
    <p class="muted small">${pulls.length ? `Ostatni trening: ${lastPull} powt. w najlepszej serii.` : 'Zapisz pierwszy trening Góra A, aby zobaczyć postęp.'}</p></div>`;

  const groups = DAYS.filter((d) => d.blocks).map((d) => {
    const rows = allEx(d).map((e) => {
      const h = history(e.id);
      let val = '<span class="muted" style="font-weight:500">—</span>';
      if (h.length) {
        const b = bestSet(h[h.length - 1].sets);
        let delta = '';
        if (h.length > 1) {
          const p = bestSet(h[h.length - 2].sets);
          if (b.w !== p.w) delta = `${b.w > p.w ? '▲ +' : '▼ −'}${fmtNum(Math.abs(b.w - p.w))} kg`;
          else if (b.r !== p.r) delta = `${b.r > p.r ? '▲ +' : '▼ −'}${Math.abs(b.r - p.r)} powt.`;
          else delta = 'bez zmian';
        }
        val = `${fmtSet(b, e)}<small>${delta || fmtDate(h[h.length - 1].date)}</small>`;
      }
      return `<button class="list-row" data-action="open-ex" data-ex="${e.id}"><span class="grow">${e.name}</span><span class="val">${val}</span><span class="chev">›</span></button>`;
    }).join('');
    return `<div class="card" data-color="${d.color}"><h2 style="font-size:18px;margin-bottom:4px">${d.name}</h2>${rows}</div>`;
  }).join('');

  const sess = state.sessions.slice().sort((a, b) => b.start - a.start);
  const shown = ui.histAll ? sess : sess.slice(0, 8);
  const hist = shown.map((s) => {
    const d = dayById(s.dayId) || { name: s.dayId };
    let info;
    if (s.cardio) info = [s.cardio.rounds && `${s.cardio.rounds} rund`, s.cardio.min && `${s.cardio.min} min`].filter(Boolean).join(' · ');
    else info = `${Object.values(s.sets).reduce((n, x) => n + x.length, 0)} serii · ${Math.max(1, Math.round((s.end - s.start) / 60000))} min`;
    return `<div class="list-row"><span class="grow">${d.name}<br><span class="muted small">${fmtDate(s.date)}.${s.date.slice(0, 4)} · ${info}</span></span>
      <button class="icon-btn" data-action="del-session" data-id="${s.id}" aria-label="Usuń trening">✕</button></div>`;
  }).join('');

  return `<div class="top"><h1>Postępy</h1><button class="icon-btn" data-action="settings" aria-label="Ustawienia">⚙</button></div>
    ${goal}
    <div class="tiles"><div class="tile"><b>${week}/5</b><span>ten tydzień</span></div><div class="tile"><b>${month}</b><span>ostatnie 30 dni</span></div><div class="tile"><b>${state.sessions.length}</b><span>razem</span></div></div>
    ${groups}
    <div class="card"><h2 style="font-size:18px;color:var(--text);margin-bottom:4px">Historia</h2>${hist || '<p class="muted">Jeszcze nic tu nie ma.</p>'}
    ${sess.length > 8 && !ui.histAll ? '<button class="btn ghost" data-action="hist-all" style="margin-top:8px">Pokaż wszystko</button>' : ''}</div>`;
}

function viewExercise() {
  const e = EX_BY_ID[ui.exId];
  const h = history(e.id);
  const weighted = h.some((x) => x.sets.some((s) => s.w > 0));
  const pts = h.map((x) => {
    const b = bestSet(x.sets);
    return { date: x.date, v: weighted ? Math.round(score(b) * 10) / 10 : b.r, b };
  });
  const title = weighted ? 'Szacowany maks na 1 powtórzenie (kg)' : 'Najlepsza seria (powtórzenia)';
  const sel = ui.tip != null ? pts[ui.tip] : pts[pts.length - 1];
  const tip = sel ? `<b>${fmtDate(sel.date)}</b> · ${weighted ? fmtNum(sel.v) + ' kg · ' : ''}najlepsza seria ${fmtSet(sel.b, e)}` : '';
  const table = h.slice().reverse().map((x) => `<div class="list-row"><span class="muted" style="flex:none">${fmtDate(x.date)}.${x.date.slice(0, 4)}</span>
    <span class="val grow" style="white-space:normal">${x.sets.map(fmtSetShort).join(' · ')}</span></div>`).join('');
  return `<div data-color="${e.day.color}">
    <div class="top"><button class="icon-btn" data-action="tab" data-tab="progress" aria-label="Wróć">‹</button><h1>${e.name}</h1></div>
    <div class="card"><p class="eyebrow">${title}</p>
      ${pts.length ? chart(pts, ui.tip != null ? ui.tip : pts.length - 1) + `<p class="tip">${tip}</p>` : '<p class="muted" style="margin-top:8px">Brak zapisów. Wykres pojawi się po pierwszym treningu.</p>'}</div>
    <div class="card"><p class="eyebrow">Plan: ${target(e)} · ${e.day.name}</p>
      <p class="eyebrow" style="margin-top:12px">Treningi (kg × powt.)</p>${table || '<p class="muted">—</p>'}</div></div>`;
}

function chart(pts, selIdx) {
  const W = 320, H = 170, L = 34, R = 12, T = 12, B = 24;
  let lo = Math.min(...pts.map((p) => p.v)), hi = Math.max(...pts.map((p) => p.v));
  if (lo === hi) { lo -= 1; hi += 1; }
  const padv = (hi - lo) * 0.12; lo = Math.max(0, lo - padv); hi += padv;
  const x = (i) => (pts.length === 1 ? (L + W - R) / 2 : L + (i * (W - L - R)) / (pts.length - 1));
  const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const grid = [0, 0.5, 1].map((f) => {
    const v = lo + f * (hi - lo);
    return `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${fmtNum(Math.round(v * 10) / 10)}</text>`;
  }).join('');
  const line = pts.length > 1 ? `<polyline class="ln" points="${pts.map((p, i) => `${x(i)},${y(p.v)}`).join(' ')}"/>` : '';
  const dots = pts.map((p, i) => `<circle class="pt ${i === selIdx ? 'sel' : ''}" cx="${x(i)}" cy="${y(p.v)}" r="${i === selIdx ? 6 : 4}"/>`).join('');
  const hits = pts.map((p, i) => `<circle class="hit" data-action="tip" data-i="${i}" cx="${x(i)}" cy="${y(p.v)}" r="16"/>`).join('');
  const xl = `<text x="${x(0)}" y="${H - 6}" text-anchor="${pts.length === 1 ? 'middle' : 'start'}">${fmtDate(pts[0].date)}</text>` +
    (pts.length > 1 ? `<text x="${W - R}" y="${H - 6}" text-anchor="end">${fmtDate(pts[pts.length - 1].date)}</text>` : '');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Wykres postępu, tabela poniżej">${grid}${line}${dots}${hits}${xl}</svg>`;
}

function viewSettings() {
  const token = localStorage.getItem(TOKEN_KEY) || '';
  const syncBox = sync.available
    ? `<div class="card stack"><h2 style="font-size:18px;color:var(--text)">Kopia na serwerze</h2>
      <p class="muted small">Dane zapisują się w telefonie. Po podaniu hasła (zmienna APP_TOKEN na serwerze) kopia trafia też na serwer.</p>
      <input class="set-input" id="token" type="password" autocomplete="off" placeholder="Hasło serwera" value="${esc(token)}">
      <button class="btn ghost" data-action="save-token">Zapisz hasło i synchronizuj</button>
      <p class="small muted">Stan: ${esc(sync.status)}</p></div>`
    : `<div class="card"><h2 style="font-size:18px;color:var(--text)">Kopia na serwerze</h2><p class="muted small" style="margin-top:6px">${sync.checked ? 'Wyłączona. Ustaw APP_TOKEN na serwerze, aby ją włączyć.' : 'Brak połączenia z serwerem.'} Dane są zapisane w tym telefonie.</p></div>`;
  return `<div class="top"><button class="icon-btn" data-action="tab" data-tab="${ui.tab}" aria-label="Wróć">‹</button><h1>Ustawienia</h1></div>
    <div class="card stack"><h2 style="font-size:18px;color:var(--text)">Instalacja na telefonie</h2>
      <p class="muted small">iPhone: Safari → Udostępnij → „Do ekranu początkowego”. Android: Chrome → menu → „Zainstaluj aplikację”.</p></div>
    ${syncBox}
    <div class="card stack"><h2 style="font-size:18px;color:var(--text)">Dane</h2>
      <p class="muted small">Zapisanych treningów: ${state.sessions.length}</p>
      <button class="btn ghost" data-action="export">Pobierz kopię (plik JSON)</button>
      <button class="btn ghost" data-action="import">Wczytaj kopię z pliku</button>
      <input type="file" id="import-file" accept="application/json,.json" hidden></div>`;
}

/* ---------- Odświeżanie zegarów ---------- */
let lastPhase = -1;
function tick() {
  const a = state.active;
  if (ui.view === 'workout' && a) {
    const el = $('#elapsed');
    if (el) el.textContent = fmtClock((Date.now() - a.start) / 1000);
    const box = $('#rest');
    if (box && a.restEnd) {
      const left = (a.restEnd - Date.now()) / 1000;
      if (left <= 0) {
        box.classList.add('over');
        $('#rest-label').textContent = 'Koniec przerwy';
        $('#rest-time').textContent = 'Do roboty';
      } else {
        box.classList.remove('over');
        $('#rest-label').textContent = 'Przerwa';
        $('#rest-time').textContent = fmtClock(left);
        $('#rest-fill').style.transform = `scaleX(${Math.min(1, left / a.restTotal)})`;
      }
    }
  }
  if (a && a.restEnd && !a.restDone && Date.now() >= a.restEnd) {
    a.restDone = true;
    localStorage.setItem(KEY, JSON.stringify(state));
    beep(2);
  }
  const it = state.itv;
  if (it) {
    const n = itvNow(it);
    if (!n) {
      const total = phases(it.rounds).reduce((s, p) => s + p.sec, 0);
      state.itv = null;
      beep(3, 660);
      logCardio('interwaly', { rounds: it.rounds, min: Math.round(total / 60) });
      if (ui.view === 'interval') go('plan');
      return;
    }
    if (n.i !== it.phase) {
      if (it.phase != null) beep(n.phase.fast ? 3 : 2, n.phase.fast ? 1040 : 660);
      it.phase = n.i;
      localStorage.setItem(KEY, JSON.stringify(state));
    }
    if (ui.view === 'interval' && $('#itv-time')) {
      $('#itv-card').classList.toggle('fast', !!n.phase.fast);
      $('#itv-label').textContent = n.phase.label;
      $('#itv-time').textContent = fmtClock(n.left);
      $('#itv-hint').textContent = n.phase.hint;
      $('#itv-next').textContent = n.next ? `${n.next.label} · ${fmtClock(n.next.sec)}` : 'Koniec';
      $('#itv-total').textContent = `${fmtClock(itvElapsed(it))} / ${fmtClock(n.total)}`;
    }
  }
}
setInterval(tick, 250);

/* ---------- Zdarzenia ---------- */
function readDraftInputs() {
  if (!draft) return;
  const w = $('#in-w'), r = $('#in-r');
  if (w) draft.w = parseNum(w.value);
  if (r) draft.r = Math.round(parseNum(r.value));
}

const actions = {
  tab(el) { go(el.dataset.tab); },
  settings() { go('settings'); },
  sel(el) { ui.sel = +el.dataset.i; render(); },
  start(el) { unlockAudio(); startWorkout(el.dataset.day); },
  resume() { unlockAudio(); go('workout'); },
  done() { unlockAudio(); completeSet(); },
  finish() { finishWorkout(); },
  step(el) {
    readDraftInputs();
    const f = el.dataset.f;
    draft[f] = Math.max(0, Math.round((draft[f] + parseFloat(el.dataset.d)) * 100) / 100);
    $(f === 'w' ? '#in-w' : '#in-r').value = fmtNum(draft[f]);
  },
  jump(el) {
    const a = state.active, id = el.dataset.ex, e = EX_BY_ID[id];
    readDraftInputs();
    if (doneCount(a, id) >= e.sets) return toast('To ćwiczenie jest zrobione. Dotknij serii, aby ją poprawić.');
    a.edit = null;
    a.cur = steps(dayById(a.dayId)).findIndex((s) => s.ex.id === id);
    draft = null; save(); render(); window.scrollTo(0, 0);
  },
  'edit-set'(el) {
    const a = state.active;
    a.edit = { ex: el.dataset.ex, set: +el.dataset.i };
    draft = null; render(); window.scrollTo(0, 0);
  },
  'cancel-edit'() { state.active.edit = null; draft = null; render(); },
  'del-set'() {
    const a = state.active;
    a.sets[a.edit.ex].splice(a.edit.set, 1);
    a.edit = null; draft = null; save(); render();
  },
  'rest-add'(el) {
    const a = state.active;
    a.restEnd = Math.max(a.restEnd, Date.now()) + el.dataset.s * 1000;
    a.restTotal = Math.max(a.restTotal, (a.restEnd - Date.now()) / 1000);
    a.restDone = false; save(); tick();
  },
  'rest-skip'() { readDraftInputs(); state.active.restEnd = 0; save(); render(); },
  rounds(el) { ui.rounds = +el.dataset.n; render(); },
  'start-interval'() {
    unlockAudio();
    state.itv = { rounds: ui.rounds, base: 0, startedAt: Date.now(), phase: null };
    save(); go('interval');
  },
  'open-interval'() { unlockAudio(); go('interval'); },
  'itv-toggle'() {
    const it = state.itv;
    if (it.startedAt) { it.base = itvElapsed(it); it.startedAt = 0; } else it.startedAt = Date.now();
    save(); render();
  },
  'itv-stop'() { if (confirm('Przerwać interwały? Nie zostaną zapisane.')) { state.itv = null; save(); go('plan'); } },
  'log-intervals'() { logCardio('interwaly', { rounds: ui.rounds }); render(); },
  'log-cardio'() { logCardio('cardio', { min: Math.round(parseNum($('#cardio-min').value)) || 50 }); render(); },
  'open-ex'(el) { ui.exId = el.dataset.ex; go('exercise'); },
  tip(el) { ui.tip = +el.dataset.i; render(); },
  'hist-all'() { ui.histAll = true; render(); },
  'del-session'(el) {
    if (!confirm('Usunąć ten trening z historii?')) return;
    state.sessions = state.sessions.filter((s) => s.id !== el.dataset.id);
    save(); render();
  },
  export() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `gym-${today()}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  },
  import() { $('#import-file').click(); },
  'save-token'() {
    localStorage.setItem(TOKEN_KEY, $('#token').value.trim());
    syncNow(true).then(render);
  },
};

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const fn = actions[el.dataset.action];
  if (fn) fn(el);
});
document.addEventListener('focusin', (ev) => { if (ev.target.matches('.stepper input')) ev.target.select(); });
document.addEventListener('change', (ev) => {
  if (ev.target.id !== 'import-file' || !ev.target.files[0]) return;
  ev.target.files[0].text().then((text) => {
    const data = JSON.parse(text);
    if (!data || !Array.isArray(data.sessions)) throw new Error();
    if (!confirm(`Zastąpić obecne dane kopią z pliku (${data.sessions.length} treningów)?`)) return;
    state = data; save(); toast('Wczytano kopię'); render();
  }).catch(() => toast('Nie udało się odczytać pliku'));
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') { render(); syncNow(); }
});

/* ---------- Kopia na serwerze (opcjonalna) ---------- */
const sync = { available: false, checked: false, status: 'nie połączono', dirty: false, timer: null };
function scheduleSync() {
  sync.dirty = true;
  clearTimeout(sync.timer);
  sync.timer = setTimeout(() => syncNow(), 1500);
}
async function syncNow(pull) {
  const token = localStorage.getItem(TOKEN_KEY);
  try {
    if (!sync.checked) {
      sync.available = (await (await fetch('/api/status')).json()).sync;
      sync.checked = true;
    }
    if (!sync.available || !token) { sync.status = token ? 'wyłączona na serwerze' : 'podaj hasło'; return; }
    const headers = { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' };
    if (pull || !sync.pulled) {
      const res = await fetch('/api/data', { headers });
      if (res.status === 401) { sync.status = 'błędne hasło'; return; }
      const remote = (await res.json()).data;
      sync.pulled = true;
      if (remote && remote.updatedAt > state.updatedAt) {
        state = remote;
        localStorage.setItem(KEY, JSON.stringify(state));
        sync.dirty = false;
        render();
      } else if (!remote || remote.updatedAt < state.updatedAt) sync.dirty = true;
    }
    if (sync.dirty) {
      const res = await fetch('/api/data', { method: 'PUT', headers, body: JSON.stringify(state) });
      if (res.status === 401) { sync.status = 'błędne hasło'; return; }
      if (!res.ok) throw new Error();
      sync.dirty = false;
    }
    sync.status = 'zsynchronizowano ' + new Date().toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' });
  } catch { sync.status = 'offline — spróbuję ponownie'; }
}
window.addEventListener('online', () => syncNow());

/* ---------- Start ---------- */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
if (state.active) ui.view = 'workout';
render();
syncNow(true);
