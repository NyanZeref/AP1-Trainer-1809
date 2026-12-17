/*
 * AP1 – Übungsprüfung 5 (Einrichten eines IT-gestützten Arbeitsplatzes).
 * Eigenständige Übungsaufgaben zu typischen AP1-Themen; Szenario, Formulierungen,
 * Grafiken und Zahlenwerte werden bei jedem Durchgang neu erzeugt.
 */
(function () {
  'use strict';
  const { f, util, fig } = AP1;
  const { fmt, eur } = util;
  const ul = (items) => '<ul>' + items.map((i) => `<li>${i}</li>`).join('') + '</ul>';

  const FIRMEN = [
    { name: 'Brenner Softwarelösungen GmbH', text: 'entwickelt Abrechnungs- und Terminsoftware für Arztpraxen', kunden: 'Arztpraxen' },
    { name: 'Kalmar Kassensysteme GmbH', text: 'liefert und betreut Kassensoftware für Gastronomiebetriebe', kunden: 'Restaurants und Cafés' },
    { name: 'Seidel & Roth Systemhaus GmbH', text: 'entwickelt Verwaltungssoftware für Hausverwaltungen', kunden: 'Hausverwaltungen' },
  ];

  const SLOTS = ['①', '②', '③', '④', '⑤', '⑥'];

  // ---------------------------------------------------------------- Aufgabe 1
  const UC_VARIANTS = [
    {
      L: { A: 'Kunde', B: 'Helpdesk', C: 'Techniker', u1: 'Supportanfrage stellen', u2: 'Anfrage aufnehmen', u3: 'Einsätze planen', u3i: 'Dringlichkeit festlegen', u4: 'Einsatz durchführen', u4i: 'Einsatzbericht schreiben' },
      text: ['Kunden stellen Supportanfragen.', 'Der Helpdesk nimmt die Anfragen auf.', 'Der Helpdesk plant jeden Morgen die Einsätze. Dabei wird immer die Dringlichkeit festgelegt.', 'Die Techniker führen die Einsätze durch. Zu jedem Einsatz gehört ein Einsatzbericht.'],
    },
    {
      L: { A: 'Kunde', B: 'Kundenservice', C: 'Werkstatt', u1: 'Reklamation einreichen', u2: 'Reklamation registrieren', u3: 'Reklamation bewerten', u3i: 'Garantie prüfen', u4: 'Gerät reparieren', u4i: 'Reparatur dokumentieren' },
      text: ['Kunden reichen Reklamationen ein.', 'Der Kundenservice registriert jede Reklamation.', 'Der Kundenservice bewertet die Reklamation. Dabei wird immer die Garantie geprüft.', 'Die Werkstatt repariert das Gerät. Jede Reparatur wird dokumentiert.'],
    },
    {
      L: { A: 'Anwender', B: 'IT-Support', C: 'Administrator', u1: 'Zugang beantragen', u2: 'Antrag erfassen', u3: 'Antrag genehmigen', u3i: 'Berechtigung prüfen', u4: 'Konto einrichten', u4i: 'Zugangsdaten übergeben' },
      text: ['Anwender beantragen einen Zugang zu einer Anwendung.', 'Der IT-Support erfasst den Antrag.', 'Der IT-Support genehmigt den Antrag. Dabei wird immer die Berechtigung geprüft.', 'Der Administrator richtet das Konto ein. Dazu gehört immer die Übergabe der Zugangsdaten.'],
    },
  ];
  const UC_DISTRACT = ['Datenbank', 'Geschäftsleitung', 'Rechnung erstellen', 'System neu starten'];

  const EARS = [
    {
      s: 'Ihre Hotline ist ihr Geld nicht wert!',
      i: ['Die Leistung der Hotline entspricht nicht dem verlangten Preis.', 'Ich bin verärgert und enttäuscht.', 'Sie nehmen uns als Kunden nicht ernst.', 'Senken Sie den Preis oder verbessern Sie die Leistung!'],
    },
    {
      s: 'Ich warte jetzt schon zum dritten Mal auf Ihren Rückruf!',
      i: ['Ein zugesagter Rückruf ist bereits dreimal ausgeblieben.', 'Ich bin ungeduldig und genervt.', 'Auf Sie ist kein Verlass.', 'Rufen Sie mich jetzt endlich zurück!'],
    },
    {
      s: 'Bei Ihrem Mitbewerber ist der Support auch nachts erreichbar.',
      i: ['Ein Mitbewerber bietet einen Nachtsupport an.', 'Mir ist es wichtig, jederzeit Hilfe zu bekommen.', 'Sie bieten weniger Service als die Konkurrenz.', 'Bieten Sie ebenfalls einen Nachtsupport an!'],
    },
    {
      s: 'Seit Ihrem letzten Update funktioniert schon wieder nichts mehr.',
      i: ['Nach dem Update treten Fehler auf.', 'Ich bin frustriert über die wiederholten Probleme.', 'Sie testen Ihre Updates nicht sorgfältig.', 'Beheben Sie die Fehler umgehend!'],
    },
  ];
  const EAR_NAMES = ['Sachinhalt', 'Selbstoffenbarung', 'Beziehung', 'Appell'];

  const PRICE_ASPECTS = [
    ['Work out what the service really costs you.', 'Die eigenen Kosten ermitteln'],
    ['Find out what your customers need and expect.', 'Die Bedürfnisse der Kunden kennen'],
    ['Compare your offer with your competitors.', 'Den Markt bzw. die Mitbewerber beobachten'],
    ['Choose a suitable pricing model.', 'Ein passendes Preismodell wählen'],
    ['Review your prices on a regular basis.', 'Die Preise regelmäßig überprüfen'],
    ['Explain clearly what value your service offers.', 'Den Nutzen der Leistung deutlich machen'],
  ];

  const task1 = {
    id: 't1',
    title: '1. Aufgabe – Serviceprozess analysieren',
    points: 25,
    build(rng, ctx) {
      // a) Anwendungsfalldiagramm
      const v = rng.pick(UC_VARIANTS);
      const keys = ['A', 'B', 'C', 'u1', 'u2', 'u3', 'u3i', 'u4', 'u4i'];
      const blanks = rng.sample(keys, 6);
      const shown = Object.assign({}, v.L);
      blanks.forEach((k, i) => { shown[k] = SLOTS[i]; });
      const ucOpts = rng.shuffle(keys.map((k) => v.L[k]).concat(rng.sample(UC_DISTRACT, 2)));

      // d) Englischer Text
      const aspects = rng.sample(PRICE_ASPECTS.map((_, i) => i), 4);
      const aspOpts = rng.shuffle(PRICE_ASPECTS.map((a) => a[1]).concat(['Werbung in sozialen Netzwerken schalten', 'Die Öffnungszeiten verlängern']));
      const riskOpts = ['Kunden wandern zu günstigeren Anbietern ab', 'Die Kosten des Services werden nicht gedeckt', 'Die Mitarbeitenden werden überlastet', 'Die Software wird seltener verkauft, weil sie zu einfach wirkt'];
      const riskShuffled = rng.shuffle(riskOpts);

      // e) Vier-Ohren-Modell
      const ear = rng.pick(EARS);
      const earOrder = rng.shuffle([0, 1, 2, 3]);

      return {
        intro: `<p>Der Support der ${ctx.firma.name} soll besser werden. Bevor neue Abläufe eingeführt werden, analysieren Sie den bestehenden Prozess.</p>`,
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: `<p>Von der Fachabteilung erhalten Sie diese Beschreibung des Ablaufs:</p>${ul(v.text)}
              <p>Im folgenden UML-Anwendungsfalldiagramm fehlen sechs Bezeichnungen (① bis ⑥). Ordnen Sie jeder Lücke den passenden Akteur bzw. Anwendungsfall zu.</p>`,
            figure: fig.useCase(shown),
            fields: blanks.map((k, i) => f.select('s' + i, `Lücke ${SLOTS[i]}`, ucOpts, ucOpts.indexOf(v.L[k]), 1)),
            explanation: `<p>Vollständiges Diagramm:</p>${fig.useCase(v.L)}<p>«include» bedeutet: Der eingebundene Anwendungsfall wird <strong>immer</strong> mit ausgeführt. Der Pfeil zeigt vom Basis-Anwendungsfall auf den eingebundenen Anwendungsfall.</p>`,
          },
          {
            id: 'ba', label: 'ba)',
            prompt: `<p>Zurzeit nehmen die Mitarbeitenden Supportanfragen nur telefonisch an, montags bis freitags von 8 bis 16 Uhr. Die Anfragen werden auf Papier notiert und abends in eine Tabellenkalkulation übertragen. Die Einsätze werden nur einmal täglich am Morgen geplant.</p>
              <p>Beschreiben Sie zwei Schwachstellen dieses Ablaufs.</p>`,
            fields: [1, 2].map((i) => f.free('k' + i, `Schwachstelle ${i}`, 2, i === 1
              ? ul(['Außerhalb der Bürozeiten (abends, am Wochenende) ist kein Support erreichbar', 'Dringende Störungen werden erst am nächsten Morgen eingeplant, also langsame Reaktion', 'Nur ein Kontaktweg (Telefon), bei Andrang sind die Leitungen besetzt', 'Doppelte Erfassung (Papier, dann Tabelle) ist fehleranfällig, Informationen gehen verloren', 'Tabellenkalkulation ist unübersichtlich, nicht gleichzeitig nutzbar und nicht revisionssicher', 'Bearbeitungsstand für Kunden und Kollegen nicht nachvollziehbar']) + '<p>Je beschriebener Schwachstelle 2 Punkte.</p>'
              : '<p>Siehe Musterlösung bei Schwachstelle 1.</p>', { rows: 3 })),
          },
          {
            id: 'bb', label: 'bb)',
            prompt: '<p>Nennen Sie zwei Maßnahmen, mit denen sich die Servicequalität verbessern lässt.</p>',
            fields: [f.free('mass', 'Ihre Antwort', 2, ul(['Ticketsystem einführen', 'Weitere Kontaktwege (Kundenportal, E-Mail, Chat)', 'CRM-System für Kundendaten und Historie', 'Erweiterte Servicezeiten bzw. 24/7-Bereitschaft im Schichtbetrieb', 'Feste Reaktionszeiten nach Priorität (Service-Level-Agreements)', 'Wissensdatenbank bzw. FAQ für häufige Probleme']) + '<p>Je Maßnahme 1 Punkt.</p>', { rows: 3 })],
          },
          {
            id: 'c', label: 'c)',
            prompt: '<p>Um herauszufinden, was die Kunden wirklich brauchen, soll eine Bedarfsanalyse durchgeführt werden. Nennen Sie drei Methoden dafür.</p>',
            fields: [f.free('bed', 'Ihre Antwort', 3, ul(['Interviews mit Kunden', 'Fragebögen bzw. Online-Umfragen', 'Workshops oder Fokusgruppen', 'Auswertung von Beschwerden und bisherigen Supportanfragen', 'Beobachtung der Kunden bei der Arbeit mit der Software', 'Analyse von Bewertungen oder Marktstudien']) + '<p>Je Methode 1 Punkt.</p>', { rows: 3 })],
          },
          {
            id: 'd', label: 'd)',
            prompt: '<p>Ein besserer Service verursacht höhere Kosten. Lesen Sie den folgenden englischen Artikel und beantworten Sie die Fragen auf Deutsch.</p>',
            figure: fig.quote(`<p>Setting the right price for a support service is not easy. If your prices are too high, customers may turn to cheaper providers, no matter how good your service is. If your prices are too low, your income will not cover the cost of running the service. There is no single correct way to set prices, but these four steps will help:</p>${ul(aspects.map((i) => PRICE_ASPECTS[i][0]))}`),
            fields: [
              f.select('da', 'da) Welche Gefahr besteht bei zu hohen Preisen?', riskShuffled, riskShuffled.indexOf(riskOpts[0]), 1),
              f.select('db', 'db) Welche Gefahr besteht bei zu niedrigen Preisen?', riskShuffled, riskShuffled.indexOf(riskOpts[1]), 1),
              f.multi('dc', 'dc) Welche vier Schritte zur Preisfindung nennt der Text?', aspOpts, aspects.map((i) => aspOpts.indexOf(PRICE_ASPECTS[i][1])), 4),
            ],
            explanation: `<p>„Customers may turn to cheaper providers“ heißt: Kunden wandern zu günstigeren Anbietern ab. „Your income will not cover the cost“ heißt: Die Kosten werden nicht gedeckt.</p>${ul(aspects.map((i) => `${PRICE_ASPECTS[i][0]} → <strong>${PRICE_ASPECTS[i][1]}</strong>`))}`,
          },
          {
            id: 'e', label: 'e)',
            prompt: `<p>Nach einer Preiserhöhung sagt ein Kunde am Telefon: <strong>„${ear.s}“</strong></p>
              <p>Ordnen Sie die folgenden Deutungen den vier Seiten einer Nachricht nach dem Vier-Ohren-Modell (Schulz von Thun) zu.</p>`,
            fields: earOrder.map((k, i) => f.select('o' + i, `„${ear.i[k]}“`, EAR_NAMES, k, 1)),
            explanation: ul(EAR_NAMES.map((n, k) => `<strong>${n}</strong>: „${ear.i[k]}“`)) + '<p>Sachinhalt = worüber informiert wird. Selbstoffenbarung = was der Sprecher über sich verrät. Beziehung = was er vom Gegenüber hält. Appell = wozu er auffordern will.</p>',
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 2
  const task2 = {
    id: 't2',
    title: '2. Aufgabe – Telearbeitsplätze für den Nachtsupport',
    points: 25,
    build(rng, ctx) {
      const start = rng.pick([18, 19, 20, 21, 22]);
      const end = rng.pick([6, 7]);
      const hours = 24 - start + end;
      const lv = ['First-Level', 'Second-Level', 'Third-Level'];
      const stand = [rng.pick([10, 11, 12, 12.5, 13]), rng.pick([14, 15, 16, 17]), rng.pick([18, 20, 22, 24])];
      const perMin = [rng.pick([0.4, 0.5, 0.6]), rng.pick([0.8, 1, 1.2]), rng.pick([1.4, 1.5, 1.8, 2])];
      const mins = [rng.step(120, 200, 10), rng.step(60, 120, 10), rng.step(20, 60, 10)];
      // in Cent rechnen, um Rundungsfehler zu vermeiden
      const standC = Math.round((stand[0] + stand[1] + stand[2]) * 100) * hours;
      const callC = Math.round(perMin[0] * 100) * mins[0] + Math.round(perMin[1] * 100) * mins[1] + Math.round(perMin[2] * 100) * mins[2];
      const totalMin = mins[0] + mins[1] + mins[2];
      const totalC = standC + callC;
      const rateC = Math.ceil(totalC / totalMin - 1e-9);
      const exact = totalC / totalMin / 100;

      return {
        intro: `<p>Für einen Nachtsupport rund um die Uhr sollen Mitarbeitende von zu Hause aus arbeiten (Telearbeit). Sie helfen dabei, die Rahmenbedingungen zu klären.</p>`,
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: '<p>Die Teamleitung will die Telearbeitsplätze mit einem PC ausstatten. Nennen und begründen Sie zwei weitere Anschaffungen oder Maßnahmen, die für die Arbeit im Support zu Hause nötig sind.</p>',
            fields: [1, 2].map((i) => f.free('a' + i, `Anschaffung/Maßnahme ${i} mit Begründung`, 2, i === 1
              ? ul(['Headset: Kundengespräche und Videokonferenzen, Hände frei zum Tippen', 'Webcam: Videokonferenzen mit Team und Kunden', 'Zweiter Monitor: Ticket und Kundensystem gleichzeitig im Blick', 'Ergonomischer Bürostuhl und Schreibtisch: Gesundheitsschutz', 'Blendfreie Beleuchtung: ermüdungsfreies Arbeiten', 'Sicherer, stabiler Internetzugang mit VPN: Zugriff aufs Firmennetz, Datenschutz', 'Diensttelefon oder Softphone: Erreichbarkeit für die Hotline']) + '<p>Je 1 Punkt für die Nennung, 1 Punkt für die Begründung.</p>'
              : '<p>Siehe Musterlösung bei 1.</p>', { rows: 2 })),
          },
          {
            id: 'b', label: 'b)',
            prompt: '<p>Ein Kollege schlägt vor, statt PCs Tablets anzuschaffen. Erläutern Sie an zwei Aspekten, warum ein Tablet die Anforderungen an einen Bildschirmarbeitsplatz nicht erfüllt.</p>',
            fields: [1, 2].map((i) => f.free('b' + i, `Aspekt ${i}`, 2, i === 1
              ? ul(['<strong>Ergonomie</strong>: Bildschirm zu klein und nicht höhenverstellbar, keine getrennte Tastatur, ungünstige Kopf- und Handhaltung', '<strong>Anschlüsse</strong>: kaum Schnittstellen für Headset, zweiten Monitor, Drucker', '<strong>Software</strong>: Fachanwendungen bzw. Fernwartungssoftware laufen oft nicht auf Tablet-Betriebssystemen', '<strong>Leistung</strong>: zu wenig Rechenleistung und Arbeitsspeicher für mehrere Anwendungen gleichzeitig']) + '<p>Je erläutertem Aspekt 2 Punkte.</p>'
              : '<p>Siehe Musterlösung bei Aspekt 1.</p>', { rows: 2 })),
          },
          {
            id: 'c', label: 'c)',
            prompt: '<p>Als Kompromiss werden Notebooks angeschafft. Beschreiben Sie zwei Ergänzungen, mit denen die Arbeit am Notebook ergonomischer wird.</p>',
            fields: [1, 2].map((i) => f.free('c' + i, `Ergänzung ${i}`, 2, i === 1
              ? ul(['Externer Monitor in passender Höhe (oder Notebook-Ständer)', 'Externe Tastatur, damit die Hände bequem liegen', 'Ergonomische Maus statt Touchpad', 'Dockingstation, damit alles mit einem Kabel angeschlossen ist', 'Headset für längere Gespräche']) + '<p>Je beschriebener Ergänzung 2 Punkte.</p>'
              : '<p>Siehe Musterlösung bei Ergänzung 1.</p>', { rows: 2 })),
          },
          {
            id: 'd', label: 'd)',
            prompt: '<p>Für ein Gespräch mit dem Betriebsrat stellen Sie Vor- und Nachteile von Homeoffice <strong>für die Beschäftigten</strong> zusammen. Nennen Sie je zwei.</p>',
            fields: [
              f.free('vor', 'Zwei Vorteile', 2, ul(['Kein Arbeitsweg: spart Zeit und Fahrtkosten', 'Flexiblere Zeiteinteilung', 'Bessere Vereinbarkeit von Beruf und Familie', 'Ruhigere Arbeitsumgebung, weniger Störungen']), { rows: 3 }),
              f.free('nach', 'Zwei Nachteile', 2, ul(['Berufliches und Privates vermischen sich', 'Weniger soziale Kontakte zu Kollegen', 'Pausen werden leichter vernachlässigt', 'Hohe Selbstdisziplin nötig', 'Schlechtere Sichtbarkeit, erschwerte Weiterentwicklung']), { rows: 3 }),
            ],
          },
          {
            id: 'e', label: 'e)',
            prompt: `<p>Die Hotline wird auf die Zeit von ${start}:00 bis ${String(end).padStart(2, '0')}:00 Uhr ausgeweitet. In dieser Zeit hat je ein Mitarbeitender aus First-, Second- und Third-Level-Support Rufbereitschaft zu Hause. Jeder Anruf landet zuerst im First-Level-Support und wird bei Bedarf weitergeleitet. Den Kunden soll trotzdem <strong>ein einheitlicher Minutenpreis</strong> berechnet werden.</p>
              <p>Berechnen Sie den Minutenpreis, der die Kosten aus der Tabelle genau deckt. Runden Sie auf den nächsten vollen Cent <strong>auf</strong>.</p>`,
            figure: fig.table(['', ...lv.map((x) => x + '-Support')], [
              ['Bereitschaft pro Stunde', ...stand.map((x) => eur(x))],
              ['Kosten pro Gesprächsminute', ...perMin.map((x) => eur(x))],
              ['Ø Gesprächsminuten pro Nacht', ...mins.map((x) => x + ' min')],
            ]),
            fields: [
              f.num('stand', 'Bereitschaftskosten pro Nacht', standC / 100, 1, { unit: 'EUR', tol: 0.01 }),
              f.num('min', 'Gesprächsminuten gesamt', totalMin, 1, { unit: 'min' }),
              f.num('call', 'Kosten der Gesprächsminuten', callC / 100, 1, { unit: 'EUR', tol: 0.01 }),
              f.num('total', 'Gesamtkosten pro Nacht', totalC / 100, 1, { unit: 'EUR', tol: 0.01 }),
              f.num('rate', 'Einheitlicher Minutenpreis', rateC / 100, 1, { unit: 'EUR', tol: 0.001 }),
            ],
            explanation: ul([
              `Bereitschaft: ${hours} Stunden (${start} bis ${end} Uhr) × (${stand.map((x) => fmt(x, 2)).join(' + ')}) EUR = <strong>${eur(standC / 100)}</strong>`,
              `Minuten: ${mins.join(' + ')} = <strong>${totalMin} min</strong>`,
              `Gespräche: ${perMin.map((p, i) => `${fmt(p, 2)} × ${mins[i]}`).join(' + ')} = <strong>${eur(callC / 100)}</strong>`,
              `Gesamt: ${eur(standC / 100)} + ${eur(callC / 100)} = <strong>${eur(totalC / 100)}</strong>`,
              `Minutenpreis: ${eur(totalC / 100)} ÷ ${totalMin} = ${fmt(exact, 4)} EUR → aufgerundet <strong>${eur(rateC / 100)}</strong>`,
            ]),
          },
          {
            id: 'f', label: 'f)',
            prompt: `<p>Die nächtliche Hotline wird kostenpflichtig. Das soll den ${ctx.firma.kunden ? ctx.firma.kunden : 'Kunden'} per E-Mail mitgeteilt werden. Formulieren Sie in ganzen Sätzen zwei überzeugende Argumente für diese E-Mail.</p>`,
            fields: [1, 2].map((i) => f.free('f' + i, `Argument ${i}`, 2, i === 1
              ? ul(['Der Nachtsupport ist eine zusätzliche Leistung, die im bisherigen Softwarepreis nicht enthalten ist.', 'Sie erreichen auch außerhalb der Geschäftszeiten qualifizierte Ansprechpartner, damit Ihr Betrieb ohne lange Ausfälle weiterläuft.', 'Es zahlen nur die Kunden, die den Service tatsächlich nutzen (Verursacherprinzip). Der Softwarepreis bleibt für alle stabil.', 'Die Gebühren finanzieren qualifiziertes Personal in Rufbereitschaft.']) + '<p>Je Argument 2 Punkte (Inhalt und Formulierung in ganzen Sätzen).</p>'
              : '<p>Siehe Musterlösung bei Argument 1.</p>', { rows: 3 })),
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 3
  const TOM_AREAS = [
    ['Zutrittsschutz zum Arbeitsplatz', 'Abschließbarer Raum, Fenster und Türen schließen, abschließbarer Schrank für das Notebook'],
    ['Sichere Anmeldung am Notebook', 'Starkes Passwort, Zwei-Faktor-Authentifizierung, automatische Bildschirmsperre'],
    ['Sichere Datenübertragung', 'VPN, verschlüsselte Protokolle (z. B. HTTPS, TLS), Protokollierung der Zugriffe'],
    ['Transport von Datenträgern', 'Verschlüsselte Datenträger, verschlossener und robuster Transportbehälter, Übergabe nur an berechtigte Personen mit Protokoll'],
    ['Entsorgung von Unterlagen', 'Aktenvernichter (Schutzklasse beachten), Datenträger sicher löschen oder vernichten lassen'],
    ['Schutz vor Schadsoftware', 'Virenschutz und Updates automatisch, keine privaten USB-Sticks, keine Administratorrechte'],
  ];
  const KEY_STORE = [
    ['Als Textdatei auf dem Notebook', 'Kein zusätzlicher Speicher nötig', 'Im Wiederherstellungsfall ist die Datei evtl. nicht erreichbar, weil sie auf dem gesperrten Laufwerk liegt'],
    ['In einem Cloud-Speicher', 'Von überall und mit verschiedenen Geräten erreichbar', 'Abhängig vom Anbieter. Datenschutz und Zugriff durch Dritte nicht vollständig kontrollierbar'],
    ['Auf einem USB-Stick', 'Mobil und offline verfügbar', 'Kann leicht verloren gehen oder gestohlen werden'],
    ['Als Ausdruck auf Papier', 'Kein IT-Gerät zum Abrufen nötig', 'Drucker und sichere Ablage (z. B. Tresor) nötig. Papier kann verloren gehen'],
  ];

  const task3 = {
    id: 't3',
    title: '3. Aufgabe – Datenschutz und Datensicherheit am Telearbeitsplatz',
    points: 22,
    build(rng) {
      const lawOpts = rng.shuffle(['Datenschutz-Grundverordnung (DSGVO)', 'Bundesdatenschutzgesetz (BDSG)', 'Landesdatenschutzgesetz', 'Telekommunikation-Digitale-Dienste-Datenschutz-Gesetz (TDDDG)', 'Arbeitszeitgesetz (ArbZG)', 'Produkthaftungsgesetz', 'Ladenschlussgesetz', 'Mutterschutzgesetz']);
      const lawCorrect = ['Datenschutz-Grundverordnung (DSGVO)', 'Bundesdatenschutzgesetz (BDSG)', 'Landesdatenschutzgesetz', 'Telekommunikation-Digitale-Dienste-Datenschutz-Gesetz (TDDDG)'].map((x) => lawOpts.indexOf(x));
      const areas = rng.sample(TOM_AREAS, 4);
      const keys = rng.shuffle(KEY_STORE);
      const keyExample = keys[0], keyAsk = keys.slice(1);

      return {
        intro: '<p>Die Mitarbeitenden im Nachtsupport arbeiten mit Notebooks der Firma. Dabei müssen Kundendaten besonders geschützt werden.</p>',
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: '<p>Welche der folgenden Gesetze sind in Deutschland für den Datenschutz relevant? Wählen Sie alle zutreffenden aus.</p>',
            fields: [f.multi('law', 'Datenschutzrelevante Gesetze', lawOpts, lawCorrect, 2)],
            explanation: '<p>Die DSGVO gilt EU-weit. Das BDSG und die Landesdatenschutzgesetze ergänzen sie in Deutschland. Das TDDDG (früher TTDSG) regelt den Datenschutz bei Telekommunikation und digitalen Diensten, z. B. Cookies. Strafrechtlich relevant sind außerdem §§ 202a ff. StGB (Ausspähen und Abfangen von Daten).</p>',
          },
          {
            id: 'b', label: 'b)',
            prompt: '<p>Das BSI empfiehlt für Telearbeit technische und organisatorische Maßnahmen (TOM). Nennen Sie für jeden Bereich eine sinnvolle Maßnahme.</p><p class="hint">Beispiel: Zugriffsschutz auf mobile Datenträger → Verschlüsselung der lokalen SSD</p>',
            fields: areas.map((a, i) => f.free('m' + i, a[0], 1, `<p>z. B. ${a[1]}</p>`, { rows: 2 })),
          },
          {
            id: 'ca', label: 'ca)',
            prompt: '<p>Die SSD der Notebooks wird verschlüsselt. Der Schlüssel liegt im TPM-Chip (Trusted Platform Module), beim Start wird das Laufwerk mit einem Passwort entsperrt. Für Notfälle gibt es einen Wiederherstellungsschlüssel, der getrennt aufbewahrt wird.</p><p>Nennen Sie zwei Kriterien für ein sicheres Passwort.</p>',
            fields: [f.free('pw', 'Ihre Antwort', 2, ul(['Ausreichende Länge (z. B. mindestens 12 Zeichen)', 'Groß- und Kleinbuchstaben, Ziffern und Sonderzeichen gemischt', 'Kein Wort aus dem Wörterbuch, keine Namen oder Geburtsdaten', 'Nicht für mehrere Dienste verwenden', 'Nicht weitergeben oder notieren']), { rows: 3 })],
          },
          {
            id: 'cb', label: 'cb)',
            prompt: `<p>Beim Einrichten der Verschlüsselung muss festgelegt werden, wo der Wiederherstellungsschlüssel gesichert wird. Nennen Sie für jede Möglichkeit einen typischen Vorteil und einen Nachteil.</p>
              <p class="hint">Beispiel: ${keyExample[0]} → Vorteil: ${keyExample[1]} · Nachteil: ${keyExample[2]}</p>`,
            fields: keyAsk.map((k, i) => f.free('k' + i, k[0], 1, `<p><strong>Vorteil:</strong> ${k[1]}<br><strong>Nachteil:</strong> ${k[2]}</p><p>1 Punkt, wenn Vor- und Nachteil passen.</p>`, { rows: 2 })),
          },
          {
            id: 'cc', label: 'cc)',
            prompt: '<p>Das Verschlüsselungsverfahren unterstützt die Schutzziele <strong>Vertraulichkeit</strong> und <strong>Integrität</strong>. Beschreiben Sie, was diese beiden Ziele für die Daten auf der SSD bedeuten.</p>',
            fields: [
              f.free('vert', 'Vertraulichkeit', 2, '<p>Nur <strong>berechtigte Personen</strong> können die Daten lesen. Ohne Schlüssel bzw. Passwort sind sie für Unbefugte nicht lesbar.</p>', { rows: 2 }),
              f.free('integ', 'Integrität', 2, '<p>Die Daten sind <strong>vollständig und unverändert</strong>. Eine unbefugte oder versehentliche Veränderung wird erkannt.</p>', { rows: 2 }),
            ],
          },
          {
            id: 'cd', label: 'cd)',
            prompt: '<p>Beurteilen Sie, ob die verschlüsselte SSD die Daten auch dann schützt, wenn das <strong>komplette Notebook</strong> gestohlen wird.</p>',
            fields: [f.free('dieb', 'Ihre Antwort', 2, '<p>Ja, sofern das Notebook beim Diebstahl ausgeschaltet bzw. gesperrt ist. Der Dieb kennt das Passwort zum Entsperren nicht, und das TPM gibt den Schlüssel ohne Passwort nicht frei. Die Daten bleiben deshalb unlesbar, auch wenn die SSD ausgebaut wird. Bei einem eingeschalteten, entsperrten Gerät ist das Laufwerk dagegen bereits entschlüsselt.</p>', { rows: 3 })],
          },
          {
            id: 'da', label: 'da)',
            prompt: '<p>Die Verbindung zum Firmennetz läuft über ein VPN. Zusätzlich erhält jeder Mitarbeitende ein persönliches digitales Zertifikat. Beschreiben Sie den Sicherheitsvorteil eines VPN.</p>',
            fields: [f.free('vpn', 'Ihre Antwort', 2, '<p>Das VPN baut einen <strong>verschlüsselten Tunnel</strong> durch das unsichere Internet auf. Dritte können die Daten weder mitlesen noch unbemerkt verändern, obwohl sie über ein öffentliches Netz laufen.</p>', { rows: 3 })],
          },
          {
            id: 'db', label: 'db)',
            prompt: '<p>Beschreiben Sie, wozu das persönliche digitale Zertifikat beim Verbindungsaufbau dient.</p>',
            fields: [f.free('zert', 'Ihre Antwort', 3, '<p>Mit dem Zertifikat <strong>weist sich der Mitarbeitende bzw. sein Gerät gegenüber dem Firmenserver eindeutig aus</strong> (Authentifizierung). Es enthält einen öffentlichen Schlüssel und ist von einer vertrauenswürdigen Stelle (CA, z. B. der Firma) signiert. Nur wer den passenden privaten Schlüssel besitzt, kann die Verbindung aufbauen. Ein gestohlenes Passwort allein reicht dann nicht.</p>')],
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 4
  const PHASES = ['Konzeptioneller Entwurf (z. B. ER-Modell)', 'Logischer Entwurf (Tabellenstruktur)', 'Verteilungsentwurf (Verteilung im Netz)', 'Physischer Entwurf / Implementierung', 'Test und Validierung', 'Betrieb und Wartung'];
  const SQL_REF = `<details class="ref"><summary>SQL-Kurzreferenz</summary>${fig.table(['Syntax', 'Bedeutung'], [
    ['<code>SELECT spalten FROM tabelle</code>', 'Spalten auswählen'],
    ['<code>WHERE bedingung</code>', 'Datensätze filtern (AND, OR, NOT, =, &lt;&gt;, &lt;, &gt;, LIKE, IS NULL)'],
    ['<code>GROUP BY spalte</code>', 'Gruppieren, meist zusammen mit Aggregatfunktionen'],
    ['<code>ORDER BY spalte ASC | DESC</code>', 'Sortieren auf- bzw. absteigend'],
    ['<code>COUNT(*)</code>, <code>COUNT(spalte)</code>, <code>COUNT(DISTINCT spalte)</code>', 'Anzahl Datensätze bzw. verschiedener Werte'],
    ['<code>SUM()</code>, <code>AVG()</code>, <code>MIN()</code>, <code>MAX()</code>', 'Summe, Durchschnitt, Minimum, Maximum'],
    ['<code>... AS name</code>', 'Alias für eine Ergebnisspalte'],
    ['<code>MONTH(datum)</code>, <code>YEAR(datum)</code>, <code>TODAY()</code>, <code>DATEDIFF(teil, von, bis)</code>', 'Datumsfunktionen'],
  ])}</details>`;

  const task4 = {
    id: 't4',
    title: '4. Aufgabe – Projekt Ticketsystem',
    points: 28,
    build(rng) {
      // b) Gantt
      let D, s, e, buf, maxV, total;
      for (let i = 0; i < 2000; i++) {
        D = { A: rng.int(2, 4), B: rng.int(3, 7), C: rng.int(2, 5), D: rng.int(4, 10), E: rng.int(2, 7), F: rng.int(2, 4), G: rng.int(1, 3) };
        s = {}; e = {};
        s.A = 1; e.A = D.A;
        ['B', 'D', 'E'].forEach((k) => { s[k] = e.A + 1; e[k] = e.A + D[k]; });
        s.C = e.B + 1; e.C = e.B + D.C;
        const join = Math.max(e.C, e.D, e.E);
        s.F = join + 1; e.F = join + D.F;
        s.G = e.F + 1; e.G = e.F + D.G;
        total = e.G;
        buf = { A: 0, B: join - e.C, C: join - e.C, D: join - e.D, E: join - e.E, F: 0, G: 0 };
        const max = Math.max(...Object.values(buf));
        const winners = Object.keys(buf).filter((k) => buf[k] === max);
        if (max > 0 && winners.length === 1 && total <= 24) { maxV = winners[0]; break; }
      }
      const V = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
      const days = total + 2;
      const tg = (k) => `${D[k]} Tag${D[k] === 1 ? '' : 'e'}`;
      const desc = `Das Projekt beginnt mit Vorgang A (${tg('A')}). Danach starten drei Vorgänge gleichzeitig: B (${tg('B')}), D (${tg('D')}) und E (${tg('E')}). Auf B folgt C (${tg('C')}). Erst wenn C, D und E abgeschlossen sind, beginnt F (${tg('F')}). Zum Schluss folgt G (${tg('G')}).`;

      // c) SQL
      const grp = rng.pick([['Prioritaet', 'Priorität'], ['Zustand', 'Zustand'], ['MitarbeiterID', 'erfassendem Mitarbeiter']]);
      const cnt = rng.pick([['KundenID', 'Kunden', 'Kunden, die mindestens ein Ticket eröffnet haben'], ['MitarbeiterID', 'Mitarbeiter', 'Mitarbeitenden, die mindestens ein Ticket erfasst haben']]);
      const state = rng.pick(['offen', 'in Bearbeitung', 'wartet auf Kunde']);
      const months = rng.pick([1, 2, 3]);
      const order = rng.pick(['ASC', 'DESC']);
      const cols = rng.sample(['TicketID', 'Problembeschreibung', 'Prioritaet', 'ErfassungDatum', 'KundenID'], 3);
      if (!cols.includes('ErfassungDatum')) cols.push('ErfassungDatum');
      const query = `SELECT ${cols.join(', ')}\nFROM Ticket\nWHERE MONTH(TODAY()) - MONTH(ErfassungDatum) > ${months}\n  AND Zustand = '${state}'\nORDER BY ErfassungDatum ${order};`;

      const attrOpts = rng.shuffle(['TaetigkeitID (PK)', 'TicketID (FK)', 'MitarbeiterID (FK)', 'Beschreibung', 'Ergebnis', 'Startzeitpunkt', 'Endzeitpunkt', 'KundenID (PK)', 'Prioritaet', 'Telefon', 'Problembeschreibung']);
      const attrCorrect = ['TaetigkeitID (PK)', 'TicketID (FK)', 'MitarbeiterID (FK)', 'Beschreibung', 'Ergebnis', 'Startzeitpunkt', 'Endzeitpunkt'].map((x) => attrOpts.indexOf(x));
      const card = ['1:1', '1:n', 'n:1', 'm:n'];
      const phOpts = rng.shuffle(PHASES);

      return {
        intro: '<p>Für die Verwaltung der Supportanfragen wird ein Ticketsystem eingeführt. Sie arbeiten im Projektteam mit.</p>',
        parts: [
          {
            id: 'aa', label: 'aa)',
            prompt: '<p>Für die Projektüberwachung stehen Gantt-Diagramm und Netzplan zur Auswahl. Nennen Sie je zwei wesentliche Merkmale.</p>',
            fields: [
              f.free('gantt', 'Gantt-Diagramm', 2, ul(['Vorgänge als Balken auf einer Zeitachse', 'Dauer und zeitliche Lage sofort sichtbar', 'Gut für Terminplanung und Fortschrittskontrolle', 'Abhängigkeiten nur eingeschränkt darstellbar']), { rows: 2 }),
              f.free('netz', 'Netzplan', 2, ul(['Zeigt die Abhängigkeiten der Vorgänge übersichtlich', 'Früheste und späteste Anfangs- und Endzeitpunkte', 'Pufferzeiten und kritischer Pfad werden ermittelt', 'Nicht maßstäblich zur Zeit']), { rows: 2 }),
            ],
          },
          {
            id: 'ab', label: 'ab)',
            prompt: '<p>Bringen Sie die Phasen des Datenbankentwurfs in die richtige Reihenfolge. Phase 1 ist die Anforderungsanalyse.</p>',
            fields: [2, 3, 4, 5, 6, 7].map((n, i) => f.select('p' + n, `Phase ${n}`, phOpts, phOpts.indexOf(PHASES[i]), 0.5)),
            explanation: `<p>Anforderungsanalyse → ${PHASES.join(' → ')}</p>`,
          },
          {
            id: 'ba', label: 'ba)',
            prompt: `<p>Für die Planung erhalten Sie folgende Angaben: ${desc}</p><p>Tragen Sie für jeden Vorgang den ersten und den letzten Projekttag ein (Tag 1 = erster Projekttag). Vorgang A ist vorgegeben.</p>`,
            // erster/letzter Tag wird direkt in der Tabelle unter dem Diagramm eingetragen
            figure: fig.gantt(V.map((k) => ({ name: 'Vorgang ' + k, start: k === 'A' ? 1 : null, end: k === 'A' ? D.A : null, note: k === 'A' ? 'A' : '' })), days) +
              fig.table(['Vorgang', 'Dauer', 'erster Tag', 'letzter Tag'], V.map((k) => [`<strong>${k}</strong>`, tg(k),
                k === 'A' ? 1 : `<span data-slot="s${k}"></span>`, k === 'A' ? D.A : `<span data-slot="e${k}"></span>`]), 'data gantt-in'),
            fields: ['B', 'C', 'D', 'E', 'F', 'G'].flatMap((k) => [
              f.num('s' + k, `Vorgang ${k} – erster Tag`, s[k], 0.5),
              f.num('e' + k, `Vorgang ${k} – letzter Tag`, e[k], 0.5),
            ]),
            explanation: fig.gantt(V.map((k) => ({ name: `Vorgang ${k} (${D[k]} T.)`, start: s[k], end: e[k], note: k })), days) +
              `<p>F darf erst nach dem <em>spätesten</em> Ende von C, D und E beginnen (Tag ${Math.max(e.C, e.D, e.E)}).</p>`,
          },
          {
            id: 'bb', label: 'bb)',
            prompt: '<p>Nach wie vielen Tagen ist das Projekt frühestens abgeschlossen?</p>',
            fields: [f.num('dauer', 'Projektdauer', total, 1, { unit: 'Tage' })],
            explanation: `<p>Kritischer Pfad: ${e.C >= Math.max(e.D, e.E) ? 'A → B → C' : e.D >= e.E ? 'A → D' : 'A → E'} → F → G = <strong>${total} Tage</strong></p>`,
          },
          {
            id: 'bc', label: 'bc)',
            prompt: '<p>Welcher Vorgang hat den größten Puffer?</p>',
            fields: [f.select('puffer', 'Vorgang mit dem größten Puffer', V.map((k) => 'Vorgang ' + k), V.indexOf(maxV), 1)],
            explanation: `<p>Puffer = wie viele Tage sich ein Vorgang verschieben darf, ohne das Projektende zu gefährden:</p>${ul(V.map((k) => `${k}: ${buf[k]} Tag${buf[k] === 1 ? '' : 'e'}`))}<p>Den größten Puffer hat <strong>Vorgang ${maxV}</strong>. B und C bilden eine Kette und teilen sich ihren Puffer.</p>`,
          },
          {
            id: 'ca', label: 'ca)',
            prompt: `<p>Die Datenbank des Ticketsystems enthält bereits diese Entitäten:</p>
              ${fig.table(['Entität', 'Attribute'], [
                ['Kunde', 'KundenID (PK), Name, Strasse, PLZ, Ort, Telefon, E-Mail'],
                ['Mitarbeiter', 'MitarbeiterID (PK), Name, Vorname, Telefon, E-Mail'],
                ['Ticket', 'TicketID (PK), Problembeschreibung, Prioritaet, Zustand, ErfassungDatum, KundenID (FK), MitarbeiterID (FK)'],
              ])}
              <p>Neu soll die Entität <strong>Taetigkeit</strong> hinzukommen. Zu einem Ticket gehören eine oder mehrere Tätigkeiten, die jeweils von genau einem Mitarbeitenden ausgeführt werden. Gespeichert werden sollen eine Beschreibung der Arbeit, das Ergebnis sowie Beginn und Ende.</p>`,
            fields: [
              f.select('k1', 'Beziehung Ticket – Taetigkeit', card, 1, 1),
              f.select('k2', 'Beziehung Mitarbeiter – Taetigkeit', card, 1, 1),
              f.multi('attr', 'Attribute der Entität Taetigkeit', attrOpts, attrCorrect, 3),
            ],
            explanation: '<p>Ein Ticket hat <strong>viele</strong> Tätigkeiten, jede Tätigkeit gehört zu <strong>einem</strong> Ticket → 1:n. Ebenso führt ein Mitarbeiter viele Tätigkeiten aus → 1:n.</p><p>Taetigkeit(<u>TaetigkeitID</u>, Beschreibung, Ergebnis, Startzeitpunkt, Endzeitpunkt, TicketID (FK), MitarbeiterID (FK)). Auf der n-Seite stehen die Fremdschlüssel.</p>',
          },
          {
            id: 'cb', label: 'cb)',
            prompt: `<p>Die Geschäftsleitung möchte wissen, wie viele Tickets es pro <strong>${grp[1]}</strong> gibt. Die Ausgabe soll den Wert von ${grp[0]} und die zugehörige Anzahl enthalten. Schreiben Sie die SQL-Abfrage.</p>${SQL_REF}`,
            fields: [f.free('sql1', 'SQL-Abfrage', 2, `<pre class="sql">SELECT ${grp[0]}, COUNT(TicketID) AS Anzahl\nFROM Ticket\nGROUP BY ${grp[0]};</pre><p>1 Punkt für COUNT mit passender Spaltenauswahl, 1 Punkt für GROUP BY.</p>`, { rows: 3 })],
          },
          {
            id: 'cc', label: 'cc)',
            prompt: `<p>Ermitteln Sie mit einer SQL-Abfrage die Anzahl der <strong>${cnt[2]}</strong>. Jede Person soll nur einmal gezählt werden.</p>`,
            fields: [f.free('sql2', 'SQL-Abfrage', 3, `<pre class="sql">SELECT COUNT(DISTINCT ${cnt[0]}) AS Anzahl${cnt[1]}\nFROM Ticket;</pre><p>Entscheidend ist <code>DISTINCT</code>: Ohne DISTINCT würden alle Tickets gezählt, auch wenn eine Person mehrere hat.</p>`, { rows: 3 })],
          },
          {
            id: 'cd', label: 'cd)',
            prompt: '<p>Analysieren Sie die folgende Abfrage und beschreiben Sie das zu erwartende Ergebnis.</p>',
            figure: `<pre class="sql">${util.esc(query)}</pre>`,
            fields: [f.free('sql3', 'Ihre Beschreibung', 3, ul([
              `Ausgewählt werden alle Tickets mit dem Zustand <strong>„${state}“</strong>,`,
              `deren Erfassungsmonat mehr als <strong>${months} Monat${months > 1 ? 'e' : ''}</strong> zurückliegt.`,
              `Ausgegeben werden nur die Spalten ${cols.join(', ')},`,
              `sortiert nach dem Erfassungsdatum <strong>${order === 'ASC' ? 'aufsteigend (älteste zuerst)' : 'absteigend (neueste zuerst)'}</strong>.`,
            ]) + '<p>Hinweis: Die Bedingung vergleicht nur Monatszahlen. Über den Jahreswechsel funktioniert das nicht (z. B. Januar minus Oktober = −9). Besser wäre z. B. <code>DATEDIFF(MONTH, ErfassungDatum, TODAY()) &gt; …</code>.</p>')],
          },
        ],
      };
    },
  };

  AP1.registerSet({
    id: 'uebung-5',
    kind: 'exam',
    order: 20,
    title: 'Übungsprüfung 5',
    subtitle: 'Einrichten eines IT-gestützten Arbeitsplatzes · 4 Aufgaben · 100 Punkte',
    durationMin: 90,
    context(rng) { return { firma: rng.pick(FIRMEN) }; },
    intro(ctx) {
      return `<p>Sie machen Ihre Ausbildung bei der <strong>${ctx.firma.name}</strong>. Das Unternehmen ${ctx.firma.text}. Um konkurrenzfähig zu bleiben, soll der Support künftig rund um die Uhr erreichbar sein. Dafür werden Abläufe verbessert und neue Arbeitsplätze eingerichtet.</p>`;
    },
    tasks: [task1, task2, task3, task4],
  });
})();
