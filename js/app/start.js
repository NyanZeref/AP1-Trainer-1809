/*
 * AP1-Trainer – Oberfläche: Startseite (Vorstellung) beim ersten Besuch und unter #/start.
 *
 * Neue Besucher (noch kein Durchgang, kein Quiz-Fortschritt, Startseite noch nicht weggeklickt)
 * sehen unter #/ zuerst diese Seite. Danach führt #/ direkt zur Prüfungsübersicht.
 *
 * Die Dateien in js/app/ sind klassische Skripte und teilen sich einen gemeinsamen
 * Gültigkeitsbereich; die Reihenfolge steht in index.html (state.js zuerst, main.js zuletzt).
 */
'use strict';

/** Erster Besuch: noch nichts begonnen und die Startseite noch nicht verlassen. */
function isFirstVisit() {
  const s = data.settings || {};
  return !s.startSeen && !Object.keys(data.attempts || {}).length && !Object.keys(data.quiz || {}).length;
}

/** Startseite gesehen – ab jetzt führt #/ direkt zur Übersicht. */
function markStartSeen() {
  if ((data.settings || {}).startSeen) return;
  data.settings = Object.assign({}, data.settings, { startSeen: true });
  save();
}

let startNote = ''; // 'date': Bestätigung nach dem Eintragen des Prüfungstermins (einmalig)

const onStartPage = () => !!app.querySelector('.start');

/** Nach einer Einstellung die aktuelle Seite neu zeichnen (Startseite oder Übersicht/Fortschritt). */
function rerenderPage() {
  if (onStartPage()) renderStart(); else renderHome();
}

/** Drei Kacheln zum Einrichten: Prüfungstermin, Nachteilsausgleich, App & Offline. */
function startSetupHtml() {
  const s = data.settings || {};
  const p = extraPct();
  const note = extraNote; extraNote = '';
  const dateNote = startNote === 'date'; startNote = '';
  let dateInfo = '<p class="small muted">Dann zeigt die Übersicht einen Countdown und schlägt jeden Tag eine passende Prüfung, ein Training und Quiz-Begriffe vor.</p>';
  if (s.examDate) {
    const days = daysLeft(s.examDate);
    dateInfo = `<p class="okline small"${dateNote ? ' role="status"' : ''}>✓ ${days > 0 ? `Noch ${days} ${days === 1 ? 'Tag' : 'Tage'} – der Lernplan steht in der Übersicht.` : days === 0 ? 'Heute ist Prüfungstag – viel Erfolg!' : 'Dieser Termin liegt in der Vergangenheit.'}</p>`;
  }
  return `<section class="start-block">
    <h2>In einer Minute eingerichtet</h2>
    <p class="muted start-sub">Alles freiwillig und nur in diesem Browser gespeichert – Sie können es später jederzeit unter „Fortschritt & Einstellungen“ ändern.</p>
    <div class="start-setup">
      <div class="start-card">
        <span class="start-ico" aria-hidden="true">📅</span><h3>Prüfungstermin</h3>
        <label class="small muted" for="start-date">Wann ist Ihre AP1?</label>
        <input type="date" id="start-date" data-act="examdate" min="${isoToday()}" value="${esc(s.examDate || '')}">
        ${dateInfo}
      </div>
      <div class="start-card">
        <span class="start-ico" aria-hidden="true">⏱</span><h3>Nachteilsausgleich</h3>
        <label class="small muted" for="start-extra">Zeitverlängerung für Klausuren</label>
        <select id="start-extra" data-act="extratime">${EXTRA_OPTS.map((v) => `<option value="${v}"${v === p ? ' selected' : ''}>${v ? `+${v} % (${withExtra(90, v)} statt 90 Minuten)` : 'keine Verlängerung'}</option>`).join('')}</select>
        ${note ? `<p class="okline small" role="status">✓ ${note}</p>` : '<p class="small muted">Wurde Ihnen für die Prüfung mehr Zeit genehmigt? Dann laufen alle Klausuren mit derselben Verlängerung – und die Zeiteinteilung rechnet sie mit ein.</p>'}
      </div>
      <div class="start-card">
        <span class="start-ico" aria-hidden="true">📲</span><h3>Als App – auch offline</h3>
        <p class="small muted">Installiert startet der AP1-Trainer wie eine App mit eigenem Symbol und funktioniert danach <strong>ohne Internet</strong> – z.&nbsp;B. in der Bahn oder in der Berufsschule.</p>
        ${installHintHtml()}
      </div>
    </div>
  </section>`;
}

