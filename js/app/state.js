/*
 * AP1-Trainer – Oberfläche: Grundlagen: Speicher, Durchgänge, Punkte, Zeitlimit und Nachteilsausgleich, Zeiterfassung, Datumshilfen.
 *
 * Die Dateien in js/app/ sind klassische Skripte und teilen sich einen gemeinsamen
 * Gültigkeitsbereich; die Reihenfolge steht in index.html (state.js zuerst, main.js zuletzt).
 */
'use strict';

const { esc, fmt, fmtDateTime, randomSeed } = AP1.util;

const S = AP1.scoring;

const pts = (n) => Number(n).toLocaleString('de-DE', { maximumFractionDigits: 2 });

const app = document.getElementById('app');

let data = AP1.storage.load();

const instances = new Map();

let timerHandle = null;

let flash = '';

function save() { AP1.storage.save(data); }

function getInstance(att) {
  if (!instances.has(att.id)) {
    const set = AP1.getSet(att.setId);
    if (!set) return null;
    const inst = AP1.generate(set, att.seed, att);
    instances.set(att.id, att.only ? filterInstance(inst, att.only) : inst);
  }
  return instances.get(att.id);
}

/**
 * Fehler-Wiederholung: nur die angegebenen Teilaufgaben ('t1.aa', …) behalten.
 * Vorherige Teilaufgaben derselben Aufgabe bleiben als reiner „Zusammenhang“ erhalten
 * (ohne Antwortfelder), weil spätere Teilaufgaben oft auf deren Angaben aufbauen.
 */
function filterInstance(inst, only) {
  const want = new Set(only);
  const tasks = inst.tasks.map((t, ti) => {
    const idx = t.parts.map((p, i) => (want.has(t.id + '.' + p.id) ? i : -1)).filter((i) => i >= 0);
    if (!idx.length) return null;
    const last = Math.max(...idx);
    const parts = t.parts.slice(0, last + 1)
      .map((p, i) => (idx.includes(i) ? p : Object.assign({}, p, { contextOnly: true, fields: [], points: 0, explanation: '' })));
    return Object.assign({}, t, { parts, num: ti + 1, points: parts.reduce((s, p) => s + p.points, 0) });
  }).filter(Boolean);
  return Object.assign({}, inst, { tasks, maxPoints: tasks.reduce((s, t) => s + t.points, 0), durationMin: null });
}

/** Wiederholungen (nur Teil einer Prüfung) zählen nicht für Bestwerte, Verlauf und Lernplan. */
const isReview = (a) => !!(a && a.only);

function newAttempt(setId, mode, extra) {
  setId = AP1.currentSetId(setId);
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const set = AP1.getSet(setId);
  if (mode === 'exam' && set && set.durationMin && extraPct() && !(extra && extra.only)) extra = Object.assign({ extraTime: extraPct() }, extra);
  data.attempts[id] = Object.assign({
    id, setId, mode, seed: randomSeed(), startedAt: Date.now(), finishedAt: null,
    answers: {}, self: {}, checked: {}, ui: { task: 0 },
  }, extra || {});
  save();
  location.hash = '#/a/' + id;
}

/** Teilaufgaben mit Punktabzug (ohne noch nicht selbst bewertete Freitexte). */
function wrongParts(att, inst) {
  const keys = [];
  let pending = 0;
  inst.tasks.forEach((t) => t.parts.forEach((p) => {
    if (p.contextOnly) return;
    const r = partResult(att, t, p);
    if (r.pending) { pending++; return; }
    if (r.score < r.max) keys.push(t.id + '.' + p.id);
  }));
  return { keys, pending };
}

/** Neuester angefangene, noch fortsetzbare Durchgang zu Aufgabensatz und Modus (abgelaufene Klausuren zählen nicht). */
function resumable(setId, mode) {
  return Object.values(data.attempts)
    .filter((a) => a.setId === setId && a.mode === mode && !a.finishedAt && !isReview(a))
    .filter((a) => { const inst = getInstance(a); const dl = inst && deadline(a, inst); return inst && (!dl || Date.now() < dl); })
    .sort((a, b) => b.startedAt - a.startedAt)[0] || null;
}

/** Startet einen Durchgang – oder fragt nach, ob ein angefangener fortgesetzt werden soll. */
function startOrResume(setId, mode, random) {
  const old = resumable(setId, mode);
  if (!old) { newAttempt(setId, mode); return; }
  const set = AP1.getSet(setId);
  const inst = getInstance(old);
  let done = 0, total = 0;
  inst.tasks.forEach((t) => { const p = progress(old, t); done += p.done; total += p.total; });
  const dl = deadline(old, inst);
  const rest = dl ? Math.max(0, Math.floor((dl - Date.now()) / 60000)) : null;
  const modeName = mode === 'exam' ? (set.kind === 'exam' ? 'Klausur' : 'Test') : 'Übung';
  showDialog({
    title: `${modeName} fortsetzen?`,
    body: `<p>${random ? `Zufällig ausgewählt wurde <strong>${esc(set.title)}</strong>. ` : ''}Sie haben ${random ? 'diese' : `<strong>${esc(set.title)}</strong>`} im ${mode === 'exam' ? (set.kind === 'exam' ? 'Klausurmodus' : 'Testmodus') : 'Übungsmodus'} bereits angefangen und können dort weitermachen.</p>
      <ul class="dlg-facts">
        <li>Begonnen: ${fmtDateTime(old.startedAt)}</li>
        <li>Ausgefüllt: ${done} von ${total} Antwortfeldern</li>
        ${rest !== null ? `<li>Verbleibende Zeit: <strong>${rest} Minuten</strong> – die Zeit läuft seit dem Start weiter.</li>` : ''}
      </ul>`,
    buttons: [
      { label: 'Weitermachen', primary: true, run: () => { location.hash = '#/a/' + old.id; } },
      { label: 'Neu beginnen', sub: 'angefangener Durchgang wird verworfen', run: () => { delete data.attempts[old.id]; instances.delete(old.id); save(); newAttempt(setId, mode); } },
      { label: 'Abbrechen', ghost: true, run: () => {} },
    ],
  });
}

