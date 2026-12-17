/*
 * AP1-Trainer – Oberfläche: Auswertung: Ergebnis, Zeiteinteilung, Fehler wiederholen, Notenschlüssel.
 *
 * Die Dateien in js/app/ sind klassische Skripte und teilen sich einen gemeinsamen
 * Gültigkeitsbereich; die Reihenfolge steht in index.html (state.js zuerst, main.js zuletzt).
 */
'use strict';

function summaryHtml(att, inst) {
  const r = attemptResult(att, inst);
  const set = AP1.getSet(att.setId);
  const graded = set && set.kind === 'exam' && !isReview(att);
  const cls = graded ? (r.grade.note <= 2 ? 'ok' : r.grade.note <= 4 ? 'partial' : 'wrong')
    : (r.percent >= 75 ? 'ok' : r.percent >= 50 ? 'partial' : 'wrong');
  return `<div class="score-head">
      <div class="score-badge ${cls}" aria-hidden="true">${graded ? `<b>${r.grade.note}</b><small>Note</small>` : `<b>${Math.round(r.percent)}</b><small>Prozent</small>`}</div>
      <div class="score-main">
        ${graded ? `<div class="grade">Note ${r.grade.note} <span>(${r.grade.text})</span></div>` : ''}
        <div class="big">${pts(r.score)}<span> / ${r.max} Punkte</span> <span class="pct">· ${pts(r.percent)} %</span></div>
        ${graded ? gradeBar(r) : ''}
      </div>
    </div>
    ${isReview(att) ? '<p class="muted small">Fehler-Wiederholung: Es wurden nur die Teilaufgaben abgefragt, bei denen vorher Punkte gefehlt haben. Deshalb gibt es hier keine Note, und das Ergebnis zählt nicht in Bestwerte und Notenverlauf.</p>' : ''}
    ${retryHtml(att, inst)}
    ${r.pending ? `<div class="notice warn">Noch <strong>${r.pending}</strong> Freitext-Antwort(en) ohne Selbstbewertung. Das Ergebnis ist vorläufig. Vergleichen Sie Ihre Antworten unten mit der Musterlösung und vergeben Sie die Punkte selbst.</div>` : ''}
    ${att.timeUp ? '<div class="notice">Die Bearbeitungszeit ist abgelaufen. Die Klausur wurde automatisch abgegeben.</div>' : ''}
    <div class="table-wrap"><table class="data"><thead><tr><th>Aufgabe</th><th>Punkte</th></tr></thead><tbody>
      ${r.tasks.map((x) => `<tr><td><a href="#task-${x.id}" data-act="jump" data-id="${x.id}">${esc(x.title)}</a></td><td>${pts(x.score)} / ${x.max}${x.pending ? ' <span class="badge warn">offen: ' + x.pending + '</span>' : ''}</td></tr>`).join('')}
    </tbody></table></div>
    ${timeHtml(att, inst, r)}
    ${flaggedSummary(att, inst)}
    ${graded ? gradeTable(r) : ''}`;
}

