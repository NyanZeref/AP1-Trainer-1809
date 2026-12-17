/*
 * AP1-Trainer – Oberfläche: Dialogfenster und Gruppenlinks (gleiche Variante für alle).
 *
 * Die Dateien in js/app/ sind klassische Skripte und teilen sich einen gemeinsamen
 * Gültigkeitsbereich; die Reihenfolge steht in index.html (state.js zuerst, main.js zuletzt).
 */
'use strict';

/** Einfacher modaler Dialog (ohne Browser-confirm). Esc oder Klick auf den Hintergrund schließt. */
function showDialog({ title, body, buttons }) {
  const prev = document.activeElement;
  const wrap = document.createElement('div');
  wrap.className = 'dlg-backdrop';
  wrap.innerHTML = `<div class="dlg" role="dialog" aria-modal="true" aria-labelledby="dlg-title">
    <h2 id="dlg-title">${title}</h2>${body}
    <div class="dlg-actions">${buttons.map((b, i) => `<button class="btn ${b.primary ? 'primary' : ''} ${b.ghost ? 'ghost' : ''}" data-i="${i}">${b.label}${b.sub ? `<small>${b.sub}</small>` : ''}</button>`).join('')}</div>
  </div>`;
  const close = () => { wrap.remove(); document.removeEventListener('keydown', onKey); if (prev && prev.focus) prev.focus(); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  wrap.addEventListener('click', (e) => {
    if (e.target === wrap) { close(); return; }
    const btn = e.target.closest('button[data-i]');
    if (!btn) return;
    const b = buttons[Number(btn.dataset.i)];
    if (!b.keep) close();
    b.run(wrap);
  });
  document.addEventListener('keydown', onKey);
  document.body.appendChild(wrap);
  (wrap.querySelector('button.primary') || wrap.querySelector('button')).focus();
  return { wrap, close };
}

const variantCode = (seed) => (seed >>> 0).toString(36).toUpperCase();

function groupUrl(setId, seed, mode) {
  return location.href.split('#')[0] + `#/g/${encodeURIComponent(setId)}/${(seed >>> 0).toString(36)}${mode ? '/' + mode : ''}`;
}

/** Link-Feld mit Kopieren-Knopf (Clipboard-API, sonst markieren und kopieren). */
function linkBox(url) {
  return `<div class="linkbox"><input type="text" readonly value="${esc(url)}" aria-label="Link" onfocus="this.select()">
    <button class="btn small primary" type="button" data-copy>Kopieren</button></div>`;
}

function bindCopy(root) {
  root.querySelectorAll('[data-copy]').forEach((b) => {
    b.addEventListener('click', async (e) => {
      e.stopPropagation();
      const inp = b.parentElement.querySelector('input');
      let ok = false;
      try { await navigator.clipboard.writeText(inp.value); ok = true; } catch (err) {
        inp.select(); try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
      }
      if (!ok) { inp.focus(); inp.select(); }
      b.textContent = ok ? '✓ Kopiert' : 'Strg + C';
      b.title = ok ? '' : 'Der Link ist markiert – mit Strg + C (Mac: ⌘ + C) kopieren';
      setTimeout(() => { b.textContent = 'Kopieren'; }, 2500);
    });
  });
}

function groupDialog(preset) {
  const opts = (kind) => AP1.sets.filter((s) => (kind === 'exam' ? s.kind === 'exam' : s.kind !== 'exam'))
    .map((s) => `<option value="${esc(s.id)}" ${preset === s.id ? 'selected' : ''}>${esc(s.title)}</option>`).join('');
  const d = showDialog({
    title: '👥 Gemeinsame Prüfung für eine Gruppe',
    body: `<p class="small">Alle, die den Link öffnen, bekommen <strong>dieselbe Variante</strong> – gleiche Ausgangssituation, gleiche Zahlen. So können Sie die Aufgaben anschließend gemeinsam besprechen. Ergebnisse werden dabei nicht übertragen; jede Person sieht nur ihre eigenen.</p>
      <label class="dlg-field">Prüfung oder Training
        <select data-g="set"><optgroup label="Prüfungen">${opts('exam')}</optgroup><optgroup label="Themen-Trainings">${opts('training')}</optgroup></select></label>
      <fieldset class="dlg-field"><legend>Modus</legend>
        <label><input type="radio" name="gmode" value="" checked> Teilnehmende wählen selbst</label>
        <label><input type="radio" name="gmode" value="exam"> Nur Klausur bzw. Test (mit Zeitlimit)</label>
        <label><input type="radio" name="gmode" value="practice"> Nur Üben (Lösung nach jeder Teilaufgabe)</label></fieldset>
      <div data-g="out"></div>`,
    buttons: [
      { label: 'Link erzeugen', primary: true, keep: true, run: (w) => {
        const setId = w.querySelector('[data-g=set]').value;
        const mode = (w.querySelector('input[name=gmode]:checked') || {}).value || '';
        const seed = randomSeed();
        const url = groupUrl(setId, seed, mode);
        w.querySelector('[data-g=out]').innerHTML = `<p class="small"><strong>Variante ${variantCode(seed)}</strong> – diesen Link an die Gruppe weitergeben (z. B. per Teams oder E-Mail):</p>${linkBox(url)}
          <p class="muted small">„Neue Variante erzeugen“ erstellt einen anderen Link mit anderen Zahlen.</p>`;
        w.querySelector('.dlg-actions button.primary').firstChild.textContent = 'Neue Variante erzeugen';
        bindCopy(w);
      } },
      { label: 'Schließen', ghost: true, run: () => {} },
    ],
  });
  return d;
}

function shareDialog(att) {
  const set = AP1.getSet(att.setId);
  const d = showDialog({
    title: '🔗 Diese Variante teilen',
    body: `<p class="small">Mit diesem Link erhalten andere genau dieselbe Variante <strong>${variantCode(att.seed)}</strong> von <strong>${esc(set.title)}</strong> – z. B. um die Aufgaben gemeinsam zu besprechen. Ihre Antworten und Ihr Ergebnis werden nicht geteilt.</p>
      ${linkBox(groupUrl(att.setId, att.seed, ''))}`,
    buttons: [{ label: 'Schließen', ghost: true, run: () => {} }],
  });
  bindCopy(d.wrap);
}

/** Startseite eines Gruppen-Links. */
function renderGroup(setId, seed, mode) {
  setId = AP1.currentSetId(setId); // alte Gruppenlinks mit früheren Kennungen
  const set = AP1.getSet(setId);
  if (!set || !(seed >= 0)) {
    app.innerHTML = `${AP1.nav('')}<div class="notice warn"><strong>Dieser Link ist ungültig oder veraltet.</strong> Die angegebene Prüfung gibt es nicht (mehr). Bitten Sie um einen neuen Link.</div><p><a class="btn" href="#/">← Zur Übersicht</a></p>`;
    return;
  }
  document.title = `Gruppe: ${set.title} – AP1-Trainer`;
  const code = variantCode(seed);
  const mine = Object.values(data.attempts).filter((a) => a.setId === setId && a.seed === seed && !isReview(a))
    .sort((a, b) => b.startedAt - a.startedAt);
  const list = mine.map((a) => {
    const inst = getInstance(a);
    const r = a.finishedAt && inst ? attemptResult(a, inst) : null;
    return `<li>${a.mode === 'exam' ? (set.kind === 'exam' ? 'Klausur' : 'Test') : 'Übung'} vom ${fmtDateTime(a.startedAt)} – ${r ? `${pts(r.percent)} %${set.kind === 'exam' && a.mode === 'exam' ? ` · Note ${r.grade.note}` : ''} <a class="btn small" href="#/r/${a.id}">Auswertung</a>` : `angefangen <a class="btn small primary" href="#/a/${a.id}">Weitermachen</a>`}</li>`;
  }).join('');
  const modes = mode ? [mode] : ['exam', 'practice'];
  const btn = (m) => `<button class="btn ${m === 'exam' ? 'primary' : ''}" data-act="group-start" data-set="${esc(setId)}" data-seed="${seed}" data-mode="${m}">${m === 'exam' ? (set.kind === 'exam' ? 'Klausur starten' : 'Test starten') : 'Üben'}<small>${m === 'exam' ? (set.durationMin ? withExtra(set.durationMin, extraPct()) + ' Minuten, Auswertung am Ende' : 'Auswertung am Ende') : 'Lösung nach jeder Teilaufgabe'}</small></button>`;
  app.innerHTML = `${AP1.nav('')}
    <section class="groupcard">
      <p class="muted small">👥 Gemeinsame Prüfung</p>
      <h1>${esc(set.title)}</h1>
      <p class="groupcode">Variante <strong>${code}</strong></p>
      ${set.mix ? '<p class="mixsrc">🔀 Dies ist ein <strong>Prüfungsmix</strong>: Die vier Aufgaben stammen aus vier verschiedenen Prüfungsvarianten. Alle in der Gruppe bekommen dieselbe Zusammenstellung.</p>' : ''}
      <p>Sie haben einen Link zu einer gemeinsamen Variante erhalten: Alle in Ihrer Gruppe bekommen dieselbe Ausgangssituation und dieselben Zahlen. Ihre Antworten und Ihr Ergebnis bleiben trotzdem nur in Ihrem Browser.</p>
      ${mode ? `<p class="small">Vorgegebener Modus: <strong>${mode === 'exam' ? (set.kind === 'exam' ? 'Klausur' : 'Test') : 'Üben'}</strong></p>` : ''}
      ${mine.length ? `<h2>Ihre Durchgänge mit dieser Variante</h2><ul class="grouplist">${list}</ul>` : ''}
      <div class="card-actions">${modes.map(btn).join('')}</div>
    </section>`;
}
