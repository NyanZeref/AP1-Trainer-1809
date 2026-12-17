/*
 * AP1-Trainer – Oberfläche: Bearbeitung: Antwortfelder, Teilaufgaben, Markierungen, Fehler melden, Prüfungsansicht.
 *
 * Die Dateien in js/app/ sind klassische Skripte und teilen sich einen gemeinsamen
 * Gültigkeitsbereich; die Reihenfolge steht in index.html (state.js zuerst, main.js zuletzt).
 */
'use strict';

/** Deutlicher Hinweis, dass es sich um einen Prüfungsmix handelt. */
function mixNote(inst) {
  if (!inst.mix) return '';
  const from = (t) => ((AP1.getSet(t.src) || {}).title || '').replace(/^AP1 – /, '');
  const items = inst.tasks.map((t) => `<li>${esc(t.title.split(' – ')[0])}: aus <strong>${esc(from(t))}</strong></li>`).join('');
  return `<div class="mixnote"><strong>🔀 Prüfungsmix</strong> – diese Prüfung ist aus Aufgaben verschiedener Prüfungsvarianten zusammengestellt. Jede Aufgabe hat deshalb ihre eigene Ausgangssituation (steht direkt über der Aufgabe).<ul>${items}</ul></div>`;
}

/** Abgleich der eigenen Freitext-Antwort mit Schlüsselbegriffen der Musterlösung (Hilfe zur Selbstbewertung). */
function kwHtml(fd, p, answer) {
  // „Siehe Musterlösung bei Vorteil 1“ → mit der Lösung des ersten Feldes vergleichen
  const ref = /^\s*<p>\s*Siehe Musterlösung/i.test(fd.solution)
    ? (p.fields.find((x) => x.type === 'free' && !/^\s*<p>\s*Siehe Musterlösung/i.test(x.solution)) || fd) : fd;
  const a = AP1.kw.analyze(answer, ref.solution);
  if (!a.total) return '';
  const cut = (x) => (x.length > 110 ? x.slice(0, 107).replace(/\s+\S*$/, '') + ' …' : x);
  const body = a.mode === 'list'
    ? `<ul class="kw-items">${a.items.map((x) => `<li class="${x.hit ? 'hit' : 'miss'}"><span class="kw-mark" aria-hidden="true">${x.hit ? '✓' : '○'}</span><span>${esc(cut(x.text))}${x.hit ? `<small>gefunden: ${x.found.map(esc).join(', ')}</small>` : ''}</span></li>`).join('')}</ul>`
    : `<div class="kw-chips">${a.terms.map((x) => `<span class="kw ${x.hit ? 'hit' : 'miss'}">${x.hit ? '✓ ' : ''}${esc(x.text)}</span>`).join('')}</div>`;
  const what = a.mode === 'list' ? (a.total === 1 ? 'Stichpunkt' : 'Stichpunkten') : (a.total === 1 ? 'Schlüsselbegriff' : 'Schlüsselbegriffen');
  return `<div class="kwmatch">
    <div class="kw-head"><strong>🔍 Abgleich mit der Musterlösung</strong><span>${a.hits} von ${a.total} ${what} in Ihrer Antwort gefunden</span></div>
    ${body}
    <p class="small muted">Nur eine Orientierung: Erkannt werden gleiche Begriffe, keine Umschreibungen oder Synonyme. Entscheidend ist, ob Ihre Antwort inhaltlich stimmt – die Punkte vergeben Sie selbst.</p>
  </div>`;
}

/** Beschriftung mit Punktangabe; das letzte Wort bleibt mit „1 P.“ zusammen, damit die Punkte nie allein in einer Zeile stehen. */
function labelWithPts(fd) {
  const lbl = esc(fd.label);
  const i = lbl.lastIndexOf(' ');
  return `${lbl.slice(0, i + 1)}<span class="nw">${lbl.slice(i + 1)} <span class="pts">${pts(fd.points)}&nbsp;P.</span></span>`;
}

const LONG_LABEL = 45;
function isWideField(fd) {
  return fd.type === 'free' || fd.type === 'multi' || !!fd.wide ||
    (fd.type === 'select' && Math.max(...fd.options.map((o) => o.length)) > 26) ||
    (fd.type === 'text' && String(fd.display || '').length > 24);
}
/** Zeilen-Darstellung, wenn mindestens die Hälfte der schmalen Felder eine lange Beschriftung hat. */
function rowLayout(p) {
  const narrow = p.fields.filter((fd) => !isWideField(fd));
  const long = narrow.filter((fd) => fd.label.length > LONG_LABEL).length;
  return long > 0 && long * 2 >= narrow.length;
}
/** Steht in der Teilaufgabe eine breite Auswahl/Textzeile (Beschriftung oben), wird alles untereinander gesetzt. */
function stackLayout(p) {
  return p.fields.some((fd) => (fd.type === 'select' || fd.type === 'text') && isWideField(fd));
}