/** Zeiteinteilung: Bearbeitungszeit je Aufgabe im Vergleich zum Richtwert nach Punkten. */
function timeHtml(att, inst, r) {
  if (att.mode !== 'exam' || !inst.durationMin || !att.time || isReview(att)) return '';
  const MIN = 60000;
  const minutes = examMinutes(att, inst);
  const total = minutes * MIN;
  const fmtMin = (ms) => (ms < 30000 && ms > 0 ? '< 1' : String(Math.round(ms / MIN)));
  const rows = inst.tasks.map((t, i) => {
    const used = att.time[t.id] || 0;
    const target = total * t.points / inst.maxPoints;
    const res = r.tasks[i];
    const pct = res.max ? res.score / res.max * 100 : 0;
    let v;
    if (used > target * 1.3 && used - target > 3 * MIN) v = { cls: 'wrong', text: 'deutlich zu lang' };
    else if (used > target * 1.1 && used - target > MIN) v = { cls: 'partial', text: 'etwas zu lang' };
    else if (used < target * 0.5 && pct < 70 && !res.pending) v = { cls: 'partial', text: 'sehr schnell', tip: 'Wenig Zeit und unter 70 % der Punkte – vielleicht zu flüchtig bearbeitet?' };
    else v = { cls: 'ok', text: 'im Rahmen' };
    return { t, i, used, target, pct, v };
  });
  const sum = rows.reduce((s, x) => s + x.used, 0);
  const elapsed = Math.min((att.finishedAt || Date.now()) - att.startedAt, total);
  const away = elapsed - sum;
  const scale = Math.max(...rows.map((x) => Math.max(x.used, x.target))) || 1;
  const worst = rows.filter((x) => x.v.cls === 'wrong').sort((a, b) => (b.used - b.target) - (a.used - a.target))[0];
  const tips = [];
  const rushed = rows.filter((x) => x.v.text.startsWith('sehr schnell')).sort((a, b) => a.pct - b.pct)[0];
  if (worst) {
    tips.push(`In der <strong>${esc(worst.t.title.split(' – ')[0])}</strong> haben Sie rund ${fmtMin(worst.used - worst.target)} Minuten länger gebraucht als vorgesehen.`
      + (rushed ? ` Diese Zeit hat vermutlich in der <strong>${esc(rushed.t.title.split(' – ')[0])}</strong> gefehlt (${fmtMin(rushed.used)} statt ${fmtMin(rushed.target)} Minuten, ${Math.round(rushed.pct)} % der Punkte).` : '')
      + ' Tipp: Bleiben Sie nicht an einer Teilaufgabe hängen – markieren (⚑) und später zurückkehren.');
  }
  if (att.timeUp) tips.push('Die Zeit hat nicht gereicht. Planen Sie am Anfang grob ein: etwa <strong>' + Math.round(total / MIN / inst.maxPoints * 25) + ' Minuten je 25 Punkte</strong>, und lassen Sie ein paar Minuten zum Kontrollieren übrig.');
  else if (!worst && rows.every((x) => x.v.cls === 'ok')) tips.push('Gute Zeiteinteilung – alle Aufgaben lagen im Rahmen.');
  return `<h3 class="grade-head">⏱ Zeiteinteilung</h3>
    <p class="small muted">Richtwert: Zeit anteilig nach Punkten (${minutes} Minuten für ${inst.maxPoints} Punkte${att.extraTime ? `, inkl. ${att.extraTime} % Nachteilsausgleich` : ''}). Der schwarze Strich markiert den Richtwert. Gezählt wird nur die Zeit, in der die Aufgabe geöffnet und die Seite sichtbar war.</p>
    <div class="timing">${rows.map((x) => `<div class="timing-row">
        <div class="timing-name">${esc(x.t.title.split(' – ')[0])}<small>${pts(r.tasks[x.i].score)} / ${r.tasks[x.i].max} Punkte</small></div>
        <div class="timing-bar" role="img" aria-label="${fmtMin(x.used)} von ${fmtMin(x.target)} Minuten"><span class="used ${x.v.cls}" style="width:${(x.used / scale * 100).toFixed(1)}%"></span><span class="target" style="left:${(x.target / scale * 100).toFixed(1)}%" title="Richtwert"></span></div>
        <div class="timing-val"><strong>${fmtMin(x.used)} Min.</strong><small>Richtwert ${fmtMin(x.target)} Min.</small></div>
        <div class="timing-verdict"><span class="badge ${x.v.cls}"${x.v.tip ? ` title="${x.v.tip}"` : ''}>${x.v.text}</span></div>
      </div>`).join('')}</div>
    <p class="small">Insgesamt <strong>${fmtMin(sum)} von ${minutes} Minuten</strong> an den Aufgaben gearbeitet${att.timeUp ? ' – Zeit abgelaufen' : `, abgegeben nach ${fmtMin(elapsed)} Minuten (${fmtMin(Math.max(0, total - elapsed))} Minuten Puffer)`}.${away > 2 * MIN ? ` Rund ${fmtMin(away)} Minuten war die Seite im Hintergrund oder die Übersicht geöffnet.` : ''}</p>
    ${tips.map((x) => `<p class="small timing-tip">💡 ${x}</p>`).join('')}`;
}

/** Kasten „Fehler wiederholen“ in der Auswertung. */
function retryHtml(att, inst) {
  const { keys, pending } = wrongParts(att, inst);
  const note = pending ? `<p class="muted small">${pending} Freitext-Antwort(en) sind noch nicht selbst bewertet und werden erst berücksichtigt, wenn Sie unten Punkte vergeben haben.</p>` : '';
  if (!keys.length) {
    return pending ? `<div class="retry">${note}</div>` : '<div class="retry retry-ok"><strong>✓ Keine Fehler zum Wiederholen</strong> – alle Teilaufgaben mit voller Punktzahl.</div>';
  }
  return `<div class="retry">
    <div><strong>Fehler gezielt üben</strong><p class="muted small">Bei ${keys.length} ${keys.length === 1 ? 'Teilaufgabe' : 'Teilaufgaben'} fehlten Punkte. Üben Sie genau diese noch einmal – mit neuen Zahlen und Lösung nach jeder Teilaufgabe.</p>${note}</div>
    <button class="btn primary" data-act="retry-wrong">Fehler wiederholen<small>${keys.length} ${keys.length === 1 ? 'Teilaufgabe' : 'Teilaufgaben'}</small></button>
  </div>`;
}