function renderStart() {
  document.title = 'AP1-Trainer – kostenlos üben für Teil 1 der Abschlussprüfung';
  const exams = AP1.sets.filter((s) => s.kind === 'exam' && !s.mix).length;
  const trainings = AP1.sets.filter((s) => s.kind !== 'exam').length;
  const terms = (AP1.quizTerms || []).length;
  const card = (icon, title, text) => `<div class="start-card"><span class="start-ico" aria-hidden="true">${icon}</span><h3>${title}</h3><p>${text}</p></div>`;
  const feat = (icon, title, text) => `<li><span class="start-ico" aria-hidden="true">${icon}</span><div><strong>${title}</strong><span>${text}</span></div></li>`;

  app.innerHTML = `${AP1.nav('')}
    <article class="start">
      <section class="start-hero">
        <h1>Sicher in die AP1.</h1>
        <p class="start-lead">Kostenlose Vorbereitung auf <strong>Teil 1 der Abschlussprüfung</strong> in den IT-Berufen – mit Prüfungssimulationen, Themen-Trainings und Begriffs-Quiz.</p>
        <div class="start-cta">
          <a class="btn primary big" href="#/" data-act="start-go">Jetzt üben<small>direkt loslegen, ohne Anmeldung</small></a>
          <a class="btn big" href="#/training" data-act="start-go">Themen-Training<small>gezielt Lücken schließen</small></a>
        </div>
        <ul class="start-chips" aria-label="Auf einen Blick">
          <li>✓ Ohne Anmeldung</li><li>✓ Keine Datensammlung</li><li>✓ Kostenlos & werbefrei</li><li>✓ Als App auch offline</li><li>✓ Nachteilsausgleich einstellbar</li>
        </ul>
      </section>

      <section class="start-cards" aria-label="Was Sie hier finden">
        ${card('📝', `${exams} Übungsprüfungen`, 'Im Format der AP1: 90 Minuten, vier Aufgaben, Bewertung nach dem IHK-Notenschlüssel. Als <strong>Klausur</strong> unter Echtbedingungen oder im <strong>Übungsmodus</strong> mit sofortigem Feedback.')}
        ${card('🎯', `${trainings} Themen-Trainings`, 'Netzplan, Subnetting, Kalkulation, SQL, Datenmengen, Sicherheit und mehr – kurze Einheiten, um einzelne Themen gezielt zu üben.')}
        ${card('🗂️', `${terms} Begriffe im Quiz`, 'Abkürzungen und Fachbegriffe als Quiz oder Karteikarten. Was Sie schon sicher können, kommt seltener dran.')}
      </section>

      ${startSetupHtml()}

      <section class="start-block">
        <h2>Was den AP1-Trainer besonders macht</h2>
        <ul class="start-feats">
          ${feat('🔄', 'Jedes Mal neue Aufgaben', 'Zahlen, Szenarien und Grafiken werden bei jedem Durchgang neu erzeugt. Sie lernen den Rechenweg – nicht die Lösung auswendig.')}
          ${feat('💡', 'Lösungsweg zu jeder Aufgabe', 'Nach dem Prüfen sehen Sie nicht nur das Ergebnis, sondern auch, wie man darauf kommt.')}
          ${feat('👥', 'Gemeinsam üben per Link', 'Ein Gruppenlink gibt allen dieselbe Variante – ideal für Berufsschulklasse oder Azubi-Gruppe.')}
          ${feat('📅', 'Lernplan bis zur Prüfung', 'Prüfungstermin eintragen, und die Übersicht schlägt jeden Tag eine passende Prüfung, ein Training und Quiz-Begriffe vor.')}
          ${feat('📊', 'Stärken und Schwächen erkennen', 'Notenverlauf, Auswertung nach Themen und „Fehler wiederholen“ zeigen, wo Sie noch üben sollten.')}
          ${feat('⏱️', 'Zeiteinteilung wie in der Prüfung', 'Im Klausurmodus sehen Sie danach, wie viel Zeit Sie je Aufgabe gebraucht haben – und wo sie gefehlt hat.')}
        </ul>
      </section>

      <section class="start-privacy">
        <h2><span aria-hidden="true">🔒</span> Ihre Daten bleiben bei Ihnen</h2>
        <ul class="info-checks">
          <li><strong>Keine Konten:</strong> Sie geben weder Namen noch E-Mail-Adresse an.</li>
          <li><strong>Nichts wird übertragen:</strong> Antworten, Ergebnisse und Lernstand werden nur in Ihrem Browser gespeichert und ausgewertet.</li>
          <li><strong>Kein Tracking:</strong> keine Cookies, keine Statistikdienste, keine Werbung, keine nachgeladenen fremden Inhalte.</li>
        </ul>
        <p class="muted small">Mehr dazu unter <a href="#/info">Über & Datenschutz</a>. Ihren Fortschritt können Sie jederzeit als Datei sichern oder löschen.</p>
      </section>

      <section class="start-block">
        <h2>So geht's</h2>
        <ol class="welcome-steps start-steps">
          <li><span class="welcome-no" aria-hidden="true">1</span><div><strong>Prüfung oder Training wählen</strong><span>Klausur für den Ernstfall, Üben für Feedback nach jeder Teilaufgabe.</span></div></li>
          <li><span class="welcome-no" aria-hidden="true">2</span><div><strong>Bearbeiten und auswerten</strong><span>Note, Punkte und Lösungswege kommen sofort – ohne Wartezeit.</span></div></li>
          <li><span class="welcome-no" aria-hidden="true">3</span><div><strong>Dranbleiben</strong><span>Unter „Fortschritt“ sehen Sie Ihre Entwicklung – und mit Prüfungstermin jeden Tag Ihren Lernplan.</span></div></li>
        </ol>
      </section>

      <section class="start-final">
        <a class="btn primary big" href="#/" data-act="start-go">Zu den Übungsprüfungen</a>
        <p class="muted small">Inoffizielles, privates Lernprojekt von Azubis für Azubis – kein Angebot der IHK und ohne Verbindung zur IHK, zur ZPA oder zu Prüfungsausschüssen. Alle Aufgaben sind eigene Übungsvarianten.</p>
      </section>
    </article>`;
}
