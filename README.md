# AP1-Trainer

Prüfungsvorbereitung für Teil 1 der Abschlussprüfung (IT-Berufe). Reine Browser-App: kein Server-Code, keine Datenbank, keine Accounts.
Der Fortschritt bleibt im `localStorage` des jeweiligen Browsers. Es werden keine Daten übertragen.

## Funktionen

- **Klausurmodus:** mit Zeitlimit, automatischer Abgabe bei Zeitablauf, Auswertung mit Note nach IHK-Schlüssel.
- **Übungsmodus:** Feedback und Lösungsweg nach jeder Teilaufgabe.
- **Rechenaufgaben** erzeugen bei jedem Durchgang neue Zahlen, Netze und Adressen. Ein Startwert (seed) pro Durchgang sorgt dafür, dass die Aufgaben nach dem Neuladen gleich bleiben.
- **Freitext** wird nach der Abgabe mit der Musterlösung verglichen und selbst bewertet.
- **Fortschritt exportieren oder importieren** als JSON-Datei, z. B. für einen Gerätewechsel.
- **Abgleich Freitext ↔ Musterlösung** (`js/core/keywords.js`): zeigt bei der Selbstbewertung, welche Stichpunkte bzw. Schlüsselbegriffe der Musterlösung in der Antwort vorkommen (Wortendungen, ae/ä und zusammengesetzte Wörter werden toleriert). Keine Punktevorschläge.
- **Taschenrechner** (`js/core/calc.js`): nur auf Touch-Geräten (`pointer: coarse`), im „Aa“-Fenster einschaltbar, Knopf nur bei Aufgaben mit Zahlenfeldern. Eigener Parser ohne `eval`; der Selbsttest prüft einige Rechnungen.
- **Nachteilsausgleich** (Fortschritt & Einstellungen): Zeitverlängerung in `settings.extraTime`; jede Klausur speichert ihren Wert beim Start in `att.extraTime`.
- **Zeiteinteilung** (Klausur mit Zeitlimit): Bearbeitungszeit je Aufgabe wird in `att.time` erfasst (nur bei sichtbarer Seite) und in der Auswertung mit dem Richtwert nach Punkten verglichen.
- **Prüfungsmix** (`js/sets/ap1-mix.js`): Aufgabe 1–4 aus vier verschiedenen Prüfungen, bevorzugt mit genau 100 Punkten; jede Aufgabe bringt ihre Ausgangssituation mit. Neue Prüfungen werden automatisch einbezogen.
- **Stärken & Schwächen nach Themen** (Fortschritt & Einstellungen): jede Teilaufgabe ist in `js/core/topics.js` einem Thema zugeordnet; je Thema zählen die letzten 25 Teilaufgaben. Schwache Themen werden im Lernplan und in der Trainingsliste hervorgehoben. **Neue Prüfung → dort eintragen**, sonst meldet der Selbsttest fehlende Zuordnungen.
- **Anzeige** („Aa“ oben rechts): Farbschema Automatisch/Hell/Dunkel und vier Schriftgrößen. Wird in `js/core/display.js` schon im `<head>` angewendet, damit nichts aufblitzt.

## Aufbau

```
index.html                 Einstieg, lädt alle Skripte
manifest.webmanifest       App-Manifest (Name, Farben, Icons) für die Installation als App
sw.js                      Service Worker: Offline-Nutzung (Netzwerk zuerst, sonst Cache)
icons/                     App-Icons und Favicon
css/style.css              Design (hell/dunkel, mobil)
js/core/util.js            Zufall mit Startwert, Formatierung
js/core/net.js             IPv4/Subnetting, MAC, IPv6 (EUI-64)
js/core/scoring.js         Bewertung, Zahlen-Parser, Notenschlüssel
js/core/storage.js         localStorage, Export/Import
js/core/fields.js          Kurzschreibweisen für Antwortfelder (AP1.f.*)
js/core/registry.js        Registrierung und Erzeugung der Aufgabensätze
js/core/figures.js         SVG-Grafiken (Anschlüsse, RJ45, UML-Anwendungsfall mit/ohne Vererbung, Netzwerkskizze),
                           Struktogramm, Gantt, Tabellen, Konsole, Lesetext
js/core/selftest.js        Selbsttest (index.html?selftest)
js/sets/*.js               Aufgabensätze, eine Datei pro Prüfung bzw. Training
js/app/                    Oberfläche, aufgeteilt nach Bereichen (klassische Skripte mit gemeinsamem
                           Gültigkeitsbereich, Reihenfolge in index.html beachten):
  state.js                 Speicher, Durchgänge, Punkte, Zeitlimit/Nachteilsausgleich, Zeiterfassung
  dialogs.js               Dialogfenster, Gruppenlinks
  nav.js                   Kopfzeile mit Logo, Reiter, Anzeige-Einstellungen
  home.js                  Startseite, Themen-Training, Willkommen, Lernplan
  progress.js              Fortschritt & Einstellungen (Schwächenanalyse, Notenverlauf, Einstellungen)
  info.js                  Über & Datenschutz, App-Installation, Offline
  exam.js                  Bearbeitung: Felder, Teilaufgaben, Markierungen, Fehler melden
  result.js                Auswertung, Zeiteinteilung, Notenschlüssel
  assist.js                Lernhilfen: erklärte Abkürzungen (nicht in laufender Klausur, mit Spoiler-Schutz), Tastenkürzel
  main.js                  Routing und Ereignisse (startet die App, muss zuletzt geladen werden)
```