function modeBadge(att) {
  if (isReview(att)) return 'Fehler wiederholen';
  const set = AP1.getSet(att.setId);
  return att.mode === 'exam' ? (set && set.kind !== 'exam' ? 'Testmodus' : 'Klausurmodus') : 'Übungsmodus';
}

function flaggedSummary(att, inst) {
  const items = [];
  inst.tasks.forEach((t, ti) => t.parts.forEach((p) => {
    if (!isFlagged(att, t, p)) return;
    const pr = partResult(att, t, p);
    const cls = pr.pending ? 'warn' : pr.score >= pr.max ? 'ok' : pr.score > 0 ? 'partial' : 'wrong';
    items.push(`<button class="linkbtn" data-act="jumppart" data-t="${t.id}" data-p="${p.id}">${esc(partName(t, p, ti))} <span class="badge ${cls}">${pts(pr.score)} / ${pts(pr.max)}</span></button>`);
  }));
  if (!items.length) return '';
  return `<h3 class="grade-head">⚑ Ihre markierten Teilaufgaben</h3><div class="review-list">${items.join('')}</div>`;
}

/** IHK-Punkte-Noten-Schlüssel mit hervorgehobener eigener Note. */
/** Leiste mit den IHK-Notenbereichen, eigener Markierung und Abstand zur nächstbesseren Note. */
const GRADE_ZONES = [[0, 30, 6], [30, 50, 5], [50, 67, 4], [67, 81, 3], [81, 92, 2], [92, 100, 1]];
function gradeBar(r) {
  const p = Math.max(0, Math.min(100, r.percent));
  const next = GRADE_ZONES.find(([from, , n]) => n === r.grade.note - 1);
  let hint;
  if (!next) hint = 'Bestnote erreicht.';
  else {
    const need = next[0] / 100 * r.max - r.score;
    hint = `Noch <strong>${pts(Math.max(0.5, Math.ceil(need * 2) / 2))} ${need <= 1 ? 'Punkt' : 'Punkte'}</strong> bis Note ${next[2]}.`;
  }
  return `<div class="gradebar" role="img" aria-label="${pts(r.percent)} Prozent, Note ${r.grade.note}">
      ${GRADE_ZONES.map(([from, to, n]) => `<span class="gz gz${n}${n === r.grade.note ? ' mine' : ''}" style="flex:${to - from}">${n}</span>`).join('')}
      <i class="gb-mark" style="left:${p.toFixed(1)}%"></i>
    </div>
    <p class="gb-hint small">${hint}${r.pending ? ' (vorläufig)' : ''}</p>`;
}

function gradeTable(r) {
  const rows = [
    [1, 'sehr gut', '100 – 92'], [2, 'gut', 'unter 92 – 81'], [3, 'befriedigend', 'unter 81 – 67'],
    [4, 'ausreichend', 'unter 67 – 50'], [5, 'mangelhaft', 'unter 50 – 30'], [6, 'ungenügend', 'unter 30 – 0'],
  ];
  const scale = r.max === 100 ? 'Punkte' : '% der Punkte';
  return `<h3 class="grade-head">IHK-Notenschlüssel</h3>
    <div class="table-wrap"><table class="data grade-table"><thead><tr><th>Note</th><th></th><th>${scale}</th></tr></thead><tbody>
    ${rows.map(([n, t, range]) => `<tr class="${n === r.grade.note ? 'mine' : ''}"><td><strong>${n}</strong></td><td>${t}</td><td>${range}${n === r.grade.note ? ' ← Ihr Ergebnis' : ''}</td></tr>`).join('')}
    </tbody></table></div>
    ${r.pending ? '<p class="muted small">Die Note ist vorläufig, bis alle Freitext-Antworten selbst bewertet sind.</p>' : ''}
    <p class="muted small">Teil 1 der Abschlussprüfung zählt 20 % zur Gesamtnote. Bestehen oder Nichtbestehen entscheidet sich erst zusammen mit Teil 2.</p>`;
}

