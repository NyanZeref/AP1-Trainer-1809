/*
 * AP1-Trainer – Oberfläche: Lernhilfen – erklärte Abkürzungen im Text und Tastenkürzel.
 *
 * Die Dateien in js/app/ sind klassische Skripte und teilen sich einen gemeinsamen
 * Gültigkeitsbereich; die Reihenfolge steht in index.html (state.js zuerst, main.js zuletzt).
 */
'use strict';

/* ------------------------------------------------------------ Abkürzungen erklären
 * Bekannte Abkürzungen aus dem Begriffs-Quiz werden in Aufgabentexten, Lösungen und
 * Lösungswegen gestrichelt unterstrichen; Antippen zeigt Langform und Erklärung.
 * Nicht während einer laufenden Klausur – dort soll es kein Spickzettel sein.
 */
const ABBR_SKIP = new Set(['AG', 'OHG', 'KG', 'GbR', 'UG', 'GmbH']); // Rechtsformen in Firmennamen – nur Unruhe
// Gleiche Buchstaben, andere Bedeutung: hier nicht erklären
const ABBR_NOT_BEFORE = { TCO: /^\s*Certified/ };
const HEX_ONLY = /^[A-F]+$/;                       // „AD“, „CA“ können auch Hexadezimalzahlen sein
const HEX_CONTEXT = /[01]{4}|0x|hexadezimal|→/i;
let abbrIndex = null;

function abbrData() {
  if (abbrIndex) return abbrIndex;
  const terms = (AP1.quizTerms || []).filter((t) => !ABBR_SKIP.has(t.abbr));
  const map = new Map(terms.map((t) => [t.abbr, t]));
  const alts = [...map.keys()].sort((a, b) => b.length - a.length).map((a) => a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  // Nur ganze Wörter: davor und danach kein Buchstabe und keine Ziffer (Bindestrich ist erlaubt: „IP-Adresse“)
  const re = new RegExp(`(?<![A-Za-z0-9ÄÖÜäöüß])(${alts.join('|')})(?![A-Za-z0-9ÄÖÜäöüß])`, 'g');
  abbrIndex = { map, re };
  return abbrIndex;
}

/**
 * Abkürzungen, deren Erklärung die Lösung dieser Teilaufgabe verraten würde
 * (z. B. „Wofür steht SMART?“): Langform steckt in Musterlösung oder Antwortmöglichkeiten.
 * Diese werden im Aufgabentext nicht markiert – im Lösungsweg nach dem Prüfen schon.
 */
function spoilerAbbrs(p) {
  if (!AP1.quizTerms) return [];
  const answer = p.fields.map((fd) => [fd.solution, fd.display, fd.example, (fd.accept || []).join(' '), (fd.options || []).join(' '), Array.isArray(fd.answer) ? '' : typeof fd.answer === 'string' ? fd.answer : '']
    .filter(Boolean).join(' ')).join(' ').replace(/<[^>]+>/g, ' ').toLowerCase();
  if (!answer.trim()) return [];
  const { map, re } = abbrData();
  const found = new Set();
  const prompt = String(p.prompt || '').replace(/<[^>]+>/g, ' ');
  re.lastIndex = 0;
  let m;
  while ((m = re.exec(prompt))) found.add(m[1]);
  return [...found].filter((abbr) => {
    const long = map.get(abbr).long.toLowerCase();
    if (answer.includes(long)) return true;
    const words = long.split(/[^a-zäöüß]+/).filter((w) => w.length >= 4);
    const hits = words.filter((w) => answer.includes(w)).length;
    return words.length > 0 && hits >= Math.min(2, words.length);
  });
}

/** Darf in diesem Durchgang erklärt werden? (nicht in einer laufenden Klausur) */
const abbrAllowed = (att) => !!att && (att.mode !== 'exam' || !!att.finishedAt);

const ABBR_SCOPE = '.prompt, .task-intro, .scenario, .explain, .solution';
const ABBR_NOT_IN = 'code, pre, a, button, abbr, input, select, option, textarea, label, svg, .kwmatch, .fb';

/** Markiert Abkürzungen in einem Bereich – je Teilaufgabe bzw. Textblock jede nur einmal. */
function markAbbrs(root) {
  if (!root || !AP1.quizTerms) return;
  const { map, re } = abbrData();
  const scopes = root.matches && root.matches(ABBR_SCOPE) ? [root] : [...root.querySelectorAll(ABBR_SCOPE)];
  const seenBy = new Map();
  scopes.forEach((scope) => {
    const group = scope.closest('.part, .scenario, .task-intro') || scope;
    if (!seenBy.has(group)) seenBy.set(group, new Set());
    const seen = seenBy.get(group);
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement && n.parentElement.closest(ABBR_NOT_IN) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      const text = node.nodeValue;
      re.lastIndex = 0;
      let m, last = 0;
      const frag = document.createDocumentFragment();
      let changed = false;
      const spoilers = scope.matches('.prompt') && group.dataset.noabbr ? group.dataset.noabbr.split(',') : [];
      while ((m = re.exec(text))) {
        const abbr = m[1];
        if (seen.has(abbr) || spoilers.includes(abbr)) continue;
        if (ABBR_NOT_BEFORE[abbr] && ABBR_NOT_BEFORE[abbr].test(text.slice(m.index + abbr.length))) continue;
        if (HEX_ONLY.test(abbr) && HEX_CONTEXT.test(text)) continue;
        seen.add(abbr);
        const t = map.get(abbr);
        frag.append(text.slice(last, m.index));
        const el = document.createElement('abbr');
        el.className = 'abbr';
        el.title = t.long;
        el.dataset.abbr = abbr;
        el.textContent = abbr;
        frag.append(el);
        last = m.index + abbr.length;
        changed = true;
      }
      if (!changed) return;
      frag.append(text.slice(last));
      node.replaceWith(frag);
    });
  });
}

