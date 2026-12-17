/*
 * AP1 – Übungsprüfung 6 (Einrichten eines IT-gestützten Arbeitsplatzes).
 * Eigenständige Übungsaufgaben zu typischen AP1-Themen; Szenario, Formulierungen,
 * Grafiken und Zahlenwerte werden bei jedem Durchgang neu erzeugt.
 */
(function () {
  'use strict';
  const { f, util, fig } = AP1;
  const { fmt, eur, round, esc } = util;
  const ul = (items) => '<ul>' + items.map((i) => `<li>${i}</li>`).join('') + '</ul>';
  const num = (n, d) => n.toLocaleString('de-DE', { minimumFractionDigits: d == null ? 0 : d, maximumFractionDigits: d == null ? 2 : d });

  const FIRMEN = [
    { name: 'Aurelia Versicherungs-AG', art: 'Versicherungsunternehmen' },
    { name: 'Brückfeld Finanzservice AG', art: 'Finanzdienstleister' },
    { name: 'Falkenried Assekuranz AG', art: 'Versicherungsunternehmen' },
  ];

  // ---------------------------------------------------------------- Aufgabe 1
  const DEV = ['Notebook', 'All-in-One-PC', 'Thin-Client', 'Desktop-PC'];
  // Punkte 1–4 je Kriterium, begründbar aus den Gerätedaten
  const CRIT = [
    ['Platzbedarf', [2, 3, 4, 1], 'Thin-Client ist am kleinsten, All-in-One hat alles im Monitor, das Notebook braucht ein Dock, der Desktop-PC ist am größten.'],
    ['Ergonomie', [2, 1, 4, 3], 'Thin-Client und Desktop werden mit einem ergonomischen, höhenverstellbaren externen Monitor betrieben. Das Notebook-Display ist klein, der All-in-One-Bildschirm lässt sich meist nur neigen, nicht in der Höhe verstellen.'],
    ['Performance', [3, 1, 2, 4], 'Desktop: schnellster Prozessor und meiste RAM. All-in-One: Einstiegsprozessor und nur 8 GB fest verlöteter RAM.'],
    ['Verfügbarkeit', [4, 2, 1, 3], 'Das Notebook funktioniert auch ohne Netz und Server, der Thin-Client fällt ohne Server komplett aus.'],
    ['Kosten für Wartung und Erweiterung', [2, 1, 4, 3], 'Thin-Clients werden zentral gewartet. All-in-One-Geräte lassen sich kaum aufrüsten.'],
    ['Preis', [1, 3, 4, 2], 'Reihenfolge nach Gesamtpreis inkl. nötigem Zubehör: Thin-Client am günstigsten, Notebook am teuersten.'],
  ];

  const task1 = {
    id: 't1',
    title: '1. Aufgabe – Arbeitsplatzrechner vergleichen',
    points: 26,
    build(rng, ctx) {
      let W;
      for (;;) {
        W = CRIT.map(() => rng.step(5, 30, 5));
        if (W.reduce((a, b) => a + b, 0) === 100) break;
      }
      // je Zeile 2 Werte verdecken (12 Felder)
      const hidden = CRIT.map(() => rng.sample([0, 1, 2, 3], 2));
      const tot = DEV.map((_, d) => round(CRIT.reduce((a, c, k) => a + c[1][d] * W[k] / 100, 0), 2));
      // Fehlende Werte und Summen werden direkt in der Tabelle eingetragen
      const cell = (k, d) => (hidden[k].includes(d) ? `<span data-slot="p${k}${d}"></span>` : CRIT[k][1][d]);
      const tbl = fig.table(['Kriterium', 'Gewichtung', ...DEV].map(fig.shy), CRIT.map((c, k) => [fig.shy(c[0]), W[k] + ' %', ...DEV.map((_, d) => cell(k, d))])
        .concat([[`<strong>${fig.shy('Summe gewichtete Punkte')}</strong>`, '100 %', ...DEV.map((_, d) => `<span data-slot="s${d}"></span>`)]]), 'data nwa');
      const specs = fig.table(['Modell', 'Ausstattung', 'Preis'], [
        ['Notebook mit Dockingstation', '14" WUXGA, Core Ultra 5 (Mobil), 16 GB RAM, 512 GB SSD, Webcam', eur(rng.step(1150, 1450, 10))],
        ['All-in-One-PC', '23,8" Full HD, Core i3, 8 GB RAM (verlötet), 256 GB SSD, WLAN', eur(rng.step(650, 780, 10))],
        ['Thin-Client', 'Kompaktgerät, stromsparender Vierkernprozessor, 8 GB RAM, Arbeit auf dem Terminalserver', eur(rng.step(260, 340, 5))],
        ['Desktop-PC', 'Core Ultra 7, 32 GB RAM, 1 TB SSD, Thunderbolt 4', eur(rng.step(780, 920, 10))],
        ['Zubehör', '24"-Monitor (höhenverstellbar), Tastatur und Maus', `${eur(rng.step(170, 210, 5))} / ${eur(rng.step(25, 45, 1))}`],
      ]);
      return {
        intro: `<p>Die ${ctx.f.name} ersetzt ihr Großraumbüro mit festen Plätzen durch flexible Arbeitsplätze (Desk-Sharing). Dafür werden vier Rechnermodelle verglichen.</p>${specs}`,
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: '<p>Nennen Sie für jedes Modell einen Vor- und einen Nachteil.</p>',
            fields: [f.free('vn', 'Ihre Antwort', 4, fig.table(['Modell', 'Vorteil', 'Nachteil'], [['Notebook', 'mobil, auch ohne Netz nutzbar', 'teuer, ergonomisch nur mit Dock'], ['All-in-One-PC', 'platzsparend, günstig', 'kaum wartbar und erweiterbar'], ['Thin-Client', 'günstig, zentral verwaltet', 'ohne Server keine Funktion'], ['Desktop-PC', 'leistungsstark, gut erweiterbar', 'Platzbedarf']]) + '<p>Je Modell 1 Punkt.</p>', { rows: 4 })],
          },
          {
            id: 'b', label: 'b)',
            prompt: '<p>Ergänzen Sie die Nutzwertanalyse. In jeder Zeile wird jeder Punktwert von 1 (schlechtestes) bis 4 (bestes Modell) genau einmal vergeben. Berechnen Sie dann die Summe der gewichteten Punkte (Punkte × Gewichtung) je Modell.</p>',
            figure: tbl,
            fields: [
              ...CRIT.flatMap((c, k) => hidden[k].sort().map((d) => f.num(`p${k}${d}`, `${c[0]} – ${DEV[d]}`, c[1][d], 1))),
              ...DEV.map((dv, d) => f.num('s' + d, `Summe gewichtete Punkte ${dv}`, tot[d], 1, { tol: 0.011 })),
            ],
            explanation: fig.table(['Kriterium', 'Gew.', ...DEV], CRIT.map((c, k) => [c[0], W[k] + ' %', ...DEV.map((_, d) => `${c[1][d]} → ${num(c[1][d] * W[k] / 100, 2)}`)]).concat([['<strong>Summe</strong>', '100 %', ...tot.map((t) => `<strong>${num(t, 2)}</strong>`)]])) + ul(CRIT.map((c) => `<strong>${c[0]}</strong>: ${c[2]}`)),
          },
          {
            id: 'c', label: 'c)',
            prompt: '<p>Entscheiden Sie sich unter Berücksichtigung des geplanten Desk-Sharings für ein Modell und begründen Sie Ihre Wahl.</p>',
            fields: [f.free('ent', 'Entscheidung mit Begründung', 4, `<p>Mehrere Lösungen sind mit passender Begründung richtig, z. B.:</p>${ul([`<strong>${DEV[tot.indexOf(Math.max(...tot))]}</strong>: höchster Nutzwert (${num(Math.max(...tot), 2)}).`, '<strong>Thin-Client</strong>: Die Arbeitsumgebung liegt auf dem Server. Jeder Mitarbeitende findet an jedem freien Platz seinen gewohnten Desktop vor, ideal für Desk-Sharing.', '<strong>Notebook</strong>: Die Mitarbeitenden nehmen ihr Gerät mit und docken an jedem Platz an.'])}`, { rows: 3 })],
          },
          {
            id: 'd', label: 'd)',
            prompt: '<p>Nennen und begründen Sie ein weiteres sinnvolles Kriterium für die Nutzwertanalyse.</p>',
            fields: [f.free('krit', 'Ihre Antwort', 2, ul(['Energieverbrauch: senkt Kosten und CO₂-Ausstoß', 'Lautstärke: wichtig im offenen Büro', 'Sicherheit: z. B. keine lokal gespeicherten Daten', 'Eignung für flexible Arbeitsplätze', 'Garantie und Service']), { rows: 2 })],
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 2
  const COND = [
    ['frei Haus', 0],
    ['frachtfrei', 1],
    ['ab Werk', 2],
  ];

  const task2 = {
    id: 't2',
    title: '2. Aufgabe – Beschaffung und Leasing',
    points: 25,
    build(rng) {
      const qty = rng.step(500, 4000, 100);
      const r1 = rng.step(30, 60, 5), fr = rng.step(80, 150, 10), r2 = rng.step(40, 70, 5);
      const conds = rng.shuffle(COND);
      const names = ['Notebook-Discount', 'ProBook Handel', 'TechDirect'];
      const list = [rng.step(850, 950, 1) + rng.int(0, 99) / 100, rng.step(870, 960, 1) + rng.int(0, 99) / 100, rng.step(1000, 1150, 1)];
      const rab = [0, 0, rng.pick([10, 15, 20])];
      const sko = [0, 0, rng.pick([2, 3])];
      const C = (x) => Math.round(x * 100);
      const V = names.map((n, i) => {
        const L = C(list[i]);
        const R = Math.round(L * rab[i] / 100);
        const Z = L - R;
        const S = Math.round(Z * sko[i] / 100);
        const B = Z - S;
        const bk = conds[i][1] === 0 ? 0 : conds[i][1] === 1 ? r2 : r1 + fr + r2; // Cent pro Stück (EUR je 100 Stück)
        return { n, L, R, Z, S, B, bk, BP: B + bk, cond: conds[i][0] };
      });
      const e = (c) => eur(c / 100);
      const kauf = rng.step(200000, 400000, 10000);
      const rate = rng.step(4000, 8000, 250);
      const mon = rng.pick([36, 48, 60]);
      const leas = rate * mon;

      return {
        intro: `<p>Für die Mitarbeitenden sollen <strong>${fmt(qty)} Notebooks</strong> beschafft werden.</p>`,
        parts: [
          {
            id: 'aa', label: 'aa)',
            prompt: `<p>Drei Angebote liegen vor:</p>${fig.table(['', ...names], [
              ['Listeneinkaufspreis je Stück', ...V.map((v) => e(v.L))],
              ['Lieferantenrabatt', ...rab.map((r) => r + ' %')],
              ['Lieferantenskonto', ...sko.map((s) => s + ' %')],
              ['Lieferbedingung', ...V.map((v) => v.cond)],
            ])}
              <p>Für den Transport berechnet die Spedition: Rollgeld zur Verladestation ${r1} EUR, Fracht ${fr} EUR und Rollgeld ab Entladestation ${r2} EUR, jeweils <strong>pro 100 Stück</strong>.</p>
              ${fig.table(['Lieferbedingung', 'Wer trägt die Transportkosten?'], [['frei Haus', 'alles der Verkäufer'], ['frachtfrei', 'Rollgeld bis Verladestation und Fracht: Verkäufer · Rollgeld ab Entladestation: Käufer'], ['ab Werk', 'alles der Käufer']])}
              <p>Ermitteln Sie die Bezugspreise je Notebook. Tragen Sie die Beträge in EUR in das Kalkulationsschema ein.</p>`,
            // Kalkulationsschema: offene Werte werden direkt in der Tabelle eingetragen
            figure: fig.table(['Kalkulation je Stück', ...names], [
              ['Listeneinkaufspreis', ...V.map((v) => e(v.L))],
              ['− Lieferantenrabatt', ...V.map((v, i) => (i === 2 ? '<span data-slot="r3"></span>' : e(v.R)))],
              ['= Zieleinkaufspreis', ...V.map((v, i) => (i === 2 ? '<span data-slot="z3"></span>' : e(v.Z)))],
              ['− Lieferantenskonto', ...V.map((v, i) => (i === 2 ? '<span data-slot="s3"></span>' : e(v.S)))],
              ['= Bareinkaufspreis', ...V.map((v, i) => (i === 2 ? '<span data-slot="b3"></span>' : e(v.B)))],
              ['+ Bezugskosten', ...V.map((v, i) => `<span data-slot="bk${i}"></span>`)],
              ['= <strong>Bezugspreis</strong>', ...V.map((v, i) => `<span data-slot="bp${i}"></span>`)],
            ], 'data nwa'),
            fields: [
              f.num('r3', `${names[2]}: Lieferantenrabatt`, V[2].R / 100, 1, { unit: 'EUR', tol: 0.01 }),
              f.num('z3', `${names[2]}: Zieleinkaufspreis`, V[2].Z / 100, 1, { unit: 'EUR', tol: 0.01 }),
              f.num('s3', `${names[2]}: Lieferantenskonto`, V[2].S / 100, 1, { unit: 'EUR', tol: 0.01 }),
              f.num('b3', `${names[2]}: Bareinkaufspreis`, V[2].B / 100, 1, { unit: 'EUR', tol: 0.01 }),
              ...V.flatMap((v, i) => [
                f.num('bk' + i, `${v.n}: Bezugskosten je Stück`, v.bk / 100, 1, { unit: 'EUR', tol: 0.005 }),
                f.num('bp' + i, `${v.n}: Bezugspreis`, v.BP / 100, 1, { unit: 'EUR', tol: 0.01 }),
              ]),
            ],
            explanation: fig.table(['', ...names], [
              ['Listeneinkaufspreis', ...V.map((v) => e(v.L))], ['− Rabatt', ...V.map((v) => e(v.R))], ['= Zieleinkaufspreis', ...V.map((v) => e(v.Z))],
              ['− Skonto', ...V.map((v) => e(v.S))], ['= Bareinkaufspreis', ...V.map((v) => e(v.B))], ['+ Bezugskosten', ...V.map((v) => `${e(v.bk)} (${v.cond})`)],
              ['= <strong>Bezugspreis</strong>', ...V.map((v) => `<strong>${e(v.BP)}</strong>`)],
            ]) + `<p>Bezugskosten je Stück = Kosten pro 100 Stück ÷ 100. Frachtfrei: nur Rollgeld ab Entladestation (${r2} EUR ÷ 100). Ab Werk: ${r1} + ${fr} + ${r2} = ${r1 + fr + r2} EUR ÷ 100.</p>`,
          },
          {
            id: 'ab', label: 'ab)',
            prompt: '<p>Bestellt wurde trotzdem bei einem Lieferanten mit höherem Bezugspreis. Nennen Sie drei mögliche Gründe.</p>',
            fields: [f.free('gr', 'Ihre Antwort', 3, ul(['Höhere Zuverlässigkeit bzw. Liefertreue', 'Kürzere Lieferzeit', 'Besserer Service und Kulanz', 'Bessere Qualität, niedrige Reklamationsquote', 'Bestehende gute Geschäftsbeziehung', 'Längeres Zahlungsziel']), { rows: 3 })],
          },
          {
            id: 'ba', label: 'ba)',
            prompt: `<p>Ein weiterer Anbieter bietet die Notebooks für <strong>${eur(kauf)}</strong> an oder alternativ einen Leasingvertrag über ${mon} Monate mit <strong>${eur(rate)} pro Monat</strong> und Kaufoption. Beschreiben Sie das Grundprinzip des Leasings mit den Eigentums- und Besitzverhältnissen.</p>`,
            fields: [f.free('leas', 'Ihre Antwort', 4, '<p>Leasing ist ein zeitlich begrenztes, vertraglich vereinbartes <strong>Nutzungsrecht</strong> an einem Wirtschaftsgut gegen regelmäßige Raten. <strong>Eigentümer</strong> bleibt der Leasinggeber, <strong>Besitzer</strong> (tatsächliche Verfügungsgewalt) ist der Leasingnehmer.</p>', { rows: 3 })],
          },
          {
            id: 'bb', label: 'bb)',
            prompt: '<p>Vergleichen Sie den Kaufpreis mit den Gesamtkosten des Leasings.</p>',
            fields: [
              f.num('lg', 'Gesamtkosten Leasing', leas, 1.5, { unit: 'EUR' }),
              f.num('diff', 'Leasing ist teurer um', leas - kauf, 1.5, { unit: 'EUR' }),
            ],
            explanation: `<p>${eur(rate)} × ${mon} = ${eur(leas)}. ${eur(leas)} − ${eur(kauf)} = <strong>${eur(leas - kauf)}</strong>${leas < kauf ? ' (negativ: Leasing wäre günstiger)' : ''}.</p>`,
          },
          {
            id: 'bc', label: 'bc)',
            prompt: '<p>Nennen Sie drei Vorteile eines Leasingvertrags.</p>',
            fields: [f.free('vort', 'Ihre Antwort', 3, ul(['Schont die Liquidität, kein hoher Betrag auf einmal', 'Eigenkapital und Kreditrahmen bleiben frei', 'Feste Raten erleichtern die Planung', 'Leichter Austausch gegen neue Technik', 'Raten sind steuerlich als Betriebsausgaben absetzbar', 'Keine Sicherheiten nötig']), { rows: 3 })],
          },
          {
            id: 'bd', label: 'bd)',
            prompt: '<p>Erläutern Sie den Begriff „Kaufoption“.</p>',
            fields: [f.free('ko', 'Ihre Antwort', 2, '<p>Der Leasingnehmer hat nach Ablauf des Vertrags das <strong>Recht (keine Pflicht)</strong>, den Gegenstand zu einem vorher festgelegten Restwert zu kaufen.</p>', { rows: 2 })],
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 3
  const TOOLS = ['Firewall', 'Virenschutz (z. B. Defender)', 'Benutzer- und Rechteverwaltung', 'Datensicherung', 'Datenträgerverschlüsselung (z. B. BitLocker)', 'Bildbearbeitung', 'Taschenrechner', 'Medienwiedergabe'];

  const task3 = {
    id: 't3',
    title: '3. Aufgabe – Betriebssystem härten',
    points: 24,
    build(rng) {
      const layers = ['Anwendungssoftware', 'Firmware (UEFI/BIOS)', 'Hardware', 'Benutzer'];
      const tOpts = rng.shuffle(TOOLS);
      const tOk = TOOLS.slice(0, 5).map((t) => tOpts.indexOf(t));
      return {
        intro: '<p>Die Sicherheit der Arbeitsplatzrechner soll auf Ebene des Betriebssystems verbessert werden.</p>',
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: '<p>Im Schalenmodell eines PCs liegt das Betriebssystem zwischen zwei anderen Schichten. Benennen Sie je eine Schicht direkt darüber und darunter und beschreiben Sie ihre Funktion.</p>',
            fields: [
              f.select('ob', 'Schicht oberhalb des Betriebssystems', layers, 0, 1),
              f.select('un', 'Schicht unterhalb des Betriebssystems', layers, 1, 1),
              f.free('fkt', 'Funktion der beiden Schichten', 2, '<p><strong>Anwendung</strong>: erfüllt die Aufgaben des Benutzers, z. B. Textverarbeitung. <strong>Firmware (UEFI/BIOS)</strong>: initialisiert die Hardware beim Start und stellt eine einheitliche Schnittstelle zwischen Hardware und Betriebssystem bereit. (Auch „Hardware: verarbeitet und speichert Daten“ wird akzeptiert.)</p>', { rows: 2 }),
            ],
          },
          {
            id: 'ba', label: 'ba)',
            prompt: `<p>Das BSI hat Empfehlungen zur Absicherung von Windows-Systemen veröffentlicht und stellt sie als importierbare Gruppenrichtlinien bereit.</p><p>Nennen Sie zwei allgemeine Aufgaben des BSI.</p>`,
            fields: [f.free('bsi', 'Ihre Antwort', 2, ul(['Anlaufstelle für Unternehmen und Bürger in Fragen der IT-Sicherheit', 'Standards erarbeiten (z. B. IT-Grundschutz)', 'Schutz der IT-Systeme des Bundes', 'Warnungen vor Sicherheitslücken herausgeben', 'Zertifizierung von IT-Produkten']), { rows: 2 })],
          },
          {
            id: 'bb', label: 'bb)',
            prompt: '<p>Erklären Sie den Begriff „Härtung“ eines Betriebssystems.</p>',
            fields: [f.free('haert', 'Ihre Antwort', 2, '<p>Die <strong>Angriffsfläche wird verkleinert</strong>, indem alles Unnötige entfernt oder abgeschaltet und alles Nötige möglichst sicher konfiguriert wird.</p>', { rows: 2 })],
          },
          {
            id: 'bc', label: 'bc)',
            prompt: '<p>Nennen Sie zwei Beispiele für Härtungsmaßnahmen.</p>',
            fields: [f.free('bsp', 'Ihre Antwort', 2, ul(['Nicht benötigte Dienste und Programme deaktivieren bzw. deinstallieren', 'Nicht benötigte Ports schließen', 'Nicht benötigte Benutzerkonten löschen, Standardkonten umbenennen', 'Rechte auf das Minimum beschränken', 'Verschlüsselung aktivieren', 'Updates zeitnah einspielen']), { rows: 2 })],
          },
          {
            id: 'bd', label: 'bd)',
            prompt: '<p>Welche Bordmittel eines Betriebssystems erhöhen die IT-Sicherheit?</p>',
            fields: [f.multi('tools', 'Sicherheitsrelevante Bordmittel', tOpts, tOk, 2)],
          },
          {
            id: 'be', label: 'be)',
            prompt: '<p>Beschreiben Sie, wozu Gruppenrichtlinien auf Arbeitsplatzrechnern eingesetzt werden.</p>',
            fields: [f.free('gpo', 'Ihre Antwort', 4, '<p>Mit Gruppenrichtlinien (GPO) legen Administratoren <strong>zentral</strong> Einstellungen für viele Computer und Benutzer fest. Die Einstellungen werden auf den Rechnern erzwungen und können von den Anwendern nicht geändert werden. Beispiele: Passwortrichtlinien, Bildschirmsperre, Sperre von USB-Speichern oder der Systemsteuerung, Softwareinstallation, Firewall-Einstellungen.</p>', { rows: 3 })],
          },
          {
            id: 'ca', label: 'ca)',
            prompt: '<p>Das BSI empfiehlt auch eine Protokollierung (Logging) der Aktivitäten. Beschreiben Sie, wie sie die IT-Sicherheit erhöht.</p>',
            fields: [f.free('log', 'Ihre Antwort', 4, '<p>Ereignisse wie Anmeldungen, fehlgeschlagene Zugriffe und Änderungen werden mit <strong>Zeitpunkt und Benutzer</strong> aufgezeichnet. So lassen sich Fehler und Angriffe <strong>erkennen</strong> (auch automatisch mit Alarm), im Nachhinein <strong>nachvollziehen</strong> und Verantwortliche ermitteln. Das wirkt auch abschreckend.</p>', { rows: 3 })],
          },
          {
            id: 'cb', label: 'cb)',
            prompt: '<p>Beschreiben Sie die besonderen Datenschutzanforderungen an die Protokollierung.</p>',
            fields: [f.free('ds', 'Ihre Antwort', 4, '<p>Protokolle enthalten personenbezogene Daten. Deshalb gilt: <strong>Datensparsamkeit</strong> (nur Nötiges protokollieren), <strong>Zweckbindung</strong> (keine heimliche Leistungs- oder Verhaltenskontrolle), <strong>begrenzte Speicherdauer</strong> mit Löschfristen, <strong>Zugriff nur für Berechtigte</strong>, Information der Beschäftigten und Beteiligung des Betriebsrats.</p>', { rows: 3 })],
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 4
  const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

  const task4 = {
    id: 't4',
    title: '4. Aufgabe – Chatbot, Klassenmodell und SQL',
    points: 25,
    build(rng, ctx) {
      const all = ['Neupreis', 'Baujahr', 'Schadenshöhe', 'Hersteller', 'Typschlüssel', 'Laufleistung', 'Wohnfläche', 'Lagebewertung'];
      const aOpts = rng.shuffle(all);
      const ids = (arr) => arr.map((a) => aOpts.indexOf(a));
      const where = ['in der Oberklasse Versicherungsobjekt', 'nur in KFZ', 'nur in Immobilie', 'in beiden Unterklassen, nicht in der Oberklasse'];

      const agg = rng.pick([['AVG', 'durchschnittliche'], ['MAX', 'höchste'], ['MIN', 'niedrigste'], ['SUM', 'gesamte']]);
      const m = rng.int(1, 12), y = rng.pick([2023, 2024, 2025]);
      const lim = rng.step(50000, 250000, 10000);
      const garage = rng.chance(0.5);
      const typ = rng.pick([null, 'SUV', 'Cabriolet', 'Limousine']);
      // Reihenfolge der Methoden-Fragen mischen, damit die Antworten nicht immer an denselben Listenplätzen liegen
      const whereQs = rng.shuffle([
        f.select('aus', 'Wohin gehört auszahlen()?', where, 0, 1),
        f.select('get', 'Wohin gehört getLagebewertung()?', where, 2, 0.5),
        f.select('rw', 'Wohin gehört restwertBerechnen()?', where, 3, 1),
      ]);

      return {
        intro: `<p>Die ${ctx.f.name} will Schadensfälle künftig schnell online regulieren lassen. Dafür soll ein KI-gestützter Chatbot eingesetzt werden.</p>`,
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: '<p>Nennen Sie je ein Argument für die vier Felder.</p>',
            fields: [
              f.free('wv', 'Wirtschaftlich – Vorteil', 1, '<p>24/7 erreichbar, viele Anfragen gleichzeitig, entlastet die Sachbearbeitung, geringere laufende Kosten.</p>', { rows: 1 }),
              f.free('wn', 'Wirtschaftlich – Nachteil', 1, '<p>Hohe Einführungskosten, aufwendige Anbindung an bestehende Systeme, Datenschutzanforderungen.</p>', { rows: 1 }),
              f.free('sv', 'Sozial – Vorteil', 1, '<p>Keine Warteschleife, einfache Bedienung, nimmt Hemmungen bei der Kontaktaufnahme.</p>', { rows: 1 }),
              f.free('sn', 'Sozial – Nachteil', 1, '<p>Nicht alle vertrauen Chatbots, Missverständnisse, fehlende Empathie bei belastenden Schadensfällen, ungeeignet für komplexe Fälle.</p>', { rows: 1 }),
            ],
          },
          {
            id: 'ba', label: 'ba)',
            prompt: '<p>Beschreiben Sie zwei Unterschiede zwischen Lastenheft und Pflichtenheft.</p>',
            fields: [f.free('lp', 'Ihre Antwort', 4, ul(['<strong>Ersteller</strong>: Das Lastenheft schreibt der Auftraggeber, das Pflichtenheft der Auftragnehmer.', '<strong>Inhalt</strong>: Lastenheft = <em>was</em> und <em>wofür</em> (Anforderungen). Pflichtenheft = <em>wie</em> und <em>womit</em> (Umsetzung).', '<strong>Reihenfolge und Verbindlichkeit</strong>: Das Pflichtenheft baut auf dem Lastenheft auf und ist nach Freigabe verbindliche Leistungsbeschreibung des Auftragnehmers.']), { rows: 3 })],
          },
          {
            id: 'bb', label: 'bb)',
            prompt: '<p>Nennen Sie neben der Ausgangssituation zwei weitere Inhalte eines Lastenhefts.</p>',
            fields: [f.free('inh', 'Ihre Antwort', 2, ul(['Funktionale Anforderungen', 'Nicht-funktionale Anforderungen (Qualität, Sicherheit)', 'Rahmenbedingungen', 'Schnittstellen', 'Zeitrahmen', 'Budget', 'Abnahmekriterien']), { rows: 2 })],
          },
          {
            id: 'c', label: 'c)',
            prompt: `<p>Für die Schadensregulierung wird ein UML-Klassendiagramm entworfen.</p>
              ${fig.table(['Klasse', 'Attribute', 'Methoden'], [['KFZ', 'Hersteller, Typschlüssel, Neupreis, Baujahr, Laufleistung, Schadenshöhe', 'restwertBerechnen(), auszahlen()'], ['Immobilie', 'Neupreis, Baujahr, Wohnfläche, Lagebewertung, Schadenshöhe', 'restwertBerechnen(), getLagebewertung(), auszahlen()']])}
              <p>Erstellen Sie eine Klassenhierarchie mit der gemeinsamen Oberklasse <strong>Versicherungsobjekt</strong>. Der Restwert wird bei KFZ und Immobilie unterschiedlich berechnet.</p>`,
            fields: [
              f.select('rel', 'Beziehung zwischen Unterklassen und Oberklasse', ['Generalisierung (Vererbung)', 'Komposition', 'Assoziation', 'Abhängigkeit'], 0, 1),
              f.multi('sup', 'Welche Attribute gehören in die Oberklasse?', aOpts, ids(['Neupreis', 'Baujahr', 'Schadenshöhe']), 2),
              f.multi('kfz', 'Welche Attribute bleiben nur in KFZ?', aOpts, ids(['Hersteller', 'Typschlüssel', 'Laufleistung']), 1.5),
              f.multi('imm', 'Welche Attribute bleiben nur in Immobilie?', aOpts, ids(['Wohnfläche', 'Lagebewertung']), 1),
              ...whereQs,
            ],
            explanation: '<p>Gemeinsame Attribute und die gleich funktionierende Methode auszahlen() kommen in die Oberklasse. KFZ und Immobilie erben davon (Pfeil mit hohler Spitze zur Oberklasse). restwertBerechnen() wird unterschiedlich umgesetzt und steht deshalb in den Unterklassen. Zulässig ist auch eine abstrakte Methode in der Oberklasse, die in den Unterklassen überschrieben wird (Polymorphie).</p>',
          },
          {
            id: 'da', label: 'da)',
            prompt: `<p>Ein Ausschnitt der Datenbank:</p>${fig.table(['Tabelle', 'Attribute'], [['Versicherungsnehmer', '<u>VNID</u>, Name, Vorname, Geburtsdatum, Strasse, PLZ, Ort, Telefon, EMail'], ['KFZ_Versicherung', '<u>VID</u>, km_Leistung, Versicherung_Summe, Garage (BOOLEAN), Vertragsbeginn (DATE), VNID#'], ['Fahrzeug', '<u>Kennzeichen</u>, Leistung_KW, Hubraum, Neuwert, Baujahr, Rahmennummer, Fahrzeugtyp, Hersteller, VID#']])}<p>Ermitteln Sie die <strong>${agg[1]}</strong> Versicherungssumme über alle KFZ-Versicherungsverträge.</p>`,
            fields: [f.free('q1', 'SQL-Abfrage', 3, `<pre class="sql">SELECT ${agg[0]}(Versicherung_Summe)\nFROM KFZ_Versicherung;</pre>`, { rows: 2 })],
          },
          {
            id: 'db', label: 'db)',
            prompt: `<p>Ermitteln Sie die VID aller Verträge, die im <strong>${MONATE[m - 1]} ${y}</strong> abgeschlossen wurden, deren Versicherungssumme <strong>über ${eur(lim)}</strong> liegt und deren Fahrzeug <strong>${garage ? 'in einer Garage' : 'nicht in einer Garage'}</strong> steht.${typ ? ` Zusätzlich sollen nur Fahrzeuge vom Typ <strong>${typ}</strong> berücksichtigt werden.` : ''}</p>`,
            fields: [f.free('q2', 'SQL-Abfrage', 4, `<pre class="sql">SELECT ${typ ? 'k.VID' : 'VID'}\nFROM KFZ_Versicherung${typ ? ' k\nJOIN Fahrzeug f ON f.VID = k.VID' : ''}\nWHERE YEAR(Vertragsbeginn) = ${y}\n  AND MONTH(Vertragsbeginn) = ${m}\n  AND Versicherung_Summe > ${lim}\n  AND Garage = ${garage ? 'TRUE' : 'FALSE'}${typ ? `\n  AND f.Fahrzeugtyp = '${typ}'` : ''};</pre><p>Auch richtig: <code>Vertragsbeginn BETWEEN '${y}-${String(m).padStart(2, '0')}-01' AND '${y}-${String(m).padStart(2, '0')}-${new Date(y, m, 0).getDate()}'</code>.${typ ? ' Der Fahrzeugtyp steht in einer anderen Tabelle, deshalb ist ein JOIN nötig.' : ''}</p>`, { rows: 4 })],
          },
        ],
      };
    },
  };

  AP1.registerSet({
    id: 'uebung-6',
    kind: 'exam',
    order: 25,
    title: 'Übungsprüfung 6',
    subtitle: 'Einrichten eines IT-gestützten Arbeitsplatzes · 4 Aufgaben · 100 Punkte',
    durationMin: 90,
    context(rng) { return { f: rng.pick(FIRMEN) }; },
    intro(ctx) {
      return `<p>Sie arbeiten bei der <strong>${esc(ctx.f.name)}</strong>, einem ${ctx.f.art}. Die Arbeitsplätze werden neu strukturiert, mit besonderem Augenmerk auf Datensicherheit und Datenschutz.</p>`;
    },
    tasks: [task1, task2, task3, task4],
  });
})();
