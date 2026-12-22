'use strict';

/* ---------- Plan treningowy ---------- */
const E = (id, name, sets, min, max, opt) => Object.assign({ id, name, sets, min, max }, opt);
const DAYS_M = [
  { id: 'goraA', dow: 1, name: 'Góra A', type: 'strength', color: 'green', blocks: [
    { rest: 90, restLabel: '90 s', ex: [E('pullup-over', 'Podciąganie nachwytem', 3, 4, 8, { bw: true })] },
    { rest: 90, restLabel: '90 s', ex: [E('incline-db', 'Hantle na ławce skośnej', 4, 8, 12)] },
    { rest: 90, restLabel: '90 s', ex: [E('seated-row', 'Wiosłowanie siedząc na wyciągu', 3, 8, 12)] },
    { rest: 90, restLabel: '90 s', ex: [E('ohp-machine', 'Wyciskanie nad głowę na maszynie', 3, 8, 12)] },
    { rest: 90, restLabel: '90 s', ex: [E('lateral-db', 'Unoszenie hantli bokiem', 3, 12, 20), E('incline-curl', 'Biceps na ławce skośnej', 3, 10, 15)] },
    { rest: 75, restLabel: '75 s', ex: [E('triceps-rope', 'Triceps na wyciągu z liną', 2, 10, 15)] },
  ] },
  { id: 'interwaly', dow: 2, name: 'Interwały', type: 'intervals', color: 'teal', meta: 'Bieżnia · 25–33 min' },
  { id: 'goraB', dow: 3, name: 'Góra B', type: 'strength', color: 'orange', blocks: [
    { rest: 90, restLabel: '90 s', ex: [E('pullup-neutral', 'Podciąganie chwytem neutralnym', 3, 4, 8, { bw: true })] },
    { rest: 90, restLabel: '90 s', ex: [E('bench', 'Sztanga na ławce płaskiej', 4, 6, 10)] },
    { rest: 90, restLabel: '90 s', ex: [E('chest-row', 'Wiosłowanie z podparciem klatki', 3, 8, 12)] },
    { rest: 90, restLabel: '90 s', ex: [E('dips', 'Dipy na poręczach', 2, 8, 12, { bw: true }), E('hammer-curl', 'Uginanie młotkowe z hantlami', 2, 10, 15)] },
    { rest: 90, restLabel: '90 s', ex: [E('reverse-fly', 'Odwrotne rozpiętki na maszynie', 3, 12, 20), E('triceps-oh', 'Triceps nad głową na wyciągu', 3, 10, 15)] },
    { rest: 75, restLabel: '75 s', ex: [E('lateral-cable', 'Wznosy bokiem na lince (na stronę)', 3, 12, 20, { note: 'zdjęcie pokazuje wersję oburącz, Ty rób jedną ręką' })] },
  ] },
  { id: 'cardio', dow: 4, name: 'Cardio', type: 'cardio', color: 'teal', meta: '50 min' },
  { id: 'nogi', dow: 5, name: 'Nogi i brzuch', type: 'strength', color: 'blue', blocks: [
    { rest: 90, restLabel: '90 s', ex: [E('leg-press', 'Wypychanie na suwnicy', 4, 8, 12)] },
    { rest: 90, restLabel: '90 s', ex: [E('hip-thrust', 'Hip thrust na maszynie', 3, 8, 12, { note: 'zdjęcie pokazuje wersję ze sztangą' })] },
    { rest: 90, restLabel: '90 s', ex: [E('leg-curl', 'Uginanie nóg siedząc', 4, 10, 15), E('calf-raise', 'Wspięcia na palce stojąc', 4, 12, 20)] },
    { rest: 90, restLabel: '90 s', ex: [E('leg-ext', 'Prostowanie nóg na maszynie', 3, 10, 15), E('dead-bug', 'Dead bug na plecach', 3, 10, 10, { bw: true, per: ' / str.' })] },
    { rest: 75, restLabel: '75 s', ex: [E('cable-crunch', 'Spięcia brzucha na wyciągu', 3, 10, 15)] },
  ] },
];
const DOW = ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'];
const DOW_FULL = ['Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota', 'Niedziela'];
const GOAL_EX = 'pullup-over';
// Ćwiczenia kluczowe dla rozwoju partii: tych nie pomijamy, nawet gdy brakuje czasu.
const KEY_EX = new Set(['pullup-over', 'incline-db', 'seated-row', 'ohp-machine', 'pullup-neutral', 'bench', 'chest-row', 'leg-press', 'hip-thrust', 'leg-curl', 'lat-pulldown', 'goblet', 'rdl', 'split-squat']);
const KEY_FLAME = `<svg class="keyflame" viewBox="100 20 330 400" role="img" aria-label="Kluczowe ćwiczenie">${LOGO_COLORS.map((c, i) => `<path fill="${c}" transform="translate(${256 + LOGO_DX[i]} 404) scale(${LOGO_SCALES[i]}) translate(-256 -404)" d="${LOGO_FLAME}"/>`).join('')}</svg>`;
const keyMark = (e) => (KEY_EX.has(e.id) ? KEY_FLAME : '');
const GOAL_REPS = 12;

// Plan wakacyjny: obwód bez siłowni, dostępny w czasie przerwy typu "wakacje".
const VAC = { id: 'wakacje', name: 'Minimum bez siłowni', type: 'strength', color: 'green', meta: '2 × w tygodniu · 12–15 min', blocks: [
  { circuit: true, rest: 75, restLabel: '60–90 s', between: 30, betweenLabel: '20–40 s', ex: [
    E('vac-pushup', 'Pompki', 2, 8, 20, { bw: true, note: 'Trzymaj ciało w linii. Za łatwo? Opuszczaj się 3 s.' }),
    E('vac-lunge', 'Zakroki', 2, 8, 12, { bw: true, per: ' / nogę', note: 'Cofnij jedną stopę. Wróć, odpychając się przednią. Na zdjęciu wersja z hantlami.' }),
    E('vac-row', 'Wiosłowanie plecakiem', 2, 10, 15, { per: ' / rękę', note: 'Oprzyj wolną dłoń na udzie. Ciągnij łokieć do biodra. Do plecaka włóż butelki wody.' }),
    E('vac-bridge', 'Most biodrowy na jednej nodze', 2, 8, 12, { bw: true, per: ' / nogę', note: 'Leżąc na plecach, wciśnij piętę w podłogę i unieś biodra.' }),
    E('vac-plank', 'Deska bokiem', 2, 20, 30, { bw: true, unit: 's', per: ' s / stronę', note: 'Łokieć pod barkiem. Utrzymaj biodra w linii z tułowiem.' }),
  ] },
] };
const VAC_PER_WEEK = 2;
// Plan dla kobiet: dwa dni dołu (pośladki i uda) i jeden dzień góry. Dni biegowe są wspólne.
const DAYS_K = [
  { id: 'dolA', dow: 1, name: 'Dół A: pośladki', type: 'strength', color: 'green', blocks: [
    { rest: 90, restLabel: '90 s', ex: [E('hip-thrust', 'Hip thrust na maszynie', 4, 8, 12, { note: 'zdjęcie pokazuje wersję ze sztangą' })] },
    { rest: 90, restLabel: '90 s', ex: [E('goblet', 'Przysiad z hantlą przy klatce', 3, 8, 12, { note: 'Trzymaj hantlę pionowo przy mostku. Schodź tak nisko, jak pozwalają proste plecy.' })] },
    { rest: 90, restLabel: '90 s', ex: [E('rdl', 'Martwy ciąg na prostych nogach', 3, 8, 12, { note: 'Kolana lekko ugięte, biodra cofaj do tyłu, plecy proste. Możesz użyć hantli zamiast sztangi.' })] },
    { rest: 90, restLabel: '90 s', ex: [E('abductor', 'Odwodzenie nóg na maszynie', 3, 12, 20), E('dead-bug', 'Dead bug na plecach', 3, 10, 10, { bw: true, per: ' / str.' })] },
    { rest: 75, restLabel: '75 s', ex: [E('cable-crunch', 'Spięcia brzucha na wyciągu', 3, 10, 15)] },
  ] },
  DAYS_M[1],
  { id: 'goraK', dow: 3, name: 'Góra', type: 'strength', color: 'orange', blocks: [
    { rest: 90, restLabel: '90 s', ex: [E('lat-pulldown', 'Ściąganie drążka do klatki', 3, 8, 12)] },
    { rest: 90, restLabel: '90 s', ex: [E('incline-db', 'Hantle na ławce skośnej', 3, 8, 12)] },
    { rest: 90, restLabel: '90 s', ex: [E('seated-row', 'Wiosłowanie siedząc na wyciągu', 3, 8, 12)] },
    { rest: 90, restLabel: '90 s', ex: [E('ohp-machine', 'Wyciskanie nad głowę na maszynie', 3, 8, 12)] },
    { rest: 90, restLabel: '90 s', ex: [E('lateral-db', 'Unoszenie hantli bokiem', 3, 12, 20), E('triceps-rope', 'Triceps na wyciągu z liną', 3, 10, 15)] },
    { rest: 75, restLabel: '75 s', ex: [E('reverse-fly', 'Odwrotne rozpiętki na maszynie', 2, 12, 20)] },
  ] },
  DAYS_M[3],
  { id: 'dolB', dow: 5, name: 'Dół B: uda', type: 'strength', color: 'blue', blocks: [
    { rest: 90, restLabel: '90 s', ex: [E('leg-press', 'Wypychanie na suwnicy', 4, 8, 12)] },
    { rest: 90, restLabel: '90 s', ex: [E('split-squat', 'Przysiad bułgarski z hantlami', 3, 8, 12, { per: ' / nogę', note: 'Tylna stopa na ławce. Ciężar na przedniej pięcie, tułów lekko pochylony.' })] },
    { rest: 90, restLabel: '90 s', ex: [E('leg-curl', 'Uginanie nóg siedząc', 3, 10, 15), E('calf-raise', 'Wspięcia na palce stojąc', 3, 12, 20)] },
    { rest: 90, restLabel: '90 s', ex: [E('back-ext', 'Prostowanie tułowia na ławce', 3, 10, 15, { bw: true, note: 'Zaokrąglij lekko górę pleców i ściskaj pośladki na górze. Nie przeprostowuj lędźwi.' })] },
    { rest: 75, restLabel: '75 s', ex: [E('leg-ext', 'Prostowanie nóg na maszynie', 3, 10, 15)] },
  ] },
];
const LEG_DAYS = new Set(['nogi', 'dolA', 'dolB']);
let DAYS = DAYS_M;
const ALL_DAYS = [...new Set([...DAYS_M, ...DAYS_K, VAC])];
const dayById = (id) => ALL_DAYS.find((d) => d.id === id);
const allEx = (day) => day.blocks.flatMap((b) => b.ex);
const EX_BY_ID = {};
ALL_DAYS.filter((d) => d.blocks).forEach((d) => allEx(d).forEach((e) => { EX_BY_ID[e.id] = Object.assign({ day: d }, e); }));
const target = (e) => `${e.sets} × ${e.min === e.max ? e.min : e.min + '–' + e.max}${e.per || ''}`;
const repRange = (e) => (e.min === e.max ? e.min : e.min + '–' + e.max) + (e.per || '') + (e.unit ? '' : ' powt.');

