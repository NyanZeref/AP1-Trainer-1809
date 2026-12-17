/*
 * AP1-Trainer – Oberfläche: Fortschritt & Einstellungen: Schwächenanalyse, Notenverlauf, Einstellungen & Daten.
 *
 * Die Dateien in js/app/ sind klassische Skripte und teilen sich einen gemeinsamen
 * Gültigkeitsbereich; die Reihenfolge steht in index.html (state.js zuerst, main.js zuletzt).
 */
'use strict';

let extraNote = ''; // Bestätigung direkt unter der Auswahl (einmalig)

function extraSettingHtml() {
  const p = extraPct();
  const note = extraNote; extraNote = '';
  return `<section class="settingcard">
    <h3>⏱ Nachteilsausgleich</h3>
    <label class="small muted" for="extratime">Zeitverlängerung für Klausuren</label>
    <select id="extratime" data-act="extratime">${EXTRA_OPTS.map((v) => `<option value="${v}"${v === p ? ' selected' : ''}>${v ? `+${v} % (${withExtra(90, v)} statt 90 Minuten)` : 'keine Verlängerung'}</option>`).join('')}</select>
    ${note ? `<p class="okline small" role="status">✓ ${note}</p>` : ''}
    <p class="small muted">Wurde Ihnen für die Abschlussprüfung eine Zeitverlängerung genehmigt, stellen Sie hier dieselbe Verlängerung ein. Sie gilt für alle ab jetzt gestarteten Klausuren; laufende behalten ihre Zeit. Die Angabe bleibt nur in diesem Browser.</p>
  </section>`;
}

/** Bereich „Einstellungen & Daten“ am Ende von „Fortschritt & Einstellungen“. */
function settingsHtml(hasData) {
  const s = data.settings || {};
  let plan;
  if (s.examDate) {
    const [y, m, d] = s.examDate.split('-').map(Number);
    const txt = new Date(y, m - 1, d).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const days = daysLeft(s.examDate);
    plan = `<p>Ihre AP1: <strong>${txt}</strong>${days >= 0 ? ` – noch ${days} ${days === 1 ? 'Tag' : 'Tage'}` : ''}.</p><p class="small muted">Countdown und Lernplan stehen auf der Startseite.</p>
      <p><button class="btn small" data-act="plan-show">Datum ändern</button></p>`;
  } else {
    plan = `<p>${planHidden() ? 'Countdown und Lernplan sind ausgeblendet.' : 'Noch kein Prüfungstermin eingetragen.'}</p><p class="small muted">Mit Termin zeigt die Startseite die verbleibenden Tage und jeden Tag einen passenden Lernplan.</p>
      <p><button class="btn small" data-act="plan-show">Prüfungstermin eintragen</button></p>`;
  }
  const cur = AP1.display.read();
  const touch = AP1.calc.isTouch();
  return `<h2>Einstellungen & Daten</h2>
    <div class="settings-grid">
      ${extraSettingHtml()}
      <section class="settingcard"><h3>📅 Prüfungstermin</h3>${plan}</section>
      <section class="settingcard"><h3>Aa Anzeige</h3>
        <p>Aktuell: <strong>${THEME_LABELS[cur.theme][0]}</strong> · Schrift <strong>${SIZE_LABELS[cur.size]}</strong>${touch ? ` · Taschenrechner <strong>${calcOn() ? 'an' : 'aus'}</strong>` : ''}</p>
        <p class="small muted">Farbschema, Schriftgröße${touch ? ' und Taschenrechner' : ''} ändern Sie jederzeit über den Knopf „Aa“ oben rechts – auch während einer Prüfung.</p>
        <p><button class="btn small" data-display>Anzeige einstellen</button></p></section>
      <section class="settingcard"><h3>💾 Datensicherung</h3>
        <p class="small muted">Ihr Fortschritt liegt nur in diesem Browser. Wenn Sie die Browserdaten löschen oder das Gerät wechseln, ist er weg – sichern Sie ihn deshalb ab und zu als Datei.</p>
        <div class="row-actions">
          <button class="btn small" data-act="export" ${hasData ? '' : 'disabled'}>Fortschritt exportieren</button>
          <label class="btn small">Fortschritt importieren<input type="file" accept="application/json,.json" data-act="import" hidden></label>
        </div></section>
      ${appSectionHtml()}
    </div>`;
}