function renderField(att, t, p, fd, checked) {
  const k = key(t, p, fd);
  const v = att.answers[k];
  const dis = checked ? 'disabled' : '';
  const id = 'f-' + k.replace(/\./g, '-');
  let input = '';
  switch (fd.type) {
    case 'number':
    case 'text':
      input = `<div class="inp"><input id="${id}" type="text" data-k="${k}" value="${esc(v)}" ${dis}
        ${fd.type === 'number' ? 'inputmode="decimal"' : ''} autocomplete="off" spellcheck="false" placeholder="${esc(fd.placeholder || '')}">
        ${fd.unit ? `<span class="unit">${esc(fd.unit)}</span>` : ''}</div>`;
      break;
    case 'select':
      input = `<select id="${id}" data-k="${k}" ${dis}><option value="">– bitte wählen –</option>
        ${fd.options.map((o, i) => `<option value="${i}" ${String(v) === String(i) ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
      break;
    case 'multi': {
      const sel = new Set((v || []).map(String));
      const right = new Set(fd.answer.map(String));
      input = `<div class="checks">${fd.options.map((o, i) => {
        let cls = '';
        if (checked) cls = right.has(String(i)) ? (sel.has(String(i)) ? 'ok' : 'missed') : sel.has(String(i)) ? 'bad' : '';
        // Nicht nur über Farbe: Zustand zusätzlich als Zeichen und Text (Farbschwäche, Screenreader)
        const tag = cls === 'ok' ? '✓ richtig' : cls === 'bad' ? '✗ falsch gewählt' : cls === 'missed' ? '○ fehlt' : '';
        return `<label class="${cls}"><input type="checkbox" data-k="${k}" value="${i}" ${sel.has(String(i)) ? 'checked' : ''} ${dis}> <span class="ck-text">${esc(o)}</span>${tag ? `<span class="ck-tag">${tag}</span>` : ''}</label>`;
      }).join('')}</div>`;
      break;
    }
    case 'free':
      input = `<textarea id="${id}" data-k="${k}" rows="${fd.rows || 4}" ${dis}>${esc(v)}</textarea>`;
      break;
  }

  let fb = '';
  if (checked) {
    const r = S.scoreField(fd, v, att.self[k]);
    if (fd.type === 'free') {
      const opts = [];
      for (let x = 0; x <= fd.points; x += 0.5) opts.push(x);
      fb = `<div class="solution"><div class="sol-head">Musterlösung</div>${fd.solution}</div>
        ${S.isEmpty(fd, v) ? '<div class="fb wrong">Keine Antwort, 0 Punkte</div>' : `
        ${kwHtml(fd, p, v)}
        <label class="self">Ihre Selbstbewertung:
          <select data-self="${k}"><option value="">– Punkte wählen –</option>
          ${opts.map((x) => `<option value="${x}" ${att.self[k] != null && Number(att.self[k]) === x ? 'selected' : ''}>${fmt(x, x % 1 ? 1 : 0)} von ${fd.points}</option>`).join('')}
          </select></label>`}`;
    } else if (r.state === 'correct') {
      fb = `<div class="fb ok">✓ Richtig (${pts(r.score)} P.)</div>`;
    } else {
      const label = r.state === 'empty' ? 'Keine Antwort' : r.state === 'partial' ? `Teilweise richtig (${pts(r.score)} P.)` : '✗ Falsch';
      fb = `<div class="fb ${r.state === 'partial' ? 'partial' : 'wrong'}">${label}. Richtig: <strong>${esc(S.correctText(fd))}</strong></div>`;
    }
  }

  const labelTag = fd.type === 'multi' ? 'div' : 'label';
  const wide = isWideField(fd);
  // Lange Beschriftungen (Aussagen, Fragen): eigene Zeile, Text links und Eingabe rechts –
  // einheitlich für die ganze Teilaufgabe, damit nicht Raster und Zeilen gemischt werden
  const long = !wide && rowLayout(p);
  const stack = long && stackLayout(p);
  const row = long && !stack;
  return `<div class="fld fld-${fd.type}${wide || stack ? ' wide' : ''}${row ? ' wide fld-row' : ''}">
    <${labelTag} class="fld-label" ${labelTag === 'label' ? `for="${id}"` : ''}>${labelWithPts(fd)}</${labelTag}>
    <div class="fld-body">${input}${fb}</div></div>`;
}

/**
 * Eingabefeld direkt in einer Abbildung (z. B. Tabellenzelle): <span data-slot="feldId"></span>.
 * Nur für Zahl- und Textfelder; die Beschriftung steht als aria-label am Feld.
 */
const SLOT_RE = /<span data-slot="([^"]+)"><\/span>/g;
function renderSlot(att, t, p, fd, checked) {
  const k = key(t, p, fd);
  const v = att.answers[k];
  const id = 'f-' + k.replace(/\./g, '-');
  let cls = '', fb = '';
  if (checked) {
    const r = S.scoreField(fd, v, att.self[k]);
    cls = r.state === 'correct' ? ' ok' : r.state === 'partial' ? ' partial' : ' wrong';
    fb = r.state === 'correct'
      ? '<span class="slot-mark" aria-label="richtig">✓</span>'
      : `<span class="slot-fix" title="Richtige Lösung">${esc(S.correctText(fd))}</span>`;
  }
  const aria = `aria-label="${esc(fd.label)} (${pts(fd.points)} P.)" title="${esc(fd.label)} · ${pts(fd.points)} P."`;
  if (fd.type === 'select') {
    return `<span class="slot slot-sel${cls}"><select id="${id}" data-k="${k}" ${checked ? 'disabled' : ''} ${aria}><option value="">– wählen –</option>
      ${fd.options.map((o, i) => `<option value="${i}" ${String(v) === String(i) ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>${fb}</span>`;
  }
  return `<span class="slot${cls}"><input id="${id}" type="text" data-k="${k}" value="${esc(v)}" ${checked ? 'disabled' : ''}
    ${fd.type === 'number' ? 'inputmode="decimal"' : ''} autocomplete="off" spellcheck="false" ${aria}>${fb}</span>`;
}
/** Abbildung mit eingebetteten Feldern; liefert das HTML und die Ids der eingebetteten Felder. */
function figureWithSlots(att, t, p, checked) {
  const used = new Set();
  if (!p.figure) return { html: '', used };
  const html = p.figure.replace(SLOT_RE, (m, fid) => {
    const fd = p.fields.find((x) => x.id === fid && (x.type === 'number' || x.type === 'text' || x.type === 'select'));
    if (!fd) return '<span class="slot-aux" title="Hilfswert – wird nicht bewertet">?</span>';
    used.add(fid);
    return renderSlot(att, t, p, fd, checked);
  });
  return { html, used };
}

/** Rendert die Teilaufgaben einer Aufgabe; aufeinanderfolgende Zusammenhang-Teile werden zu einem Kasten gebündelt. */
function renderParts(att, t, forceChecked) {
  const out = [];
  let ctx = [];
  const flush = () => {
    if (!ctx.length) return;
    const labels = ctx.map((p) => p.label).filter(Boolean);
    const range = labels.length > 1 ? `${labels[0]} bis ${labels[labels.length - 1]}` : labels[0] || '';
    out.push(`<details class="part ctxpart"><summary><strong>Zusammenhang${range ? ': Teilaufgabe' + (labels.length > 1 ? 'n ' : ' ') + esc(range) : ''}</strong> – hatten Sie richtig. Aufklappen, falls die folgende Teilaufgabe darauf aufbaut.</summary>
      ${ctx.map((p) => `<div class="ctxitem"><span class="plabel">${esc(p.label)}</span><div class="prompt">${p.prompt}</div>${p.figure ? `<div class="figure">${p.figure.replace(SLOT_RE, '<strong>?</strong>')}</div>` : ''}</div>`).join('')}
    </details>`);
    ctx = [];
  };
  t.parts.forEach((p) => { if (p.contextOnly) ctx.push(p); else { flush(); out.push(renderPart(att, t, p, forceChecked)); } });
  flush();
  return out.join('');
}

function renderPart(att, t, p, forceChecked) {
  const checked = forceChecked || !!att.checked[pkey(t, p)];
  const r = partResult(att, t, p);
  const scoreBadge = checked
    ? `<span class="badge ${r.score >= r.max ? 'ok' : r.score > 0 ? 'partial' : 'wrong'}">${pts(r.score)} / ${pts(r.max)} P.${r.pending ? ' · Selbstbewertung offen' : ''}</span>`
    : '';
  const flagged = isFlagged(att, t, p);
  const flagBtn = att.finishedAt
    ? (flagged ? '<span class="badge warn" title="Diese Teilaufgabe hatten Sie als unsicher markiert">⚑ markiert</span>' : '')
    : `<button class="flagbtn ${flagged ? 'on' : ''}" data-act="flag" data-t="${t.id}" data-p="${p.id}" aria-pressed="${flagged}" title="Als unsicher markieren, um später darauf zurückzukommen">⚑ ${flagged ? 'Markiert' : 'Markieren'}</button>`;
  const full = checked && !r.pending && r.score >= r.max;
  const noAbbr = abbrAllowed(att) ? spoilerAbbrs(p) : [];
  const figr = figureWithSlots(att, t, p, checked);
  const rest = p.fields.filter((fd) => !figr.used.has(fd.id));
  return `<section class="part ${flagged ? 'flagged' : ''}${full ? ' res-full' : ''}" id="part-${t.id}-${p.id}" data-t="${t.id}" data-p="${p.id}"${noAbbr.length ? ` data-noabbr="${noAbbr.join(',')}"` : ''}>
    <header><span class="plabel">${esc(p.label)}</span><span class="muted">${pts(p.points)} ${p.points === 1 ? 'Punkt' : 'Punkte'}</span>${scoreBadge}<span class="flagslot">${flagBtn}</span></header>
    <div class="prompt">${p.prompt}</div>
    ${figr.html ? `<div class="figure${figr.used.size ? ' has-slots' : ''}">${figr.html}</div>` : ''}
    ${rest.length ? `<div class="fields">${rest.map((fd) => renderField(att, t, p, fd, checked)).join('')}</div>` : ''}
    ${!checked && att.mode === 'practice' ? `<div class="part-actions"><button class="btn primary" data-act="check" data-t="${t.id}" data-p="${p.id}">Antwort prüfen</button></div>` : ''}
    ${checked && p.explanation ? `<div class="explain"><div class="sol-head">Lösungsweg</div>${p.explanation}</div>` : ''}
    ${checked ? `<p class="report"><a href="${esc(reportUrl(att, t, p))}" target="_blank" rel="noopener" title="Öffnet GitHub mit einer vorausgefüllten Fehlermeldung (GitHub-Konto nötig)">⚠ Fehler in dieser Teilaufgabe melden</a></p>` : ''}
  </section>`;
}

/**
 * Vorausgefüllte Fehlermeldung auf GitHub. Enthält nur, was zum Nachstellen nötig ist
 * (Aufgabensatz, Aufgabe, Teilaufgabe, Variante) – keine Antworten, keine persönlichen Daten.
 */
const ISSUES_URL = 'https://github.com/NyanZeref/AP1-Trainer-1809/issues';

function reportUrl(att, t, p) {
  const set = AP1.getSet(att.setId) || { title: att.setId };
  const title = `Fehler: ${set.title} – ${t.title}${p.label ? ` ${p.label}` : ''}`;
  const body = [
    '**Wo?**',
    `- Aufgabensatz: ${set.title} (\`${att.setId}\`)`,
    `- Aufgabe: ${t.title} (\`${t.id}\`)`,
    `- Teilaufgabe: ${p.label || '–'} (\`${p.id}\`)`,
    `- Variante: ${variantCode(att.seed)} (Startwert \`${att.seed}\`${att.mixOf != null ? `, Mix \`${att.mixOf}\`` : ''})`,
    `- Modus: ${modeBadge(att)}`,
    '',
    '**Was ist falsch?**',
    '<!-- z. B. „Die Musterlösung sagt 25, richtig wäre 24, weil …“ -->',
    '',
    '',
    '_Vorbereitet im AP1-Trainer. Es wurden keine Antworten und keine persönlichen Daten übernommen._',
  ].join('\n');
  return `${ISSUES_URL}/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
}

const isFlagged = (att, t, p) => !!(att.flags && att.flags[pkey(t, p)]);

function toggleFlag(att, tid, pid) {
  att.flags = att.flags || {};
  const k = tid + '.' + pid;
  if (att.flags[k]) delete att.flags[k]; else att.flags[k] = true;
  save();
}

const partEmpty = (att, t, p) => p.fields.every((fd) => S.isEmpty(fd, att.answers[key(t, p, fd)]));

const partIncomplete = (att, t, p) => p.fields.some((fd) => S.isEmpty(fd, att.answers[key(t, p, fd)]));

const flagCount = (att, t) => t.parts.filter((p) => isFlagged(att, t, p)).length;

const taskNo = (t, ti) => t.num || ti + 1;

const partName = (t, p, ti) => `Aufgabe ${taskNo(t, ti)}${p.label ? ' ' + p.label : ''}`;

/** Liste der markierten und unvollständigen Teilaufgaben mit Sprunglinks. */
function reviewHtml(att, inst) {
  const flagged = [], open = [];
  inst.tasks.forEach((t, ti) => t.parts.forEach((p) => {
    const link = (extra) => `<button class="linkbtn" data-act="goto" data-i="${ti}" data-t="${t.id}" data-p="${p.id}">${esc(partName(t, p, ti))}${extra || ''}</button>`;
    if (isFlagged(att, t, p)) flagged.push(link());
    if (partIncomplete(att, t, p)) open.push(link(partEmpty(att, t, p) ? '' : ' <span class="muted small">(teilweise)</span>'));
  }));
  return `<div class="review">
    <div><strong>⚑ Markiert (${flagged.length})</strong>${flagged.length ? `<div class="review-list">${flagged.join('')}</div>` : '<p class="muted small">Keine Teilaufgaben markiert.</p>'}</div>
    <div><strong>Nicht oder nicht vollständig beantwortet (${open.length})</strong>${open.length ? `<div class="review-list">${open.join('')}</div>` : '<p class="muted small">Alles ausgefüllt.</p>'}</div>
  </div>`;
}

function findPart(inst, tid, pid) {
  const t = inst.tasks.find((x) => x.id === tid);
  return { t, p: t && t.parts.find((x) => x.id === pid) };
}

function rerenderPart(att, tid, pid, forceChecked) {
  const inst = getInstance(att);
  const { t, p } = findPart(inst, tid, pid);
  const el = document.getElementById(`part-${tid}-${pid}`);
  if (el && t && p) {
    el.outerHTML = renderPart(att, t, p, forceChecked);
    if (abbrAllowed(att)) markAbbrs(document.getElementById(`part-${tid}-${pid}`));
  }
}

function backLink(att) {
  const set = AP1.getSet(att.setId);
  return set && set.kind !== 'exam' ? '#/training' : '#/';
}

function renderAttempt(att) {
  const inst = getInstance(att);
  const dl = deadline(att, inst);
  if (dl && Date.now() >= dl) { att.timeUp = true; finish(att); return; }
  document.title = inst.title + ' – AP1-Trainer';
  const ti = Math.min(att.ui.task || 0, inst.tasks.length - 1);
  const t = inst.tasks[ti];

  const tabs = inst.tasks.map((x, i) => {
    const pr = progress(att, x);
    const fc = flagCount(att, x);
    return `<button class="tab ${i === ti ? 'active' : ''}" data-act="tab" data-i="${i}">Aufgabe ${taskNo(x, i)}${fc ? ` <span class="tabflag" title="${fc} markiert">⚑ ${fc}</span>` : ''}<small>${pr.done}/${pr.total}<span class="tab-pts"> · ${x.points} P.</span></small></button>`;
  }).join('');

  app.innerHTML = `
    <div class="bar">
      <a href="${backLink(att)}" class="back">← Übersicht</a>
      <div class="bar-title">${esc(inst.title)} <span class="badge">${modeBadge(att)}</span>${extraBadge(att)}${inst.mix ? ' <span class="badge mixbadge" title="Aufgaben aus verschiedenen Prüfungen">🔀 Mix</span>' : ''}${att.group ? ` <span class="badge" title="Gemeinsame Variante – alle in der Gruppe haben dieselben Aufgaben">👥 ${variantCode(att.seed)}</span>` : ''}</div>
      ${displayBtn()}
      ${dl ? '<div class="timer" id="timer" aria-live="off"></div><div class="sr-only" id="timer-say" aria-live="polite"></div>' : ''}
      <button class="btn primary" data-act="ask-finish">${att.mode === 'exam' ? 'Abgeben' : 'Beenden & auswerten'}</button>
    </div>
    <div id="confirm"></div>
    <nav class="tabs">${tabs}</nav>
    ${mixNote(inst)}
    ${inst.intro ? `<details class="scenario" ${ti === 0 ? 'open' : ''}><summary>Ausgangssituation</summary>${inst.intro}</details>` : ''}
    <h2 class="task-title">${esc(t.title)} <span class="muted">(${t.points} Punkte)</span></h2>
    ${t.intro ? `<div class="task-intro">${t.intro}</div>` : ''}
    ${renderParts(att, t, false)}
    <div class="pager">
      ${ti > 0 ? `<button class="btn" data-act="tab" data-i="${ti - 1}">← Aufgabe ${taskNo(inst.tasks[ti - 1], ti - 1)}</button>` : '<span></span>'}
      ${ti < inst.tasks.length - 1 ? `<button class="btn primary" data-act="tab" data-i="${ti + 1}">Aufgabe ${taskNo(inst.tasks[ti + 1], ti + 1)} →</button>` : `<button class="btn primary" data-act="ask-finish">${att.mode === 'exam' ? 'Abgeben' : 'Beenden & auswerten'}</button>`}
    </div>
    <p class="muted small center">Dezimalzahlen mit Komma oder Punkt eingeben, z. B. 44,53. Tausenderpunkte sind erlaubt, wenn ein Komma folgt (1.234,50). Antworten werden automatisch gespeichert.${keyHint()}</p>`;
  if (abbrAllowed(att)) markAbbrs(app);

  // Handy: bei vielen Aufgaben die aktive in der seitlich scrollbaren Reiterzeile sichtbar machen
  const tabRow = app.querySelector('.tabs'), activeTab = tabRow && tabRow.querySelector('.tab.active');
  if (activeTab && tabRow.scrollWidth > tabRow.clientWidth) tabRow.scrollLeft = activeTab.offsetLeft - tabRow.offsetLeft - 24;
  if (dl && !att.finishedAt) trackSet(att, t.id); else trackEnd();
  const fab = calcOn() && !att.finishedAt && hasNumbers(t);
  document.body.classList.toggle('has-calcfab', fab);
  if (fab) app.insertAdjacentHTML('beforeend', '<button type="button" class="calcfab" data-act="calc" aria-label="Taschenrechner öffnen oder schließen" title="Taschenrechner">🧮</button>');
  else AP1.calc.close();
  if (dl) {
    const el = document.getElementById('timer');
    let n = 0;
    const tick = () => {
      if (++n % 15 === 0 && tracker.since) { trackPause(); trackResume(); save(); }
      const rem = dl - Date.now();
      if (rem <= 0) { clearInterval(timerHandle); att.timeUp = true; finish(att); return; }
      const m = Math.floor(rem / 60000), s = Math.floor((rem % 60000) / 1000);
      el.textContent = `⏱ ${m}:${String(s).padStart(2, '0')}`;
      sayTimeLeft(att, rem);
      el.classList.toggle('warn', rem < 5 * 60000);
    };
    tick();
    timerHandle = setInterval(tick, 1000);
  }
}

/** Screenreader: Restzeit nur an wenigen Schwellen ansagen statt jede Sekunde. */
const TIME_CALLS = [30, 10, 5, 1];
const timeCalled = {};
function sayTimeLeft(att, rem) {
  const min = Math.ceil(rem / 60000);
  const hit = TIME_CALLS.find((x) => min <= x && !(timeCalled[att.id] || []).includes(x));
  if (hit === undefined) return;
  // alle bereits unterschrittenen Schwellen merken, damit nach einem Neuaufbau nichts doppelt kommt
  timeCalled[att.id] = TIME_CALLS.filter((x) => min <= x);
  if (min < hit) return; // Schwelle lag schon vor dem Öffnen der Seite
  const say = document.getElementById('timer-say');
  if (say) say.textContent = `Noch ${hit} ${hit === 1 ? 'Minute' : 'Minuten'} Bearbeitungszeit.`;
}

function showConfirm(att) {
  const inst = getInstance(att);
  let done = 0, total = 0;
  inst.tasks.forEach((t) => { const p = progress(att, t); done += p.done; total += p.total; });
  const box = document.getElementById('confirm');
  box.innerHTML = `<div class="notice confirm">
    <p><strong>${att.mode === 'exam' ? 'Klausur abgeben?' : 'Übung beenden?'}</strong> Sie haben ${done} von ${total} Antwortfeldern ausgefüllt. Danach können Sie die Antworten nicht mehr ändern.</p>
    ${reviewHtml(att, inst)}
    <div class="row-actions"><button class="btn primary" data-act="finish">${att.mode === 'exam' ? 'Ja, abgeben' : 'Ja, auswerten'}</button>
    <button class="btn" data-act="cancel-finish">Weiter bearbeiten</button></div></div>`;
  box.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