/* ---------- Stan i zapis ---------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
};
// Podgląd bez serwera (artefakt, plik z dysku) działa bez kont, na danych z tego urządzenia.
const LOCAL = !!window.claude || location.protocol === 'file:';
const ACCOUNT_KEY = 'gym.account', LEGACY_KEY = 'gym.v1';
let account = null; // { id, email, name, access, plan, pay, billing, status } – kopia z serwera, żeby aplikacja działała offline
try { account = JSON.parse(store.get(ACCOUNT_KEY)); } catch {}
if (LOCAL || !account || !account.email) account = null;
const USER = account ? account.name : 'Marek';
const RESET_WORD = 'RESET';
const KEY = account ? `${LEGACY_KEY}:${account.email}` : LEGACY_KEY;
// Dane sprzed kont przechodzą na pierwsze konto zalogowane na tym urządzeniu (stary klucz zostaje jako kopia).
if (account && !store.get(KEY) && store.get(LEGACY_KEY) && !store.get('gym.legacyOwner')) {
  store.set(KEY, store.get(LEGACY_KEY));
  store.set('gym.legacyOwner', account.email);
}
let state = loadState();
const ui = { view: 'plan', tab: 'plan', sel: null, exId: null, tip: null, rounds: 6, histAll: false, sheet: false, sheetAnim: false };
let draft = null; // { key, w, r } — wartości wpisywane dla bieżącej serii

/* ---------- Profil: płeć i cel ustawiają plan ---------- */
const SEXES = [['k', 'Kobieta'], ['m', 'Mężczyzna']];
const PGOALS = [['cut', 'Schudnąć', 'Mniej tłuszczu, mięśnie zostają'], ['build', 'Zbudować sylwetkę', 'Więcej mięśni i siły'], ['both', 'Jedno i drugie', 'Mniej tłuszczu i więcej mięśni naraz']];
const CARDIO_MIN = { cut: 50, build: 30, both: 40 };
const validProfile = (p) => !!p && SEXES.some((x) => x[0] === p.sex) && PGOALS.some((x) => x[0] === p.goal);
const goalOf = () => (state.profile && state.profile.goal) || 'both';
function applyProfile() {
  // Przy koncie czekamy na pierwsze pobranie danych: zapis przed nim oznaczyłby pusty stan jako nowszy niż ten z serwera.
  if (!validProfile(state.profile) && account && !sync.pulled) state.profile = null;
  else if (!validProfile(state.profile)) {
    let quiz = null;
    try { quiz = JSON.parse(store.get('gym.quiz')); } catch {}
    if (validProfile(quiz)) { state.profile = { sex: quiz.sex, goal: quiz.goal }; save(); } // odpowiedzi ze strony startowej
    else if (state.sessions.length) { state.profile = { sex: 'm', goal: 'both' }; save(); } // konto sprzed ankiety zostaje przy dotychczasowym planie
    else state.profile = null;
  }
  DAYS = state.profile && state.profile.sex === 'k' ? DAYS_K : DAYS_M;
  DAYS_M[3].meta = CARDIO_MIN[goalOf()] + ' min';
}
function planSummary(p) {
  const who = p.sex === 'k' ? 'Dwa dni na pośladki i uda, jeden na górę ciała' : 'Dwa dni na górę ciała, jeden na nogi i brzuch';
  const run = `interwały i ${CARDIO_MIN[p.goal]} min spokojnego cardio`;
  const eat = p.goal === 'cut' ? 'Jedzenie liczę z deficytem 15% i wyższym białkiem.' : p.goal === 'build' ? 'Jedzenie liczę z nadwyżką 10%.' : 'Jedzenie liczę na poziomie utrzymania, z wysokim białkiem.';
  return `${who}, do tego ${run}. ${eat}`;
}
function viewOnboard() {
  const o = ui.ob || (ui.ob = { sex: null, goal: null });
  return `<div class="onboard stack"><div><p class="eyebrow">Zanim zaczniemy</p><h1>Ustawmy plan pod Ciebie</h1><p class="muted" style="margin-top:6px">Dwa pytania. Odpowiedzi zmienisz potem w ustawieniach.</p></div>
    <p class="eyebrow">Kim jesteś?</p>
    <div class="seg">${SEXES.map(([k, n]) => `<button data-action="ob-set" data-k="sex" data-v="${k}" class="${o.sex === k ? 'on' : ''}">${n}</button>`).join('')}</div>
    <p class="eyebrow">Jaki masz cel?</p>
    <div class="stack" style="gap:8px">${PGOALS.map(([k, n, d]) => `<button class="opt ${o.goal === k ? 'on' : ''}" data-action="ob-set" data-k="goal" data-v="${k}"><b>${n}</b><small>${d}</small></button>`).join('')}</div>
    ${o.sex && o.goal ? `<div class="card tint" data-color="green"><p class="eyebrow" style="color:var(--acc)">Twój plan</p><p style="margin-top:6px">${planSummary(o)}</p></div>` : ''}
    <button class="btn" data-action="ob-save" ${o.sex && o.goal ? '' : 'disabled'}>Pokaż mój plan</button></div>`;
}
function loadState() {
  try {
    const s = JSON.parse(store.get(KEY));
    if (s && Array.isArray(s.sessions)) return s;
  } catch {}
  return { v: 1, sessions: [], active: null, itv: null, updatedAt: 0 };
}
function save() {
  state.updatedAt = Date.now();
  store.set(KEY, JSON.stringify(state));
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
  return `${s.r} ${e && e.unit ? e.unit : 'powt.'}`;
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

function ask(msg, yes = 'Tak', danger = false) {
  return new Promise((resolve) => {
    const sh = $('#sheet');
    sh.innerHTML = `<div class="box" role="dialog" aria-modal="true"><p>${esc(msg)}</p><div class="stack">
      <button class="btn ${danger ? 'danger solid' : ''}" data-ans="1">${esc(yes)}</button><button class="btn ghost" data-ans="">Anuluj</button></div></div>`;
    sh.hidden = false;
    sh.onclick = (ev) => {
      const b = ev.target.closest('[data-ans]');
      if (!b && ev.target !== sh) return;
      sh.hidden = true;
      resolve(!!(b && b.dataset.ans));
    };
  });
}

const ICON = {
  fire: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2c1 3.5 5.5 6 5.5 11.5a5.500 5.500 0 0 1-11 0c0-1.800.700-3.300 1.700-4.500.300 1.500 1 2.300 1.900 2.700C9.800 8.500 10.500 4.500 12 2z"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.500 2 5 13.500h5.500L9.500 22 19 10h-5.800z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4.500" height="14" rx="1.500"/><rect x="13.500" y="5" width="4.500" height="14" rx="1.500"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>',
};
const demo = (e, cls = '') => `<div class="demo ${cls}"><img src="img/${e.id}-0.jpg" alt=""><img src="img/${e.id}-1.jpg" alt="Jak wykonać: ${e.name}"></div>`;

/* ---------- Ciąg, ścieżka, odznaki ---------- */
const parseDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const BREAK_TYPES = { wakacje: 'Wakacje', choroba: 'Choroba' };
const breakOn = (iso) => (state.breaks || []).find((b) => b.from <= iso && iso <= b.to);
const dayDate = (monday, day) => { const x = new Date(monday); x.setDate(x.getDate() + day.dow - 1); return isoDate(x); };
// Ile treningów wakacyjnych trzeba zrobić w tygodniu: 2 przy 4–5 dniach planu na wakacjach, 1 przy 2–3.
function vacNeed(monday) {
  const n = DAYS.filter((day) => (breakOn(dayDate(monday, day)) || {}).type === 'wakacje').length;
  return n >= 4 ? VAC_PER_WEEK : n >= 2 ? 1 : 0;
}
// Ciąg liczy zaplanowane treningi zrobione bez opuszczenia. Trening można nadrobić do niedzieli.
// Dni objęte przerwą (wakacje, choroba) nie liczą się i nie zerują ciągu.
function game() {
  const cur = weekDates();
  const curKey = isoDate(cur[0]);
  const byWeek = {}, vacGot = {};
  for (const s of state.sessions) {
    const k = isoDate(weekDates(parseDate(s.date))[0]);
    if (s.dayId === VAC.id) vacGot[k] = (vacGot[k] || 0) + 1;
    else (byWeek[k] = byWeek[k] || new Set()).add(s.dayId);
  }
  const keys = Object.keys(byWeek).concat(Object.keys(vacGot)).sort();
  const start = state.startDate || '';
  const startKey = start ? isoDate(weekDates(parseDate(start))[0]) : '';
  const firstKey = [keys[0], startKey].filter(Boolean).sort()[0];
  let streak = 0, best = 0, perfect = 0, bestPerfect = 0, weekNo = 1;
  if (firstKey && firstKey <= curKey) {
    weekNo = 0;
    for (const d = parseDate(firstKey); ; d.setDate(d.getDate() + 7)) {
      const k = isoDate(d), done = byWeek[k] || new Set(), isCur = k >= curKey;
      weekNo++;
      let excused = false;
      for (const day of DAYS) {
        if (done.has(day.id)) best = Math.max(best, ++streak);
        else if (breakOn(dayDate(d, day)) || dayDate(d, day) < start) excused = true; // przerwa albo dzień sprzed startu
        else if (!isCur) streak = 0;
      }
      // W tygodniu wakacyjnym obowiązuje minimum bez siłowni.
      const got = vacGot[k] || 0;
      if (!isCur && got < vacNeed(d)) streak = 0;
      for (let i = 0; i < got; i++) best = Math.max(best, ++streak);
      if (DAYS.every((day) => done.has(day.id))) bestPerfect = Math.max(bestPerfect, ++perfect);
      else if (!isCur && !excused) perfect = 0;
      if (isCur) break;
    }
  }
  if (startKey) weekNo = startKey <= curKey ? Math.round((parseDate(curKey) - parseDate(startKey)) / 6048e5) + 1 : 1;
  const pull = Math.max(0, ...history(GOAL_EX).flatMap((h) => h.sets.filter((x) => !x.w).map((x) => x.r)));
  const ss = state.sessions, hour = (s) => new Date(s.start).getHours();
  const kg = ss.reduce((n, s) => n + Object.values(s.sets || {}).flat().reduce((m, x) => m + x.w * x.r, 0), 0);
  let ups = 0;
  for (const id of Object.keys(EX_BY_ID)) { let top = 0; for (const h of history(id)) { const w = Math.max(0, ...h.sets.map((x) => x.w)); if (top && w > top) ups++; top = Math.max(top, w); } }
  const allSets = ss.flatMap((s) => Object.values(s.sets || {}).flat());
  let prs = 0;
  for (const id of Object.keys(EX_BY_ID)) { let top = 0; for (const h of history(id)) { const v = score(bestSet(h.sets)); if (top && v > top) prs++; top = Math.max(top, v); } }
  const perDay = {}; ss.forEach((s) => { perDay[s.date] = (perDay[s.date] || 0) + 1; });
  const md = (s) => s.date.slice(5);
  const extra = {
    sets: allSets.length, reps: allSets.reduce((n, x) => n + x.r, 0), prs,
    maxT: Math.floor(Math.max(0, ...ss.map((s) => Object.values(s.sets || {}).flat().reduce((m, x) => m + x.w * x.r, 0))) / 1000),
    legs: ss.filter((s) => LEG_DAYS.has(s.dayId)).length,
    keyFull: ss.filter((s) => s.sets && s.dayId !== VAC.id && allEx(dayById(s.dayId)).filter((e) => KEY_EX.has(e.id)).every((e) => (s.sets[e.id] || []).length >= e.sets)).length,
    weeks: ss.length ? weekNo : 0,
    xmas: +ss.some((s) => ['12-24', '12-25', '12-26'].includes(md(s))), newyear: +ss.some((s) => md(s) >= '01-01' && md(s) <= '01-07'),
    dubel: +Object.values(perDay).some((n) => n > 1),
    tons: Math.floor(kg / 1000), itv: ss.filter((s) => s.dayId === 'interwaly').length,
    cardioH: Math.floor(ss.reduce((n, s) => n + ((s.cardio && +s.cardio.min) || 0), 0) / 60), ups,
    early: +ss.some((s) => s.start && hour(s) < 7), night: +ss.some((s) => s.start && hour(s) >= 21),
    vac: +ss.some((s) => s.dayId === VAC.id), weekend: +ss.some((s) => [0, 6].includes(parseDate(s.date).getDay())),
    marathon: +ss.some((s) => s.sets && s.end - s.start >= 36e5),
    comeback: +(state.breaks || []).some((b) => ss.some((s) => s.date > b.to)),
  };
  return { ...extra, streak, best, perfect, bestPerfect, weekNo, total: state.sessions.length, pull, done: byWeek[curKey] || new Set(), onBreak: breakOn(today()), vacGot: vacGot[curKey] || 0, vacNeed: vacNeed(cur[0]) };
}
// Odznaki-neony (rysunki w badges.js): zgaszone, dopóki nie zdobyte; potem świecą w dwóch kolorach.
const BADGES = [
  { key: 'best', title: 'Treningi z rzędu', levels: [3, 5, 10, 20, 30, 50], art: 'flame', colors: ['#ff5a1f', '#ffd23f'],
    titles: ['Rozgrzany', 'Na fali', 'Maszyna', 'Nie do zatrzymania', 'Żelazna wola', 'Legenda'], name: (n) => `${n} treningów z rzędu` },
  { key: 'bestPerfect', title: 'Pełne tygodnie z rzędu', levels: [1, 2, 4, 8, 12], art: 'calendar', colors: ['#b56bff', '#ff6bd6'],
    titles: ['Pełny tydzień', 'Dwa z rzędu', 'Miesiąc bez pudła', 'Dwa miesiące', 'Kwartał mistrza'], name: (n) => (n === 1 ? 'Tydzień 5/5' : `${n} tyg. 5/5 z rzędu`) },
  { key: 'total', title: 'Wszystkie treningi', levels: [1, 10, 25, 50, 100, 200], art: 'shield', colors: ['#2f9bf5', '#dff3ff'],
    titles: ['Pierwszy krok', 'Dycha', 'Ćwierć setki', 'Półsetka', 'Setka', 'Dwie setki'], name: (n) => (n === 1 ? 'Pierwszy trening' : `${n} treningów`) },
  { key: 'pull', title: 'Podciągnięcia w jednej serii', levels: [6, 8, 10, 12], art: 'bar', colors: ['#3dff7a', '#eafff0'],
    titles: ['Sześć czystych', 'Ósemka', 'Dziesiątka', 'Gotowy na muscle-up'], name: (n) => `${n} podciągnięć w serii` },
  { key: 'tons', title: 'Przerzucone tony', levels: [1, 5, 10, 25, 50, 100], art: 'kettle', colors: ['#ff3b4e', '#ffe9ec'],
    titles: ['Pierwsza tona', 'Pięć ton', 'Ciężarówka', 'Dźwig', 'Megatona', 'Tytan'], name: (n) => `${n} t ciężaru łącznie` },
  { key: 'ups', title: 'Dołożony ciężar', levels: [1, 5, 10, 25, 50], art: 'hex', colors: ['#19e6c2', '#ffe14d'],
    titles: ['W górę', 'Rośniesz', 'Progres', 'Coraz ciężej', 'Bez sufitu'], name: (n) => (n === 1 ? 'Pierwszy raz więcej na sztandze' : `${n} razy dołożony ciężar`) },
  { key: 'prs', title: 'Rekordy życiowe', levels: [1, 5, 10, 25, 50, 100], art: 'trophy', colors: ['#ffc800', '#fff6cf'],
    titles: ['Pierwszy rekord', 'Łowca rekordów', 'Dycha rekordów', 'Seryjny rekordzista', 'Pół setki PR', 'Sto rekordów'], name: (n) => (n === 1 ? 'Pobity własny rekord w ćwiczeniu' : `${n} pobitych rekordów`) },
  { key: 'keyFull', title: 'Kluczowe bez wymówek', levels: [1, 5, 10, 25, 50], art: 'key', colors: ['#b56bff', '#ff9f1a'],
    titles: ['Bez wymówek', 'Fundament', 'Solidna baza', 'Filar', 'Opoka'], name: (n) => (n === 1 ? 'Trening z kompletem kluczowych ćwiczeń' : `${n} treningów z kompletem kluczowych`) },
  { key: 'sets', title: 'Zrobione serie', levels: [50, 250, 500, 1000, 2500, 5000], art: 'plate', colors: ['#49e0ff', '#ffffff'],
    titles: ['Rozruch', 'W rytmie', 'Pięćset', 'Tysiąc serii', 'Rzemieślnik', 'Mistrz serii'], name: (n) => `${n} serii łącznie` },
  { key: 'reps', title: 'Powtórzenia', levels: [500, 2500, 5000, 10000, 25000], art: 'loop', colors: ['#3dff7a', '#ffe14d'],
    titles: ['Pięć stów', 'Powtarzalny', 'Pięć tysięcy', 'Dziesięć tysięcy', 'Metronom'], name: (n) => `${n.toLocaleString('pl-PL')} powtórzeń łącznie`, short: (n) => (n >= 1000 ? n / 1000 + 'k' : n) },
  { key: 'maxT', title: 'Tonaż w jednym treningu', levels: [2, 4, 6, 8, 10], art: 'barbell', colors: ['#ff3b4e', '#ffd23f'],
    titles: ['Dwie tony', 'Cztery tony', 'Sześć ton', 'Osiem ton', 'Dziesięć ton'], name: (n) => `${n} t w jednym treningu` },
  { key: 'legs', title: 'Dzień nóg', levels: [1, 5, 10, 25, 50], art: 'peak', colors: ['#2f9bf5', '#ffd23f'],
    titles: ['Nie pomijam nóg', 'Mocne podstawy', 'Kolumny', 'Szczyt', 'Zdobywca'], name: (n) => (n === 1 ? 'Pierwszy trening nóg' : `${n} treningów nóg`) },
  { key: 'weeks', title: 'Staż', levels: [2, 4, 8, 12, 26, 52], art: 'ribbon', colors: ['#ff6bd6', '#ffe14d'],
    titles: ['Po rozruchu', 'Miesiąc', 'Dwa miesiące', 'Kwartał', 'Pół roku', 'Rok'], name: (n) => `${n}. tydzień planu` },
  { key: 'itv', title: 'Interwały', levels: [1, 5, 10, 25], art: 'watch', colors: ['#ffd23f', '#49e0ff'],
    titles: ['Pierwszy sprint', 'Sprinter', 'Płuca ze stali', 'Turbo'], name: (n) => (n === 1 ? 'Pierwsze interwały' : `${n} treningów interwałowych`) },
  { key: 'cardioH', title: 'Godziny cardio', levels: [1, 5, 10, 25], art: 'heart', colors: ['#ff4d8d', '#ffe3ee'],
    titles: ['Serce w ruchu', 'Wytrwały', 'Silnik', 'Diesel'], name: (n) => (n === 1 ? 'Godzina cardio łącznie' : `${n} godzin cardio łącznie`) },
  ...[
    ['early', 'sun', ['#ff9f1a', '#ffe14d'], 'Ranny ptaszek', 'Trening przed 7:00'],
    ['night', 'moon', ['#5b8cff', '#ffe14d'], `Nocny ${USER}`, 'Trening po 21:00'],
    ['vac', 'palm', ['#3dff7a', '#ffd23f'], 'Wakacyjny wojownik', 'Minimum bez siłowni zrobione'],
    ['comeback', 'back', ['#49e0ff', '#ffe14d'], 'Powrót', 'Trening po przerwie'],
    ['weekend', 'star', ['#ffc800', '#fff6cf'], 'Nadgodziny', 'Trening w weekend'],
    ['marathon', 'glass', ['#c77dff', '#ffd23f'], 'Maraton', 'Trening siłowy ponad godzinę'],
    ['xmas', 'snow', ['#7fd8ff', '#ffffff'], 'Świąteczna forma', 'Trening 24–26 grudnia'],
    ['newyear', 'burst', ['#ff6bd6', '#ffe14d'], 'Noworoczny zryw', 'Trening w pierwszym tygodniu stycznia'],
    ['dubel', 'rings', ['#ff7a1a', '#49e0ff'], 'Dubel', 'Dwa treningi jednego dnia'],
  ].map(([key, art, colors, title, desc]) => ({ key, group: 'Specjalne', levels: [1], art, colors, titles: [title], name: () => desc, single: true })),
  { key: 'collected', title: 'Kolekcjoner', levels: [10, 25, 50, 75], art: 'gem', colors: ['#49e0ff', '#ff6bd6'],
    titles: ['Kolekcjoner', 'Gablota', 'Skarbiec', 'Muzeum neonów'], name: (n) => `${n} zdobytych odznak` },
];
function allBadges(g = game()) {
  const mk = (b) => b.levels.map((n, i) => ({ id: `${b.key}-${n}`, b, n, tier: b.single ? 0 : i + 1, art: b.art, colors: b.colors, num: b.single ? null : (b.short ? b.short(n) : n), title: b.titles[i], desc: b.name(n), on: g[b.key] >= n }));
  const base = BADGES.filter((b) => b.key !== 'collected').flatMap(mk);
  g.collected = base.filter((x) => x.on).length; // odznaki za odznaki
  return base.concat(BADGES.filter((b) => b.key === 'collected').flatMap(mk));
}
const earnedBadges = (g = game()) => allBadges(g).filter((x) => x.on);

/* ---------- Progresja ćwiczenia ---------- */
function progression(e) {
  const h = history(e.id);
  if (!h.length) return null;
  const last = h[h.length - 1].sets;
  const b = bestSet(last), b0 = bestSet(h[0].sets);
  const weighted = h.some((x) => x.sets.some((y) => y.w > 0));
  const topW = Math.max(...last.map((x) => x.w));
  const work = last.filter((x) => x.w === topW).slice(0, e.sets);
  const reps = work.reduce((n, x) => n + Math.min(x.r, e.max), 0), goal = e.sets * e.max;
  const ready = work.length >= e.sets && work.every((x) => x.r >= e.max);
  let change = '';
  if (h.length > 1) {
    if (weighted && b0.w > 0) {
      const pct = Math.round((score(b) / score(b0) - 1) * 100);
      change = pct === 0 ? 'bez zmian od startu' : `${pct > 0 ? '▲ +' : '▼ −'}${Math.abs(pct)}% od startu`;
    } else {
      const d = b.r - b0.r;
      change = d === 0 ? 'bez zmian od startu' : `${d > 0 ? '▲ +' : '▼ −'}${Math.abs(d)} powt. od startu`;
    }
  }
  const at = topW ? ` przy ${fmtNum(topW)} kg` : '';
  let next;
  if (ready && e.id === GOAL_EX) next = `Masz ${e.sets} × ${e.max}. Teraz wydłużaj pierwszą serię do ${GOAL_REPS}.`;
  else if (ready && e.min === e.max) next = 'Cel osiągnięty. Pilnuj techniki.';
  else if (ready) next = `Górny zakres w każdej serii${at}. Następnym razem dołóż mały ciężar.`;
  else next = `Cel: ${e.sets} × ${e.max}${at}. Masz ${reps} z ${goal} powtórzeń.`;
  let rec = h[0];
  for (const x of h) if (score(bestSet(x.sets)) > score(bestSet(rec.sets))) rec = x;
  const trend = h.map((x) => { const t = bestSet(x.sets); return weighted ? score(t) : t.r; });
  return { h, b, b0, weighted, reps, goal, ready, change, next, rec, trend };
}
function spark(vals) {
  const v = vals.slice(-8), W = 72, H = 30, P = 5;
  const lo = Math.min(...v), hi = Math.max(...v), span = hi - lo || 1;
  const x = (i) => (v.length === 1 ? W - P : P + (i * (W - 2 * P)) / (v.length - 1));
  const y = (n) => (hi === lo ? H / 2 : H - P - ((n - lo) / span) * (H - 2 * P));
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" aria-hidden="true">${v.length > 1 ? `<polyline points="${v.map((n, i) => `${x(i)},${y(n)}`).join(' ')}"/>` : ''}<circle cx="${x(v.length - 1)}" cy="${y(v[v.length - 1])}" r="4"/></svg>`;
}

/* ---------- Dźwięk, wibracja, ekran ---------- */
let audio;
function unlockAudio() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    loadSfx();
  } catch {}
}
// Efekty dźwiękowe (pliki w public/sfx, wygenerowane w ElevenLabs). Web Audio gra także chwilę po stuknięciu,
// a zwykły <audio> jest zapasem tam, gdzie plików nie da się pobrać do pamięci.
const SFX = { names: ['set', 'exercise', 'neon', 'badge', 'workout'], buf: {}, vol: { set: 0.7, exercise: 0.8, neon: 0.7, badge: 0.9, workout: 0.9 }, loading: false };
const soundOn = () => store.get('gym.sound') !== 'off';
function loadSfx() {
  if (SFX.loading || !audio) return;
  SFX.loading = true;
  SFX.names.forEach((n) => fetch(`sfx/${n}.mp3`).then((r) => r.arrayBuffer()).then((b) => audio.decodeAudioData(b)).then((b) => { SFX.buf[n] = b; }).catch(() => {}));
}
function sfx(name) {
  if (!soundOn()) return;
  try {
    if (audio && SFX.buf[name]) {
      const src = audio.createBufferSource(), g = audio.createGain();
      src.buffer = SFX.buf[name]; g.gain.value = SFX.vol[name]; src.connect(g).connect(audio.destination); src.start();
    } else { const a = new Audio(`sfx/${name}.mp3`); a.volume = SFX.vol[name]; a.play().catch(() => {}); loadSfx(); }
  } catch (e) { /* dźwięk nie jest krytyczny */ }
}
// Głos (ElevenLabs): kwestia mówiona po dżinglu. Jeden kanał – nowa kwestia ucisza poprzednią.
const VOICE = {
  ex: [['lustro', 'Lustro w szatni już się nie może doczekać.'], ['hantle', 'Hantle już się Ciebie boją.'], ['drazek', 'Drążek prosi o litość.'],
    ['koszulki', 'Koszulki zaczynają się martwić o rękawy.'], ['kanapa', 'Kanapa płacze, że dziś jej nie wybrałeś.'], ['grawitacja', `Grawitacja: 0, ${USER}: 1.`],
    ['sloiki', 'Jeszcze trochę i będziesz otwierał słoiki całej rodzinie.'], ['maszyna', 'Kolejne odhaczone. Maszyna.']],
  workout: ['trening1', 'trening2'], badge: ['odznaka1', 'odznaka2'], src: null, timer: null, last: {},
};
const HAS_VOICE = USER === 'Marek'; // nagrane kwestie mówią to imię
const voiceOn = () => HAS_VOICE && soundOn() && store.get('gym.voice') !== 'off';
function voiceStop() { clearTimeout(VOICE.timer); try { VOICE.src && (VOICE.src.stop ? VOICE.src.stop() : VOICE.src.pause()); } catch (e) {} VOICE.src = null; }
function voicePick(kind) { // losowo, ale nie to samo dwa razy z rzędu
  const list = VOICE[kind]; let i;
  do { i = Math.floor(Math.random() * list.length); } while (list.length > 1 && i === VOICE.last[kind]);
  VOICE.last[kind] = i; return list[i];
}
function voice(name, delay = 0) {
  voiceStop();
  if (!voiceOn()) return;
  const url = `sfx/voice/${name}.mp3`;
  VOICE.timer = setTimeout(() => {
    if (!audio) { const a = new Audio(url); VOICE.src = a; a.play().catch(() => {}); return; }
    const pending = fetch(url).then((r) => r.arrayBuffer()).then((b) => audio.decodeAudioData(b));
    pending.then((buf) => {
      if (!voiceOn()) return;
      const src = audio.createBufferSource(); src.buffer = buf; src.connect(audio.destination); src.start(); VOICE.src = src;
    }).catch(() => {});
  }, delay);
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
        if (i < e.sets) out.push({ ex: e, rest: k === b.ex.length - 1 ? b.rest : b.between || 0, letter: b.ex.length > 1 && !b.circuit ? 'AB'[k] : '' });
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
async function startWorkout(dayId) {
  if (state.active && !(await ask('Masz niedokończony trening. Zacząć nowy i porzucić tamten?', 'Zacznij nowy', true))) return;
  const day = dayById(dayId);
  state.active = { id: Date.now().toString(36), dayId, date: today(), start: Date.now(), sets: {}, cur: 0, edit: null, restEnd: 0, restTotal: 0, restDone: false };
  allEx(day).forEach((e) => { state.active.sets[e.id] = []; });
  draft = null;
  ui.sheet = ui.sheetAnim = true;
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
    const block = dayById(a.dayId).blocks.find((b) => b.ex.includes(t.ex));
    if (block.ex.every((e) => doneCount(a, e.id) >= e.sets) && doneCount(a, t.ex.id) === t.ex.sets) {
      ui.sheet = false;
      celebrate(block.ex.map((e) => e.name));
    }
    const st = steps(dayById(a.dayId));
    const n = nextOpen(a, st, a.cur);
    if (t.rest && n !== -1) { a.restEnd = Date.now() + t.rest * 1000; a.restTotal = t.rest; a.restDone = false; }
    else { a.restEnd = 0; }
    if (n !== -1) a.cur = n;
  }
  draft = null;
  save();
  render();
}
async function finishWorkout() {
  const a = state.active;
  const day = dayById(a.dayId);
  const total = allEx(day).reduce((n, e) => n + e.sets, 0);
  const done = allEx(day).reduce((n, e) => n + doneCount(a, e.id), 0);
  if (done === 0) {
    if (!(await ask('Nie zapisano żadnej serii. Porzucić trening?', 'Porzuć trening', true))) return;
  } else {
    if (done < total && !(await ask(`Zrobione ${done} z ${total} serii. Zakończyć trening?`, 'Zakończ i zapisz'))) return;
    const sess = { id: a.id, dayId: a.dayId, date: a.date, start: a.start, end: Date.now(), sets: a.sets };
    const records = allEx(day).filter((e) => {
      const before = history(e.id), mine = a.sets[e.id];
      return mine.length && before.length && score(bestSet(mine)) > Math.max(...before.map((h) => score(bestSet(h.sets))));
    }).length;
    const had = earnedBadges().map((x) => x.id);
    state.sessions.push(sess);
    const g = game();
    ui.summary = {
      streak: g.streak, badges: earnedBadges(g).filter((x) => !had.includes(x.id)).map((x) => x.id),
      dayId: a.dayId, sets: done, records,
      min: Math.max(1, Math.round((sess.end - sess.start) / 60000)),
      kg: Math.round(Object.values(a.sets).flat().reduce((n, x) => n + x.w * x.r, 0)),
    };
  }
  state.active = null;
  draft = null;
  save();
  go(ui.summary ? 'summary' : 'plan');
  if (ui.summary) { $('#party') && $('#party').remove(); sfx('workout'); if (ui.summary.badges.length) voiceStop(); else voice(voicePick('workout'), 2600); }
  if (ui.summary) setTimeout(() => sparksAt($('.summary .medal'), { count: 60, power: 1.8 }), 200);
  if (ui.summary && ui.summary.badges.length) { const ids = ui.summary.badges; setTimeout(() => showUnlocks(ids), 3600); }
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
  const had = earnedBadges().map((x) => x.id);
  state.sessions.push({ id: Date.now().toString(36), dayId, date: today(), start: Date.now(), end: Date.now(), cardio });
  save();
  const ids = earnedBadges().filter((x) => !had.includes(x.id)).map((x) => x.id);
  if (ids.length) setTimeout(() => showUnlocks(ids), 700);
  toast(`Zapisane · ${game().streak} z rzędu`);
  sparks(innerWidth / 2, innerHeight * 0.55, { count: 70, power: 1.6 });
  sfx('exercise');
}