const TOPIC_RECENT = 25;   // je Thema zählen die letzten 25 Teilaufgaben (Fortschritt wird sichtbar)

const TOPIC_MIN = 3;       // erst ab 3 Teilaufgaben gibt es eine Einschätzung

const topicLevel = (pct) => (pct < 50 ? { cls: 'weak', label: 'Schwachstelle' } : pct < 75 ? { cls: 'mid', label: 'ausbaufähig' } : { cls: 'good', label: 'sicher' });

const hasAnswer = (att, t, p) => p.fields.some((fd) => {
  const v = att.answers[key(t, p, fd)];
  return Array.isArray(v) ? v.length > 0 : v != null && String(v).trim() !== '';
});

/**
 * Ergebnis je Thema aus allen abgeschlossenen Durchgängen (Prüfungen, Trainings, Wiederholungen).
 * Im Klausurmodus zählen leere Teilaufgaben mit 0 Punkten, beim Üben werden sie übersprungen.
 * Freitext ohne Selbstbewertung zählt nicht.
 */
function topicStats() {
  const per = {};
  Object.values(data.attempts).filter((a) => a.finishedAt).sort((a, b) => b.finishedAt - a.finishedAt).forEach((att) => {
    const inst = AP1.getSet(att.setId) && getInstance(att);
    if (!inst) return;
    inst.tasks.forEach((t) => t.parts.forEach((p) => {
      if (p.contextOnly) return;
      const topic = AP1.topics.of(att.setId, t.id, p.id);
      if (!topic) return;
      const r = partResult(att, t, p);
      if (r.pending || !r.max) return;
      if (att.mode !== 'exam' && !hasAnswer(att, t, p)) return;
      (per[topic] = per[topic] || []).push(r);
    }));
  });
  return AP1.topics.list.map((topic) => {
    const all = per[topic.id] || [];
    const recent = all.slice(0, TOPIC_RECENT);
    const score = recent.reduce((s, r) => s + r.score, 0), max = recent.reduce((s, r) => s + r.max, 0);
    return { topic, n: all.length, percent: max ? (score / max) * 100 : null, rated: all.length >= TOPIC_MIN && max > 0 };
  });
}

/** Schwächstes Training laut Themenanalyse (nur bei Thema unter 75 %). */
function weakTrainingPick(stats) {
  const weak = stats.filter((x) => x.rated && x.percent < 75 && x.topic.trainings.length).sort((a, b) => a.percent - b.percent)[0];
  if (!weak) return null;
  const set = weak.topic.trainings.map((id) => AP1.getSet(id)).filter(Boolean)
    .sort((a, b) => (bestPercent(a.id) == null ? -1 : bestPercent(a.id)) - (bestPercent(b.id) == null ? -1 : bestPercent(b.id)))[0];
  return set ? { set, stat: weak } : null;
}

/** Knöpfe je Thema: passendes Training; bei schwachen/ausbaufähigen Themen zusätzlich Begriffs-Quiz. */
function topicActions(topic, level) {
  const cls = level === 'weak' ? 'btn small primary' : 'btn small';
  const tr = topic.trainings.map((id) => AP1.getSet(id)).filter(Boolean).map((set) =>
    `<button class="${cls}" data-act="start" data-set="${esc(set.id)}" data-mode="practice">${topic.trainings.length > 1 ? esc(set.title.replace('Training: ', '').replace(' & Übertragung', '')) : 'Training starten'}</button>`).join('');
  const quiz = `<button class="btn small" data-act="quiz-topic" data-cats="${esc(topic.quiz.join(','))}" title="Begriffs-Quiz mit den passenden Abkürzungen starten">Begriffe üben</button>`;
  return tr + (!tr || level !== 'good' ? quiz : '');
}