let abbrPop = null;
function closeAbbr() { if (abbrPop) { abbrPop.remove(); abbrPop = null; } }
function openAbbr(el) {
  closeAbbr();
  const t = abbrData().map.get(el.dataset.abbr);
  if (!t) return;
  abbrPop = document.createElement('div');
  abbrPop.className = 'abbr-pop';
  abbrPop.setAttribute('role', 'tooltip');
  abbrPop.innerHTML = `<strong>${esc(t.abbr)}</strong> – ${esc(t.long)}<span>${esc(t.info)}</span>`;
  document.body.appendChild(abbrPop);
  const r = el.getBoundingClientRect(), w = abbrPop.offsetWidth, h = abbrPop.offsetHeight;
  const left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2));
  const top = r.bottom + h + 12 > window.innerHeight ? r.top - h - 8 : r.bottom + 8;
  abbrPop.style.left = left + 'px';
  abbrPop.style.top = top + 'px';
}
document.addEventListener('click', (e) => {
  const el = e.target.closest && e.target.closest('abbr.abbr');
  if (el) { e.preventDefault(); if (abbrPop && abbrPop.dataset.for === el.dataset.abbr) closeAbbr(); else { openAbbr(el); if (abbrPop) abbrPop.dataset.for = el.dataset.abbr; } return; }
  if (!(e.target.closest && e.target.closest('.abbr-pop'))) closeAbbr();
});
window.addEventListener('scroll', closeAbbr, { passive: true });
window.addEventListener('hashchange', closeAbbr);

/* ------------------------------------------------------------ Tastenkürzel (PC) */
const SHORTCUTS = [
  ['Prüfung und Training', [['← / →', 'Vorherige / nächste Aufgabe'], ['Enter', 'Im Übungsmodus: Antwort der Teilaufgabe prüfen · in der Klausur: zum nächsten Feld'], ['Strg + Enter', 'Dasselbe in mehrzeiligen Freitext-Feldern']]],
  ['Begriffs-Quiz', [['1 – 4', 'Antwort wählen'], ['Leertaste / Enter', 'Karteikarte umdrehen'], ['Enter', 'Nächste Frage']]],
  ['Überall', [['?', 'Diese Übersicht anzeigen'], ['Esc', 'Fenster schließen']]],
];
function shortcutsDialog() {
  showDialog({
    title: 'Tastenkürzel',
    body: SHORTCUTS.map(([group, rows]) => `<h3 class="kbd-group">${group}</h3><table class="kbd-table">${rows.map(([k, d]) => `<tr><td>${k.split(' / ').map((x) => x.split(' + ').map((y) => `<kbd>${esc(y)}</kbd>`).join(' + ')).join(' / ')}</td><td>${d}</td></tr>`).join('')}</table>`).join(''),
    buttons: [{ label: 'Schließen', primary: true, run: () => {} }],
  });
}