const key = (t, p, fd) => t.id + '.' + p.id + '.' + fd.id;

const pkey = (t, p) => t.id + '.' + p.id;

function fieldResult(att, t, p, fd) {
  const k = key(t, p, fd);
  return S.scoreField(fd, att.answers[k], att.self[k]);
}

function partResult(att, t, p) {
  let score = 0, max = 0, pending = 0;
  p.fields.forEach((fd) => {
    const r = fieldResult(att, t, p, fd);
    score += r.score; max += r.max;
    if (r.state === 'pending') pending++;
  });
  return { score, max, pending };
}

function attemptResult(att, inst) {
  let score = 0, pending = 0;
  const tasks = inst.tasks.map((t) => {
    let ts = 0, tp = 0;
    t.parts.forEach((p) => { const r = partResult(att, t, p); ts += r.score; tp += r.pending; });
    score += ts; pending += tp;
    return { id: t.id, title: t.title, score: ts, max: t.points, pending: tp };
  });
  const percent = inst.maxPoints ? (score / inst.maxPoints) * 100 : 0;
  return { score, max: inst.maxPoints, percent, pending, tasks, grade: S.grade(percent) };
}

function progress(att, t) {
  let done = 0, total = 0;
  t.parts.forEach((p) => p.fields.forEach((fd) => { total++; if (!S.isEmpty(fd, att.answers[key(t, p, fd)])) done++; }));
  return { done, total };
}

// Gezählt wird nur, solange die Seite sichtbar ist. Gespeichert in att.time = { aufgabenId: Millisekunden }.
const tracker = { att: null, taskId: null, since: 0 };

function trackPause() {
  if (!tracker.since) return false;
  const dt = Date.now() - tracker.since;
  tracker.since = 0;
  if (dt <= 0 || dt > 4 * 3600000) return false;
  const a = tracker.att;
  a.time = a.time || {};
  a.time[tracker.taskId] = (a.time[tracker.taskId] || 0) + dt;
  return true;
}

function trackResume() {
  if (tracker.att && !tracker.att.finishedAt && !document.hidden) tracker.since = Date.now();
}

function trackSet(att, taskId) {
  const changed = trackPause();
  tracker.att = att; tracker.taskId = taskId;
  trackResume();
  if (changed) save();
}

function trackEnd() {
  const changed = trackPause();
  tracker.att = null; tracker.taskId = null;
  return changed;
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (trackPause()) save(); } else trackResume();
});

// Beim Verlassen/Neuladen nur die Zeit in den gespeicherten Stand übernehmen (alles andere ist bereits gespeichert)
window.addEventListener('pagehide', () => {
  if (!trackPause()) return;
  const d = AP1.storage.load();
  const a = d.attempts && d.attempts[tracker.att.id];
  if (a && !a.finishedAt) { a.time = tracker.att.time; AP1.storage.save(d); }
});

// Einstellung in data.settings.extraTime (Prozent). Jeder Klausur-Durchgang speichert beim Start
// seinen eigenen Wert in att.extraTime – spätere Änderungen betreffen laufende Klausuren nicht.
const EXTRA_OPTS = [0, 10, 20, 25, 30, 40, 50];

const extraPct = () => { const v = Number((data.settings || {}).extraTime); return EXTRA_OPTS.includes(v) ? v : 0; };

const withExtra = (min, pct) => Math.ceil(min * (100 + (pct || 0)) / 100);

/** Bearbeitungszeit eines Durchgangs in Minuten (inkl. Zeitverlängerung) oder null. */
const examMinutes = (att, inst) => (inst.durationMin ? withExtra(inst.durationMin, att.extraTime) : null);

const extraBadge = (att) => (att.extraTime ? ` <span class="badge" title="Nachteilsausgleich: ${att.extraTime} % mehr Bearbeitungszeit">⏱ +${att.extraTime} %</span>` : '');

function deadline(att, inst) {
  if (att.mode !== 'exam' || !inst.durationMin) return null;
  return att.startedAt + examMinutes(att, inst) * 60000;
}

let focusSummaryNext = false;
function finish(att) {
  if (tracker.att === att) trackEnd();
  if (!att.finishedAt) { att.finishedAt = Date.now(); save(); }
  focusSummaryNext = true;
  location.hash = '#/r/' + att.id;
}

const DAY = 864e5;

const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x.getTime(); };

const todayKey = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };

function isoToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function daysLeft(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return Math.round((new Date(y, m - 1, d).getTime() - startOfDay(Date.now())) / DAY);
}

/** Bestes Ergebnis (Prozent) je Aufgabensatz über abgeschlossene Durchgänge, optional nur ein Modus. */
function bestPercent(setId, mode) {
  let best = null;
  Object.values(data.attempts).forEach((a) => {
    if (a.setId !== setId || !a.finishedAt || isReview(a) || (mode && a.mode !== mode)) return;
    const inst = getInstance(a);
    if (!inst) return;
    const p = attemptResult(a, inst).percent;
    if (best === null || p > best) best = p;
  });
  return best;
}

/** Wählt aus einer Liste stabil für den heutigen Tag (ändert sich nicht beim Neuladen). */
const pickToday = (list, salt) => list[(todayKey() + salt) % list.length];