function topicsHtml() {
  const stats = topicStats();
  const head = '<h2>Stärken & Schwächen nach Themen</h2>';
  if (!stats.some((x) => x.n)) {
    return `${head}<p class="muted">Sobald Sie eine Prüfung oder ein Training abgeschlossen haben, sehen Sie hier, welche Themen Ihnen liegen und wo Sie noch üben sollten.</p>`;
  }
  const rated = stats.filter((x) => x.rated).sort((a, b) => a.percent - b.percent);
  const few = stats.filter((x) => x.n && !x.rated);
  const none = stats.filter((x) => !x.n);
  const row = (x) => {
    const lvl = topicLevel(x.percent);
    const p = Math.round(x.percent);
    return `<div class="topic-row lvl-${lvl.cls}">
      <div class="topic-name">${esc(x.topic.label)}<small>${x.n > TOPIC_RECENT ? `letzte ${TOPIC_RECENT} von ${x.n}` : x.n} Teilaufgaben</small></div>
      <div class="topic-bar" role="img" aria-label="${p} Prozent"><span style="width:${Math.max(p, 1)}%"></span></div>
      <div class="topic-pct"><strong>${p} %</strong><small>${lvl.label}</small></div>
      <div class="topic-act">${topicActions(x.topic, lvl.cls)}</div>
    </div>`;
  };
  return `${head}
    <p class="tabintro small">Ausgewertet werden alle abgeschlossenen Prüfungen, Trainings und Wiederholungen – je Thema die letzten ${TOPIC_RECENT} Teilaufgaben, damit Fortschritte sichtbar werden. Unter 50 % gilt ein Thema als Schwachstelle, ab 75 % als sicher.</p>
    ${rated.length ? `<div class="topics">${rated.map(row).join('')}</div>` : ''}
    ${few.length ? `<p class="small muted">Noch zu wenig Aufgaben für eine Einschätzung: ${few.map((x) => `${esc(x.topic.label)} (${x.n})`).join(', ')}</p>` : ''}
    ${none.length ? `<p class="small muted">Noch nicht bearbeitet: ${none.map((x) => esc(x.topic.label)).join(', ')}</p>` : ''}`;
}

/** Abgeschlossene Klausuren (Klausurmodus, Prüfungen) in zeitlicher Reihenfolge. */
function examHistory() {
  return Object.values(data.attempts)
    .filter((a) => a.finishedAt && a.mode === 'exam' && !isReview(a))
    .map((a) => {
      const set = AP1.getSet(a.setId);
      const inst = set && set.kind === 'exam' ? getInstance(a) : null;
      return inst ? { att: a, set, r: attemptResult(a, inst) } : null;
    })
    .filter(Boolean)
    .sort((x, y) => x.att.finishedAt - y.att.finishedAt);
}

const GRADE_LINES = [[92, 'Note 1'], [81, 'Note 2'], [67, 'Note 3'], [50, 'Note 4'], [30, 'Note 5']];

