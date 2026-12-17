/*
 * AP1 – Übungsprüfung 7 (Einrichten eines IT-gestützten Arbeitsplatzes).
 * Eigenständige Übungsaufgaben zu typischen AP1-Themen; Szenario, Formulierungen,
 * Grafiken und Zahlenwerte werden bei jedem Durchgang neu erzeugt.
 */
(function () {
  'use strict';
  const { f, util, net, fig } = AP1;
  const { fmt, eur, round, esc } = util;
  const ul = (items) => '<ul>' + items.map((i) => `<li>${i}</li>`).join('') + '</ul>';
  const num = (n, d) => n.toLocaleString('de-DE', { maximumFractionDigits: d == null ? 4 : d });

  const FIRMEN = [
    { name: 'Nordpack Folien AG', text: 'stellt Verpackungsfolien für die Lebensmittelindustrie her', bahn: 'Folienbahn', produkt: 'Folienzuschnitte', anlage: 'Schneidanlage' },
    { name: 'Hanse Etiketten AG', text: 'druckt Etiketten und Banderolen für Markenhersteller', bahn: 'Etikettenbahn', produkt: 'Etikettenrollen', anlage: 'Stanzanlage' },
    { name: 'Vossberg Kunststoffplatten AG', text: 'fertigt Kunststoffplatten für den Messe- und Ladenbau', bahn: 'Plattenbahn', produkt: 'Kunststoffplatten', anlage: 'Zuschnittanlage' },
  ];

  // ---------------------------------------------------------------- Aufgabe 1
  const MARKT = {
    Monopol: 'ein einziger Anbieter vielen Nachfragern gegenübersteht',
    Oligopol: 'wenige Anbieter vielen Nachfragern gegenüberstehen',
    Polypol: 'viele Anbieter vielen Nachfragern gegenüberstehen',
  };
  const MARKT_OPTS = ['Monopol', 'Oligopol', 'Polypol', 'Monopson'];
  const STEPS = ['2. Beschreibung des Istzustands', '3. Definition des Sollkonzepts', '4. Planung', '5. Umsetzung', '6. Überprüfung der Zielerreichung', '7. Ausblick'];
  const STEP_ASPECTS = [
    ['Bestehende Abläufe aufnehmen und dokumentieren', 'Schwachstellen im heutigen Ablauf ermitteln', 'Bearbeitungszeiten und Mengen der heutigen Abläufe erfassen'],
    ['Ziele für die verbesserten Abläufe festlegen', 'Maßnahmenkatalog für die Verbesserung erstellen', 'Anforderungen an die künftige Lösung beschreiben'],
    ['Arbeitspakete definieren', 'Termine, Ressourcen und Kosten planen', 'Kommunikationsplan für das Projekt festlegen'],
    ['Arbeitspakete abarbeiten', 'Projekt steuern und Änderungen managen', 'Die neuen Abläufe im Betrieb einführen'],
    ['Erreichte Wirkung mit den Zielen vergleichen', 'Projekt abnehmen und übergeben', 'Abschlussbericht für die Geschäftsleitung erstellen'],
    ['Lessons Learned dokumentieren', 'Weitere Optimierungsmöglichkeiten festhalten'],
  ];

  const task1 = {
    id: 't1',
    title: '1. Aufgabe – Projekt Automatisierung',
    points: 23,
    build(rng, ctx) {
      const now = rng.pick(['Monopol', 'Oligopol', 'Polypol']);
      const future = { Monopol: 'Oligopol', Oligopol: 'Polypol', Polypol: 'Oligopol' }[now];
      const change = {
        Monopol: 'Inzwischen sind zwei große Mitbewerber in den Markt eingetreten, weitere Anbieter gibt es aber kaum.',
        Oligopol: 'Es drängen jedoch immer mehr Anbieter auf den Markt, auch viele kleine.',
        Polypol: 'Allerdings kaufen einige große Konzerne gerade die meisten kleineren Mitbewerber auf, sodass bald nur noch wenige Anbieter übrig bleiben.',
      }[now];

      const aspects = STEP_ASPECTS.map((pool, i) => ({ text: rng.pick(pool), step: i }));
      const order = rng.shuffle(aspects);

      const days = rng.pick([250, 252, 255, 260]);
      const h = rng.pick([7.5, 7.8, 8]);
      const urlaub = rng.int(25, 30), krank = rng.int(5, 12), feier = rng.int(5, 10);
      const cost = rng.step(90000, 160000, 5000);
      const eff = days - urlaub - krank - feier;
      const hours = round(eff * h, 2);
      const rate = round(cost / hours, 2);
      let ext = rng.int(70, 110);
      if (ext === Math.round(rate)) ext += 3;
      const cheaper = rate < ext ? 0 : 1;

      return {
        intro: `<p>Die Nachfrage nach den Produkten der ${ctx.firma.name} ist stark gestiegen. Die Geschäftsleitung will die Produktion deshalb stärker automatisieren. Das verändert auch die Arbeitsplätze in der Produktion. Sie arbeiten in der Projektgruppe mit.</p>`,
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: `<p>Auf dem Absatzmarkt der ${ctx.firma.name} gilt derzeit, dass ${MARKT[now]}. ${change}</p>`,
            fields: [
              f.select('aa', 'aa) Welche Marktform liegt derzeit vor?', MARKT_OPTS, MARKT_OPTS.indexOf(now), 1),
              f.select('ab', 'ab) Mit welcher Marktform muss das Unternehmen künftig rechnen?', MARKT_OPTS, MARKT_OPTS.indexOf(future), 1),
            ],
            explanation: ul(['<strong>Monopol</strong>: ein Anbieter, viele Nachfrager', '<strong>Oligopol</strong>: wenige Anbieter, viele Nachfrager', '<strong>Polypol</strong>: viele Anbieter, viele Nachfrager', '<strong>Monopson</strong>: viele Anbieter, aber nur ein Nachfrager']),
          },
          {
            id: 'b', label: 'b)',
            prompt: '<p>Die Projektgruppe gliedert das Vorhaben in Projektschritte. Schritt 1 ist die Projektinitiierung (z. B. Problem erkennen). Ordnen Sie jede Tätigkeit dem passenden Projektschritt zu.</p>',
            fields: order.map((a, i) => f.select('s' + i, a.text, STEPS, a.step, 1)),
            explanation: ul(aspects.map((a) => `${STEPS[a.step]}: ${a.text}`)),
          },
          {
            id: 'c', label: 'c)',
            prompt: '<p>Stakeholder beeinflussen, ob ein Projekt gelingt. Beschreiben Sie drei Stakeholder-Gruppen und ihren Einfluss auf dieses Projekt.</p>',
            fields: [f.free('stake', 'Ihre Antwort', 3, ul(['<strong>Geschäftsleitung</strong>: entscheidet über Ziele, Budget und Ressourcen', '<strong>Anteilseigner (Aktionäre)</strong>: entscheiden über die Finanzierung, z. B. in der Hauptversammlung', '<strong>Mitarbeitende in der Produktion</strong>: bringen Fachwissen ein, ihre Akzeptanz entscheidet über den Erfolg', '<strong>Betriebsrat</strong>: hat Mitbestimmungsrechte bei technischen Einrichtungen (§ 87 BetrVG)', '<strong>Lieferanten</strong>: liefern Anlagen und Material, müssen Schnittstellen mittragen', '<strong>Kunden</strong>: erwarten Liefertreue und Qualität']) + '<p>Je Gruppe mit Einfluss 1 Punkt.</p>')],
          },
          {
            id: 'd', label: 'd)',
            prompt: '<p>Die Projektgruppe überlegt, einen externen Projektberater hinzuzuziehen. Nennen Sie insgesamt fünf Vor- bzw. Nachteile (z. B. drei Vorteile und zwei Nachteile).</p>',
            fields: [f.free('ber', 'Ihre Antwort', 5, '<p><strong>Vorteile:</strong></p>' + ul(['Entlastung der eigenen Mitarbeitenden', 'Neutraler Blick von außen, keine Betriebsblindheit', 'Spezialwissen und Erfahrung aus vielen Projekten', 'Professionelles Projektmanagement', 'Bessere Einschätzung von Risiken']) + '<p><strong>Nachteile:</strong></p>' + ul(['Hohe Kosten (Tagessätze)', 'Einarbeitungszeit', 'Abhängigkeit vom Berater', 'Interne Informationen gelangen nach außen', 'Geringere Akzeptanz von Entscheidungen, die „Externe“ treffen']) + '<p>Je Nennung 1 Punkt.</p>', { rows: 5 })],
          },
          {
            id: 'e', label: 'e)',
            prompt: `<p>Statt eigener Fachkräfte könnte das Beratungsbüro Personal für <strong>${eur(ext)} pro Stunde</strong> stellen. Berechnen Sie den effektiven Stundensatz einer eigenen Fachkraft mit diesen Angaben:</p>
              ${ul([`${days} Arbeitstage pro Jahr`, `${num(h)} Stunden pro Tag`, `${urlaub} Urlaubstage, ${krank} Krankheitstage und ${feier} Feiertage pro Jahr`, `Jahreskosten einer Fachkraft: ${eur(cost)}`])}
              <p>Runden Sie den Stundensatz auf zwei Nachkommastellen.</p>`,
            fields: [
              f.num('fehl', 'Fehltage pro Jahr', urlaub + krank + feier, 1, { unit: 'Tage' }),
              f.num('eff', 'Effektive Arbeitstage', eff, 1, { unit: 'Tage' }),
              f.num('std', 'Effektive Arbeitsstunden pro Jahr', hours, 1, { unit: 'h', tol: 0.01 }),
              f.num('satz', 'Effektiver Stundensatz', rate, 1, { unit: 'EUR', tol: 0.01 }),
              f.select('vgl', 'Vergleich mit dem Beratungsbüro', ['Die eigene Fachkraft ist günstiger', 'Das Personal des Beratungsbüros ist günstiger'], cheaper, 1),
            ],
            explanation: ul([
              `Fehltage: ${urlaub} + ${krank} + ${feier} = <strong>${urlaub + krank + feier}</strong>`,
              `Effektive Tage: ${days} − ${urlaub + krank + feier} = <strong>${eff}</strong>`,
              `Stunden: ${eff} × ${num(h)} h = <strong>${num(hours)} h</strong>`,
              `Stundensatz: ${eur(cost)} ÷ ${num(hours)} h = <strong>${eur(rate)}</strong> (extern: ${eur(ext)})`,
            ]),
          },
          {
            id: 'f', label: 'f)',
            prompt: '<p>Soll mit dem Projektberater ein Dienstvertrag oder ein Werkvertrag geschlossen werden? Geben Sie eine begründete Empfehlung.</p>',
            fields: [
              f.select('vt', 'Empfehlung', ['Dienstvertrag', 'Werkvertrag'], 1, 1),
              f.free('vtb', 'Begründung', 1, '<p>Beim <strong>Werkvertrag</strong> schuldet der Berater einen <strong>Erfolg</strong> (z. B. ein fertiges Konzept), beim Dienstvertrag nur die Tätigkeit. Das Unternehmen will ein Ergebnis, deshalb ist der Werkvertrag sinnvoller. Er bietet auch Gewährleistungsansprüche bei Mängeln.</p>', { rows: 2 }),
            ],
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 2
  const task2 = {
    id: 't2',
    title: '2. Aufgabe – Qualitätskontrolle per Kamera',
    points: 25,
    build(rng, ctx) {
      const lIn = rng.pick([8, 10, 12]), wIn = rng.pick([12, 16, 20, 24]);
      const lCm = round(lIn * 2.54, 2), wCm = round(wIn * 2.54, 2);
      const perMin = rng.step(40, 150, 10);
      const speed = round((perMin * lCm) / 100, 4);
      const hours = rng.pick([8, 10, 12, 16]);
      const perDay = perMin * 60 * hours;
      const dpi = rng.pick([200, 300, 400, 600]);
      const depth = rng.pick([8, 16, 24, 32]);
      const px = wIn * dpi * (lIn * dpi);
      const bytes = (px * depth) / 8;
      const mib = bytes / 1048576;
      const tib = (perDay * mib) / 1048576;

      const level = rng.pick([5, 6]);
      const s1 = rng.pick([4, 6, 8]), c1 = rng.pick([2, 3]);
      const s2 = rng.pick([2, 3].filter((x) => x < s1)), c2 = rng.int(4, 7);
      const n = c1 + c2, minS = Math.min(s1, s2);
      const raidNet = (n - (level === 5 ? 1 : 2)) * minS;
      const jbod = c1 * s1 + c2 * s2;

      return {
        intro: `<p>Für eine neue Fertigungslinie soll die ${ctx.firma.bahn} laufend von einer Kamera geprüft werden. Die Bilder werden ausgewertet und gespeichert, damit fehlerhafte Rollen später nachvollzogen werden können.</p>
          ${fig.table(['Angabe', 'Wert'], [
            ['Arbeitsbreite der Linie = Breite der Scanfläche', `${num(wCm)} cm`],
            ['Länge der Scanfläche je Aufnahme', `${num(lCm)} cm`],
            ['Produktionsgeschwindigkeit', `${num(speed)} m/min`],
            ['Laufzeit der Linie', `${hours} Stunden pro Tag`],
            ['Auflösung', `${dpi} × ${dpi} dpi`],
            ['Farbtiefe', `${depth} Bit`],
            ['1 Inch', '2,54 cm'],
          ])}`,
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: '<p>Ermitteln Sie die Anzahl der Aufnahmen pro Minute und pro Tag. Die Bahn wird lückenlos aufgenommen.</p>',
            fields: [
              f.num('min', 'Aufnahmen pro Minute', perMin, 1),
              f.num('tag', 'Aufnahmen pro Tag', perDay, 1),
            ],
            explanation: `<p>${num(speed)} m/min = ${num(speed * 100)} cm/min ÷ ${num(lCm)} cm = <strong>${perMin} Aufnahmen/min</strong></p><p>${perMin} × 60 × ${hours} = <strong>${fmt(perDay)} Aufnahmen/Tag</strong></p>`,
          },
          {
            id: 'ba', label: 'ba)',
            prompt: '<p>Ermitteln Sie das Datenvolumen einer Aufnahme. Runden Sie MiB auf zwei Nachkommastellen.</p>',
            fields: [
              f.num('px', 'Pixel pro Aufnahme', px, 1),
              f.num('byte', 'Datenvolumen', bytes, 1, { unit: 'Byte' }),
              f.num('mib', 'Datenvolumen', round(mib, 2), 2, { unit: 'MiB', tol: 0.01 }),
            ],
            explanation: ul([
              `Breite: ${num(wCm)} cm ÷ 2,54 = ${wIn} Inch × ${dpi} dpi = ${fmt(wIn * dpi)} Pixel`,
              `Länge: ${num(lCm)} cm ÷ 2,54 = ${lIn} Inch × ${dpi} dpi = ${fmt(lIn * dpi)} Pixel`,
              `${fmt(wIn * dpi)} × ${fmt(lIn * dpi)} = <strong>${fmt(px)} Pixel</strong>`,
              `${fmt(px)} × ${depth} Bit ÷ 8 = <strong>${fmt(bytes)} Byte</strong>`,
              `${fmt(bytes)} ÷ 1.024 ÷ 1.024 = <strong>${fmt(round(mib, 2))} MiB</strong>`,
            ]),
          },
          {
            id: 'bb', label: 'bb)',
            prompt: '<p>Die Aufnahmen werden einen Tag lang gespeichert. Berechnen Sie das Datenvolumen pro Tag in TiB und runden Sie auf volle TiB <strong>auf</strong>.</p>',
            fields: [
              f.num('tib', 'Datenvolumen pro Tag (ungerundet)', round(tib, 2), 1, { unit: 'TiB', tol: 0.02 }),
              f.num('tibr', 'Aufgerundet', Math.ceil(tib), 1, { unit: 'TiB' }),
            ],
            explanation: `<p>${fmt(perDay)} × ${fmt(round(mib, 2))} MiB ÷ 1.024 ÷ 1.024 = ${num(tib, 3)} TiB → <strong>${Math.ceil(tib)} TiB</strong></p>`,
          },
          {
            id: 'ca', label: 'ca)',
            prompt: `<p>Für die Speicherung wird ein RAID-Verbund eingerichtet. Verfügbar sind ${c1} Festplatten mit je ${s1} TB und ${c2} Festplatten mit je ${s2} TB. Mit <strong>allen</strong> Festplatten soll ein <strong>RAID ${level}</strong> mit der größtmöglichen Nettokapazität entstehen.</p>`,
            fields: [
              f.num('n', 'Anzahl Festplatten im Verbund', n, 1),
              f.num('min', 'Nutzbare Kapazität je Festplatte', minS, 1, { unit: 'TB' }),
              f.num('net', 'Nettokapazität', raidNet, 2, { unit: 'TB' }),
            ],
            explanation: `<p>Im RAID wird von jeder Platte nur so viel genutzt, wie die <strong>kleinste</strong> Platte hat (${minS} TB). RAID ${level} braucht die Kapazität von ${level === 5 ? 'einer Platte' : 'zwei Platten'} für Paritätsdaten.</p><p>(${n} − ${level === 5 ? 1 : 2}) × ${minS} TB = <strong>${raidNet} TB</strong></p>`,
          },
          {
            id: 'cb', label: 'cb)',
            prompt: '<p>Zum Vergleich: Welche Kapazität ergibt sich, wenn alle Festplatten als JBOD („Just a Bunch of Disks“, ein gemeinsames logisches Laufwerk) zusammengefasst werden?</p>',
            fields: [f.num('jbod', 'Kapazität als JBOD', jbod, 2, { unit: 'TB' })],
            explanation: `<p>Bei JBOD wird die volle Kapazität jeder Platte genutzt: ${c1} × ${s1} TB + ${c2} × ${s2} TB = <strong>${jbod} TB</strong>. Es gibt aber keine Redundanz. Fällt eine Platte aus, sind die Daten darauf verloren.</p>`,
          },
          {
            id: 'cc', label: 'cc)',
            prompt: '<p>Beschreiben Sie zwei Vorteile eines JBOD gegenüber einem RAID 0.</p>',
            fields: [1, 2].map((i) => f.free('v' + i, `Vorteil ${i}`, 2, i === 1 ? ul(['Unterschiedlich große Platten werden vollständig genutzt', 'Einfach um weitere Platten erweiterbar', 'Kein RAID-Controller nötig', 'Fällt eine Platte aus, bleiben die Daten auf den übrigen Platten lesbar (bei RAID 0 ist alles verloren)']) : '<p>Siehe Musterlösung bei Vorteil 1.</p>', { rows: 2 })),
          },
          {
            id: 'd', label: 'd)',
            prompt: '<p>Die NAS-Systeme in der Verwaltung sollen durch ein SAN (Storage Area Network) ersetzt werden. Nennen Sie drei Vorteile eines SAN.</p>',
            fields: [f.free('san', 'Ihre Antwort', 3, ul(['Sehr hohe Übertragungsraten durch eigenes Speichernetz (z. B. Fibre Channel, iSCSI)', 'Gut skalierbar, Kapazität im laufenden Betrieb erweiterbar', 'Blockbasierter Zugriff, Server sehen Speicher wie lokale Laufwerke', 'Zentrale Verwaltung und schnelle Datensicherung', 'Entlastet das normale LAN']))],
          },
          {
            id: 'e', label: 'e)',
            prompt: `<p>Die fertigen ${ctx.firma.produkt} sollen maschinenlesbar gekennzeichnet werden. Neben dem Barcode stehen QR-Code und RFID-Chip zur Auswahl. Nennen Sie jeweils einen Vor- und einen Nachteil.</p><p class="hint">Beispiel Barcode: Vorteil: billig und einfach zu drucken. Nachteil: bei Verschmutzung nicht lesbar.</p>`,
            fields: [
              f.free('qv', 'QR-Code – Vorteil', 1, '<p>Fehlerkorrektur: Er ist auch bei teilweiser Verschmutzung (bis ca. 30 %) noch lesbar. Er speichert mehr Daten als ein Barcode, lässt sich aus jedem Winkel lesen und einfach drucken.</p>', { rows: 2 }),
              f.free('qn', 'QR-Code – Nachteil', 1, '<p>Er braucht Sichtkontakt zum Lesegerät. Man sieht nicht, welche Daten er enthält. Auf schmalen Flächen ist er schlecht unterzubringen.</p>', { rows: 2 }),
              f.free('rv', 'RFID – Vorteil', 1, '<p>Er lässt sich ohne Sichtkontakt und auch bei Verschmutzung lesen. Viele Chips können gleichzeitig erfasst werden, und Daten lassen sich ändern.</p>', { rows: 2 }),
              f.free('rn', 'RFID – Nachteil', 1, '<p>Teurer, weil Chips und Lesegeräte nötig sind. Metall und Flüssigkeiten können stören. Unbemerktes Auslesen ist ein Datenschutzrisiko.</p>', { rows: 2 }),
            ],
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 3
  const VENDORS = ['Kompakt-IT GmbH, Kassel', 'Robusta Devices AG, Bremen', 'Feldtech KG, Ulm', 'Mobilwerk OHG, Halle', 'Hartschale Systems GmbH, Kiel'];
  const SHIP = [['ab Werk, Fracht 15 EUR je Stück', 15], ['Versandpauschale 10 EUR je Stück', 10], ['frei Haus', 0], ['ab Werk, Fracht 25 EUR je Stück', 25]];
  const QUAL = [['Durchschnittlich', 1], ['Gut', 2], ['Sehr gut', 3]];
  const FEED = [['Häufig verspätete und unvollständige Lieferungen', 1], ['Meist pünktlich, vereinzelt kleine Mängel', 2], ['Zuverlässig, sehr kulanter Service', 3]];

  const task3 = {
    id: 't3',
    title: '3. Aufgabe – IPv6 in der Produktion und Beschaffung',
    points: 28,
    build(rng) {
      const site = rng.int(0x1000, 0xffff);
      const sub = rng.chance(0.5) ? rng.int(0x10, 0xff) : rng.int(0x100, 0xfff);
      const pre = `2001:db8:${site.toString(16)}:${sub.toString(16)}`;
      const siteFull = `2001:0db8:${site.toString(16).padStart(4, '0')}`;
      const subFull = sub.toString(16).padStart(4, '0');
      const prefixGroups = [0x2001, 0xdb8, site, sub];
      const router = pre + '::1', sw = pre + '::2', pc = pre + '::20';
      const routerG = net.parseIPv6(router);
      const sameAddr = (s, g) => { const p = net.parseIPv6(s); return !!p && p.every((x, i) => x === g[i]); };
      const hostOk = (s) => {
        const p = net.parseIPv6(s);
        if (!p || !prefixGroups.every((x, i) => p[i] === x)) return false;
        const host = p.slice(4);
        const used = [0, 1, 2, 0x20];
        if (host[0] === 0 && host[1] === 0 && host[2] === 0 && used.includes(host[3])) return false;
        return true;
      };
      const gwField = (id, label) => f.text(id, label, 1, { check: (s) => sameAddr(s, routerG), display: router, placeholder: '2001:db8:…' });
      const addrField = (id, label, ex) => f.text(id, label, 1, { check: hostOk, display: `z. B. ${pre}::${ex} (jede freie Adresse aus ${pre}::/64)`, example: `${pre}::${ex}`, wide: true });

      const mac = net.randomMac(rng);
      const ll = 'fe80::' + net.groupsShort(net.eui64Groups(mac));

      // g) Angebotsvergleich
      let V, totals, win, W;
      for (let i = 0; i < 500; i++) {
        const names = rng.sample(VENDORS, 3);
        const list = rng.sample([700, 750, 800, 850, 900, 950, 1000, 1050, 1100, 1150, 1200, 1250, 1300], 3);
        const ship = rng.sample(SHIP, 3);
        const weeks = rng.sample([1, 2, 3, 4, 5, 6], 3);
        const qual = rng.shuffle(QUAL), feed = rng.shuffle(FEED);
        V = names.map((nm, k) => ({ nm, list: list[k], ship: ship[k], bez: list[k] + ship[k][1], weeks: weeks[k], qual: qual[k], feed: feed[k] }));
        if (new Set(V.map((v) => v.bez)).size < 3) continue;
        const rank = (vals, low) => vals.map((v) => 1 + vals.filter((o) => (low ? o > v : o < v)).length);
        const pPrice = rank(V.map((v) => v.bez), true);
        const pTime = rank(V.map((v) => v.weeks), true);
        W = [rng.int(6, 12), rng.int(4, 10), rng.int(4, 10), rng.int(3, 8)];
        V.forEach((v, k) => { v.p = [pPrice[k], pTime[k], v.qual[1], v.feed[1]]; });
        totals = V.map((v) => v.p.reduce((a, p, j) => a + p * W[j], 0));
        const max = Math.max(...totals);
        if (totals.filter((t) => t === max).length === 1) { win = totals.indexOf(max); break; }
      }
      const qty = rng.pick([20, 25, 30, 40]);
      const crit = ['Bezugspreis', 'Lieferzeit', 'Qualität', 'Erfahrung'];

      return {
        intro: '<p>Die Anlagen in der Produktion sollen künftig per IPv6 kommunizieren. Außerdem werden robuste mobile Geräte für die Mitarbeitenden beschafft.</p>',
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: '<p>Nennen Sie zwei technische Vorteile von IPv6 gegenüber IPv4, die für vernetzte Produktionsanlagen (IoT) wichtig sein können.</p>',
            fields: [f.free('v6', 'Ihre Antwort', 2, ul(['Riesiger Adressraum: jedes Gerät bekommt eine eigene globale Adresse, kein NAT nötig', 'Automatische Adresskonfiguration (SLAAC)', 'Vereinfachter Header, effizienteres Routing ohne Fragmentierung durch Router', 'IPsec ist fest im Standard vorgesehen', 'Bessere Unterstützung von Multicast und Quality of Service']), { rows: 3 })],
          },
          {
            id: 'b', label: 'b)',
            prompt: `<p>Für eine Testumgebung wird das Netz <code>${pre}::/64</code> verwendet (gekürzte Schreibweise). Die ersten 48 Bit sind das Standortpräfix, die folgenden 16 Bit die Teilnetz-ID. Geben Sie beide Teile ungekürzt in Hexadezimalschreibweise an.</p>`,
            fields: [
              f.text('site', 'Standortpräfix (48 Bit, ungekürzt)', 2, { check: (s) => s.trim().toLowerCase().replace(/\s+/g, '').replace(/::?(\/48)?$/, '') === siteFull, display: siteFull, placeholder: 'xxxx:xxxx:xxxx' }),
              f.text('sub', 'Teilnetz-ID (16 Bit, ungekürzt)', 2, { check: (s) => s.trim().toLowerCase() === subFull, display: subFull, placeholder: 'xxxx' }),
            ],
            explanation: `<p>Jede Gruppe steht für 16 Bit, drei Gruppen ergeben 48 Bit: <code>2001:db8:${site.toString(16)}</code>. Ungekürzt werden fehlende führende Nullen ergänzt: <strong>${siteFull}</strong>. Die 4. Gruppe ist die Teilnetz-ID: <code>${sub.toString(16)}</code> → <strong>${subFull}</strong>.</p>`,
          },
          {
            id: 'c', label: 'c)',
            prompt: '<p>Wie viele Teilnetze lassen sich mit der 16-Bit-Teilnetz-ID bilden?</p>',
            fields: [f.text('cnt', 'Anzahl Teilnetze', 2, { check: (s) => { const t = s.replace(/\s+/g, ''); return /^2\^16$/.test(t) || AP1.scoring.numberCandidates(t).includes(65536); }, display: '65.536 (= 2^16)', example: '65536' })],
          },
          {
            id: 'd', label: 'd)',
            prompt: '<p>Vergeben Sie für die Geräte der Testumgebung passende IPv6-Adressen aus dem Netz. Alle Geräte sollen später auch aus anderen Teilnetzen über den Router erreichbar sein. Halten Sie Netzwerkgeräte und Endgeräte in getrennten Adressbereichen.</p>',
            figure: fig.topology({
              router: `<code>${router}/64</code>`,
              sw: `Adresse: <code>${sw}/64</code><br>Gateway: ①`,
              n1: 'Sensor', d1: 'Adresse: ②<br>Gateway: ③',
              n2: 'Steuerung', d2: 'Adresse: ④<br>Gateway: ⑤',
              n3: 'Industrie-PC', d3: `Adresse: <code>${pc}/64</code><br>Gateway: ⑥`,
            }),
            fields: [
              gwField('swg', '① Gateway des Switches'),
              addrField('sa', '② Adresse des Sensors', '21'),
              gwField('sg', '③ Gateway des Sensors'),
              addrField('ca', '④ Adresse der Steuerung', '22'),
              gwField('cg', '⑤ Gateway der Steuerung'),
              gwField('pg', '⑥ Gateway des Industrie-PCs'),
            ],
            explanation: `<p>Gateway ist für alle Geräte die Routeradresse <strong>${router}</strong>. Die Endgeräte erhalten freie Adressen aus <code>${pre}::/64</code>, z. B. <code>${pre}::21</code> und <code>${pre}::22</code> im Bereich der Endgeräte (der PC hat ::20). Netzwerkgeräte bleiben bei ::1, ::2 usw. Die Adressen müssen sich natürlich unterscheiden.</p>`,
          },
          {
            id: 'e', label: 'e)',
            prompt: '<p>Auf dem Sensor soll per Kommandozeile geprüft werden, ob das eigene Loopback-Interface und das Standardgateway erreichbar sind. Geben Sie die Befehle an.</p>',
            fields: [
              f.text('lo', 'Loopback prüfen', 1, { check: (s) => { const t = s.trim().toLowerCase().split(/\s+/); return ['ping', 'ping6'].includes(t[0]) && sameAddr(t[t.length - 1], [0, 0, 0, 0, 0, 0, 0, 1]); }, display: 'ping ::1', placeholder: 'befehl adresse' }),
              f.text('gw', 'Gateway prüfen', 1, { check: (s) => { const t = s.trim().toLowerCase().split(/\s+/); return ['ping', 'ping6', 'traceroute', 'tracert', 'traceroute6'].includes(t[0]) && sameAddr(t[t.length - 1], routerG); }, display: 'ping ' + router, example: 'ping ' + router, wide: true }),
            ],
          },
          {
            id: 'f', label: 'f)',
            prompt: `<p>Der Befehl <code>ip addr</code> zeigt auf dem Sensor zusätzlich die Adresse <code>${ll}/64</code> an, obwohl Sie sie nicht konfiguriert haben.</p>`,
            fields: [
              f.select('art', 'Um welche Adressart handelt es sich?', ['Global Unicast', 'Link-Local-Adresse', 'Unique Local Address', 'Multicast-Adresse'], 1, 1),
              f.free('warum', 'Warum ist sie vorhanden?', 1, '<p>Jede IPv6-Schnittstelle bildet <strong>automatisch</strong> eine Link-Local-Adresse (Präfix fe80::/10), meist aus der MAC-Adresse oder zufällig. Sie gilt nur im lokalen Netzsegment und wird z. B. für die Nachbarerkennung gebraucht.</p>', { rows: 2 }),
            ],
          },
          {
            id: 'g', label: 'g)',
            prompt: `<p>Für die Produktion werden <strong>${qty} robuste Tablets</strong> gebraucht. Es liegen drei unverbindliche Angebote vor:</p>
              ${fig.table(['', ...V.map((v) => v.nm)], [
                ['Listenpreis je Stück (netto)', ...V.map((v) => eur(v.list))],
                ['Lieferbedingung', ...V.map((v) => v.ship[0])],
                ['Lieferzeit', ...V.map((v) => `${v.weeks} Woche${v.weeks > 1 ? 'n' : ''}`)],
                ['Qualität (Testbericht)', ...V.map((v) => v.qual[0])],
                ['Erfahrungen anderer Kunden', ...V.map((v) => v.feed[0])],
              ])}
              <p>Berechnen Sie den Bezugspreis je Stück. Bewerten Sie dann jedes Kriterium mit 1 (schlechtestes) bis 3 (bestes Angebot), berechnen Sie die gewichteten Summen und wählen Sie den Lieferanten aus.</p>
              ${fig.table(['Kriterium', 'Gewichtung'], crit.map((c, j) => [c, W[j]]))}`,
            fields: [
              ...V.map((v, k) => f.num('bez' + k, `Bezugspreis ${v.nm.split(',')[0]}`, v.bez, 1, { unit: 'EUR' })),
              ...V.map((v, k) => f.num('sum' + k, `Gewichtete Summe ${v.nm.split(',')[0]}`, totals[k], 1.5)),
              f.select('win', 'Gewählter Lieferant', V.map((v) => v.nm), win, 1),
              f.num('ges', 'Gesamter Bezugspreis der Bestellung beim gewählten Lieferanten', V[win].bez * qty, 1.5, { unit: 'EUR' }),
            ],
            explanation: fig.table(['Kriterium', 'Gew.', ...V.map((v) => v.nm.split(',')[0])], crit.map((c, j) => [c, W[j], ...V.map((v) => `${v.p[j]} → ${v.p[j] * W[j]}`)]).concat([['<strong>Summe</strong>', '', ...totals.map((t) => `<strong>${t}</strong>`)]])) +
              `<p>Bezugspreis = Listenpreis + Bezugskosten (Fracht): ${V.map((v) => `${eur(v.list)} + ${eur(v.ship[1])} = ${eur(v.bez)}`).join(' · ')}</p><p>Gewählt: <strong>${V[win].nm}</strong>. ${qty} × ${eur(V[win].bez)} = <strong>${eur(V[win].bez * qty)}</strong></p>`,
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 4
  const task4 = {
    id: 't4',
    title: '4. Aufgabe – Produktionsdaten und Anlagensteuerung',
    points: 24,
    build(rng, ctx) {
      const id = rng.int(100000, 999999);
      const t = rng.pick([2, 3, 4, 5, 6, 8]);
      const w = rng.step(100, 600, 50), l = rng.step(200, 1200, 100);

      const roles = ['Breite', 'Länge', 'Stärke', 'Menge'];
      const perm = rng.shuffle([0, 1, 2, 3]); // perm[rolle] = Index im Array
      const [ib, il, is, im] = perm;
      const setOk = `setMasse(daten[${ib}], daten[${il}], daten[${is}])`;
      const setOpts = rng.shuffle([setOk, `setMasse(daten[${il}], daten[${ib}], daten[${is}])`, `setMasse(daten[${ib}], daten[${il}], daten[${im}])`, 'produziere()']);
      const loopOk = `wiederhole solange i < daten[${im}] und notAus = false`;
      const loopOpts = rng.shuffle([loopOk, `wiederhole solange i <= daten[${im}] und notAus = false`, `wiederhole solange i < daten[${im}] oder notAus = false`, `wiederhole solange i < daten[${is}] und notAus = false`]);
      const bodyOpts = rng.shuffle(['i = i + 1', 'produziere()', 'notAus = getNotAus()', 'i = 0', 'notAus = true', setOk]);
      const bodyOk = ['i = i + 1', 'produziere()', 'notAus = getNotAus()'].map((x) => bodyOpts.indexOf(x));

      const attrOpts = rng.shuffle(['AnlagenNr', 'Bezeichnung', 'Baujahr', 'Stärkenbereich (Spezifikation)', 'AuftragNr', 'Breite', 'Länge', 'Stärke', 'Menge', 'Zeitstempel', 'Kundenname', 'Verkaufspreis']);
      const anl = ['AnlagenNr', 'Bezeichnung', 'Baujahr', 'Stärkenbereich (Spezifikation)'].map((x) => attrOpts.indexOf(x));
      const prod = ['AuftragNr', 'Breite', 'Länge', 'Stärke', 'Menge', 'Zeitstempel'].map((x) => attrOpts.indexOf(x));
      const keyOpts = ['AnlagenNr', 'Bezeichnung', 'AuftragNr', 'Zeitstempel'];

      const SQLT = 'Fertigungsauftrag';
      return {
        intro: `<p>Die Fertigungsaufträge werden in einer SQL-Datenbank gespeichert und an die ${ctx.firma.anlage} übergeben. Alle Werte sind Ganzzahlen, Maße in Millimetern.</p>
          ${fig.table(['Tabelle ' + SQLT], [['AuftragNr (PK)'], ['Breite'], ['Laenge'], ['Staerke'], ['Menge']])}`,
        parts: [
          {
            id: 'aa', label: 'aa)',
            prompt: `<p>Schreiben Sie eine SQL-Abfrage, die Breite, Länge, Stärke und Menge des Auftrags <strong>${id}</strong> ausgibt. Die Auftragsnummer selbst soll nicht ausgegeben werden.</p>`,
            fields: [f.free('q1', 'SQL-Abfrage', 3, `<pre class="sql">SELECT Breite, Laenge, Staerke, Menge\nFROM ${SQLT}\nWHERE AuftragNr = ${id};</pre><p>1 Punkt Spaltenliste, 1 Punkt FROM, 1 Punkt WHERE.</p>`, { rows: 3 })],
          },
          {
            id: 'ab', label: 'ab)',
            prompt: `<p>Wie viele Aufträge mit einer Stärke von <strong>${t} mm</strong> sind gespeichert? Schreiben Sie die SQL-Abfrage.</p>`,
            fields: [f.free('q2', 'SQL-Abfrage', 4, `<pre class="sql">SELECT COUNT(*) AS AnzahlAuftraege\nFROM ${SQLT}\nWHERE Staerke = ${t};</pre><p>Auch richtig: <code>SELECT Staerke, COUNT(*) FROM ${SQLT} GROUP BY Staerke HAVING Staerke = ${t};</code></p>`, { rows: 3 })],
          },
          {
            id: 'ac', label: 'ac)',
            prompt: `<p>Ermitteln Sie die <strong>Gesamtmenge</strong> aller gefertigten Teile mit ${t} mm Stärke, ${w} mm Breite und ${l} mm Länge. Schreiben Sie die SQL-Abfrage.</p>`,
            fields: [f.free('q3', 'SQL-Abfrage', 4, `<pre class="sql">SELECT SUM(Menge) AS Gesamtmenge\nFROM ${SQLT}\nWHERE Staerke = ${t} AND Breite = ${w} AND Laenge = ${l};</pre><p>Entscheidend ist <code>SUM(Menge)</code>. <code>COUNT</code> würde nur die Aufträge zählen, nicht die Stückzahl.</p>`, { rows: 3 })],
          },
          {
            id: 'b', label: 'b)',
            prompt: `<p>Die Auftragsdaten werden im Array <code>daten[]</code> an die Funktion <code>starteAuftrag(daten[])</code> übergeben. Die Belegung: ${roles.map((r, k) => `daten[${perm[k]}] = ${r}`).sort().join(', ')}.</p>
              <p>Für die Anlage gibt es diese Funktionen:</p>
              ${ul(['<code>setMasse(int breite, int laenge, int staerke)</code> – stellt die Maße ein', '<code>produziere()</code> – fertigt genau ein Teil', '<code>bool getNotAus()</code> – liefert <code>true</code>, wenn der Not-Aus ausgelöst ist'])}
              <p>Die Anlage darf nur laufen, solange der Not-Aus nicht ausgelöst ist. Ergänzen Sie das Struktogramm so, dass die geforderte Menge produziert wird.</p>`,
            figure: fig.struktogramm('starteAuftrag(daten[])', ['int i = 0', 'bool notAus = getNotAus()', '①'], '②', ['③', '③', '③']),
            fields: [
              f.select('s1', '① Anweisung vor der Schleife', setOpts, setOpts.indexOf(setOk), 2),
              f.select('s2', '② Schleifenkopf', loopOpts, loopOpts.indexOf(loopOk), 2),
              f.multi('s3', '③ Die drei Anweisungen im Schleifenkörper (Reihenfolge beliebig)', bodyOpts, bodyOk, 3),
            ],
            explanation: fig.struktogramm('starteAuftrag(daten[])', ['int i = 0', 'bool notAus = getNotAus()', setOk], loopOk, ['produziere()', 'i = i + 1', 'notAus = getNotAus()']) +
              '<p>Die Maße werden einmal vor der Schleife gesetzt. In der Schleife wird ein Teil produziert, der Zähler erhöht und der Not-Aus erneut abgefragt. Ohne die erneute Abfrage würde ein Not-Aus während der Produktion nicht bemerkt.</p>',
          },
          {
            id: 'c', label: 'c)',
            prompt: `<p>Die Datenbank soll erweitert werden. In der Halle stehen mehrere Anlagen. Für jede Anlage werden eine eindeutige Anlagennummer, die Bezeichnung, das Baujahr und der Stärkenbereich gespeichert, den sie verarbeiten kann (z. B. 2–6 mm). Für jede Anlage werden außerdem alle Fertigungsaufträge (Breite, Länge, Stärke, Menge) mit Zeitstempel gespeichert. Jeder Auftrag läuft auf genau einer Anlage.</p>
              <p>Vervollständigen Sie das ER-Modell mit den Entitäten <strong>Anlage</strong> und <strong>Fertigungsauftrag</strong>.</p>`,
            fields: [
              f.select('kard', 'Kardinalität Anlage : Fertigungsauftrag', ['1:1', '1:n', 'n:1', 'm:n'], 1, 1),
              f.multi('aa', 'Attribute der Entität Anlage', attrOpts, anl, 2),
              f.multi('pa', 'Attribute der Entität Fertigungsauftrag', attrOpts, prod, 2),
              f.select('pk1', 'Primärschlüssel von Anlage', keyOpts, 0, 0.5),
              f.select('pk2', 'Primärschlüssel von Fertigungsauftrag', keyOpts, 2, 0.5),
            ],
            explanation: '<p>Anlage(<u>AnlagenNr</u>, Bezeichnung, Baujahr, Stärkenbereich) <strong>1 : n</strong> Fertigungsauftrag(<u>AuftragNr</u>, Breite, Länge, Stärke, Menge, Zeitstempel, AnlagenNr#). Eine Anlage fertigt viele Aufträge, jeder Auftrag läuft auf einer Anlage. Kundenname und Verkaufspreis werden laut Aufgabe nicht gespeichert.</p>',
          },
        ],
      };
    },
  };

  AP1.registerSet({
    id: 'uebung-7',
    kind: 'exam',
    order: 30,
    title: 'Übungsprüfung 7',
    subtitle: 'Einrichten eines IT-gestützten Arbeitsplatzes · 4 Aufgaben · 100 Punkte',
    durationMin: 90,
    context(rng) { return { firma: rng.pick(FIRMEN) }; },
    intro(ctx) {
      return `<p>Ihr Ausbildungsbetrieb, die <strong>${ctx.firma.name}</strong>, ${ctx.firma.text}. Wegen stark gestiegener Nachfrage soll die Produktion ausgebaut und weiter automatisiert werden. Dafür wurde eine Arbeitsgruppe gebildet, in der Sie mitarbeiten.</p>`;
    },
    tasks: [task1, task2, task3, task4],
  });
})();