/* ---------- Nawigacja i render ---------- */
function go(view) {
  ui.view = view;
  if (view === 'plan' || view === 'path' || view === 'progress' || view === 'food') ui.tab = view;
  if (typeof closeRecipe === 'function') closeRecipe();
  ui.tip = null;
  render();
  window.scrollTo(0, 0);
}
function render() {
  applyProfile();
  // Nowe konto bez odpowiedzi: najpierw dwa pytania (po pierwszym pobraniu danych z serwera, żeby nie pytać drugi raz na nowym urządzeniu).
  const onboard = !state.profile && (!account || sync.pulled);
  const full = onboard || ui.view === 'workout' || ui.view === 'interval' || ui.view === 'summary';
  document.body.classList.toggle('fullscreen', full);
  if (ui.view !== 'workout') ui.sheet = false;
  keepAwake(ui.view === 'workout' || ui.view === 'interval');
  document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === ui.tab));
  const views = { plan: viewPlan, workout: viewWorkout, interval: viewInterval, progress: viewProgress, exercise: viewExercise, settings: viewSettings, summary: viewSummary, path: viewPath, break: viewPath, food: viewFood };
  $('#view').innerHTML = onboard ? viewOnboard() : views[ui.view]();
  document.body.classList.toggle('sheet-open', (ui.view === 'workout' && ui.sheet) || ui.view === 'exercise');
  ui.sheetAnim = false;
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
    const br = !done && breakOn(isoDate(d));
    const mark = br ? '<span class="m pause">II</span>' : pd ? `<span class="m ${done ? 'done' : 'plan'}" data-color="${pd.color}">${done ? '✓' : ''}</span>` : '<span class="m"></span>';
    return `<button data-action="sel" data-i="${i}" class="${i === todayIdx ? 'today' : ''} ${i === ui.sel ? 'sel' : ''}" aria-label="${DOW_FULL[i]}${done ? ', zrobione' : br ? ', przerwa' : ''}">
      <span class="d">${DOW[i]}</span><span class="n">${d.getDate()}</span>${mark}</button>`;
  }).join('');

  let body;
  if (!day) {
    body = `<div class="card"><p class="eyebrow">${DOW_FULL[ui.sel]}</p><h2 style="color:var(--text);margin:4px 0 6px">Dzień wolny</h2>
      <p class="muted">Regeneracja. Jeśli chcesz nadrobić trening, wybierz jego dzień powyżej i zacznij go dziś.</p></div>`;
  } else if (day.type === 'strength') body = planStrength(day, dates);
  else body = planCardio(day, dates);

  const selBreak = breakOn(isoDate(dates[ui.sel]));
  if (selBreak && selBreak.type === 'wakacje') body = planStrength(VAC, dates) + '<p class="eyebrow" style="margin:4px 0 10px">Zwykły plan na ten dzień</p>' + body;
  const a = state.active;
  const resume = a ? `<button class="banner" data-color="${dayById(a.dayId).color}" data-action="resume"><span>Trening w toku: ${dayById(a.dayId).name}</span><span>Wróć ›</span></button>` : '';
  const itv = state.itv ? `<button class="banner" data-color="teal" data-action="open-interval"><span>Interwały w toku</span><span>Wróć ›</span></button>` : '';

  const streak = game().streak, onBreak = breakOn(today());
  const wk = new Set(state.sessions.filter((s) => s.date >= isoDate(dates[0]) && s.date <= isoDate(dates[6])).map((s) => s.dayId)).size;
  const todays = DAYS.find((d) => d.dow === todayIdx + 1);
  return `<div class="top"><div class="hello"><p>Cześć, ${USER}!</p><h1>${onBreak ? 'Dziś: ' + BREAK_TYPES[onBreak.type].toLowerCase() : todays ? 'Dziś: ' + todays.name : 'Dziś wolne'}</h1></div>
      <button class="stat fire ${streak ? '' : 'off'}" data-action="tab" data-tab="path" aria-label="Treningi z rzędu: ${streak}. Otwórz ścieżkę">${ICON.fire}${streak}</button>
      <span class="stat" style="color:var(--gold)" aria-label="Treningi w tym tygodniu: ${wk} z 5">${ICON.bolt}${wk}/5</span>
      <button class="icon-btn" data-action="settings" aria-label="Ustawienia">⚙</button></div>
    ${resume}${itv}${onBreak ? `<button class="banner pause" data-action="open-break"><span>Przerwa: ${BREAK_TYPES[onBreak.type].toLowerCase()} do ${fmtDate(onBreak.to)}</span><span>Zmień ›</span></button>` : ''}<div class="week">${strip}</div>${body}
    <div class="tips"><p class="eyebrow">Zasady planu</p>
    <details><summary>Superserie A → B</summary>
      <p>Bez przerwy między ćwiczeniami A i B. Odpocznij po B. Powtórz parę tyle razy, ile jest serii. Solo odpoczywaj po każdej serii.</p></details>
    <details><summary>Powrót i progresja</summary>
      <p>Siła, tyg. 1–2: po 2 serie, z zapasem 3 powtórzeń. Potem stopniowo dojdź do serii z tabeli, zostawiając 1–2 powtórzenia w zapasie.</p>
      <p>Gdy osiągniesz górny zakres w każdej serii, dołóż mały ciężar.</p>
      <p>Na drążku po 3 × 8 wydłużaj pierwszą serię do 12 powtórzeń.</p></details></div>`;
}