function gradeHistoryHtml() {
  const h = examHistory();
  if (!h.length) {
    return `<h2>Notenverlauf</h2><p class="muted">Hier erscheint Ihr Notenverlauf, sobald Sie die erste Prüfung im <strong>Klausurmodus</strong> abgegeben haben.</p>`;
  }
  const pcts = h.map((x) => x.r.percent);
  const avg = pcts.reduce((a, b) => a + b, 0) / pcts.length;
  const best = h.reduce((a, b) => (b.r.percent > a.r.percent ? b : a));
  const last = h[h.length - 1];
  const pending = h.some((x) => x.r.pending);
  let trend = '';
  if (h.length >= 4) {
    const k = Math.min(3, Math.floor(h.length / 2));
    const first = pcts.slice(0, k).reduce((a, b) => a + b, 0) / k;
    const recent = pcts.slice(-k).reduce((a, b) => a + b, 0) / k;
    const d = recent - first;
    trend = `<div class="stat"><span>Trend</span><strong>${d >= 0 ? '▲ +' : '▼ −'}${pts(Math.abs(Math.round(d * 10) / 10))}</strong><small>Prozentpunkte: letzte ${k} gegenüber den ersten ${k} Klausuren</small></div>`;
  }
  return `<h2>Notenverlauf</h2>
    <div class="stats">
      <div class="stat"><span>Klausuren</span><strong>${h.length}</strong><small>im Klausurmodus abgegeben</small></div>
      <div class="stat"><span>Letzte Note</span><strong>${last.r.grade.note}</strong><small>${pts(last.r.percent)} % · ${esc(last.set.title)}</small></div>
      <div class="stat"><span>Beste Note</span><strong>${best.r.grade.note}</strong><small>${pts(best.r.percent)} % · ${esc(best.set.title)}</small></div>
      <div class="stat"><span>Durchschnitt</span><strong>${pts(Math.round(avg * 10) / 10)} %</strong><small>Note ${S.grade(avg).note}</small></div>
      ${trend}
    </div>
    <div class="gchart-wrap" id="gchart">${gradeChartSvg(h)}<div class="gtip" hidden></div></div>
    <p class="muted small">Ergebnis jeder abgegebenen Klausur in Prozent der Punkte, in zeitlicher Reihenfolge. Gestrichelt: Notengrenzen des IHK-Schlüssels; ab der Linie „Note 4“ (50 %) gilt Teil 1 als ausreichend.${pending ? ' Hohle Punkte sind vorläufig – dort sind Freitext-Antworten noch nicht selbst bewertet.' : ''} Übungsdurchgänge zählen hier nicht.</p>`;
}