Gerüst:

```js
AP1.registerSet({
  id: 'uebung-10', kind: 'exam', order: 0,
  title: 'Übungsprüfung 10', subtitle: '…', durationMin: 90,
  context(rng) { return { firma: rng.pick([...]) }; },      // gemeinsame Werte
  intro(ctx) { return '<p>Ausgangssituation …</p>'; },
  tasks: [{
    id: 't1', title: '1. Aufgabe – …', points: 25,
    build(rng, ctx) {
      const n = rng.int(4, 8);                                 // Zufallswerte
      return { intro: '<p>…</p>', parts: [{
        id: 'a', label: 'a)', prompt: '<p>Frage …</p>', figure: '',  // figure optional
        fields: [ AP1.f.num('x', 'Ergebnis', n * 3, 2, { unit: 'EUR', tol: 0.01 }) ],
        explanation: '<p>Rechenweg …</p>',
      }] };
    },
  }],
});
```

Feldtypen (`AP1.f.*`):

| Funktion | Zweck | Bewertung |
|---|---|---|
| `num(id, label, antwort, punkte, {unit, tol})` | Zahl | automatisch, Toleranz `tol` |
| `text(id, label, punkte, {accept:[…]} oder {check: s => bool, display})` | exakter Text, z. B. IP-Adresse oder Befehl | automatisch |
| `select(id, label, optionen, index, punkte)` | Auswahl/Zuordnung | automatisch |
| `multi(id, label, optionen, [indizes], punkte)` | Mehrfachauswahl | Teilpunkte (falsche Häkchen ziehen ab) |
| `free(id, label, punkte, musterloesungHtml)` | Freitext | Selbstbewertung |

Die Summe der Feldpunkte einer Aufgabe muss `points` ergeben. Der Selbsttest prüft das.

## App & Offline

- Auf der Website (https) registriert `js/app/info.js` den Service Worker `sw.js`. Beim ersten Besuch werden alle Dateien gespeichert;
  danach funktioniert die App auch ohne Internet. Beim direkten Öffnen der Datei (file://) gibt es keine Offline-Funktion.
- Mit Internet wird immer die aktuelle Version geladen (Netzwerk zuerst). Neue Aufgabensätze, die in `index.html` eingetragen sind,
  werden automatisch mit gespeichert – an `sw.js` muss dafür nichts geändert werden.
- Logo: `icons/icon.svg` (Katze auf dem Monitor, Hintergrund `#1f5fbf`) – daraus die PNGs 192, 512, 512 maskable (Motiv auf 72 % verkleinert, vollflächig), 180 Apple (vollflächig) und 32 (Favicon). Dieselbe Grafik steht als `LOGO_SVG` in `js/app/nav.js`.

## Begriffs-Quiz

- Begriffe stehen in `js/quiz/terms.js`, eine Zeile pro Begriff:
  `['DHCP', 'Dynamic Host Configuration Protocol', 'Erklärung …', 'net', 1]`
  (Kategorie: `net`, `hw`, `sw`, `sec`, `db`, `law`, `biz`; letzte Zahl `1` = kam in AP1-Prüfungen vor;
  optional ein Array mit alternativen Schreibweisen für die Eingabe, z. B. `['2fa']`).
- Abfragearten: Langform wählen, Abkürzung wählen, Abkürzung eintippen, Karteikarten.
- Lernfortschritt nach dem Karteikasten-Prinzip: richtig → eine Box höher (bis 5), falsch → Box 1.
  Ab Box 4 gilt ein Begriff als „sicher“. Neue und schwache Begriffe kommen häufiger dran.
- Der Quiz-Fortschritt wird mit exportiert und importiert.
- Der Selbsttest prüft auch die Begriffsliste (doppelte Abkürzungen, fehlende Angaben).

## Urheberrecht

Die Originalprüfungen sind geschützt. Übernommen werden nur Themen und Aufgabentypen. Szenarien, Firmennamen, Formulierungen, Grafiken und Zahlenwerte sind eigenständig.