/* „Zum Inhalt springen“: Fokus auf die erste Überschrift hinter Navigation bzw. Reitern */
document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a.skip');
  if (!a) return;
  e.preventDefault(); // kein Hash-Wechsel, die App nutzt Hash-Routen
  const target = app.querySelector('.task-title, #summary, h1, h2') || app;
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus();
});

const FIELD_SEL = 'input[data-k]:not([type=checkbox]):not([disabled]), textarea[data-k]:not([disabled]), select[data-k]:not([disabled])';

document.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.isComposing || document.querySelector('.dlg-backdrop')) return;
  if (e.key === 'Escape') closeAbbr();
  const att = currentAttempt();
  const working = !!att && !att.finishedAt && /^#\/a\//.test(location.hash);
  const t = e.target;
  const typing = !!(t && t.matches && t.matches('input, textarea, select, [contenteditable="true"]'));

  // Enter in einem Antwortfeld
  if (working && typing && e.key === 'Enter' && t.matches(FIELD_SEL)) {
    if (t.tagName === 'SELECT') return;
    if (t.tagName === 'TEXTAREA' && !(e.ctrlKey || e.metaKey)) return; // normaler Zeilenumbruch
    const part = t.closest('.part');
    const check = att.mode === 'practice' && part && part.querySelector('[data-act=check]');
    e.preventDefault();
    if (check) {
      const id = part.id;
      check.click();
      // danach zur ersten Eingabe der nächsten Teilaufgabe
      const fresh = document.getElementById(id);
      let next = fresh && fresh.nextElementSibling;
      while (next && !next.querySelector(FIELD_SEL)) next = next.nextElementSibling;
      if (next) next.querySelector(FIELD_SEL).focus();
      return;
    }
    const fields = [...app.querySelectorAll(FIELD_SEL)];
    const i = fields.indexOf(t);
    if (i >= 0 && fields[i + 1]) fields[i + 1].focus();
    return;
  }
  if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === '?') { e.preventDefault(); shortcutsDialog(); return; }
  if (working && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
    const tabs = app.querySelectorAll('.tabs .tab');
    const n = (att.ui.task || 0) + (e.key === 'ArrowRight' ? 1 : -1);
    if (tabs[n]) { e.preventDefault(); tabs[n].click(); }
  }
});

/** Hinweis unter der Aufgabe – nur auf Geräten mit Maus/Tastatur. */
const keyHint = () => (window.matchMedia && window.matchMedia('(pointer: fine)').matches
  ? ' <span class="keyhint">Tastenkürzel: <kbd>←</kbd> <kbd>→</kbd> Aufgabe wechseln · <kbd>Enter</kbd> prüfen · <button type="button" class="linkbtn" data-keys>alle anzeigen (<kbd>?</kbd>)</button></span>' : '');
document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-keys]')) shortcutsDialog(); });

/* ------------------------------------------------------------ Saubere Zeilenumbrüche
 * Nach jedem Neuzeichnen: Zahl und Einheit nicht trennen („5.400,00 EUR“, „16 GB“, „2 P.“)
 * und lange Adressen/Prüfsummen in Code nur an sinnvollen Stellen umbrechen.
 */
const UNIT_RE = /(\d)[ ](%|‰|°C|€|EUR(?:\/\w+)?|Cent|[kMGTP]i?B(?:\/s)?|[kMGT]?bit(?:\/s)?|[kMGT]?Bit(?:\/s)?|Byte|[kMGT]?Hz|[mkMG]?W(?:h)?|V|A|mA|mAh|ms|µs|ns|s|min|h|Std\.|MP|dpi|ppi|Pixel|Seiten(?:\/\w+)?|Punkte?|P\.|Stunden|Minuten|Sekunden|Tage?n?|Wochen|Monate?n?|Jahre?n?|Arbeitstage?n?|Mitarbeitende?n?|Zoll|nm|mm|cm|m²|m(?:\/\w+)?|km|kg|Stück|Geräte?n?|Platten|Festplatten|Bit-Präfix|Kerne?n?|Threads|Zeichen|Benutzer|Lizenzen|Ports?|Hosts?|Subnetze?n?|Adressen|IP-Adressen)(?![A-Za-zÄÖÜäöüß0-9])/g;
const NOFIX = 'textarea, script, style, input, select, option, .calc, .qabbr';
const LONG_CODE = /^(?:[0-9a-f]{1,4}:){3,}[0-9a-f:\/]*$|^[0-9A-Fa-f]{20,}$/;