function gradeChartSvg(h) {
  const narrow = window.innerWidth < 640;
  const W = narrow ? 380 : 720, H = narrow ? 260 : 280, L = narrow ? 38 : 44, R = narrow ? 54 : 64, T = 14, B = 34;
  const iw = W - L - R, ih = H - T - B;
  const n = h.length;
  const x = (i) => L + (n === 1 ? iw / 2 : (i * iw) / (n - 1));
  const y = (p) => T + ih - (p / 100) * ih;
  const grid = [0, 25, 50, 75, 100].map((v) => `<line x1="${L}" x2="${L + iw}" y1="${y(v)}" y2="${y(v)}" class="g-grid"/><text x="${L - 8}" y="${y(v) + 4}" class="g-axis" text-anchor="end">${v} %</text>`).join('');
  const bands = GRADE_LINES.map(([v, label]) => `<line x1="${L}" x2="${L + iw}" y1="${y(v)}" y2="${y(v)}" class="g-ref${v === 50 ? ' pass' : ''}"/><text x="${L + iw + 6}" y="${y(v) + 4}" class="g-axis">${label}</text>`).join('');
  const step = Math.max(1, Math.ceil(n / (narrow ? 4 : 10)));
  const xlabels = h.map((e, i) => (i % step === 0 || i === n - 1)
    ? `<text x="${x(i)}" y="${T + ih + 20}" class="g-axis" text-anchor="middle">${new Date(e.att.finishedAt).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })}</text>` : '').join('');
  const path = h.map((e, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(e.r.percent).toFixed(1)}`).join(' ');
  const dots = h.map((e, i) => `<circle cx="${x(i)}" cy="${y(e.r.percent)}" r="5" class="g-dot${e.r.pending ? ' pending' : ''}" data-i="${i}"/>`).join('');
  const last = h[n - 1];
  // Beschriftung des letzten Punkts auf die Seite legen, auf der die Linie nicht verläuft
  const below = n > 1 && h[n - 2].r.percent > last.r.percent;
  const ly = y(last.r.percent) + (below ? 22 : -12);
  const lastLabel = `<text x="${x(n - 1) - (n === 1 ? 0 : 4)}" y="${Math.min(Math.max(ly, T + 12), T + ih - 4)}" class="g-val" text-anchor="${n === 1 ? 'middle' : 'end'}">${pts(last.r.percent)} %</text>`;
  const tipData = h.map((e) => ({
    title: e.set.title,
    date: fmtDateTime(e.att.finishedAt),
    line: `${pts(e.r.score)} / ${e.r.max} Punkte · ${pts(e.r.percent)} %`,
    grade: `Note ${e.r.grade.note} (${e.r.grade.text})${e.r.pending ? ' · vorläufig' : ''}`,
    id: e.att.id,
  }));
  return `<svg viewBox="0 0 ${W} ${H}" class="gchart" role="img" aria-label="Notenverlauf: ${n} Klausuren, zuletzt ${pts(last.r.percent)} Prozent, Note ${last.r.grade.note}" data-tips='${esc(JSON.stringify(tipData))}' data-xs='${JSON.stringify(h.map((_, i) => +x(i).toFixed(1)))}' data-ys='${JSON.stringify(h.map((e) => +y(e.r.percent).toFixed(1)))}'>
    ${grid}${bands}${xlabels}
    <line x1="${L}" x2="${L + iw}" y1="${T + ih}" y2="${T + ih}" class="g-base"/>
    <line class="g-cross" x1="0" x2="0" y1="${T}" y2="${T + ih}" visibility="hidden"/>
    ${n > 1 ? `<path d="${path}" class="g-line"/>` : ''}
    ${dots}${lastLabel}
    <rect x="${L - 10}" y="${T}" width="${iw + 20}" height="${ih}" class="g-hit"/>
  </svg>`;
}

/** Hover/Tipp auf dem Diagramm: nächster Durchgang zur Maus- bzw. Fingerposition. */
function bindGradeChart() {
  const wrap = document.getElementById('gchart');
  if (!wrap) return;
  const svg = wrap.querySelector('svg');
  const tip = wrap.querySelector('.gtip');
  const xs = JSON.parse(svg.dataset.xs), ys = JSON.parse(svg.dataset.ys), tips = JSON.parse(svg.dataset.tips);
  const VW = svg.viewBox.baseVal.width, VH = svg.viewBox.baseVal.height;
  const cross = svg.querySelector('.g-cross');
  const dots = svg.querySelectorAll('.g-dot');
  let current = -1;
  const show = (clientX) => {
    const box = svg.getBoundingClientRect();
    const vx = ((clientX - box.left) / box.width) * VW;
    let i = 0;
    xs.forEach((v, k) => { if (Math.abs(v - vx) < Math.abs(xs[i] - vx)) i = k; });
    if (i === current) return;
    current = i;
    dots.forEach((d, k) => d.classList.toggle('active', k === i));
    cross.setAttribute('x1', xs[i]); cross.setAttribute('x2', xs[i]); cross.setAttribute('visibility', 'visible');
    const t = tips[i];
    tip.innerHTML = `<strong>${esc(t.title)}</strong><span>${esc(t.date)}</span><span>${esc(t.line)}</span><span>${esc(t.grade)}</span><a href="#/r/${esc(t.id)}">Auswertung ansehen →</a>`;
    tip.hidden = false;
    const px = (xs[i] / VW) * box.width, py = (ys[i] / VH) * box.height;
    const tw = tip.offsetWidth;
    tip.style.left = Math.min(Math.max(px - tw / 2, 0), box.width - tw) + 'px';
    tip.style.top = Math.max(py - tip.offsetHeight - 14, 0) + 'px';
  };
  const hide = () => { current = -1; tip.hidden = true; cross.setAttribute('visibility', 'hidden'); dots.forEach((d) => d.classList.remove('active')); };
  svg.addEventListener('pointermove', (e) => show(e.clientX));
  svg.addEventListener('pointerdown', (e) => show(e.clientX));
  wrap.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hide(); });
}
