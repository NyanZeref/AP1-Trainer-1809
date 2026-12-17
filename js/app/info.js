/*
 * AP1-Trainer – Oberfläche: Über & Datenschutz, App-Installation und Offline-Betrieb.
 *
 * Die Dateien in js/app/ sind klassische Skripte und teilen sich einen gemeinsamen
 * Gültigkeitsbereich; die Reihenfolge steht in index.html (state.js zuerst, main.js zuletzt).
 */
'use strict';

function storedSummary() {
  const atts = Object.values(data.attempts || {});
  const quiz = Object.keys(data.quiz || {}).length;
  const parts = [];
  parts.push(`${atts.length} ${atts.length === 1 ? 'Durchgang' : 'Durchgänge'} (Prüfungen und Trainings) mit Ihren Antworten und Bearbeitungszeiten`);
  parts.push(`Lernstand für ${quiz} ${quiz === 1 ? 'Begriff' : 'Begriffe'} im Begriffs-Quiz`);
  if (data.settings && data.settings.examDate) parts.push('Ihr Prüfungstermin');
  parts.push('Einstellungen (z. B. Quiz-Auswahl, ausgeblendete Hinweise, Hell/Dunkel und Schriftgröße, Zeitverlängerung)');
  return parts;
}

function renderInfo() {
  document.title = 'Über & Datenschutz – AP1-Trainer';
  app.innerHTML = `${AP1.nav('')}
    <article class="info">
      <h1>Über den AP1-Trainer & Datenschutz</h1>
      <div class="info-unofficial"><strong>Inoffizielles Lernprojekt.</strong> Der AP1-Trainer ist ein privates, kostenloses Projekt von Azubis für Azubis. Er ist <strong>kein Angebot der IHK</strong> und steht mit ihr, der ZPA oder Prüfungsausschüssen in keiner Verbindung. Alle Aufgaben sind eigene Übungsvarianten – ohne Gewähr für ihre Richtigkeit.</div>

      <h2>Was ist der AP1-Trainer?</h2>
      <p>Eine kostenlose Lernhilfe zur Vorbereitung auf Teil 1 der Abschlussprüfung in den IT-Berufen. Sie bietet Prüfungssimulationen mit Klausur- und Übungsmodus, Themen-Trainings und ein Begriffs-Quiz. Die Rechenaufgaben werden bei jedem Durchgang mit neuen Zahlen erzeugt.</p>

      <h2>Datenschutz in Kürze</h2>
      <ul class="info-checks">
        <li><strong>Keine Anmeldung:</strong> Es gibt keine Benutzerkonten. Sie müssen weder Namen noch E-Mail-Adresse angeben.</li>
        <li><strong>Keine Übertragung Ihrer Eingaben:</strong> Antworten, Ergebnisse und Lernstand werden nicht an einen Server gesendet. Die gesamte Auswertung läuft in Ihrem Browser.</li>
        <li><strong>Kein Tracking:</strong> Keine Cookies, keine Analyse- oder Statistikdienste, keine Werbung.</li>
        <li><strong>Keine fremden Inhalte:</strong> Es werden keine Schriften, Skripte oder Bilder von anderen Anbietern nachgeladen.</li>
      </ul>

      <h2>Was wird wo gespeichert?</h2>
      <p>Damit Sie Ihren Fortschritt nicht verlieren, speichert die Seite folgende Daten im <strong>lokalen Speicher Ihres Browsers</strong> (localStorage) – nur auf diesem Gerät und nur in diesem Browser:</p>
      <ul>${storedSummary().map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
      <p>Für die Offline-Nutzung legt der Browser außerdem eine Kopie der Programmdateien (HTML, CSS, JavaScript, Icons) ab. Darin sind keine persönlichen Daten enthalten.</p>
      <p>Niemand außer Ihnen – auch nicht die Betreiber der Seite – kann diese Daten einsehen. Sie verschwinden, wenn Sie die Browserdaten für diese Seite löschen. Mit <a href="#/verlauf">„Fortschritt exportieren“</a> können Sie sie als Datei sichern.</p>
      <div class="info-delete">
        <button class="btn small" data-act="wipe">Alle meine Daten in diesem Browser löschen</button>
        <span class="muted small">Löscht Durchgänge, Quiz-Fortschritt, Prüfungstermin und Einstellungen. Kann nicht rückgängig gemacht werden.</span>
      </div>

      <h2>Hosting</h2>
      <p>Die Seite wird über <strong>GitHub Pages</strong> (GitHub, Inc.) bereitgestellt. Wie bei jeder Website erhält der Server beim Aufruf technisch notwendige Verbindungsdaten wie Ihre IP-Adresse, den Zeitpunkt und die angeforderte Datei. GitHub verarbeitet diese Daten zur Bereitstellung und Absicherung des Dienstes. Näheres steht in der <a href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">Datenschutzerklärung von GitHub</a>. Nach der Installation als App bzw. nach dem ersten Besuch funktioniert die Seite auch ohne weitere Aufrufe des Servers.</p>

      <h2>Inhalte und Urheberrecht</h2>
      <p>Die Aufgaben sind <strong>eigenständig erstellte Übungsvarianten</strong>. Sie orientieren sich an Themen und Aufbau früherer Prüfungen, verwenden aber eigene Szenarien, Formulierungen, Grafiken und Zahlenwerte. Originalaufgaben oder -lösungen werden nicht wiedergegeben.</p>
      <p>Der AP1-Trainer ist ein privates Lernangebot und steht in <strong>keiner Verbindung zur IHK, zur ZPA oder zu Prüfungsausschüssen</strong>. Es handelt sich nicht um offizielle Prüfungsaufgaben.</p>

      <h2>Keine Gewähr</h2>
      <p>Die Inhalte wurden sorgfältig erstellt und automatisch geprüft. Trotzdem können Fehler vorkommen. Die Ergebnisse und Noten sind eine Orientierung und keine Prognose für die echte Prüfung. Wenn Ihnen ein Fehler auffällt, freuen wir uns über eine Meldung (siehe unten).</p>

      <h2>Fehler melden & Feedback</h2>
      <p>Unter jeder gelösten Teilaufgabe steht der Link <strong>„Fehler in dieser Teilaufgabe melden“</strong>. Er öffnet auf GitHub eine vorausgefüllte Meldung mit Aufgabe und Variante, damit sich der Fehler genau nachstellen lässt. Ihre Antworten und persönliche Daten werden dabei <strong>nicht</strong> übernommen, und es wird nichts automatisch gesendet – Sie sehen die Meldung vorher und schicken sie selbst ab.</p>
      <p>Für Meldungen ist ein kostenloses GitHub-Konto nötig; dort gelten die Datenschutzbestimmungen von GitHub. Allgemeines Feedback und Ideen sind ebenfalls willkommen: <a href="https://github.com/NyanZeref/AP1-Trainer-1809/issues" target="_blank" rel="noopener">github.com/NyanZeref/AP1-Trainer-1809/issues</a></p>

      <p class="muted small">Stand dieser Hinweise: 30.11.2026</p>
      <p><a class="btn" href="#/">← Zurück zur Übersicht</a></p>
    </article>`;
}