function planStrength(day, dates) {
  const rows = day.blocks.map((b) => {
    const pair = b.ex.length > 1 && !b.circuit;
    const inner = b.ex.map((e, k) => {
      const last = lastOf(e.id);
      const lastTxt = last ? `Ostatnio ${fmtDate(last.date)}: ${last.sets.map(fmtSetShort).join(' · ')}` : 'Brak zapisów';
      return `<button class="ex" data-action="open-ex" data-ex="${e.id}">
        <span class="thumb-wrap"><img class="thumb" src="img/${e.id}-1.jpg" alt="" loading="lazy">${pair ? `<span class="badge">${'AB'[k]}</span>` : ''}</span>
        <span class="name"><span>${e.name}${keyMark(e)}</span><small>${lastTxt}</small></span>
        <span class="target">${target(e)}<small>${b.circuit ? (k < b.ex.length - 1 ? 'przerwa ' + b.betweenLabel : 'po rundzie ' + b.restLabel) : !pair || k === 1 ? 'przerwa ' + b.restLabel : 'bez przerwy'}</small></span></button>`;
    }).join('');
    return pair ? `<div class="pair">${inner}</div>` : inner;
  }).join('');
  const vac = day === VAC;
  const vacGot = state.sessions.filter((x) => x.dayId === VAC.id && x.date >= isoDate(dates[0]) && x.date <= isoDate(dates[6])).length;
  const done = vac ? false : weekDone(day.id, dates);
  const isActive = state.active && state.active.dayId === day.id;
  return `<div class="card" data-color="${day.color}">
    <div class="row spread"><h2>${day.name}</h2><span class="eyebrow">${vac ? `Wakacje · ${vacGot} z ${VAC_PER_WEEK} w tym tyg.` : DOW_FULL[day.dow - 1] + (done ? ' · zrobione ✓' : '')}</span></div>
    ${!vac && state.startDate && state.startDate <= today() && game().weekNo <= 2 ? `<p class="small" style="margin-top:6px;color:var(--gold);font-weight:800">Tydzień ${game().weekNo} z 2 na powrót: po 2 serie, z zapasem 3 powtórzeń.</p>` : ''}
    ${vac ? '' : `<p class="muted small keylegend">${KEY_FLAME} kluczowe ćwiczenie – nie pomijaj</p>`}
    ${vac ? '<p class="muted small" style="margin-top:6px">2 rundy, 12–15 min, np. poniedziałek i czwartek. Zacznij od 2 minut marszu w miejscu, krążeń ramion i kilku przysiadów. Zostaw 2 powtórzenia w zapasie.</p>' : ''}
    <div class="ex-list">${rows}</div>
    <button class="btn" data-action="${isActive ? 'resume' : 'start'}" data-day="${day.id}">${isActive ? 'Wróć do treningu' : done ? 'Zrób jeszcze raz' : 'Zacznij trening'}</button>
    ${vac ? `<p style="margin-top:12px;color:var(--acc);font-weight:800">Masz tylko 7 minut? Zrób jedną rundę i zakończ trening.</p>
    <details style="margin-top:10px"><summary style="font-weight:800">Plecy bez plecaka</summary>
      <p class="muted small" style="margin-top:6px">Masz drążek? Zamiast wiosła zrób 3–6 podciągnięć w rundzie. Bez plecaka i drążka: połóż się na brzuchu, ręce wyciągnij przed siebie, unieś dłonie i 12–15 razy ściągnij łokcie do żeber.</p></details>` : ''}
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
    <p>${CARDIO_MIN[goalOf()]} min spokojnie na rowerze, w marszu lub w lekkim biegu.</p>${goalOf() === 'cut' ? '\n    <p class="muted">Przy redukcji dołóż codzienny ruch: celuj w 8–10 tys. kroków dziennie.</p>' : ''}
    <p class="muted">Utrzymuj tempo, w którym możesz mówić pełnymi zdaniami.</p>
    <div class="field"><label class="eyebrow" for="cardio-min">Czas (min)</label>
    <input id="cardio-min" class="set-input" inputmode="numeric" value="${CARDIO_MIN[goalOf()]}"></div>
    <button class="btn" data-action="log-cardio">Zapisz cardio</button></div>`;
}

