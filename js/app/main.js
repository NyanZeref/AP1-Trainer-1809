/*
 * AP1-Trainer – Oberfläche: Start: Seitenwechsel (Routing) und Verarbeitung von Eingaben und Klicks.
 *
 * Die Dateien in js/app/ sind klassische Skripte und teilen sich einen gemeinsamen
 * Gültigkeitsbereich; die Reihenfolge steht in index.html (state.js zuerst, main.js zuletzt).
 */
'use strict';

function route() {
  clearInterval(timerHandle);
  AP1.calc.close();
  document.body.classList.remove('has-calcfab');
  if (trackEnd()) save();
  const h = location.hash || '#/';
  if (h === '#/info') { renderInfo(); window.scrollTo(0, 0); return; }
  if (h === '#/start') { renderStart(); window.scrollTo(0, 0); return; }
  const g = h.match(/^#\/g\/([^/]+)\/([0-9a-z]{1,7})(?:\/(exam|practice))?$/i);
  if (g) { renderGroup(decodeURIComponent(g[1]), parseInt(g[2], 36), g[3] || ''); window.scrollTo(0, 0); return; }
  if (h.startsWith('#/quiz')) {
    AP1.quiz.render(app, h, { get: () => data, save });
    window.scrollTo(0, 0);
    return;
  }
  const m = h.match(/^#\/(a|r)\/([\w-]+)/);
  if (m) {
    const att = data.attempts[m[2]];
    if (!att || !getInstance(att)) { location.hash = '#/verlauf'; return; }
    if (m[1] === 'a' && !att.finishedAt) renderAttempt(att);
    else renderResult(att);
  } else if (h === '#/' && isFirstVisit()) {
    renderStart(); // erster Besuch: zuerst die Vorstellung
  } else {
    renderHome();
  }
  window.scrollTo(0, 0);
}

function currentAttempt() {
  const m = (location.hash || '').match(/^#\/(a|r)\/([\w-]+)/);
  return m ? data.attempts[m[2]] : null;
}

app.addEventListener('input', (e) => {
  const el = e.target;
  const att = currentAttempt();
  if (!att || att.finishedAt || !el.dataset.k) return;
  if (el.type === 'checkbox') {
    const boxes = app.querySelectorAll(`input[type=checkbox][data-k="${el.dataset.k}"]`);
    att.answers[el.dataset.k] = Array.from(boxes).filter((b) => b.checked).map((b) => b.value);
  } else {
    att.answers[el.dataset.k] = el.value;
  }
  save();
  const ti = att.ui.task || 0;
  const tab = app.querySelectorAll('.tab')[ti];
  if (tab) {
    const inst = getInstance(att);
    const pr = progress(att, inst.tasks[ti]);
    tab.querySelector('small').textContent = `${pr.done}/${pr.total} · ${inst.tasks[ti].points} P.`;
  }
});

app.addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset.act === 'extratime') {
    data.settings = Object.assign({}, data.settings, { extraTime: Number(el.value) });
    if (!data.settings.extraTime) delete data.settings.extraTime;
    save();
    extraNote = data.settings.extraTime ? `Gespeichert: Klausuren dauern jetzt ${withExtra(90, data.settings.extraTime)} statt 90 Minuten.` : 'Gespeichert: Klausuren dauern wieder 90 Minuten.';
    rerenderPage();
    const sel = app.querySelector('[data-act=extratime]'); if (sel) sel.focus();
    return;
  }
  if (el.dataset.act === 'examdate') {
    if (/^\d{4}-\d{2}-\d{2}$/.test(el.value)) {
      data.settings = Object.assign({}, data.settings, { examDate: el.value });
      delete data.settings.editDate;
      delete data.settings.planHidden;
      if (onStartPage()) startNote = 'date';
      save(); rerenderPage();
    }
    return;
  }
  if (el.dataset.act === 'import' && el.files && el.files[0]) {
    el.files[0].text().then((txt) => {
      try {
        const r = AP1.storage.importJson(data, txt);
        instances.clear();
        save();
        flash = `${r.attempts} Durchgang/Durchgänge${r.terms ? ` und Quiz-Fortschritt für ${r.terms} Begriffe` : ''} importiert.`;
      } catch (err) {
        flash = 'Import fehlgeschlagen: ' + esc(err.message);
      }
      renderHome();
    });
    return;
  }
  const att = currentAttempt();
  if (!att) return;
  if (el.dataset.self) {
    att.self[el.dataset.self] = el.value === '' ? null : Number(el.value);
    save();
    const [tid, pid] = el.dataset.self.split('.');
    const scrollY = window.scrollY;
    rerenderPart(att, tid, pid, !!att.finishedAt);
    const sum = document.getElementById('summary');
    if (sum) sum.innerHTML = summaryHtml(att, getInstance(att));
    if (att.finishedAt) {
      // Unter „Nur Fehler“ nichts unter dem Finger verschwinden lassen – bis zum nächsten Umschalten
      const part = document.getElementById(`part-${tid}-${pid}`), task = document.getElementById('task-' + tid);
      if (part) part.classList.add('res-keep');
      if (task) task.classList.add('res-keep');
      syncResultTasks(att);
    }
    window.scrollTo(0, scrollY);
    return;
  }
  if (el.tagName === 'SELECT' && el.dataset.k && !att.finishedAt) {
    att.answers[el.dataset.k] = el.value;
    save();
  }
});