function tidyText(root) {
  if (!root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement && n.parentElement.closest(NOFIX) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const longCode = [], marks = [];
  let n;
  while ((n = walker.nextNode())) {
    const v = n.nodeValue;
    if (MARK_RE.test(v)) marks.push(n);
    if (/\d[ –]/.test(v)) {
      // Zahl + Einheit zusammenhalten, Bereiche wie „1–4“ nicht am Strich trennen
      const w = v.replace(UNIT_RE, '$1\u00A0$2').replace(/(\d)–(?=\d)/g, '$1\u2060–\u2060');
      if (w !== v) n.nodeValue = w;
    }
    const el = n.parentElement;
    if (el.tagName === 'CODE' && !el.dataset.wrapped && el.childNodes.length === 1 && LONG_CODE.test(v.trim())) longCode.push(el);
  }
  // IPv6: nach jedem Doppelpunkt umbrechen dürfen; Hex-Ketten in Achtergruppen
  longCode.forEach((el) => {
    const t = el.textContent;
    const pieces = t.includes(':') ? t.split(/(?<=:)/) : t.match(/.{1,8}/g);
    el.textContent = '';
    pieces.forEach((p, i) => { if (i) el.appendChild(document.createElement('wbr')); el.appendChild(document.createTextNode(p)); });
    el.dataset.wrapped = '1';
  });
  marks.forEach(markify);
}

/*
 * Kreisziffern ①–⑳ kommen je nach Schrift winzig aus der Ersatzschrift.
 * Im Text werden sie zu einem Abzeichen (<span class="mk">), in SVG-Grafiken zu Kreis + Ziffer.
 */
const MARK_RE = /[\u2460-\u2473]/;
const markNum = (c) => String(c.codePointAt(0) - 0x245F);
const SVG_NS = 'http://www.w3.org/2000/svg';
function markify(node) {
  const el = node.parentElement;
  if (!el || !node.isConnected) return;
  const v = node.nodeValue;
  if (el.closest('svg') && !el.closest('foreignObject')) {
    const t = el.closest('text');
    if (!t || v.trim().length !== 1) return; // nur Felder, die allein aus der Markierung bestehen
    const pos = el.tagName === 'tspan' ? el : t;
    const x = Number(pos.getAttribute('x')), y = Number(pos.getAttribute('y'));
    const mid = /middle|central/.test(t.getAttribute('dominant-baseline') || '');
    const cx = t.getAttribute('text-anchor') === 'start' ? x + 12 : x, cy = mid ? y : y - 4;
    const c = document.createElementNS(SVG_NS, 'circle');
    c.setAttribute('cx', cx); c.setAttribute('cy', cy); c.setAttribute('r', 12); c.setAttribute('class', 'svg-mk-c');
    t.parentNode.insertBefore(c, t);
    ['x', 'y'].forEach((a) => el !== t && el.removeAttribute(a));
    t.setAttribute('x', cx); t.setAttribute('y', cy);
    t.setAttribute('text-anchor', 'middle'); t.setAttribute('dominant-baseline', 'central');
    t.classList.add('svg-mk');
    node.nodeValue = markNum(v.trim());
    return;
  }
  const frag = document.createDocumentFragment();
  v.split(/([\u2460-\u2473])/).forEach((part, i) => {
    if (!part) return;
    if (i % 2) {
      const s = document.createElement('span');
      s.className = 'mk'; s.textContent = markNum(part); s.setAttribute('aria-label', 'Markierung ' + markNum(part));
      frag.appendChild(s);
    } else frag.appendChild(document.createTextNode(part));
  });
  el.replaceChild(frag, node);
}
let tidyQueued = false;
new MutationObserver(() => {
  if (tidyQueued) return;
  tidyQueued = true;
  requestAnimationFrame(() => { tidyQueued = false; tidyText(app); });
}).observe(app, { childList: true, subtree: true });