function viewWorkout() {
  const a = state.active;
  if (!a) { ui.view = 'plan'; return viewPlan(); }
  const day = dayById(a.dayId);
  const t = currentTarget(a);
  const totalSets = allEx(day).reduce((n, e) => n + e.sets, 0);
  const doneSets = allEx(day).reduce((n, e) => n + Math.min(e.sets, doneCount(a, e.id)), 0);

  let rest = '';
  if (a.restEnd && t && !t.editing) {
    rest = `<div class="restbar" id="rest"><div class="row spread">
      <div><p class="eyebrow" id="rest-label" style="color:inherit">Przerwa</p><div class="time" id="rest-time"></div></div>
      <div class="row"><button class="chip" data-action="rest-add" data-s="30">+30 s</button><button class="chip" data-action="rest-skip">Pomiń</button></div>
      </div><i class="fill" id="rest-fill"></i></div>`;
  }

  let now;
  if (!t) {
    ui.sheet = false;
    now = `<div class="card now"><h2>Wszystkie serie zrobione</h2><p class="muted" style="margin-top:6px">Dobra robota. Zapisz trening.</p>
      <button class="btn" data-action="finish">Zakończ i zapisz</button></div>`;
  } else {
    ensureDraft(a, t);
    const e = t.ex;
    const last = lastOf(e.id);
    now = `<div class="now">
      <div class="row">${t.letter ? `<span class="badge">${t.letter}</span>` : ''}<h2>${e.name}</h2></div>
      ${demo(e, 'compact')}
      ${day === VAC && e.note ? `<p class="muted small" style="margin-top:8px">${e.note}</p>` : ''}
      <p class="setno">${t.editing ? 'Poprawka: ' : ''}${day === VAC ? 'Runda' : 'Seria'} ${t.set + 1} z ${e.sets} · cel ${repRange(e)}</p>
      <p class="muted small">${last ? `Ostatnio ${fmtDate(last.date)}: ${last.sets.map(fmtSetShort).join(' · ')}` : 'Pierwszy raz. Zacznij ostrożnie.'}</p>
      ${last ? `<p class="small" style="margin-top:4px;color:var(--gold)">${progression(e).next}</p>` : ''}
      <div class="field"><label class="eyebrow" for="in-w">${e.bw ? 'Dodatkowe obciążenie (kg)' : day === VAC ? 'Waga plecaka (kg), jeśli znasz' : 'Obciążenie (kg)'}</label>
        <div class="stepper"><button data-action="step" data-f="w" data-d="-2.5">−2,5</button><button data-action="step" data-f="w" data-d="-1">−1</button>
        <input id="in-w" inputmode="decimal" autocomplete="off" value="${fmtNum(draft.w)}">
        <button data-action="step" data-f="w" data-d="1">+1</button><button data-action="step" data-f="w" data-d="2.5">+2,5</button></div></div>
      <div class="field"><label class="eyebrow" for="in-r">${e.unit === 's' ? 'Czas (sekundy)' : 'Powtórzenia'}</label>
        <div class="stepper"><button data-action="step" data-f="r" data-d="-1">−1</button>
        <input id="in-r" inputmode="numeric" autocomplete="off" value="${draft.r}">
        <button data-action="step" data-f="r" data-d="1">+1</button></div></div>
      <button class="btn" data-action="done">${t.editing ? 'Zapisz poprawkę' : 'Seria zrobiona ✓'}</button>
      ${t.editing ? '<button class="btn danger" data-action="del-set">Usuń tę serię</button><button class="btn ghost" data-action="cancel-edit">Anuluj</button>' : ''}
      ${loadCard(e, a.sets[e.id], ui.sheetAnim)}
    </div>`;
  }

  const list = day.blocks.map((b) => {
    const pair = b.ex.length > 1 && !b.circuit;
    const inner = b.ex.map((e, k) => {
      const sets = a.sets[e.id] || [];
      const chips = Array.from({ length: Math.max(e.sets, sets.length) }, (_, i) => sets[i]
        ? `<button data-action="edit-set" data-ex="${e.id}" data-i="${i}" aria-label="Popraw serię ${i + 1}">${fmtSetShort(sets[i])}</button>`
        : `<span class="todo">${i + 1}</span>`).join('');
      const cur = t && t.ex.id === e.id, fin = sets.length >= e.sets;
      return `<div class="ex ${cur ? 'cur' : ''} ${fin ? 'fin' : ''}" data-action="jump" data-ex="${e.id}" role="button">
        <span class="thumb-wrap"><img class="thumb" src="img/${e.id}-1.jpg" alt="" loading="lazy">${pair ? `<span class="badge">${'AB'[k]}</span>` : ''}</span>
        <span class="name"><span>${e.name}${keyMark(e)}</span><div class="chips">${chips}</div></span>${fin ? `<span class="tick">${ICON.check}</span>` : '<span class="chev">›</span>'}</div>`;
    }).join('');
    return pair ? `<div class="pair">${inner}</div>` : inner;
  }).join('');

  const exList = allEx(day);
  const open = ui.sheet && t;
  const anim = ui.sheetAnim ? 'enter' : '';
  const sheet = open ? `<div class="exsheet-back ${anim}" data-action="sheet-close"></div>
    <div class="exsheet ${anim}" role="dialog" aria-modal="true" aria-label="${t.ex.name}">
      <div class="exsheet-head"><div><p class="eyebrow">${day.name} · ćwiczenie ${exList.indexOf(t.ex) + 1} z ${exList.length}</p><p class="muted small">Plan dnia czeka w tle.</p></div>
        <button class="btn ghost" data-action="sheet-close">Plan dnia ▾</button></div>
      ${rest}${now}</div>` : '';
  const cont = t ? `<button class="btn" data-action="sheet-open">${a.restEnd ? 'Wróć do' : doneSets ? 'Dalej' : 'Zacznij'}: ${t.ex.name}</button>` : '';

  return `<div data-color="${day.color}">
    <div class="lesson-top"><button class="icon-btn flat" data-action="tab" data-tab="plan" aria-label="Wróć do planu, trening zostaje w toku">✕</button>
      <div class="track" role="progressbar" aria-valuemin="0" aria-valuemax="${totalSets}" aria-valuenow="${doneSets}"><i style="width:${(doneSets / totalSets) * 100}%"></i></div>
      <span class="sub" ${open ? '' : 'id="elapsed"'}></span></div>
    ${open ? '' : rest}${t ? '' : now}
    <div class="card"><h2>${day.name}</h2><p class="eyebrow" style="margin-top:2px">${doneSets} z ${totalSets} serii</p><p class="muted small" style="margin-top:6px">Dotknij ćwiczenia, aby je otworzyć. Dotknij serii, aby ją poprawić.</p><div class="prog">${list}</div></div>
    <div class="stack">${cont}${t ? '<button class="btn ghost" data-action="finish">Zakończ trening</button>' : ''}</div>
    ${sheet}
  </div>`;
}

function viewSummary() {
  const m = ui.summary;
  const day = dayById(m.dayId);
  return `<div class="summary" data-color="${day.color}">
    <div class="medal">${ICON.check}</div>
    <h1>Świetna robota, ${USER}!</h1>
    <p class="muted" style="margin-top:6px">${day.name} zaliczone${m.records ? ` · nowe rekordy: ${m.records}` : ''}</p>
    <div class="tiles"><div class="tile"><b>${m.sets}</b><span>serii</span></div><div class="tile"><b>${m.min}</b><span>minut</span></div><div class="tile"><b>${fmtNum(m.kg)}</b><span>kg razem</span></div></div>
    <p class="stat fire" style="justify-content:center;font-size:22px;margin-bottom:${m.badges.length ? 10 : 24}px">${ICON.fire}${m.streak} z rzędu</p>
    ${m.badges.length ? `<p class="eyebrow" style="color:var(--gold)">Nowa odznaka</p><div class="neon-grid" style="justify-content:center;margin-bottom:14px">${allBadges().filter((x) => m.badges.includes(x.id)).map((x) => badgeTile(x, true)).join('')}</div>` : ''}
    <button class="btn" data-action="summary-done">Dalej</button></div>`;
}

function badgeTile(x, isNew) {
  return `<button class="neon-tile ${x.on ? 'on' : ''}" data-action="badge" data-id="${x.id}" aria-label="${x.title}: ${x.desc}${x.on ? ', zdobyta' : ', do zdobycia'}">
    ${isNew ? '<span class="new-tag">Nowa</span>' : ''}${badgeSvg(x, x.on, isNew ? 'flicker' : '')}
    <b>${x.title}</b><small>${x.desc}</small></button>`;
}
function showUnlocks(ids) {
  const items = allBadges().filter((x) => ids.includes(x.id));
  if (items.length) badgeShow(items, true, () => { sfx('neon'); setTimeout(() => sfx('badge'), 450); voice(voicePick('badge'), 2300); });
}

function viewPath() {
  const g = game();
  const todayIdx = (new Date().getDay() + 6) % 7;
  const cur = weekDates();
  const weekAt = (off) => weekDates(new Date(cur[0].getFullYear(), cur[0].getMonth(), cur[0].getDate() + 7 * off));
  const pausedIn = (dates, done) => (d) => !done.has(d.id) && breakOn(isoDate(dates[d.dow - 1]));
  const paused = pausedIn(cur, g.done);
  const pending = DAYS.filter((d) => !g.done.has(d.id) && !paused(d));
  const todays = pending.find((d) => d.dow === todayIdx + 1);
  const overdue = pending.filter((d) => d.dow < todayIdx + 1);
  let msg;
  if (!g.total) msg = 'Zrób pierwszy trening, żeby zacząć ciąg.';
  else if (g.vacNeed) {
    const left = g.vacNeed - g.vacGot;
    msg = `Wakacje${g.onBreak ? ' do ' + fmtDate(g.onBreak.to) : ''}. Minimum bez siłowni: ${Math.min(g.vacGot, g.vacNeed)} z ${g.vacNeed} w tym tygodniu. ${left > 0 ? `Zrób jeszcze ${left} do niedzieli, żeby utrzymać ciąg.` : 'Ciąg jest bezpieczny.'}`;
  } else if (g.onBreak) msg = `Przerwa (${BREAK_TYPES[g.onBreak.type].toLowerCase()}) do ${fmtDate(g.onBreak.to)}. Ciąg jest zamrożony i nie przepadnie.`;
  else if (!pending.length) msg = g.done.size === DAYS.length ? 'Tydzień zaliczony w całości. Odpocznij do poniedziałku.' : 'Reszta tygodnia to przerwa. Ciąg jest bezpieczny.';
  else {
    msg = todays ? `Dziś ${todays.name}. Zrób go, a ciąg wzrośnie do ${g.streak + 1}.` : overdue.length ? '' : `Na dziś wszystko zrobione. Następny: ${pending[0].name}.`;
    if (overdue.length) msg += ` Do nadrobienia do niedzieli: ${overdue.map((d) => d.name).join(', ')}. Inaczej ciąg wróci do zera.`;
  }
  const head = `<div class="card streak ${g.streak ? '' : 'off'}"><div class="row"><span class="flame">${ICON.fire}</span>
      <div><div class="num">${g.streak}</div><p class="eyebrow">${g.streak === 1 ? 'trening z rzędu' : 'treningów z rzędu'}</p></div>
      <div style="margin-left:auto;text-align:right"><p class="eyebrow">Rekord</p><b style="font-size:22px">${g.best}</b></div></div>
    <p style="margin-top:10px">${msg.trim()}</p></div>`;

  const OFF = [0, -46, -66, -46, 0];
  const nextUp = todays || pending[0];
  const unit = (off) => {
    const locked = off > 0, no = g.weekNo + off, dates = weekAt(off), side = off % 2 ? -1 : 1;
    const done = locked ? new Set() : g.done;
    const isPaused = pausedIn(dates, done);
    const nodes = DAYS.map((d, i) => {
      const ok = done.has(d.id), br = isPaused(d), cur = !locked && nextUp === d;
      const cls = ok ? 'done' : br ? 'paused' : locked ? 'locked' : cur ? 'cur' : 'open';
      const inner = `${cur ? '<span class="bubble">Start</span>' : ''}<span class="disc">${ok ? ICON.check : br ? ICON.pause : DOW[d.dow - 1]}</span><span class="cap">${br ? `${d.name} · ${BREAK_TYPES[br.type].toLowerCase()}` : d.name}</span>`;
      return `<div class="node ${cls}" data-color="${d.color}" style="transform:translateX(${OFF[i] * side}px)">
        ${locked ? `<div class="hit">${inner}</div>` : `<button class="hit" data-action="node" data-i="${d.dow - 1}" aria-label="${d.name}${ok ? ', zrobione' : ''}">${inner}</button>`}</div>`;
    }).join('');
    const need = locked ? vacNeed(dates[0]) : g.vacNeed, got = locked ? 0 : g.vacGot;
    const vacNodes = Array.from({ length: Math.max(need, got) }, (_, i) => {
      const ok = i < got;
      const inner = `<span class="disc">${ok ? ICON.check : 'MIN'}</span><span class="cap">Minimum bez siłowni ${i + 1}</span>`;
      return `<div class="node ${ok ? 'done' : locked ? 'locked' : 'open'}" data-color="green" style="transform:translateX(${i % 2 ? 46 : -46}px)">
        ${locked ? `<div class="hit">${inner}</div>` : `<button class="hit" data-action="vac-node">${inner}</button>`}</div>`;
    }).join('');
    const full = !locked && g.done.size === DAYS.length;
    return `<div class="unit ${locked ? 'locked' : ''}"><div class="unit-head"><div><p class="eyebrow">Tydzień ${no}</p><b>${locked ? `${fmtDate(isoDate(dates[0]))} – ${fmtDate(isoDate(dates[6]))}` : `${g.done.size} z 5 treningów`}</b></div>${locked ? '' : `<span>${full ? '5/5' : 'w toku'}</span>`}</div>
      ${nodes}${vacNodes}<div class="node chest ${full ? 'done' : 'locked'}" style="transform:translateX(${46 * side}px)"><div class="hit"><span class="disc">5/5</span><span class="cap">${full ? 'Pełny tydzień' : 'Nagroda za pełny tydzień'}</span></div></div></div>`;
  };

  const list = allBadges(g);
  const seen = state.seenBadges || [];
  const fresh = list.filter((x) => x.on && !seen.includes(x.id)).map((x) => x.id);
  const groups = [...new Set(BADGES.map((b) => b.group || b.title))];
  const badges = groups.map((title) => {
    const mine = list.filter((x) => (x.b.group || x.b.title) === title), b = mine[0].b;
    const have = g[b.key], nxt = b.levels.find((n) => n > have);
    const hint = b.group ? `${mine.filter((x) => x.on).length} z ${mine.length}` : nxt ? `masz ${have} · następna za ${nxt - have}` : 'komplet';
    return `<div class="badges"><div class="row spread"><b>${title}</b><span class="muted small">${hint}</span></div>
      <div class="neon-grid">${mine.map((x) => badgeTile(x, fresh.includes(x.id))).join('')}</div></div>`;
  }).join('');
  const tab = ui.pathTab || 'path', onBadges = tab === 'badges';
  if (onBadges && fresh.length) setTimeout(() => { state.seenBadges = seen.concat(fresh); save(); }, 0);
  const count = earnedBadges(g).length, all = BADGES.reduce((n, b) => n + b.levels.length, 0);

  return `<div class="top"><div class="hello"><p>${USER}</p><h1>Ścieżka</h1></div><button class="icon-btn" data-action="settings" aria-label="Ustawienia">⚙</button></div>
    <div class="seg subtabs" role="tablist">${[['path', 'Ścieżka'], ['badges', `Odznaki ${count}${fresh.length ? ' •' : ''}`], ['break', g.onBreak ? 'Przerwa •' : 'Przerwa']].map(([k, label]) =>
      `<button role="tab" aria-selected="${tab === k}" data-action="path-tab" data-t="${k}" class="${tab === k ? 'on' : ''}">${label}</button>`).join('')}</div>
    ${tab === 'break' ? breakBody() : ''}
    ${tab === 'break' ? '' : onBadges
      ? `<div class="card"><div class="row spread"><h2 style="font-size:20px;color:var(--text)">Odznaki</h2><span class="stat" style="color:var(--gold)">${count}/${all}</span></div>${badges}</div>`
      : head + [0, 1, 2, 3, 4, 5].map(unit).join('') + '<p class="muted small" style="text-align:center;margin-bottom:10px">Kolejne tygodnie pojawią się tutaj same.</p>'}`;
}