function renderResult(att) {
  const inst = getInstance(att);
  document.title = 'Auswertung – ' + inst.title;
  app.innerHTML = `
    <div class="bar">
      <a href="${backLink(att)}" class="back">← Übersicht</a>
      <div class="bar-title">Auswertung: ${esc(inst.title)} <span class="badge">${modeBadge(att)}</span>${extraBadge(att)}${inst.mix ? ' <span class="badge mixbadge" title="Aufgaben aus verschiedenen Prüfungen">🔀 Mix</span>' : ''}${att.group ? ` <span class="badge">👥 ${variantCode(att.seed)}</span>` : ''}</div>
      ${displayBtn()}
      ${isReview(att) ? '' : '<button class="btn" data-act="share">🔗 <span class="lbl-long">Variante teilen</span><span class="lbl-short">Teilen</span></button>'}
      <button class="btn" data-act="start" data-set="${esc(att.setId)}" data-mode="${att.mode}"><span class="lbl-long">Neuer Durchgang</span><span class="lbl-short">Neu</span></button>
    </div>
    <section id="summary" class="summary" tabindex="-1" aria-label="Ergebnis">${summaryHtml(att, inst)}</section>
    ${mixNote(inst)}
    ${inst.intro ? `<details class="scenario"><summary>Ausgangssituation</summary>${inst.intro}</details>` : ''}
    ${resultTasksHtml(att, inst)}`;
  markAbbrs(app);
  // Nach dem Abgeben: Fokus aufs Ergebnis, damit Screenreader die Punktzahl direkt vorlesen
  if (focusSummaryNext) { focusSummaryNext = false; document.getElementById('summary').focus({ preventScroll: true }); }
}

/* Aufgaben in der Auswertung: einklappbar, Filter „Nur Fehler“ (gilt für die laufende Sitzung) */
const resultView = { onlyWrong: false };

function taskResultClass(tr) {
  return tr.pending ? 'warn' : tr.score >= tr.max ? 'ok' : tr.score > 0 ? 'partial' : 'wrong';
}

function resultTasksHtml(att, inst) {
  const r = attemptResult(att, inst);
  const { keys } = wrongParts(att, inst);
  const only = resultView.onlyWrong;
  return `<div class="rtools">
      <h2>Aufgaben und Lösungen</h2>
      <div class="rtools-actions">
        <div class="rfilter" role="group" aria-label="Teilaufgaben anzeigen">
          <button type="button" class="${only ? '' : 'on'}" data-act="rfilter" data-v="all" aria-pressed="${!only}">Alle</button>
          <button type="button" class="${only ? 'on' : ''}" data-act="rfilter" data-v="wrong" aria-pressed="${only}">Nur Fehler <span class="rcount">(${keys.length})</span></button>
        </div>
        <span class="rexpand"><button type="button" class="linkbtn" data-act="rexpand" data-v="open">Alle aufklappen</button><button type="button" class="linkbtn" data-act="rexpand" data-v="close">Alle zuklappen</button></span>
      </div>
    </div>
    <div class="rtasks${only ? ' only-wrong' : ''}">
      ${inst.tasks.map((t, i) => {
        const tr = r.tasks[i];
        const full = tr.score >= tr.max && !tr.pending;
        return `<details class="rtask${full ? ' full' : ''}" id="task-${t.id}"${full ? '' : ' open'}>
          <summary><h2 class="task-title">${esc(t.title)}</h2><span class="badge rtask-pts ${taskResultClass(tr)}">${pts(tr.score)} / ${tr.max} P.</span></summary>
          <div class="rtask-body">${t.intro ? `<div class="task-intro">${t.intro}</div>` : ''}${renderParts(att, t, true)}</div>
        </details>`;
      }).join('')}
      <p class="rnone">✓ Keine Fehler – alle Teilaufgaben mit voller Punktzahl.</p>
    </div>`;
}

/** Nach einer Selbstbewertung: Punkte der Aufgaben und Fehlerzahl aktualisieren (ohne die Seite neu aufzubauen). */
function syncResultTasks(att) {
  const inst = getInstance(att);
  const r = attemptResult(att, inst);
  inst.tasks.forEach((t, i) => {
    const el = document.getElementById('task-' + t.id);
    if (!el) return;
    const tr = r.tasks[i];
    el.classList.toggle('full', tr.score >= tr.max && !tr.pending);
    const b = el.querySelector('.rtask-pts');
    if (b) { b.className = 'badge rtask-pts ' + taskResultClass(tr); b.textContent = `${pts(tr.score)} / ${tr.max} P.`; }
  });
  const c = app.querySelector('.rcount');
  if (c) c.textContent = `(${wrongParts(att, inst).keys.length})`;
}

/** Filter umschalten; „Nur Fehler“ öffnet alle Aufgaben mit Fehlern. */
function setResultFilter(onlyWrong) {
  resultView.onlyWrong = onlyWrong;
  const box = app.querySelector('.rtasks');
  if (!box) return;
  box.classList.toggle('only-wrong', onlyWrong);
  box.querySelectorAll('.res-keep').forEach((x) => x.classList.remove('res-keep'));
  app.querySelectorAll('[data-act=rfilter]').forEach((b) => { const on = (b.dataset.v === 'wrong') === onlyWrong; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  if (onlyWrong) box.querySelectorAll('.rtask:not(.full)').forEach((d) => { d.open = true; });
}