let installPrompt = null;

const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const swSupported = () => 'serviceWorker' in navigator && /^https?:$/.test(location.protocol);

/** Installieren-Knopf bzw. Anleitung passend zum Gerät (Einstellungen und Startseite). */
function installHintHtml() {
  if (isStandalone()) return '<p class="okline">✓ Sie nutzen den AP1-Trainer gerade als installierte App.</p>';
  if (installPrompt) return '<p><button class="btn primary" data-act="install">📲 Als App installieren</button></p>';
  if (isIOS()) return '<p class="small">Auf dem iPhone/iPad: In Safari unten auf <strong>Teilen</strong> <span aria-hidden="true">⬆︎</span> tippen und <strong>„Zum Home-Bildschirm“</strong> wählen.</p>';
  return '<p class="small">Installieren: In Chrome oder Edge oben in der Adressleiste auf das Installieren-Symbol klicken, auf dem Android-Handy im Browsermenü <strong>„App installieren“</strong> bzw. <strong>„Zum Startbildschirm hinzufügen“</strong> wählen.</p>';
}

function appSectionHtml() {
  let status;
  if (!swSupported()) status = '<span class="muted">Die Offline-Nutzung ist nur auf der Website verfügbar, nicht beim direkten Öffnen der Datei.</span>';
  else if (navigator.serviceWorker.controller) status = '<span class="okline">✓ Offline verfügbar – alle Prüfungen, Trainings und das Quiz funktionieren auch ohne Internet.</span>';
  else status = '<span class="muted">Wird für die Offline-Nutzung vorbereitet … (nach dem nächsten Neuladen bereit)</span>';

  const install = installHintHtml();

  return `<section class="settingcard settingwide"><h3>📲 App & Offline-Nutzung</h3>
      <p>${status}</p>
      ${install}
      <p class="muted small">Die installierte App startet ohne Browserleiste und mit eigenem Symbol. Updates kommen automatisch, sobald Sie online sind.${isIOS() ? ' Hinweis für iPhone/iPad: Die App vom Home-Bildschirm hat einen eigenen Speicher – Fortschritt aus Safari bei Bedarf über Exportieren/Importieren übertragen.' : ''}</p>
    </section>`;
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installPrompt = e;
  if (location.hash === '#/verlauf' || onStartPage()) rerenderPage();
});

window.addEventListener('appinstalled', () => {
  installPrompt = null;
  flash = 'Der AP1-Trainer wurde als App installiert.';
  if (location.hash === '#/verlauf' || onStartPage()) rerenderPage();
});

const updateNet = () => document.body.classList.toggle('is-offline', !navigator.onLine);

window.addEventListener('online', updateNet);

window.addEventListener('offline', updateNet);

updateNet();

if (swSupported()) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (location.hash === '#/verlauf') renderHome(); });
}