function breakBody() {
  const t = today();
  const plus = new Date(); plus.setDate(plus.getDate() + 6);
  const type = ui.breakType || 'wakacje';
  const list = (state.breaks || []).slice().sort((a, b) => (a.from < b.from ? 1 : -1)).map((b) => {
    const st = b.to < t ? 'zakończona' : b.from > t ? 'zaplanowana' : 'trwa';
    return `<div class="list-row"><span class="grow">${BREAK_TYPES[b.type]}<small class="muted" style="display:block">${fmtDate(b.from)}.${b.from.slice(0, 4)} – ${fmtDate(b.to)}.${b.to.slice(0, 4)} · ${st}</small></span>
      ${st === 'trwa' ? `<button class="btn ghost" style="width:auto;font-size:13px" data-action="end-break" data-id="${b.id}">Zakończ</button>` : ''}
      <button class="icon-btn" data-action="del-break" data-id="${b.id}" aria-label="Usuń przerwę">✕</button></div>`;
  }).join('');
  return `<div class="card stack"><p class="muted">W czasie przerwy opuszczone treningi nie zerują ciągu. Dni przerwy są oznaczone na ścieżce i w planie tygodnia. Na wakacjach obowiązuje minimum bez siłowni: 2 krótkie treningi w tygodniu.</p>
      <div class="seg">${Object.entries(BREAK_TYPES).map(([k, v]) => `<button data-action="break-type" data-t="${k}" class="${type === k ? 'on' : ''}">${v}</button>`).join('')}</div>
      <div><label class="eyebrow" for="break-from">Od</label><input class="set-input" type="date" id="break-from" value="${t}"></div>
      <div><label class="eyebrow" for="break-to">Do (włącznie)</label><input class="set-input" type="date" id="break-to" value="${isoDate(plus)}"></div>
      <button class="btn" data-action="save-break">Zapisz przerwę</button></div>
    <div class="card"><p class="eyebrow">Twoje przerwy</p>${list || '<p class="muted" style="margin-top:6px">Brak przerw.</p>'}</div>`;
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

  const ready = [];
  const groups = [...DAYS, VAC].filter((d) => d.blocks && (d !== VAC || allEx(VAC).some((e) => history(e.id).length))).map((d) => {
    const rows = allEx(d).map((e) => {
      const pr = progression(e);
      if (pr && pr.ready) ready.push(e);
      const sub = pr ? `${fmtSet(pr.b, e)}${pr.change ? ' · ' + pr.change : ''}` : 'Brak zapisów';
      return `<button class="list-row prow" data-action="open-ex" data-ex="${e.id}">
        <span class="grow">${e.name}<small>${sub}</small>${pr && pr.ready ? '<span class="chip-up">▲ Dołóż ciężar</span>' : ''}</span>
        ${pr ? spark(pr.trend) : ''}<span class="chev">›</span></button>`;
    }).join('');
    return `<div class="card" data-color="${d.color}"><h2 style="font-size:18px;margin-bottom:4px">${d.name}</h2>${rows}</div>`;
  }).join('');
  const readyCard = ready.length ? `<div class="card tint" style="--acc:var(--gold)"><p class="eyebrow" style="color:var(--gold)">Gotowe na większy ciężar</p>
    <p class="muted small" style="margin:4px 0 6px">Ostatnio górny zakres powtórzeń w każdej serii.</p>
    ${ready.map((e) => `<button class="list-row" data-action="open-ex" data-ex="${e.id}"><span class="grow">${e.name}</span><span class="chev">›</span></button>`).join('')}</div>` : '';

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

  return `<div class="top"><div class="hello"><p>${USER}</p><h1>Postępy</h1></div>
      <button class="icon-btn" data-action="settings" aria-label="Ustawienia">⚙</button></div>
    ${goal}
    <div class="tiles"><div class="tile"><b>${week}/5</b><span>ten tydzień</span></div><div class="tile"><b>${month}</b><span>ostatnie 30 dni</span></div><div class="tile"><b>${state.sessions.length}</b><span>razem</span></div></div>
    ${state.startDate ? `<p class="muted small" style="margin:-4px 0 14px">Trenujesz od ${fmtDate(state.startDate)}.${state.startDate.slice(0, 4)} · tydzień ${game().weekNo}</p>` : ''}${readyCard}${groups}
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
  const mark = (i) => {
    if (i === 0) return '';
    const d = score(bestSet(h[i].sets)) - score(bestSet(h[i - 1].sets));
    return d > 0 ? '<span style="color:var(--green)">▲ lepiej</span>' : d < 0 ? '<span style="color:var(--danger)">▼ słabiej</span>' : '<span class="muted">= bez zmian</span>';
  };
  const table = h.map((x, i) => `<div class="list-row"><span class="date">${fmtDate(x.date)}.${x.date.slice(2, 4)}<small>${mark(i)}</small></span>
    <span class="sets">${x.sets.map(fmtSetShort).join(' · ')}</span></div>`).reverse().join('');
  const pr = progression(e);
  const stats = pr ? `<div class="tiles"><div class="tile"><span>Start</span><b>${fmtSetShort(pr.b0)}</b></div>
      <div class="tile"><span>Teraz</span><b>${fmtSetShort(pr.b)}</b></div>
      <div class="tile"><span>Rekord ${fmtDate(pr.rec.date)}</span><b>${fmtSetShort(bestSet(pr.rec.sets))}</b></div></div>
    <div class="card ${pr.ready ? 'tint' : ''}" ${pr.ready ? 'style="--acc:var(--gold)"' : ''}><p class="eyebrow">${pr.ready ? 'Czas na progres' : 'Następny krok'}</p>
      <p style="margin-top:4px;font-weight:800">${pr.next}</p>
      <div class="goal"><div class="bar"><i style="width:${Math.min(100, (pr.reps / pr.goal) * 100)}%"></i></div></div>
      <p class="muted small">${pr.change ? pr.change.replace(/^./, (c) => c.toUpperCase()) + ' · ' : ''}${h.length} ${h.length === 1 ? 'trening' : h.length < 5 ? 'treningi' : 'treningów'} z tym ćwiczeniem</p></div>` : '';
  const under = ({ progress: viewProgress, path: viewPath }[ui.tab] || viewPlan)();
  const anim = ui.sheetAnim ? 'enter' : '';
  return `${under}<div class="exsheet-back ${anim}" data-action="tab" data-tab="${ui.tab}"></div>
    <div class="exsheet ${anim}" data-color="${e.day.color}" role="dialog" aria-modal="true" aria-label="${e.name}">
    <div class="exsheet-head"><h1 style="font-size:22px">${e.name}${keyMark(e)}</h1><button class="btn ghost" data-action="tab" data-tab="${ui.tab}">Zamknij ✕</button></div>
    ${demo(e)}
    <p class="muted small" style="margin:8px 0 14px">${e.day.name} · ${target(e)}${e.note ? ' · ' + e.note : ''}</p>
    ${stats}
    <div class="card"><p class="eyebrow">${title}</p>
      ${pts.length ? chart(pts, ui.tip != null ? ui.tip : pts.length - 1, anim ? 'draw' : '') + `<p class="tip">${tip}</p>` : '<p class="muted" style="margin-top:8px">Brak zapisów. Wykres pojawi się po pierwszym treningu.</p>'}</div>
    ${h.length ? loadCard(e, null, !!anim) : ''}
    <div class="card"><p class="eyebrow">Treningi (kg × powt.)</p>${table || '<p class="muted">—</p>'}</div></div>`;
}

function chart(pts, selIdx, cls = '') {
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
  const line = pts.length > 1 ? `<polyline class="ln" pathLength="1" points="${pts.map((p, i) => `${x(i)},${y(p.v)}`).join(' ')}"/>` : '';
  const dots = pts.map((p, i) => `<circle class="pt ${i === selIdx ? 'sel' : ''}" cx="${x(i)}" cy="${y(p.v)}" r="${i === selIdx ? 6 : 4}"/>`).join('');
  const hits = pts.map((p, i) => `<circle class="hit" data-action="tip" data-i="${i}" cx="${x(i)}" cy="${y(p.v)}" r="16"/>`).join('');
  const xl = `<text x="${x(0)}" y="${H - 6}" text-anchor="${pts.length === 1 ? 'middle' : 'start'}">${fmtDate(pts[0].date)}</text>` +
    (pts.length > 1 ? `<text x="${W - R}" y="${H - 6}" text-anchor="end">${fmtDate(pts[pts.length - 1].date)}</text>` : '');
  return `<svg class="chart ${cls}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Wykres postępu, tabela poniżej">${grid}${line}${dots}${hits}${xl}</svg>`;
}

function loadHistory(e, liveSets) {
  const h = history(e.id).map((x) => ({ date: x.date, sets: x.sets }));
  if (liveSets && liveSets.length) h.push({ date: today(), sets: liveSets });
  const weighted = h.some((x) => x.sets.some((s) => s.w > 0));
  const avg = (sets, k) => Math.round((sets.reduce((n, x) => n + x[k], 0) / sets.length) * 10) / 10;
  return { weighted, pts: h.map((x) => ({ date: x.date, v: avg(x.sets, weighted ? 'w' : 'r') })) };
}
function loadCard(e, liveSets, anim) {
  const { weighted, pts } = loadHistory(e, liveSets);
  const last = pts[pts.length - 1], prev = pts[pts.length - 2];
  const diff = prev ? Math.round((last.v - prev.v) * 10) / 10 : 0;
  const unit = weighted ? ' kg' : e.unit === 's' ? ' s' : ' powt.';
  return `<div class="card loadcard"><div class="row spread"><p class="eyebrow">${weighted ? 'Historia obciążenia · średnia z serii' : 'Historia · średnia z serii'}</p>
      ${last ? `<b>${fmtNum(last.v)}${unit}${diff ? ` <span style="color:var(--${diff > 0 ? 'green' : 'danger'})">${diff > 0 ? '▲' : '▼'} ${fmtNum(Math.abs(diff))}</span>` : ''}</b>` : ''}</div>
    ${pts.length ? chart(pts, pts.length - 1, anim ? 'draw' : '') : '<p class="muted small" style="margin-top:6px">Wykres pojawi się po pierwszej serii.</p>'}</div>`;
}

function viewSettings() {
  const planText = !account ? '' : account.plan === 'granted' ? 'Dostęp bez opłat' : account.plan === 'active' ? 'Subskrypcja aktywna' : 'Brak aktywnej subskrypcji';
  const syncBox = !account
    ? `<div class="card"><h2 style="font-size:18px;color:var(--text)">Konto</h2><p class="muted small" style="margin-top:6px">Podgląd bez konta. Dane są zapisane tylko na tym urządzeniu.</p></div>`
    : `<div class="card stack"><h2 style="font-size:18px;color:var(--text)">Konto</h2>
      <p class="muted small">${esc(account.email)} · ${planText}</p>
      <label class="small muted" for="acc-name">Imię (tak zwraca się do Ciebie aplikacja)</label>
      <input class="set-input" id="acc-name" maxlength="30" autocomplete="given-name" value="${esc(account.name)}">
      <button class="btn ghost" data-action="acc-name">Zapisz imię</button>
      ${account.billing ? '<button class="btn ghost" data-action="acc-portal">Zarządzaj subskrypcją</button>' : ''}
      <p class="small muted">Kopia danych na serwerze: ${esc(sync.status)}</p>
      <details class="stack"><summary class="small" style="font-weight:800;cursor:pointer">Zmień hasło</summary>
        <input class="set-input" id="pass-cur" type="password" autocomplete="current-password" placeholder="Obecne hasło" style="margin-top:10px">
        <input class="set-input" id="pass-new" type="password" autocomplete="new-password" placeholder="Nowe hasło (min. 8 znaków)" style="margin-top:8px">
        <button class="btn ghost" data-action="acc-pass" style="margin-top:8px">Zmień hasło</button></details>
      <button class="btn ghost" data-action="acc-logout">Wyloguj</button></div>`;
  return `<div class="top"><button class="icon-btn" data-action="tab" data-tab="${ui.tab}" aria-label="Wróć">‹</button><h1>Ustawienia</h1></div>
    <div class="card stack"><h2 style="font-size:18px;color:var(--text)">Twój plan</h2>
      <div class="seg">${SEXES.map(([k, n]) => `<button data-action="prof-set" data-k="sex" data-v="${k}" class="${state.profile && state.profile.sex === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="stack" style="gap:8px">${PGOALS.map(([k, n, d]) => `<button class="opt ${goalOf() === k && state.profile ? 'on' : ''}" data-action="prof-set" data-k="goal" data-v="${k}"><b>${n}</b><small>${d}</small></button>`).join('')}</div>
      ${state.profile ? `<p class="muted small">${planSummary(state.profile)}</p>` : ''}</div>
    <div class="card stack"><h2 style="font-size:18px;color:var(--text)">Start treningów</h2>
      <p class="muted small">Od tej daty liczą się tygodnie na ścieżce i ciąg. Dni sprzed startu nie zerują ciągu.</p>
      <input class="set-input" type="date" id="start-date" value="${state.startDate || ''}" aria-label="Data startu treningów">
      <button class="btn ghost" data-action="save-start">Zapisz datę startu</button></div>
    <div class="card stack"><h2 style="font-size:18px;color:var(--text)">Dźwięki</h2>
      <p class="muted small">Brawa i fanfary po serii, ćwiczeniu, treningu i przy nowej odznace. Sygnał końca przerwy działa niezależnie.</p>
      <div class="seg"><button data-action="sound" data-v="on" class="${soundOn() ? 'on' : ''}">Włączone</button><button data-action="sound" data-v="off" class="${soundOn() ? '' : 'on'}">Wyłączone</button></div>
      ${HAS_VOICE ? `      <p class="muted small">Głos, który gratuluje Ci po imieniu:</p>
      <div class="seg"><button data-action="voice" data-v="on" class="${voiceOn() ? 'on' : ''}">Głos włączony</button><button data-action="voice" data-v="off" class="${voiceOn() ? '' : 'on'}">Bez głosu</button></div>
` : ''}
      <button class="btn ghost" data-action="sound-test">Posłuchaj próbki</button></div>
    <div class="card stack"><h2 style="font-size:18px;color:var(--text)">Instalacja na telefonie</h2>
      <p class="muted small">iPhone: Safari → Udostępnij → „Do ekranu początkowego”. Android: Chrome → menu → „Zainstaluj aplikację”.</p></div>
    ${syncBox}
    <div class="card stack"><h2 style="font-size:18px;color:var(--text)">Dane</h2>
      <p class="muted small">Zapisanych treningów: ${state.sessions.length}</p>
      <button class="btn" data-action="export-csv">Pobierz historię treningów (CSV)</button>
      <button class="btn ghost" data-action="copy-csv">Kopiuj historię do schowka</button>
      <p class="muted small">Plik CSV otworzysz w Excelu lub Arkuszach Google: każda seria to osobny wiersz z datą, ćwiczeniem, obciążeniem i powtórzeniami.</p>
      <button class="btn ghost" data-action="export">Pobierz pełną kopię (plik JSON)</button>
      <button class="btn ghost" data-action="import">Wczytaj kopię z pliku</button>
      <input type="file" id="import-file" accept="application/json,.json" hidden></div>
    <div class="card stack"><h2 style="font-size:18px;color:var(--text)">Reset danych</h2>
      <p class="muted small">Usuwa wszystkie treningi, ciąg i odznaki. Wpisz słowo ${RESET_WORD}, aby potwierdzić.</p>
      <input class="set-input" id="reset-code" autocomplete="off" autocapitalize="characters" placeholder="${RESET_WORD}">
      <button class="btn danger solid" data-action="reset">Zresetuj dane</button></div>`;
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
    store.set(KEY, JSON.stringify(state));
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
      store.set(KEY, JSON.stringify(state));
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

/* ---------- Świętowanie po całym ćwiczeniu ---------- */
// GIF-y leżą w public/gif; gdy lista jest pusta albo plik się nie wczyta, pokazujemy własną animację.
const GIFS = [];
const LINES = [
  'Drążek prosi o litość.', 'Hantle już się Ciebie boją.', 'Koszulki zaczynają się martwić o rękawy.',
  'Kanapa płacze, że dziś jej nie wybrałeś.', 'Jeszcze trochę i będziesz otwierał słoiki całej rodzinie.',
  `Grawitacja: 0, ${USER}: 1.`, 'Muscle-up właśnie zrobił się o krok bliżej.', 'To nie pot, to tłuszcz płacze.',
  'Schody ruchome? Nie znam.', 'Lustro w szatni już się nie może doczekać.', 'Jutro będzie bolało. To dobrze.',
  'Kolejne odhaczone. Maszyna.', 'Trener by się wzruszył.', 'Tego nie da się już cofnąć. Zrobione.',
];
const SCENES = [
  `<svg viewBox="0 0 512 512" class="scene"><g fill="#ffc800" stroke="#ffc800" stroke-linecap="round" stroke-linejoin="round">
    <path d="M96 372 L392 392" fill="none" stroke-width="112"/><path d="M392 384 L340 190" fill="none" stroke-width="96"/>
    <ellipse class="pump" cx="226" cy="318" rx="118" ry="92" stroke="none"/>
    <rect x="262" y="76" width="134" height="124" rx="50" stroke="none"/><rect x="244" y="112" width="60" height="62" rx="28" stroke="none"/></g></svg>`,
  `<svg viewBox="0 0 512 512" class="scene"><g class="lift" fill="#93d333"><rect x="150" y="226" width="212" height="48" rx="14"/>
    <rect x="116" y="158" width="58" height="184" rx="22"/><rect x="338" y="158" width="58" height="184" rx="22"/>
    <rect x="74" y="194" width="48" height="112" rx="20"/><rect x="390" y="194" width="48" height="112" rx="20"/></g></svg>`,
  `<svg viewBox="0 0 512 512" class="scene"><path class="burn" fill="#ff9f1a" d="M256 60c20 70 110 120 110 230a110 110 0 0 1-220 0c0-36 14-66 34-90 6 30 20 46 38 54-8-70 8-150 38-194z"/></svg>`,
];
let lastPick = '';
function pick(list) {
  let x;
  do { x = list[Math.floor(Math.random() * list.length)]; } while (list.length > 1 && x === lastPick);
  return (lastPick = x);
}
function celebrate(names) {
  const old = $('#party');
  if (old) old.remove();
  const el = document.createElement('div');
  el.id = 'party';
  const scene = SCENES[Math.floor(Math.random() * SCENES.length)];
  const gif = GIFS.length ? GIFS[Math.floor(Math.random() * GIFS.length)] : null;
  const spoken = voiceOn() ? voicePick('ex') : null; // przy włączonym głosie napis i kwestia są te same
  el.innerHTML = `<canvas></canvas><div class="party-card" role="dialog" aria-modal="true">
    <div class="party-media">${gif ? `<img src="${gif.src}" alt="">` : scene}</div>
    <p class="eyebrow" style="color:var(--gold)">Ćwiczenie zaliczone</p>
    <h2>${names.map(esc).join(' + ')}</h2>
    <p class="party-line">${esc(spoken ? spoken[1] : pick(LINES))}</p>
    <button class="btn" data-action="party-close">Dalej</button></div>`;
  document.body.appendChild(el);
  if (!gif) partyScene(el.querySelector('.party-media'));
  const img = el.querySelector('img');
  if (img) img.onerror = () => { el.querySelector('.party-media').innerHTML = scene; };
  sfx('exercise');
  if (spoken) voice(spoken[0], 1500);
  confetti(el.querySelector('canvas'));
  [0, 260].forEach((ms, i) => setTimeout(() => sparks(innerWidth * [0.35, 0.65][i], innerHeight * 0.4, { count: 45, power: 1.6 }), ms));
}
function confetti(cv) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const dpr = 1;
  const W = (cv.width = innerWidth * dpr), H = (cv.height = innerHeight * dpr);
  const ctx = cv.getContext('2d');
  const colors = ['#93d333', '#ff9f1a', '#49c0f8', '#ce82ff', '#ffc800', '#ff6b6b'];
  const bits = Array.from({ length: 90 }, (_, i) => ({
    x: W / 2 + (Math.random() - 0.5) * W * 0.3, y: H * 0.35,
    vx: (Math.random() - 0.5) * 22 * dpr, vy: -(6 + Math.random() * 18) * dpr,
    s: (6 + Math.random() * 8) * dpr, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: colors[i % colors.length],
  }));
  const t0 = performance.now();
  (function frame(now) {
    if (!cv.isConnected) return;
    ctx.clearRect(0, 0, W, H);
    const age = now - t0;
    for (const b of bits) {
      b.vy += 0.45 * dpr; b.vx *= 0.99; b.x += b.vx; b.y += b.vy; b.r += b.vr;
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r);
      ctx.globalAlpha = Math.max(0, 1 - age / 3500);
      ctx.fillStyle = b.c; ctx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); ctx.restore();
    }
    if (age < 3500) requestAnimationFrame(frame); else ctx.clearRect(0, 0, W, H);
  })(t0);
}

