/*
 * AP1 – Übungsprüfung 9 (Einrichten eines IT-gestützten Arbeitsplatzes).
 * Eigenständige Übungsaufgaben zu typischen AP1-Themen; Szenario, Formulierungen,
 * Grafiken und Zahlenwerte werden bei jedem Durchgang neu erzeugt.
 */
(function () {
  'use strict';
  const { f, util, fig, pm } = AP1;
  const { fmt, eur, round, esc } = util;
  const ul = (items) => '<ul>' + items.map((i) => `<li>${i}</li>`).join('') + '</ul>';
  const num = (n, d) => n.toLocaleString('de-DE', { maximumFractionDigits: d == null ? 2 : d });

  const KUNDEN = [
    { name: 'Physiotherapie Lindenhof', art: 'Physiotherapiepraxis', daten: 'Patientendaten' },
    { name: 'Tierarztpraxis am Stadtpark', art: 'Tierarztpraxis', daten: 'Kunden- und Behandlungsdaten' },
    { name: 'Steuerkanzlei Albrecht & Partner', art: 'Steuerkanzlei', daten: 'Mandantendaten' },
  ];

  // ---------------------------------------------------------------- Aufgabe 1
  const SMART = {
    M: ['messbar', 'measurable'],
    A: ['attraktiv', 'akzeptiert', 'akzeptabel', 'achievable', 'attainable', 'agreed', 'angemessen', 'erreichbar', 'ausführbar', 'aktiv beeinflussbar', 'abgestimmt'],
    R: ['realistisch', 'realistic', 'relevant', 'realisierbar'],
    T: ['terminiert', 'time-bound', 'time bound', 'timebound', 'timed', 'zeitgebunden', 'terminierbar', 'zeitlich gebunden', 'zeitlich terminiert'],
  };
  const NAMES = { A: 'Ist-Analyse', B: 'Soll-Konzept', C: 'Server beschaffen', D: 'Netzwerkverkabelung verlegen', E: 'Daten sichern', F: 'Netzwerk dokumentieren', G: 'Server installieren', H: 'Alte Technik abbauen', I: 'Clients einrichten', J: 'Funktionstest', K: 'Übergabe und Einweisung' };

  const task1 = {
    id: 't1',
    title: '1. Aufgabe – Umzugsprojekt planen',
    points: 25,
    build(rng, ctx) {
      let nodes, r;
      for (let i = 0; i < 500; i++) {
        const d = { A: rng.int(1, 3), B: rng.int(2, 6), C: rng.int(2, 5), D: rng.int(4, 10), E: rng.int(1, 4), F: rng.int(2, 8), G: rng.int(2, 6), H: rng.int(1, 3), I: rng.int(2, 5), J: rng.int(1, 3), K: rng.int(1, 3) };
        const pred = { A: [], B: ['A'], C: ['B'], D: ['B'], E: ['B'], F: ['B'], G: ['C', 'D'], H: ['E'], I: ['G', 'H'], J: ['I'], K: ['F', 'J'] };
        nodes = Object.keys(d).map((k) => ({ id: k, name: NAMES[k], dur: d[k], pred: pred[k] }));
        r = pm.netzplan(nodes);
        const nonCrit = nodes.filter((n) => r.byId[n.id].gp > 0);
        if (nonCrit.length >= 3 && nonCrit.some((n) => r.byId[n.id].gp >= 3)) break;
      }
      const V = r.byId;
      const given = (id, c) => (['A', 'B'].includes(id) || (['C', 'D', 'E', 'F'].includes(id) && (c === 'faz' || c === 'fez')) ? V[id][c] : '?');
      const ids = nodes.map((n) => n.id);
      const later = ['G', 'H', 'I', 'J', 'K'];
      const mid = ['C', 'D', 'E', 'F'];

      const cand = nodes.filter((n) => V[n.id].gp > 0);
      const x = rng.pick(cand);
      const delay = rng.chance(0.5) ? rng.int(1, V[x.id].gp) : V[x.id].gp + rng.int(1, 3);
      const ext = Math.max(0, delay - V[x.id].gp);
      const effOpts = ['Keine Auswirkung, die Verzögerung wird durch den Puffer aufgefangen', 'Das Projektende verschiebt sich'];

      return {
        intro: `<p>Die ${ctx.k.name} zieht in neue Räume. Ihr Systemhaus plant und setzt den Umzug der IT um.</p>`,
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: '<p>Der Umzug wird als Projekt durchgeführt. Nennen Sie vier Merkmale eines Projekts.</p>',
            fields: [f.free('merk', 'Ihre Antwort', 4, ul(['Einmaligkeit (kein Routinevorgang)', 'Klar definiertes Ziel', 'Zeitlich begrenzt (fester Anfang und fester Endtermin)', 'Begrenzte Ressourcen (Budget, Personal, Sachmittel)', 'Neuartigkeit, Komplexität, Risiko', 'Eigene Projektorganisation, oft fachübergreifend']) + '<p>Je Merkmal 1 Punkt.</p>')],
          },
          {
            id: 'b', label: 'b)',
            prompt: '<p>Die Projektziele sollen nach der SMART-Regel formuliert werden. „S“ steht für <em>spezifisch</em>. Wofür stehen die übrigen Buchstaben? Antworten auf Deutsch oder Englisch sind möglich.</p>',
            fields: ['M', 'A', 'R', 'T'].map((L) => f.text(L, L, 1, { accept: SMART[L], display: SMART[L].slice(0, 2).join(' / '), example: SMART[L][0] })),
          },
          {
            id: 'c', label: 'c)',
            prompt: '<p>Für das Projekt wird ein Netzplan erstellt (Angaben in Stunden). Ein Kollege hat bereits einige Werte eingetragen. Ermitteln Sie die mit „?“ markierten Werte.</p>',
            figure: pm.netzplanTable(nodes, given, 'h'),
            fields: [
              ...later.flatMap((id) => [f.num('faz' + id, `${id}: FAZ`, V[id].faz, 0.5), f.num('saz' + id, `${id}: SAZ`, V[id].saz, 0.5)]),
              ...mid.concat(later).flatMap((id) => [f.num('gp' + id, `${id}: GP`, V[id].gp, 0.5), f.num('fp' + id, `${id}: FP`, V[id].fp, 0.5)]),
            ],
            explanation: pm.netzplanTable(nodes, (id, c) => V[id][c], 'h') + `<p>Vorwärtsrechnung: FAZ = größter FEZ der Vorgänger. Rückwärtsrechnung ab dem Projektende (${V.K.fez} h): SEZ = kleinster SAZ der Nachfolger. FEZ = FAZ + Dauer, SAZ = SEZ − Dauer.</p>`,
          },
          {
            id: 'd', label: 'd)',
            prompt: '<p>Welche Vorgänge liegen auf dem kritischen Pfad?</p>',
            fields: [f.multi('krit', 'Vorgänge des kritischen Pfads', ids, ids.map((id, i) => (r.critical.includes(id) ? i : -1)).filter((i) => i >= 0), 1)],
            explanation: `<p>Kritisch sind alle Vorgänge mit Gesamtpuffer 0: <strong>${r.critical.join(' → ')}</strong>.</p>`,
          },
          {
            id: 'e', label: 'e)',
            prompt: `<p>Vorgang ${x.id} („${x.name}“) verzögert sich um <strong>${delay} Stunde${delay > 1 ? 'n' : ''}</strong>. Welche Auswirkung hat das auf das Projektende?</p>`,
            fields: [
              f.select('eff', 'Auswirkung', effOpts, ext > 0 ? 1 : 0, 1),
              f.num('ext', 'Um wie viele Stunden verschiebt sich das Projektende?', ext, 1, { unit: 'h' }),
            ],
            explanation: `<p>Vorgang ${x.id} hat einen Gesamtpuffer von ${V[x.id].gp} h. ${ext > 0 ? `Die Verzögerung ist ${ext} h größer als der Puffer, deshalb verschiebt sich das Projektende um <strong>${ext} h</strong> auf ${r.end + ext} h.` : 'Die Verzögerung liegt innerhalb des Puffers, das Projektende bleibt unverändert.'}${delay > V[x.id].fp ? ` Der freie Puffer (${V[x.id].fp} h) wird überschritten, deshalb verschieben sich nachfolgende Vorgänge.` : ''}</p>`,
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 2
  function scriptLines(letter, thr, err) {
    return [
      err.L1 ? `$Drive = Get-Volume -DriveLetter ${err.L1}` : `$Drive = Get-Volume -DriveLetter ${letter}`,
      err.L2 === 'mul' ? '$Prozent = ($Drive.SizeRemaining / $Drive.Size) * 1000'
        : err.L2 === 'swap' ? '$Prozent = ($Drive.Size / $Drive.SizeRemaining) * 100'
          : '$Prozent = ($Drive.SizeRemaining / $Drive.Size) * 100',
      err.L3 ? `if ($Prozent -gt ${thr})` : `if ($Prozent -lt ${thr})`,
      `{ Write-Host "Es sind weniger als ${thr} % Speicherplatz frei." }`,
      'else',
      '{ Write-Host "Es ist genügend Speicherplatz verfügbar." }',
    ];
  }

  const task2 = {
    id: 't2',
    title: '2. Aufgabe – Energiebilanz und Skript',
    points: 25,
    build(rng) {
      let effA, effB, P, h, days, ct, pA, pB, cA, cB, diff, saving, months;
      for (let i = 0; i < 500; i++) {
        effA = rng.int(40, 65); effB = rng.int(80, 92); P = rng.step(40, 120, 5);
        h = rng.pick([8, 9, 10]); days = rng.pick([20, 21, 22]); ct = rng.pick([28, 30, 32, 35, 38]);
        pA = round(P / (effA / 100), 2); pB = round(P / (effB / 100), 2);
        cA = round((pA * h * days / 1000) * ct / 100, 2); cB = round((pB * h * days / 1000) * ct / 100, 2);
        diff = rng.step(60, 150, 10);
        saving = round(cA - cB, 2);
        months = Math.ceil(diff / saving - 1e-9);
        if (saving > 0.5 && months >= 6 && months <= 90) break;
      }

      // d) Mehrfachsteckdose
      const nPc = rng.int(2, 4), wPc = rng.step(120, 250, 10), printer = rng.step(300, 800, 50);
      const extra = rng.sample([['Kaffeemaschine', rng.step(800, 1400, 100)], ['Wasserkocher', rng.step(1800, 2200, 100)], ['Heizlüfter', rng.step(1500, 2000, 100)], ['Monitor', rng.step(30, 60, 5)], ['Schreibtischlampe', rng.step(10, 40, 5)]], 2);
      const sum = nPc * wPc + printer + extra[0][1] + extra[1][1];
      const ok = sum <= 3680;

      // e) Skript
      const letter = rng.pick(['D', 'E', 'X', 'Z']);
      const thr = rng.pick([10, 15, 20, 25]);
      const lines = rng.sample([1, 2, 3], 2).sort();
      const err = {};
      if (lines.includes(1)) err.L1 = rng.pick(['C', 'D', 'E', 'X', 'Z'].filter((l) => l !== letter));
      if (lines.includes(2)) err.L2 = rng.pick(['mul', 'swap']);
      if (lines.includes(3)) err.L3 = true;
      const bad = scriptLines(letter, thr, err), good = scriptLines(letter, thr, {});
      const norm = (s) => String(s).toLowerCase().replace(/\s+/g, '').replace(/[„“”]/g, '"');
      const checks = {
        1: (s) => norm(s).includes('get-volume-driveletter' + letter.toLowerCase()) && /^\$drive=/.test(norm(s)),
        2: (s) => /^\$prozent=\(?\$drive\.sizeremaining\/\$drive\.size\)?\*100$/.test(norm(s)),
        3: (s) => new RegExp('^if\\(\\$prozent-lt' + thr + '\\)$').test(norm(s)),
      };
      const lineOpts = bad.map((_, i) => `Zeile ${i + 1}`);
      const used = 50 + rng.int(-10, 25);

      return {
        intro: '<p>Für die neue Praxis werden PCs beschafft. Zwei Modelle sind bis auf das Netzteil gleich. Sie vergleichen die Energieeffizienz.</p>',
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: `<p>Die PCs laufen ${h} Stunden pro Tag an ${days} Tagen im Monat. Die Komponenten benötigen im Betrieb durchschnittlich <strong>${P} W</strong>. Eine kWh kostet ${ct} Cent. Laut Handbuch gilt: <em>Efficiency = useful power output / total power input</em>.</p>`,
            figure: fig.table(['', 'PC-A (Netzteil ohne Zertifikat)', 'PC-B (Netzteil 80 PLUS Gold)'], [['Wirkungsgrad des Netzteils', effA + ' %', effB + ' %'], ['Leistung der Komponenten', P + ' W', P + ' W']]),
            fields: [
              f.num('pA', 'PC-A: Leistung aus dem Stromnetz', pA, 1.5, { unit: 'W', tol: 0.02 }),
              f.num('pB', 'PC-B: Leistung aus dem Stromnetz', pB, 1.5, { unit: 'W', tol: 0.02 }),
              f.num('cA', 'PC-A: Energiekosten pro Monat', cA, 1.5, { unit: 'EUR', tol: 0.02 }),
              f.num('cB', 'PC-B: Energiekosten pro Monat', cB, 1.5, { unit: 'EUR', tol: 0.02 }),
            ],
            explanation: ul([
              `Betriebsstunden: ${h} h × ${days} = ${h * days} h pro Monat`,
              `PC-A: ${P} W ÷ ${num(effA / 100)} = <strong>${num(pA)} W</strong> → ${num(pA)} W × ${h * days} h = ${num(pA * h * days / 1000, 3)} kWh × ${num(ct / 100)} EUR = <strong>${eur(cA)}</strong>`,
              `PC-B: ${P} W ÷ ${num(effB / 100)} = <strong>${num(pB)} W</strong> → ${num(pB)} W × ${h * days} h = ${num(pB * h * days / 1000, 3)} kWh × ${num(ct / 100)} EUR = <strong>${eur(cB)}</strong>`,
            ]),
          },
          {
            id: 'b', label: 'b)',
            prompt: `<p>PC-B kostet in der Anschaffung <strong>${eur(diff)}</strong> mehr. Nach wie vielen vollen Monaten hat sich der Mehrpreis amortisiert?</p>`,
            fields: [
              f.num('sav', 'Ersparnis pro Monat', saving, 2, { unit: 'EUR', tol: 0.02 }),
              f.num('mon', 'Amortisiert nach', months, 2, { unit: 'Monaten' }),
            ],
            explanation: `<p>${eur(cA)} − ${eur(cB)} = ${eur(saving)} pro Monat. ${eur(diff)} ÷ ${eur(saving)} = ${num(diff / saving)} → nach <strong>${months} Monaten</strong>.</p>`,
          },
          {
            id: 'c', label: 'c)',
            prompt: '<p>Machen Sie drei weitere Vorschläge, um die Energiekosten der IT-Arbeitsplätze zu senken.</p>',
            fields: [f.free('spar', 'Ihre Antwort', 3, ul(['Schaltbare Steckdosenleisten gegen Standby-Verbrauch', 'Energiesparmodus und automatisches Herunterfahren nach Arbeitsende', 'Energieeffiziente Geräte (Energielabel) beschaffen', 'Thin Clients bzw. virtualisierte Arbeitsplätze', 'Bildschirmhelligkeit anpassen, Monitore abschalten', 'Netzteile mit hohem Wirkungsgrad (80 PLUS Gold oder besser)']))],
          },
          {
            id: 'd', label: 'd)',
            prompt: `<p>Folgende Geräte sollen an <strong>eine</strong> Mehrfachsteckdose mit der Aufschrift „maximal 16 A“ (230 V) angeschlossen werden:</p>${ul([`${nPc} PCs mit je max. ${wPc} W`, `ein Drucker mit max. ${printer} W`, `${extra[0][0]} mit max. ${fmt(extra[0][1])} W`, `${extra[1][0]} mit max. ${fmt(extra[1][1])} W`])}<p>Prüfen Sie rechnerisch, ob alle Geräte gleichzeitig betrieben werden dürfen.</p>`,
            fields: [
              f.num('pmax', 'Maximal zulässige Leistung der Steckdose', 3680, 2, { unit: 'W' }),
              f.num('sum', 'Summe der Leistungsaufnahme', sum, 1, { unit: 'W' }),
              f.select('ok', 'Ergebnis', ['Gleichzeitiger Betrieb ist zulässig', 'Gleichzeitiger Betrieb ist nicht zulässig'], ok ? 0 : 1, 1),
            ],
            explanation: `<p>P = U × I = 230 V × 16 A = <strong>3.680 W</strong>. Summe: ${nPc} × ${wPc} + ${printer} + ${fmt(extra[0][1])} + ${fmt(extra[1][1])} = <strong>${fmt(sum)} W</strong> → ${ok ? 'zulässig' : `um ${fmt(sum - 3680)} W überschritten, also nicht zulässig`}.</p>`,
          },
          {
            id: 'e', label: 'e)',
            prompt: `<p>Ein Kollege hat ein PowerShell-Skript geschrieben. Es soll eine Warnung ausgeben, wenn auf dem Sicherungslaufwerk <strong>${letter}:</strong> weniger als ${thr} % Speicherplatz frei sind. Obwohl das Laufwerk nur zu ${used} % belegt ist, funktioniert es nicht wie gewünscht. Das Skript enthält <strong>zwei Fehler</strong>.</p>
              <pre class="sql">${bad.map((l, i) => `${i + 1}  ${esc(l)}`).join('\n')}</pre>
              ${fig.quote(`<p>Comparison operators: <code>-eq</code> equals · <code>-ne</code> not equals · <code>-gt</code> greater than · <code>-ge</code> greater than or equal · <code>-lt</code> less than · <code>-le</code> less than or equal. <code>Get-Volume</code> returns a volume object (properties <code>Size</code> and <code>SizeRemaining</code> in bytes). <code>Write-Host</code> writes output to the console.</p>`)}`,
            fields: [
              f.multi('lines', 'Welche Zeilen sind fehlerhaft?', lineOpts, lines.map((l) => l - 1), 2),
              f.text('k1', 'Korrigierte Fassung der ersten fehlerhaften Zeile', 3, { check: checks[lines[0]], display: good[lines[0] - 1], wide: true }),
              f.text('k2', 'Korrigierte Fassung der zweiten fehlerhaften Zeile', 3, { check: checks[lines[1]], display: good[lines[1] - 1], wide: true }),
            ],
            explanation: `<pre class="sql">${good.map((l, i) => `${i + 1}  ${esc(l)}`).join('\n')}</pre>` + ul(lines.map((l) => ({
              1: `Zeile 1: Es muss das Laufwerk <strong>${letter}</strong> abgefragt werden, nicht ${err.L1}.`,
              2: err.L2 === 'mul' ? 'Zeile 2: Für Prozent wird mit <strong>100</strong> multipliziert, nicht mit 1000.' : 'Zeile 2: Freier Anteil = <strong>SizeRemaining ÷ Size</strong>, nicht umgekehrt.',
              3: `Zeile 3: Gewarnt wird, wenn der Wert <strong>kleiner</strong> als ${thr} ist, also <code>-lt</code> statt <code>-gt</code>.`,
            }[l]))),
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 3
  const task3 = {
    id: 't3',
    title: '3. Aufgabe – Hardware, Software und Migration',
    points: 26,
    build(rng, ctx) {
      const close = rng.pick([17, 18, 19]), open = rng.pick([7, 8]);
      const rate = rng.step(90, 160, 5), boxes = rng.int(12, 40), hpb = rng.pick([1, 1.5, 2, 2.5]);
      const workers = rng.int(2, 3), hpd = rng.pick([6, 7, 8]);
      const totalH = boxes * hpb;
      const days = Math.ceil(totalH / (workers * hpd) - 1e-9);
      return {
        intro: `<p>Die ${ctx.k.name} braucht Unterstützung bei der Auswahl von Hard- und Software.</p>`,
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: '<p>Grundlage für den Auftrag ist ein Lastenheft des Kunden. Nennen Sie fünf Inhalte, die üblicherweise in einem Lastenheft stehen.</p>',
            fields: [f.free('lh', 'Ihre Antwort', 5, ul(['Ausgangssituation (Ist-Zustand)', 'Ziele des Vorhabens (Soll-Zustand)', 'Funktionale Anforderungen', 'Nicht-funktionale Anforderungen (z. B. Leistung, Sicherheit, Datenschutz)', 'Rahmenbedingungen (Budget, Termine, vorhandene Technik)', 'Abnahmekriterien', 'Mengengerüst (Anzahl Arbeitsplätze, Nutzer)', 'Schnittstellen zu bestehenden Systemen']), { rows: 5 })],
          },
          {
            id: 'ba', label: 'ba)',
            prompt: `<p>Das alte E-Mail-System wird abgelöst. Die Postfächer dürfen nur außerhalb der Öffnungszeiten migriert werden (wochentags ${close}:00 bis ${String(open).padStart(2, '0')}:00 Uhr). Ein Subunternehmer übernimmt die Arbeit für <strong>${eur(rate)} pro Stunde</strong>. Pro Postfach fallen im Schnitt <strong>${num(hpb)} Stunden</strong> an, insgesamt sind es <strong>${boxes} Postfächer</strong>. Berechnen Sie die Gesamtkosten.</p>`,
            fields: [f.num('kost', 'Gesamtkosten der Migration', totalH * rate, 2, { unit: 'EUR', tol: 0.01 })],
            explanation: `<p>${boxes} × ${num(hpb)} h = ${num(totalH)} h × ${eur(rate)} = <strong>${eur(totalH * rate)}</strong></p>`,
          },
          {
            id: 'bb', label: 'bb)',
            prompt: `<p>Der Subunternehmer setzt <strong>${workers} Mitarbeitende</strong> mit je ${hpd} Stunden Arbeitszeit pro Nacht ein. Nach wie vielen Arbeitstagen ist die Migration frühestens abgeschlossen?</p>`,
            fields: [f.num('tage', 'Arbeitstage', days, 2, { unit: 'Tage' })],
            explanation: `<p>${num(totalH)} h ÷ (${workers} × ${hpd} h) = ${num(totalH / (workers * hpd))} → <strong>${days} Arbeitstage</strong> (angefangene Tage zählen voll). Die ${hpd} Stunden passen in das Zeitfenster von ${24 - close + open} Stunden.</p>`,
          },
          {
            id: 'c', label: 'c)',
            prompt: '<p>Einige Arbeiten könnten per Fernwartung (remote) statt vor Ort erledigt werden. Nennen Sie je zwei Vor- und Nachteile der Fernwartung.</p>',
            fields: [
              f.free('vor', 'Zwei Vorteile', 2, ul(['Keine Anfahrt: spart Zeit und Kosten', 'Schnellere Reaktion bei Störungen', 'Flexibler, auch außerhalb der Öffnungszeiten möglich', 'Spezialisten können ortsunabhängig helfen']), { rows: 3 }),
              f.free('nach', 'Zwei Nachteile', 2, ul(['Hardwaredefekte lassen sich nicht beheben', 'Abhängig von einer funktionierenden Internetverbindung', 'Sicherheitsrisiko durch den Fernzugang', 'Kein persönlicher Kontakt, Abstimmung schwieriger', 'Datenschutz: Dienstleister sieht ggf. sensible Daten']), { rows: 3 }),
            ],
          },
          {
            id: 'd', label: 'd)',
            prompt: '<p>Auf allen Arbeitsplätzen wird eine neue Office-Suite installiert, und die Beschäftigten sollen eingewiesen werden. Beschreiben Sie die drei folgenden Schulungsformen.</p>',
            fields: [
              f.free('s1', 'Schulung am Arbeitsplatz', 2, '<p>Ein Trainer zeigt die Software direkt am eigenen Rechner mit echten Aufgaben aus dem Arbeitsalltag. Das ist praxisnah, und Fragen lassen sich sofort klären, aber es kostet viel Zeit.</p>', { rows: 2 }),
              f.free('s2', 'Webinar', 2, '<p>Online-Seminar, das live über das Internet gehalten wird. Viele Teilnehmende können ortsunabhängig teilnehmen und Fragen im Chat stellen.</p>', { rows: 2 }),
              f.free('s3', 'Multiplikatoren-Schulung', 2, '<p>Einzelne Beschäftigte werden intensiv geschult und geben ihr Wissen anschließend an die Kolleginnen und Kollegen weiter. Sie dienen danach als Ansprechpartner im Haus.</p>', { rows: 2 }),
            ],
          },
          {
            id: 'e', label: 'e)',
            prompt: '<p>Der Praxisinhaber möchte die Daten auf einem RAID speichern. Wichtig sind ihm: Der Ausfall einer Festplatte darf nicht zu Datenverlust führen, und es soll möglichst wenig Speicherkapazität für Redundanz verloren gehen. Zur Auswahl stehen RAID 0, RAID 1 und RAID 5.</p>',
            fields: [
              f.select('raid', 'Empfehlung', ['RAID 0', 'RAID 1', 'RAID 5'], 2, 2),
              f.free('erk', 'Erklären Sie die drei RAID-Level und begründen Sie die Empfehlung.', 5, ul(['<strong>RAID 0 (Striping)</strong>: Daten werden auf mehrere Platten verteilt. Schnell und volle Kapazität, aber keine Redundanz. Fällt eine Platte aus, sind alle Daten verloren.', '<strong>RAID 1 (Mirroring)</strong>: Daten werden gespiegelt. Hohe Ausfallsicherheit, aber nur 50 % der Kapazität nutzbar.', '<strong>RAID 5 (Striping mit Parität)</strong>: mindestens 3 Platten, Paritätsdaten werden verteilt. Eine Platte darf ausfallen, nutzbar sind (n − 1) Platten.']) + '<p>RAID 5 erfüllt beide Anforderungen: Ausfallsicherheit bei einer defekten Platte und nur eine Platte Kapazitätsverlust.</p>', { rows: 5 }),
            ],
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 4
  const SZ = ['Vertraulichkeit', 'Integrität', 'Verfügbarkeit'];
  const MASS = [
    ['Regelmäßige Datensicherung', 2, 'Daten können nach einem Verlust wiederhergestellt werden.'],
    ['Verschlüsselung der Festplatten', 0, 'Bei Diebstahl können Unbefugte die Daten nicht lesen.'],
    ['Prüfen des Hashwerts vor einer Softwareinstallation', 1, 'Man erkennt, ob die Datei verändert oder manipuliert wurde.'],
    ['Unterbrechungsfreie Stromversorgung (USV)', 2, 'Systeme laufen bei Stromausfall weiter bzw. fahren geordnet herunter.'],
    ['Digitale Signatur von Dokumenten', 1, 'Nachträgliche Änderungen am Dokument werden erkannt.'],
    ['Vergabe von Zugriffsrechten nach Rollen', 0, 'Nur Berechtigte sehen die Daten.'],
    ['Festplattenspiegelung (RAID 1)', 2, 'Beim Ausfall einer Platte bleiben die Daten erreichbar.'],
    ['Blickschutzfilter am Empfangsbildschirm', 0, 'Wartende können keine Daten mitlesen.'],
  ];

  const task4 = {
    id: 't4',
    title: '4. Aufgabe – Datenschutz und Datensicherheit',
    points: 24,
    build(rng, ctx) {
      const rows = rng.sample(MASS, 4);
      return {
        intro: `<p>Sie sollen in der ${ctx.k.name} Datenschutz und Datensicherheit verbessern.</p>`,
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: '<p>Ordnen Sie jeder Maßnahme das Schutzziel zu, das sie vor allem unterstützt.</p>',
            fields: [
              ...rows.map((m, i) => f.select('z' + i, m[0], SZ, m[1], 1)),
              f.free('beg', 'Begründen Sie zwei Ihrer Zuordnungen.', 2, ul(rows.map((m) => `${m[0]} → ${SZ[m[1]]}: ${m[2]}`)), { rows: 3 }),
            ],
          },
          {
            id: 'b', label: 'b)',
            prompt: '<p>Das IT-Grundschutz-Kompendium des BSI nennt Basis-Anforderungen für Clients. Nennen Sie je eine Maßnahme zur Umsetzung.</p>',
            fields: [
              f.free('upd', 'Automatische Updates aktivieren', 1, '<p>z. B. automatische Updates im Betriebssystem einschalten, Updates zentral per Softwareverteilung (z. B. WSUS) einspielen, Update-Zeitpunkt außerhalb der Arbeitszeit festlegen.</p>', { rows: 2 }),
              f.free('rol', 'Benutzerrollen trennen', 1, '<p>z. B. separate Administrator- und Standardkonten; alltägliche Arbeit nur mit Standardrechten; Rechte nach Aufgaben vergeben.</p>', { rows: 2 }),
            ],
          },
          {
            id: 'c', label: 'c)',
            prompt: '<p>In einer Schutzbedarfsanalyse wurden IT-Anwendungen eingestuft. Begründen Sie jeweils den Schutzbedarf.</p>',
            figure: fig.table(['Kategorie', 'Bedeutung'], [['normal', 'Schadensauswirkungen begrenzt und überschaubar'], ['hoch', 'Schadensauswirkungen können beträchtlich sein'], ['sehr hoch', 'Schadensauswirkungen können existenzbedrohend sein']]),
            fields: [
              f.free('c1', 'Textverarbeitung – Verfügbarkeit: normal', 2, '<p>Fällt sie aus, kann vorübergehend auf andere Geräte oder Programme ausgewichen werden. Der Betrieb läuft weiter, der Schaden bleibt begrenzt.</p>', { rows: 2 }),
              f.free('c2', 'Videosprechstunde – Vertraulichkeit: hoch', 2, '<p>In den Gesprächen werden sensible persönliche Informationen ausgetauscht. Werden sie abgehört, drohen Vertrauensverlust, Bußgelder und Schadenersatzforderungen.</p>', { rows: 2 }),
              f.free('c3', `Verwaltung der ${ctx.k.daten} – Integrität: sehr hoch`, 2, '<p>Verfälschte Daten können zu falschen Entscheidungen oder Behandlungen und zu falschen Abrechnungen führen, im schlimmsten Fall mit Gefahr für Menschen und Haftung des Betriebs.</p>', { rows: 2 }),
            ],
          },
          {
            id: 'd', label: 'd)',
            prompt: '<p>Eine Mitarbeiterin am Empfang fragt, für welche Daten der Gesetzgeber einen besonderen Schutz vorschreibt. Geben Sie Auskunft und nennen Sie die Rechtsgrundlage.</p>',
            fields: [f.free('bes', 'Ihre Antwort', 2, '<p><strong>Besondere Kategorien personenbezogener Daten</strong> nach <strong>Art. 9 DSGVO</strong>: z. B. Gesundheitsdaten, genetische und biometrische Daten, Angaben zu ethnischer Herkunft, politischer Meinung, religiöser Überzeugung, Gewerkschaftszugehörigkeit und Sexualleben.</p>', { rows: 3 })],
          },
          {
            id: 'e', label: 'e)',
            prompt: '<p>Nennen Sie zwei Kriterien für ein sicheres Passwort und beschreiben Sie, warum sie die Sicherheit erhöhen.</p>',
            fields: [f.free('pw', 'Ihre Antwort', 4, ul(['<strong>Ausreichende Länge</strong> (z. B. 12+ Zeichen): Die Zahl der möglichen Kombinationen steigt exponentiell, Brute-Force dauert zu lange.', '<strong>Großer Zeichenvorrat</strong> (Groß-/Kleinbuchstaben, Ziffern, Sonderzeichen): mehr Möglichkeiten pro Stelle.', '<strong>Keine Wörter, Namen oder Daten</strong>: schützt vor Wörterbuchangriffen und Erraten.', '<strong>Für jeden Dienst ein eigenes Passwort</strong>: Ein Datenleck gefährdet nicht alle Konten.']) + '<p>Je Kriterium 1 Punkt, je Begründung 1 Punkt.</p>')],
          },
          {
            id: 'fa', label: 'fa)',
            prompt: '<p>Die Abrechnungssoftware sichert ihren Datenbestand freitags beim Herunterfahren auf eine eigene Partition derselben Festplatte. Beschreiben Sie zwei Risiken dieses Vorgehens.</p>',
            fields: [f.free('ris', 'Ihre Antwort', 2, ul(['Fällt die Festplatte aus, sind Original und Sicherung gleichzeitig verloren', 'Schadsoftware (z. B. Ransomware) kann auch die Sicherung verschlüsseln', 'Bei Diebstahl oder Brand ist alles weg', 'Bis zu einer Woche Datenverlust, wenn kurz vor Freitag etwas passiert', 'Wird der PC freitags nicht heruntergefahren, findet keine Sicherung statt']), { rows: 3 })],
          },
          {
            id: 'fb', label: 'fb)',
            prompt: '<p>Machen Sie einen konkreten Verbesserungsvorschlag.</p>',
            fields: [f.free('vb', 'Ihre Antwort', 2, '<p>z. B. <strong>tägliche</strong> automatische Sicherung auf ein <strong>separates Medium</strong> (NAS oder externe Festplatten im Wechsel), zusätzlich eine Kopie außer Haus bzw. offline (3-2-1-Regel); Sicherungen regelmäßig testweise wiederherstellen.</p>', { rows: 3 })],
          },
        ],
      };
    },
  };

  AP1.registerSet({
    id: 'uebung-9',
    kind: 'exam',
    order: 40,
    title: 'Übungsprüfung 9',
    subtitle: 'Einrichten eines IT-gestützten Arbeitsplatzes · 4 Aufgaben · 100 Punkte',
    durationMin: 90,
    context(rng) { return { k: rng.pick(KUNDEN) }; },
    intro(ctx) {
      return `<p>Sie arbeiten in einem Systemhaus, das IT-Dienstleistungen für Privatkunden und Unternehmen anbietet. Ihr Kunde, die <strong>${esc(ctx.k.name)}</strong> (eine ${ctx.k.art}), zieht an einen neuen Standort. Dabei wird die IT teilweise erneuert. Ihr Systemhaus plant und setzt den Umzug um.</p>`;
    },
    tasks: [task1, task2, task3, task4],
  });
})();