app.addEventListener('click', (e) => {
  const jump = e.target.closest('a[href="#prueflist"]');
  if (jump) {
    e.preventDefault();
    const list = document.getElementById('prueflist');
    if (list) list.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  const go = e.target.closest('a[data-act="start-go"]');
  if (go) {
    // Startseite verlassen: ab jetzt führt #/ direkt zur Übersicht
    markStartSeen();
    if (go.getAttribute('href') === (location.hash || '#/')) { e.preventDefault(); route(); }
    return;
  }
  const el = e.target.closest('[data-act]');
  if (!el || el.tagName === 'INPUT') return;
  const act = el.dataset.act;
  const att = currentAttempt();

  if (act === 'start') { startOrResume(el.dataset.set, el.dataset.mode); return; }
  if (act === 'plan-edit' || act === 'plan-cancel') {
    data.settings = Object.assign({}, data.settings);
    if (act === 'plan-edit') data.settings.editDate = true; else delete data.settings.editDate;
    save(); renderHome();
    if (act === 'plan-edit') { const inp = app.querySelector('[data-act=examdate]'); if (inp) inp.focus(); }
    return;
  }
  if (act === 'install' && installPrompt) {
    const p = installPrompt;
    installPrompt = null;
    p.prompt();
    p.userChoice.finally(() => rerenderPage());
    return;
  }
  if (act === 'calc') { AP1.calc.toggle(); return; }
  if (act === 'quiz-topic') {
    const cats = el.dataset.cats.split(',');
    data.quizSettings = Object.assign({ focus: 'all', mode: 'mc', n: 20 }, data.quizSettings, { cats });
    save();
    location.hash = '#/quiz';
    return;
  }
  if (act === 'group-new') { groupDialog(); return; }
  if (act === 'share' && att) { shareDialog(att); return; }
  if (act === 'group-start') {
    const seed = Number(el.dataset.seed), setId = el.dataset.set, mode = el.dataset.mode;
    const open = Object.values(data.attempts).find((a) => a.setId === setId && a.seed === seed && a.mode === mode && !a.finishedAt && !isReview(a));
    if (open) { location.hash = '#/a/' + open.id; return; }
    newAttempt(setId, mode, { seed, group: true });
    return;
  }
  if (act === 'retry-wrong' && att) {
    const { keys } = wrongParts(att, getInstance(att));
    if (keys.length) newAttempt(att.setId, 'practice', { only: keys, from: att.id, mixOf: att.mixOf != null ? att.mixOf : (AP1.getSet(att.setId).mix ? att.seed : undefined) });
    return;
  }
  if (act === 'wipe') {
    showDialog({
      title: 'Alle Daten löschen?',
      body: `<p>Damit werden in diesem Browser gelöscht:</p><ul class="dlg-facts">${storedSummary().map((s) => `<li>${esc(s)}</li>`).join('')}</ul><p>Das lässt sich nicht rückgängig machen. Sichern Sie Ihren Fortschritt vorher bei Bedarf über „Fortschritt exportieren“.</p>`,
      buttons: [
        { label: 'Ja, alles löschen', run: () => {
          data = { version: 1, attempts: {} };
          AP1.display.apply({ theme: 'auto', size: 'm' });
          instances.clear();
          save();
          flash = 'Alle Daten in diesem Browser wurden gelöscht.';
          location.hash = '#/verlauf';
        } },
        { label: 'Abbrechen', primary: true, run: () => {} },
      ],
    });
    return;
  }
  if (act === 'welcome-hide') {
    data.settings = Object.assign({}, data.settings, { welcomeHidden: true });
    save(); renderHome();
    return;
  }
  if (act === 'plan-skip' || act === 'plan-never') {
    data.settings = Object.assign({}, data.settings, { planHidden: act === 'plan-never' ? 'never' : Date.now() + 7 * DAY });
    save(); renderHome();
    return;
  }
  if (act === 'plan-show') {
    data.settings = Object.assign({}, data.settings, { editDate: true });
    delete data.settings.planHidden;
    save(); location.hash = '#/';
    return;
  }
  if (act === 'plan-clear') {
    if (el.dataset.confirm) {
      if (data.settings) { delete data.settings.examDate; delete data.settings.editDate; }
      save(); renderHome();
    } else {
      el.dataset.confirm = '1'; el.textContent = 'Wirklich entfernen?'; el.classList.add('danger');
    }
    return;
  }
  if (act === 'start-random') {
    const exams = AP1.sets.filter((s) => s.kind === 'exam' && !s.mix);
    const done = new Set(Object.values(data.attempts).filter((a) => a.finishedAt && !isReview(a)).map((a) => a.setId));
    const open = exams.filter((s) => !done.has(s.id));
    const pool = open.length ? open : exams;
    startOrResume(pool[Math.floor(Math.random() * pool.length)].id, el.dataset.mode, true);
    return;
  }
  if (act === 'tab' && att) {
    att.ui.task = Number(el.dataset.i); save();
    renderAttempt(att); window.scrollTo(0, 0); return;
  }
  if (act === 'check' && att) {
    att.checked[el.dataset.t + '.' + el.dataset.p] = true; save();
    rerenderPart(att, el.dataset.t, el.dataset.p);
    return;
  }
  if (act === 'ask-finish' && att) { showConfirm(att); return; }
  if (act === 'cancel-finish') { document.getElementById('confirm').innerHTML = ''; return; }
  if (act === 'flag' && att && !att.finishedAt) {
    toggleFlag(att, el.dataset.t, el.dataset.p);
    rerenderPart(att, el.dataset.t, el.dataset.p);
    const inst = getInstance(att);
    const ti = att.ui.task || 0;
    const tab = app.querySelectorAll('.tab')[ti];
    if (tab) {
      const fc = flagCount(att, inst.tasks[ti]);
      const old = tab.querySelector('.tabflag');
      if (old) old.remove();
      if (fc) tab.querySelector('small').insertAdjacentHTML('beforebegin', `<span class="tabflag" title="${fc} markiert">⚑ ${fc}</span>`);
    }
    return;
  }
  if (act === 'rfilter') { setResultFilter(el.dataset.v === 'wrong'); return; }
  if (act === 'rexpand') { app.querySelectorAll('.rtask').forEach((d) => { d.open = el.dataset.v === 'open'; }); return; }
  if (act === 'jumppart') {
    const target = document.getElementById(`part-${el.dataset.t}-${el.dataset.p}`);
    if (target && target.closest('.rtask')) {
      if (!target.offsetParent && resultView.onlyWrong) setResultFilter(false); // ausgeblendet durch Filter
      target.closest('.rtask').open = true;
    }
    if (target) { target.scrollIntoView({ behavior: 'smooth', block: 'start' }); target.classList.add('pulse'); setTimeout(() => target.classList.remove('pulse'), 1500); }
    return;
  }
  if (act === 'goto' && att && !att.finishedAt) {
    att.ui.task = Number(el.dataset.i); save();
    renderAttempt(att);
    const target = document.getElementById(`part-${el.dataset.t}-${el.dataset.p}`);
    if (target) { target.scrollIntoView({ block: 'start' }); target.classList.add('pulse'); setTimeout(() => target.classList.remove('pulse'), 1500); }
    return;
  }
  if (act === 'finish' && att) { clearInterval(timerHandle); finish(att); return; }
  if (act === 'jump') {
    e.preventDefault();
    const target = document.getElementById('task-' + el.dataset.id);
    if (target) {
      if (target.tagName === 'DETAILS') target.open = true;
      if (!target.offsetParent && resultView.onlyWrong) setResultFilter(false);
      target.scrollIntoView({ behavior: 'smooth' });
    }
    return;
  }
  if (act === 'delete') {
    if (el.dataset.confirm) {
      delete data.attempts[el.dataset.id];
      instances.delete(el.dataset.id);
      save(); renderHome();
    } else {
      el.dataset.confirm = '1';
      el.textContent = 'Wirklich löschen?';
      el.classList.add('danger');
    }
    return;
  }
  if (act === 'export') {
    const blob = new Blob([AP1.storage.exportJson(data)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ap1-trainer-sicherung-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
});

// Änderungen aus einem anderen Tab übernehmen
window.addEventListener('storage', (e) => {
  if (e.key && e.key.startsWith('ap1-trainer')) { data = AP1.storage.load(); }
});

const params = new URLSearchParams(location.search);

if (params.has('selftest')) {
  AP1.selftest(Number(params.get('runs')) || 300);
} else {
  // Notenverlauf bei Wechsel zwischen schmaler und breiter Ansicht neu zeichnen
  let wasNarrow = window.innerWidth < 640, resizeT = null;

  window.addEventListener('resize', () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => {
      const nowNarrow = window.innerWidth < 640;
      if (nowNarrow !== wasNarrow && location.hash === '#/verlauf') renderHome();
      wasNarrow = nowNarrow;
    }, 150);
  });

  window.addEventListener('hashchange', route);

  route();
}