/* ---------- Konto: logowanie, rejestracja, dostęp ---------- */
async function post(url, body, method = 'POST') {
  try {
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    let data = {};
    try { data = await res.json(); } catch {}
    return { ok: res.ok, status: res.status, body: data };
  } catch { return { ok: false, status: 0, body: {} }; }
}
function setAccount(u) { account = u; store.set(ACCOUNT_KEY, JSON.stringify(u)); }
function gate(html) {
  document.body.classList.add('locked');
  const el = $('#lock');
  el.hidden = false;
  el.innerHTML = html;
}
const AUTH_ERR = { credentials: 'Błędny e-mail lub hasło.', exists: 'Konto z tym adresem już istnieje. Zaloguj się.', email: 'Wpisz poprawny adres e-mail.', password: 'Hasło musi mieć co najmniej 8 znaków.',
  name: 'Wpisz swoje imię.', code: 'Błędny kod zaproszenia.', closed: 'Zapisy jeszcze nie ruszyły. Rejestracja wymaga kodu zaproszenia.', 'too many': 'Za dużo prób. Spróbuj ponownie za kilkanaście minut.' };
async function showAuth(mode) {
  let cfg = { invite: true };
  try { cfg = await (await fetch('api/config')).json(); } catch {}
  const reg = mode === 'register';
  gate(`<form class="lock-box auth" id="auth-form" novalidate><img src="favicon.svg" alt="" width="84" height="84">
    <h1>${reg ? 'Załóż konto' : 'Zaloguj się'}</h1>
    ${reg ? '<input class="set-input" id="au-name" maxlength="30" autocomplete="given-name" placeholder="Imię" aria-label="Imię">' : ''}
    <input class="set-input" id="au-email" type="email" inputmode="email" autocomplete="email" autocapitalize="none" placeholder="E-mail" aria-label="E-mail">
    <input class="set-input" id="au-pass" type="password" autocomplete="${reg ? 'new-password' : 'current-password'}" placeholder="${reg ? 'Hasło (min. 8 znaków)' : 'Hasło'}" aria-label="Hasło">
    ${reg ? `<input class="set-input" id="au-code" autocomplete="off" placeholder="Kod zaproszenia${cfg.invite ? '' : ' (jeśli masz)'}" aria-label="Kod zaproszenia">` : ''}
    <p id="lock-msg" role="alert"></p>
    <button class="btn" id="au-btn">${reg ? 'Załóż konto' : 'Zaloguj'}</button>
    <button type="button" class="btn ghost" id="au-swap">${reg ? 'Mam już konto' : 'Nie mam konta'}</button></form>`);
  $('#au-swap').addEventListener('click', () => showAuth(reg ? 'login' : 'register'));
  $('#auth-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const body = { email: $('#au-email').value.trim(), password: $('#au-pass').value };
    if (reg) { body.name = $('#au-name').value.trim(); body.code = $('#au-code').value.trim(); }
    $('#au-btn').disabled = true; $('#lock-msg').textContent = '';
    const r = await post(reg ? 'api/register' : 'api/login', body);
    if (r.ok && r.body.user) { setAccount(r.body.user); return location.replace('./'); }
    $('#au-btn').disabled = false;
    $('#lock-msg').textContent = AUTH_ERR[r.body.error] || (r.status ? 'Coś poszło nie tak. Spróbuj ponownie.' : 'Brak połączenia z serwerem.');
  });
}
function showPaywall(waiting) {
  gate(`<div class="lock-box auth"><img src="favicon.svg" alt="" width="84" height="84">
    <h1>Cześć, ${esc(USER)}!</h1>
    ${waiting ? '<p class="muted">Potwierdzam płatność… To potrwa chwilę.</p>'
    : account.pay ? `<p class="muted">Do startu brakuje tylko subskrypcji: <b style="color:var(--text)">9 zł za pierwszy miesiąc</b>, potem 49 zł miesięcznie. Rezygnujesz, kiedy chcesz.</p>
      <p id="lock-msg" role="alert"></p><button class="btn" id="pay-btn">${account.status ? 'Wznów subskrypcję' : 'Zacznij za 9 zł'}</button>`
    : '<p class="muted">Twoje konto jest gotowe, ale zapisy jeszcze nie ruszyły. Dam znać, gdy będzie można zacząć.</p>'}
    <button type="button" class="btn ghost" id="pay-out">Wyloguj</button></div>`);
  $('#pay-out').addEventListener('click', async () => { await post('api/logout', {}); store.set(ACCOUNT_KEY, ''); location.replace('./'); });
  const btn = $('#pay-btn');
  if (btn) btn.addEventListener('click', async () => {
    btn.disabled = true;
    const r = await post('api/checkout', {});
    if (r.ok && r.body.url) { location.href = r.body.url; return; }
    btn.disabled = false; $('#lock-msg').textContent = 'Nie udało się otworzyć płatności. Spróbuj ponownie.';
  });
}
// Sprawdza konto na serwerze: wylogowanie, zmiana imienia albo dostępu.
async function refreshAccount() {
  if (!account) return;
  let res;
  try { res = await fetch('api/me'); } catch { return; } // offline – zostaje kopia z urządzenia
  if (res.status === 401) { store.set(ACCOUNT_KEY, ''); return location.replace('./'); }
  if (!res.ok) return;
  const u = (await res.json()).user, before = account;
  setAccount(u);
  if (u.name !== before.name || u.access !== before.access) return location.reload();
  return u;
}
async function boot() {
  const q = new URLSearchParams(location.search);
  if (LOCAL) return render();
  if (!account) {
    // Serwer bez kont (np. statyczny podgląd) odpowiada czymś innym niż JSON – wtedy aplikacja działa lokalnie.
    // Brak sieci to co innego: zostaje ekran logowania.
    try { const r = await fetch('api/config'); if (!(await r.json()).accounts) throw 0; } catch (e) { if (e instanceof TypeError) return showAuth('login'); return render(); }
    return showAuth(q.has('rejestracja') ? 'register' : 'login');
  }
  if (account.access) { render(); syncNow(true); refreshAccount(); return; }
  if (q.has('oplacono')) { // powrót z płatności: potwierdzenie ze Stripe może przyjść chwilę później
    showPaywall(true);
    for (let i = 0; i < 10; i++) { await new Promise((r) => setTimeout(r, 2000)); await refreshAccount(); }
  }
  showPaywall();
  refreshAccount();
}

/* ---------- Eksport historii ---------- */
function download(blob, name) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
// Jeden wiersz na serię; średniki i przecinek dziesiętny, żeby polski Excel otworzył plik bez importu.
function historyCsv() {
  const q = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
  const rows = [['Data', 'Trening', 'Ćwiczenie', 'Seria', 'Obciążenie (kg)', 'Powtórzenia', 'Czas treningu (min)', 'Rundy']];
  for (const s of state.sessions.slice().sort((a, b) => a.start - b.start)) {
    const day = dayById(s.dayId) || { name: s.dayId };
    const mins = s.cardio ? s.cardio.min || '' : s.end > s.start ? Math.max(1, Math.round((s.end - s.start) / 60000)) : '';
    if (s.cardio) { rows.push([s.date, day.name, '', '', '', '', mins, s.cardio.rounds || '']); continue; }
    for (const [exId, sets] of Object.entries(s.sets || {})) {
      const e = EX_BY_ID[exId] || { name: exId };
      sets.forEach((x, i) => rows.push([s.date, day.name, e.name + (e.unit === 's' ? ' (sekundy)' : ''), i + 1, fmtNum(x.w), x.r, mins, '']));
    }
  }
  return rows.map((r) => r.map(q).join(';')).join('\r\n');
}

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
  resume() { unlockAudio(); ui.sheet = ui.sheetAnim = true; go('workout'); },
  'sheet-open'() { unlockAudio(); ui.sheet = ui.sheetAnim = true; render(); },
  'sheet-close'() { readDraftInputs(); state.active.edit = null; draft = null; ui.sheet = false; render(); },
  'party-close'() { const p = $('#party'); if (p) p.remove(); },
  'save-start'() {
    state.startDate = $('#start-date').value || null;
    save(); toast(state.startDate ? 'Data startu zapisana' : 'Data startu usunięta'); render();
  },
  done() {
    unlockAudio();
    const a = state.active, t = a && currentTarget(a);
    const before = t && !t.editing ? doneCount(a, t.ex.id) : -1;
    completeSet();
    const sets = t && state.active ? state.active.sets[t.ex.id] : null;
    if (before < 0 || !sets || sets.length <= before) return;
    if (navigator.vibrate) navigator.vibrate(25);
    if (state.active && ui.sheet) sfx('set'); // po ostatniej serii gra już dźwięk całego ćwiczenia
    const btn = $('[data-action=done]'), r = btn ? btn.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight * 0.6, width: 0, height: 0 };
    const pop = document.createElement('div'); pop.className = 'setpop';
    pop.innerHTML = `<span>${ICON.check}</span>Seria ${sets.length} z ${t.ex.sets} · ${fmtSetShort(sets[sets.length - 1])}`;
    pop.style.left = r.left + r.width / 2 + 'px'; pop.style.top = r.top - 6 + 'px';
    document.body.appendChild(pop); setTimeout(() => pop.remove(), 1500);
    if (btn) { btn.classList.add('just-done'); sparksAt(btn, { count: 30, power: 1.1 }); }
  },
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
    draft = null; ui.sheet = ui.sheetAnim = true; save(); render();
  },
  'edit-set'(el) {
    const a = state.active;
    a.edit = { ex: el.dataset.ex, set: +el.dataset.i };
    draft = null; ui.sheetAnim = !ui.sheet; ui.sheet = true; render();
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
  async 'itv-stop'() { if (await ask('Przerwać interwały? Nie zostaną zapisane.', 'Przerwij', true)) { state.itv = null; save(); go('plan'); } },
  'summary-done'() { ui.summary = null; go('path'); },
  node(el) { ui.sel = +el.dataset.i; go('plan'); },
  'open-break'() { ui.pathTab = 'break'; go('path'); },
  badge(el) { const x = allBadges().find((b) => b.id === el.dataset.id); if (x) badgeShow([x], false); },
  'unlock-next'() { const u = $('#unlock'); if (u && u._next) u._next(); },
  sound(el) { store.set('gym.sound', el.dataset.v); render(); if (el.dataset.v === 'on') { unlockAudio(); sfx('exercise'); } else voiceStop(); },
  voice(el) { store.set('gym.voice', el.dataset.v); if (el.dataset.v === 'on') store.set('gym.sound', 'on'); render(); unlockAudio(); if (el.dataset.v === 'on') voice(voicePick('ex')[0]); else voiceStop(); },
  'sound-test'() { unlockAudio(); sfx('badge'); voice(voicePick('badge'), 2300); },
  'path-tab'(el) { ui.pathTab = el.dataset.t; render(); window.scrollTo(0, 0); },
  'vac-node'() {
    const dates = weekDates(), t = (new Date().getDay() + 6) % 7;
    const inVac = (i) => (breakOn(isoDate(dates[i])) || {}).type === 'wakacje';
    ui.sel = inVac(t) ? t : dates.findIndex((_, i) => inVac(i));
    go('plan');
  },
  'break-type'(el) {
    const f = $('#break-from').value, t = $('#break-to').value;
    ui.breakType = el.dataset.t; render();
    $('#break-from').value = f; $('#break-to').value = t;
  },
  'save-break'() {
    const from = $('#break-from').value, to = $('#break-to').value;
    if (!from || !to) return toast('Podaj obie daty');
    if (to < from) return toast('Data końca jest przed początkiem');
    state.breaks = (state.breaks || []).concat({ id: Date.now().toString(36), type: ui.breakType || 'wakacje', from, to });
    ui.breakType = null;
    save(); toast('Przerwa zapisana'); go('path');
  },
  'end-break'(el) {
    const b = state.breaks.find((x) => x.id === el.dataset.id);
    const y = new Date(); y.setDate(y.getDate() - 1);
    if (isoDate(y) < b.from) state.breaks = state.breaks.filter((x) => x !== b); else b.to = isoDate(y);
    save(); toast('Przerwa zakończona'); render();
  },
  async 'del-break'(el) {
    if (!(await ask('Usunąć tę przerwę? Opuszczone wtedy treningi znów będą liczyć się do ciągu.', 'Usuń', true))) return;
    state.breaks = state.breaks.filter((x) => x.id !== el.dataset.id);
    save(); render();
  },
  'log-intervals'() { logCardio('interwaly', { rounds: ui.rounds }); render(); },
  'log-cardio'() { logCardio('cardio', { min: Math.round(parseNum($('#cardio-min').value)) || CARDIO_MIN[goalOf()] }); render(); },
  'open-ex'(el) { ui.exId = el.dataset.ex; ui.sheetAnim = true; ui.view = 'exercise'; ui.tip = null; render(); },
  tip(el) { ui.tip = +el.dataset.i; render(); },
  'hist-all'() { ui.histAll = true; render(); },
  async 'del-session'(el) {
    if (!(await ask('Usunąć ten trening z historii?', 'Usuń', true))) return;
    state.sessions = state.sessions.filter((s) => s.id !== el.dataset.id);
    save(); render();
  },
  export() {
    download(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }), `gym-${today()}.json`);
  },
  'export-csv'() {
    if (!state.sessions.length) return toast('Brak treningów do pobrania');
    download(new Blob(['\ufeff' + historyCsv()], { type: 'text/csv;charset=utf-8' }), `gym-historia-${today()}.csv`);
  },
  'copy-csv'() {
    if (!state.sessions.length) return toast('Brak treningów do skopiowania');
    Promise.resolve().then(() => navigator.clipboard.writeText(historyCsv())).then(() => toast('Skopiowano historię'), () => toast('Nie udało się skopiować'));
  },
  import() { $('#import-file').click(); },
  reset() {
    if ($('#reset-code').value.trim().toUpperCase() !== RESET_WORD) return toast(`Wpisz ${RESET_WORD}, aby potwierdzić`);
    state = { v: 1, sessions: [], breaks: [], active: null, itv: null, updatedAt: 0 };
    draft = null; ui.summary = null;
    save(); toast('Dane zresetowane'); go('plan');
  },
  async 'acc-name'() {
    const name = $('#acc-name').value.trim();
    if (!name) return toast('Wpisz imię');
    const r = await post('api/me', { name }, 'PATCH');
    if (!r.ok) return toast('Nie udało się zapisać imienia');
    setAccount(r.body.user); location.reload();
  },
  async 'acc-pass'() {
    const next = $('#pass-new').value;
    if (next.length < 8) return toast('Nowe hasło musi mieć co najmniej 8 znaków');
    const r = await post('api/password', { current: $('#pass-cur').value, next });
    toast(r.ok ? 'Hasło zmienione' : r.status === 401 ? 'Obecne hasło jest błędne' : 'Nie udało się zmienić hasła');
    if (r.ok) render();
  },
  async 'acc-portal'() {
    const r = await post('api/portal', {});
    if (r.ok && r.body.url) location.href = r.body.url; else toast('Nie udało się otworzyć ustawień subskrypcji');
  },
  async 'acc-logout'() {
    if (!(await ask('Wylogować? Dane zostają na koncie.', 'Wyloguj'))) return;
    await syncNow();
    await post('api/logout', {});
    store.set(ACCOUNT_KEY, ''); location.replace('./');
  },
};

Object.assign(actions, FOOD_ACTIONS, {
  'ob-set'(el) { (ui.ob || (ui.ob = {}))[el.dataset.k] = el.dataset.v; render(); },
  'ob-save'() { if (!validProfile(ui.ob)) return; state.profile = { sex: ui.ob.sex, goal: ui.ob.goal }; save(); ui.sel = null; render(); window.scrollTo(0, 0); toast('Plan ustawiony'); },
  'prof-set'(el) {
    if (state.active) return toast('Najpierw dokończ trening');
    state.profile = { ...(state.profile || { sex: 'm', goal: 'both' }), [el.dataset.k]: el.dataset.v }; save(); render(); toast('Plan zaktualizowany');
  },
});
document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const fn = actions[el.dataset.action];
  if (fn) fn(el);
});
document.addEventListener('focusin', (ev) => { if (ev.target.matches('.stepper input')) ev.target.select(); });
document.addEventListener('change', (ev) => {
  if (ev.target.id !== 'import-file' || !ev.target.files[0]) return;
  ev.target.files[0].text().then(async (text) => {
    const data = JSON.parse(text);
    if (!data || !Array.isArray(data.sessions)) throw new Error();
    if (!(await ask(`Zastąpić obecne dane kopią z pliku (${data.sessions.length} treningów)?`, 'Zastąp', true))) return;
    state = data; save(); toast('Wczytano kopię'); render();
  }).catch(() => toast('Nie udało się odczytać pliku'));
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') { readDraftInputs(); render(); syncNow(); }
});

/* ---------- Kopia na serwerze (opcjonalna) ---------- */
const sync = { status: 'nie połączono', dirty: false, timer: null, pulled: false };
function scheduleSync() {
  sync.dirty = true;
  clearTimeout(sync.timer);
  sync.timer = setTimeout(() => syncNow(), 1500);
}
async function syncNow(pull) {
  if (!account || !account.access) return;
  try {
    if (pull || !sync.pulled) {
      const res = await fetch('api/data');
      if (res.status === 401 || res.status === 402) return refreshAccount();
      if (!res.ok) throw new Error();
      const remote = (await res.json()).data;
      sync.pulled = true;
      if (remote && remote.updatedAt > state.updatedAt) {
        state = remote;
        store.set(KEY, JSON.stringify(state));
        sync.dirty = false;
        render();
      } else { if (!remote || remote.updatedAt < state.updatedAt) sync.dirty = true; if (!state.profile) render(); }
    }
    if (sync.dirty) {
      const res = await fetch('api/data', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(state) });
      if (res.status === 401 || res.status === 402) return refreshAccount();
      if (!res.ok) throw new Error();
      sync.dirty = false;
    }
    sync.status = 'zsynchronizowano ' + new Date().toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' });
  } catch { sync.status = 'offline, spróbuję ponownie'; }
}
window.addEventListener('online', () => syncNow());

/* ---------- Start ---------- */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => state);
if (hot && hot.data && Array.isArray(hot.data.sessions) && hot.data.updatedAt > state.updatedAt) state = hot.data;
if (state.active) ui.view = 'workout';
boot();
