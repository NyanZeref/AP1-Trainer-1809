/*
 * AP1 – Variante zur Prüfung Frühjahr 2024 (Einrichten eines IT-gestützten Arbeitsplatzes).
 * Themen und Aufbau orientieren sich an der Originalprüfung; Szenario, Formulierungen und
 * Zahlenwerte sind eigenständig und werden bei jedem Durchgang neu erzeugt.
 */
(function () {
  'use strict';
  const { f, util, net, fig } = AP1;
  const { fmt, eur, round, fmtDate } = util;
  const ul = (items) => '<ul>' + items.map((i) => `<li>${i}</li>`).join('') + '</ul>';

  const FIRMEN = [
    { name: 'Tidemann Formenbau GmbH', text: 'baut Spritzgussformen und Prototypen für Zulieferer der Fahrzeugindustrie' },
    { name: 'Moorwerk Präzisionsteile GmbH', text: 'fertigt Dreh- und Frästeile in Klein- und Großserien nach Kundenzeichnung' },
    { name: 'Kerbach Gerätebau GmbH', text: 'entwickelt und fertigt Gehäuse und Halterungen für Labor- und Messgeräte' },
    { name: 'Lindqvist Modellbau GmbH', text: 'stellt Design- und Funktionsmodelle für Industriekunden her' },
  ];
  const PERSONEN = [
    { nom: 'Frau Albers', dat: 'Frau Albers' },
    { nom: 'Herr Yilmaz', dat: 'Herrn Yilmaz' },
    { nom: 'Frau Petersen', dat: 'Frau Petersen' },
    { nom: 'Herr Kowalski', dat: 'Herrn Kowalski' },
    { nom: 'Frau Nguyen', dat: 'Frau Nguyen' },
  ];

  // ---------------------------------------------------------------- Aufgabe 1
  const task1 = {
    id: 't1',
    title: '1. Aufgabe – Beschaffung neuer Konstruktionsarbeitsplätze',
    points: 26,
    build(rng, ctx) {
      const n = rng.int(4, 8);
      const V = ['A', 'B', 'C', 'D'];
      const crits = rng.sample(['Prozessorleistung', 'Grafikleistung', 'Arbeitsspeicher', 'Bildschirmqualität', 'Garantie und Service'], 3).concat(['Preis']);

      let weights, scores, totals;
      for (let i = 0; i < 1000; i++) {
        const w = [rng.step(10, 40, 5), rng.step(10, 40, 5), rng.step(10, 40, 5)];
        const last = 100 - w[0] - w[1] - w[2];
        if (last < 10 || last > 40) continue;
        weights = w.concat([last]);
        scores = V.map(() => crits.map(() => rng.int(1, 4)));
        totals = scores.map((s) => s.reduce((a, p, k) => a + p * weights[k], 0));
        if (new Set(totals).size === 4) break;
      }
      const ranking = [0, 1, 2, 3].sort((a, b) => totals[b] - totals[a]);
      const missing = rng.int(0, 3);
      const vLabels = V.map((v) => 'Anbieter ' + v);

      const tbl = fig.table(
        ['Kriterium', 'Gewichtung in %', ...vLabels].map(fig.shy),
        crits.map((c, k) => [fig.shy(c), k === missing ? '<span data-slot="w"></span>' : weights[k], ...scores.map((s) => s[k])])
          .concat([[`<strong>${fig.shy('Nutzwert')}</strong>`, '100', ...V.map((v) => `<span data-slot="t${v}"></span>`)]]),
        'data nwa'
      );

      // Teil b) Kosten
      const winner = ranking[1];
      const monP = rng.step(180, 520, 10), pcP = rng.step(650, 1400, 10);
      const disc = rng.pick([3, 5, 8, 10]);
      const lifeMon = rng.pick([4, 5]), lifePc = rng.pick([3, 4]);
      const soft = rng.pick([25, 35, 40, 45, 60]), maint = rng.pick([600, 900, 1200, 1500, 1800]);
      const kMon = (n * monP * (1 - disc / 100)) / (lifeMon * 12);
      const kPc = (n * pcP * (1 - disc / 100)) / (lifePc * 12);
      const kMaint = maint / 12, kSoft = soft * n;
      const kSum = kMon + kPc + kMaint + kSoft;

      // Teil c) Anschlüsse
      const ports = rng.sample(fig.PORT_NAMES, 4);

      // Teil d) Kaufvertrag
      const add = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
      const order = new Date(2025, rng.int(0, 9), rng.int(1, 25));
      const hasAb = rng.chance(0.5);
      const ab = add(order, rng.int(2, 5));
      const del = add(order, rng.int(18, 40));
      const inv = add(del, rng.int(1, 4));
      const dOpts = [`am ${fmtDate(order)} mit dem Absenden der Bestellung`];
      if (hasAb) dOpts.push(`am ${fmtDate(ab)} mit dem Eingang der Auftragsbestätigung`);
      dOpts.push(`am ${fmtDate(del)} mit der Lieferung der Monitore`);
      dOpts.push(`am ${fmtDate(inv)} mit dem Eingang der Rechnung`);
      const dAnswer = hasAb ? 1 : 2;

      return {
        intro: `<p>Die ${ctx.firma.name} richtet ${n} neue Arbeitsplätze für die 3D-Konstruktion ein. Sie gehören zum Projektteam, das die Anschaffung vorbereitet.</p>`,
        parts: [
          {
            id: 'aa', label: 'aa)',
            prompt: `<p>Vier Anbieter wurden mit einer Nutzwertanalyse verglichen. Jedes Kriterium wurde mit 1 (schlecht) bis 4 (sehr gut) Punkten bewertet. Eine Gewichtung fehlt in der Tabelle.</p>
              <p>Ermitteln Sie die fehlende Gewichtung und berechnen Sie für jeden Anbieter den Nutzwert (Summe aus Gewichtung × Punkte). Legen Sie danach die Rangfolge fest, beginnend mit dem höchsten Nutzwert.</p>`,
            figure: tbl,
            fields: [
              f.num('w', `Fehlende Gewichtung „${crits[missing]}“`, weights[missing], 1, { unit: '%' }),
              ...V.map((v, i) => f.num('t' + v, `Nutzwert Anbieter ${v}`, totals[i], 0.5)),
              ...[0, 1, 2, 3].map((r) => f.select('r' + (r + 1), `Platz ${r + 1}`, vLabels, ranking[r], 0.25)),
            ],
            explanation: `<p>Fehlende Gewichtung: 100 − ${weights.filter((_, k) => k !== missing).join(' − ')} = <strong>${weights[missing]} %</strong></p>
              ${ul(V.map((v, i) => `Anbieter ${v}: ${crits.map((_, k) => `${weights[k]}·${scores[i][k]}`).join(' + ')} = <strong>${totals[i]}</strong>`))}
              <p>Rangfolge: ${ranking.map((i) => 'Anbieter ' + V[i]).join(' → ')}</p>`,
          },
          {
            id: 'ab', label: 'ab)',
            prompt: `<p>In der Projektbesprechung wird entschieden: Die Konstruktionssoftware darf nur auf eigenen Servern im Haus betrieben werden (On-Premises). <strong>Anbieter ${V[ranking[0]]}</strong> liefert die Software ausschließlich als Software as a Service (SaaS) aus der Cloud.</p>
              <p>Welcher Anbieter erhält unter dieser Bedingung den Auftrag?</p>`,
            fields: [f.select('win', 'Den Auftrag erhält', vLabels, winner, 2)],
            explanation: `<p>Anbieter ${V[ranking[0]]} hat zwar den höchsten Nutzwert, scheidet aber aus, weil SaaS die Bedingung „nur On-Premises“ nicht erfüllt (K.-o.-Kriterium). Den Auftrag erhält der Zweitplatzierte, <strong>Anbieter ${V[winner]}</strong>.</p>`,
          },
          {
            id: 'b', label: 'b)',
            prompt: `<p>Anbieter ${V[winner]} schickt ein freibleibendes Angebot:</p>
              ${fig.table(['Position', 'Preis'], [
                ['Monitor (je Stück)', eur(monP)],
                ['PC (je Stück)', eur(pcP)],
                ['Rabatt auf PCs und Monitore', disc + ' %'],
                ['Softwarelizenz (Miete)', eur(soft) + ' pro Monat und Arbeitsplatz'],
                ['Wartungsvertrag', eur(maint) + ' pro Jahr für alle Geräte'],
              ])}
              <p>Die Monitore sollen ${lifeMon} Jahre, die PCs ${lifePc} Jahre genutzt werden. Berechnen Sie die monatlichen Kosten für alle ${n} Arbeitsplätze. Die Anschaffungskosten werden gleichmäßig auf die Nutzungsdauer verteilt. Runden Sie auf zwei Nachkommastellen.</p>`,
            fields: [
              f.num('mon', 'Monitore pro Monat', round(kMon, 2), 2, { unit: 'EUR', tol: 0.02 }),
              f.num('pc', 'PCs pro Monat', round(kPc, 2), 2, { unit: 'EUR', tol: 0.02 }),
              f.num('wart', 'Wartung pro Monat', round(kMaint, 2), 1, { unit: 'EUR', tol: 0.02 }),
              f.num('soft', 'Software pro Monat', round(kSoft, 2), 1, { unit: 'EUR', tol: 0.02 }),
              f.num('sum', 'Gesamtkosten pro Monat', round(kSum, 2), 1, { unit: 'EUR', tol: 0.04 }),
            ],
            explanation: ul([
              `Monitore: ${n} × ${eur(monP)} − ${disc} % = ${eur(n * monP * (1 - disc / 100))} ÷ ${lifeMon * 12} Monate = <strong>${eur(round(kMon, 2))}</strong>`,
              `PCs: ${n} × ${eur(pcP)} − ${disc} % = ${eur(n * pcP * (1 - disc / 100))} ÷ ${lifePc * 12} Monate = <strong>${eur(round(kPc, 2))}</strong>`,
              `Wartung: ${eur(maint)} ÷ 12 = <strong>${eur(round(kMaint, 2))}</strong>`,
              `Software: ${n} × ${eur(soft)} = <strong>${eur(kSoft)}</strong>`,
              `Summe: <strong>${eur(round(kSum, 2))}</strong>`,
            ]),
          },
          {
            id: 'c', label: 'c)',
            prompt: '<p>Die gelieferten Monitore haben verschiedene Videoanschlüsse. Ordnen Sie jeder Abbildung (Vorderansicht der Buchse) den passenden Anschluss zu.</p>',
            figure: `<div class="ports">${ports.map((p, i) => `<figure>${fig.port(p)}<figcaption>Bild ${i + 1}</figcaption></figure>`).join('')}</div>`,
            fields: ports.map((p, i) => f.select('p' + (i + 1), `Bild ${i + 1}`, fig.PORT_NAMES, fig.PORT_NAMES.indexOf(p), 1)),
            explanation: ul([
              '<strong>HDMI</strong>: flach, beide unteren Ecken abgeschrägt',
              '<strong>DisplayPort</strong>: flach, nur <em>eine</em> Ecke abgeschrägt',
              '<strong>USB-C</strong>: klein, oval und symmetrisch (verdrehsicher)',
              '<strong>DVI</strong>: breit, Pin-Raster in drei Reihen und ein flacher Kontakt an der Seite',
              '<strong>VGA</strong>: trapezförmig, 15 runde Pins in drei Reihen',
            ]),
          },
          {
            id: 'd', label: 'd)',
            prompt: `<p>Das Angebot von Anbieter ${V[winner]} war als „freibleibend“ (unverbindlich) gekennzeichnet. Die Monitore wurden am ${fmtDate(order)} bestellt. ${hasAb ? `Am ${fmtDate(ab)} traf die Auftragsbestätigung des Lieferanten ein.` : 'Der Lieferant hat keine Auftragsbestätigung geschickt.'} Geliefert wurde am ${fmtDate(del)}, die Rechnung kam am ${fmtDate(inv)}.</p>
              <p>Wann ist der Kaufvertrag zustande gekommen? Begründen Sie Ihre Antwort.</p>`,
            fields: [
              f.select('when', 'Der Kaufvertrag kam zustande …', dOpts, dAnswer, 1),
              f.free('why', 'Begründung', 1,
                hasAb
                  ? '<p>Da das Angebot unverbindlich war, ist die <strong>Bestellung der Antrag</strong> (1. Willenserklärung). Die <strong>Auftragsbestätigung ist die Annahme</strong> (2. übereinstimmende Willenserklärung). Mit ihrem Eingang ist der Vertrag geschlossen.</p>'
                  : '<p>Da das Angebot unverbindlich war, ist die <strong>Bestellung der Antrag</strong> (1. Willenserklärung). Ohne Auftragsbestätigung nimmt der Lieferant den Antrag durch <strong>schlüssiges Handeln an, also durch die Lieferung</strong> (2. übereinstimmende Willenserklärung).</p>',
                { rows: 3 }),
            ],
          },
          {
            id: 'e', label: 'e)',
            prompt: '<p>Nennen Sie drei Punkte, die inhaltlich in einem Kaufvertrag festgelegt werden. Gemeint sind nicht die rechtlichen Bestandteile wie die Willenserklärungen.</p>',
            fields: [f.free('inh', 'Ihre Antwort', 3, ul(['Art und Beschaffenheit der Ware', 'Menge', 'Preis', 'Zahlungsbedingungen (z. B. Zahlungsziel, Skonto)', 'Lieferbedingungen (z. B. Versandkosten)', 'Liefertermin', 'Erfüllungsort / Gerichtsstand']) + '<p>Je richtiger Nennung 1 Punkt, höchstens 3 Punkte.</p>')],
          },
          {
            id: 'fa', label: 'fa)',
            prompt: '<p>Der Kunde legt Wert darauf, dass der Kaufvertrag reibungslos erfüllt wird. Nennen Sie zwei typische Störungen bei der Erfüllung eines Kaufvertrags, die vom Verkäufer ausgehen.</p>',
            fields: [f.free('stoer', 'Ihre Antwort', 2, ul(['Lieferungsverzug (Ware kommt zu spät)', 'Mangelhafte Lieferung (Schlechtleistung, falsche Menge oder Art)']) + '<p>Je Störung 1 Punkt. Annahme- oder Zahlungsverzug gehen vom Käufer aus und zählen hier nicht.</p>', { rows: 3 })],
          },
          {
            id: 'fb', label: 'fb)',
            prompt: '<p>Geben Sie zu jeder Ihrer Störungen aus fa) eine Maßnahme an, mit der der Kunde ihr vorbeugen kann.</p>',
            fields: [f.free('mass', 'Ihre Antwort', 2, ul([
              'Lieferungsverzug: fixen Liefertermin oder eine Vertragsstrafe vereinbaren, rechtzeitig bestellen, Liefertermine überwachen',
              'Mangelhafte Lieferung: zuverlässige Lieferanten auswählen, Qualitätsanforderungen genau festlegen, Ware sofort bei Eingang prüfen',
            ]) + '<p>Andere sinnvolle Maßnahmen sind ebenfalls richtig.</p>', { rows: 3 })],
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 2
  const LAYERS = [
    '7 – Anwendungsschicht (Application)',
    '6 – Darstellungsschicht (Presentation)',
    '5 – Sitzungsschicht (Session)',
    '4 – Transportschicht (Transport)',
    '3 – Vermittlungsschicht (Network)',
    '2 – Sicherungsschicht (Data Link)',
    '1 – Bitübertragungsschicht (Physical)',
  ];
  const OSI_POOL = {
    7: ['DHCP', 'DNS', 'HTTPS'],
    4: ['TCP', 'UDP'],
    3: ['IPv4-Adresse', 'Verbindungslokale IPv6-Adresse', 'Router'],
    2: ['Physische Adresse (MAC-Adresse)', 'Switch'],
    1: ['Netzwerkbuchse mit LED', 'Patchkabel (Kupfer)'],
  };

  const task2 = {
    id: 't2',
    title: '2. Aufgabe – Netzwerkverbindung prüfen',
    points: 24,
    build(rng) {
      const base = net.randomPrivateLan(rng);
      const ownIp = base + '.' + rng.int(20, 199);
      const gwIp = base + '.' + rng.pick([1, 1, 254]);
      const ownMac = net.randomMac(rng), gwMac = net.randomMac(rng);
      const iid = net.eui64Groups(ownMac);
      const ll = 'fe80::' + net.groupsShort(iid);
      const llFull = '0000:0000:0000:' + net.groupsFull(iid);
      const llFullAll = 'fe80:' + llFull;
      const zone = rng.int(3, 21);
      const showGw = rng.chance(0.6), showDns = showGw && rng.chance(0.5);

      const lines = [
        ['Physische Adresse', net.macWindows(ownMac)],
        ['DHCP aktiviert', 'Ja'],
        ['Autokonfiguration aktiviert', 'Ja'],
        ['Verbindungslokale IPv6-Adresse', ll + '%' + zone + '(Bevorzugt)'],
        ['IPv4-Adresse', ownIp + '(Bevorzugt)'],
        ['Subnetzmaske', '255.255.255.0'],
      ];
      if (showGw) lines.push(['Standardgateway', gwIp]);
      if (showDns) lines.push(['DNS-Server', gwIp]);
      const ipcfg = fig.terminal(lines, 'Abb. 1 – Auszug aus „ipconfig /all“');

      const arp = fig.terminal([
        'PS C:\\> arp -a',
        '',
        `Schnittstelle: ${ownIp} --- 0x${zone.toString(16)}`,
        '  Internetadresse       Physische Adresse     Typ',
        '  ' + gwIp.padEnd(22) + net.macArp(gwMac).padEnd(22) + 'dynamisch',
      ], 'Abb. 2 – Ausgabe von „arp -a“ (Auszug)');

      const layers = rng.sample([7, 4, 3, 2, 1], 4);
      const osi = layers.map((l) => ({ term: rng.pick(OSI_POOL[l]), layer: l }));

      const dhcpOpts = lines.map((l) => l[0]);
      const dhcpCorrect = dhcpOpts.map((o, i) => (['IPv4-Adresse', 'Subnetzmaske', 'Standardgateway', 'DNS-Server'].includes(o) ? i : -1)).filter((i) => i >= 0);

      const gOpts = rng.shuffle([ownIp, gwIp, net.macWindows(ownMac), net.macWindows(gwMac)]);
      const gi = (v) => gOpts.indexOf(v);

      const macBytes = ownMac.map((b) => b.toString(16).padStart(2, '0'));
      const flipped = (ownMac[0] ^ 2).toString(16).padStart(2, '0');

      return {
        intro: '<p>Nachdem ein neuer Konstruktionsarbeitsplatz aufgebaut ist, prüfen Sie seine Netzwerkanbindung und werten die Ergebnisse aus.</p>',
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: '<p>An der Netzwerkbuchse des PCs befindet sich oben rechts eine Leuchtdiode (LED). Erklären Sie, was der jeweilige Zustand der LED über die Netzwerkverbindung aussagt.</p>',
            figure: `<figure class="fig-center">${fig.rj45(rng.pick(['#3fd16b', '#f2a33a']))}<figcaption>Netzwerkbuchse des PCs</figcaption></figure>`,
            fields: [
              f.free('on', 'Die LED leuchtet dauerhaft:', 2, '<p>Es besteht eine <strong>physische Verbindung (Link)</strong> zur Gegenstelle, z. B. zum Switch. Kabel und beide Ports funktionieren. Je nach Hersteller zeigt die Farbe auch die Verbindungsgeschwindigkeit an.</p>', { rows: 3 }),
              f.free('blink', 'Die LED blinkt unregelmäßig:', 2, '<p>Es werden gerade <strong>Daten gesendet oder empfangen</strong> (Aktivität, „Activity“). Das Blinken zeigt den Datenverkehr zwischen dem PC und anderen Netzwerkgeräten.</p>', { rows: 3 }),
            ],
          },
          {
            id: 'b', label: 'b)',
            prompt: '<p>Mit „ipconfig /all“ erhalten Sie die Ausgabe in Abb. 1. Ordnen Sie die folgenden Begriffe jeweils der passenden Schicht des OSI-Modells zu.</p>',
            figure: ipcfg,
            fields: osi.map((o, i) => f.select('o' + i, o.term, LAYERS, 7 - o.layer, 1)),
            explanation: ul(osi.map((o) => `${o.term} → ${LAYERS[7 - o.layer]}`)),
          },
          {
            id: 'c', label: 'c)',
            prompt: `<p>Untersuchen Sie die verbindungslokale IPv6-Adresse <code>${ll}</code> aus Abb. 1 und geben Sie die folgenden Werte an.</p>`,
            fields: [
              f.num('len', 'Länge einer IPv6-Adresse', 128, 1, { unit: 'Bit' }),
              f.text('full', 'Vollständige Schreibweise (ohne Kürzungen)', 2, {
                check: (s) => s.trim().toLowerCase().replace(/\s+/g, '').replace(/%.*$/, '') === llFullAll,
                display: llFullAll,
                placeholder: 'xxxx:xxxx:…',
              }),
              f.num('pre', 'Präfixlänge', 64, 1, { unit: 'Bit' }),
              f.text('iid', 'Interface-Identifier', 1, {
                check: (s) => net.sameHexGroups(s, iid),
                display: net.groupsShort(iid),
              }),
            ],
            explanation: `<p>IPv6-Adressen sind 128 Bit lang und bestehen aus 8 Blöcken zu je 16 Bit. Beim Ausschreiben wird „::“ durch die fehlenden Nullblöcke ersetzt, und jeder Block wird auf 4 Stellen aufgefüllt.</p>
              <p>Verbindungslokale Adressen (fe80::/10) nutzen ein 64-Bit-Präfix. Die hinteren 64 Bit sind der Interface-Identifier. Er wurde hier per <strong>modifiziertem EUI-64</strong> aus der MAC-Adresse gebildet: ${macBytes.join('-')} → <code>fffe</code> in die Mitte einfügen und im ersten Byte das 7. Bit umkehren (${macBytes[0]} → ${flipped}) = <code>${net.groupsShort(iid)}</code>.</p>`,
          },
          {
            id: 'd', label: 'd)',
            prompt: '<p>DHCP ist laut Abb. 1 aktiviert. Welche der angezeigten Einträge hat der PC vom DHCP-Server erhalten? Wählen Sie alle zutreffenden aus.</p>',
            fields: [f.multi('dhcp', 'Vom DHCP-Server zugewiesen', dhcpOpts, dhcpCorrect, 2)],
            explanation: '<p>Der DHCP-Server vergibt die IPv4-Konfiguration: IPv4-Adresse und Subnetzmaske, dazu meist Standardgateway und DNS-Server. Die MAC-Adresse ist fest in der Netzwerkkarte gespeichert. Die verbindungslokale IPv6-Adresse bildet der PC selbst (Autokonfiguration).</p>',
          },
          {
            id: 'e', label: 'e)',
            prompt: '<p>Mit „arp -a“ erhalten Sie die Ausgabe in Abb. 2. Erläutern Sie an diesem Beispiel, welche Aufgabe das Address Resolution Protocol (ARP) in einem lokalen Netz übernimmt.</p>',
            figure: arp,
            fields: [f.free('arp', 'Ihre Antwort', 3, `<p>ARP ermittelt zu einer bekannten <strong>IPv4-Adresse die zugehörige MAC-Adresse</strong>. Im LAN werden Frames auf Schicht 2 an MAC-Adressen zugestellt. Damit der PC Daten an ${gwIp} senden kann, braucht er deshalb dessen MAC-Adresse (hier ${net.macArp(gwMac)}). Die Zuordnung landet im ARP-Cache, „dynamisch“ heißt: per ARP gelernt.</p>`)],
          },
          {
            id: 'f', label: 'f)',
            prompt: '<p>Geben Sie einen Befehl an, mit dem Sie von Ihrem PC aus prüfen, ob das Gerät mit der Internetadresse aus Abb. 2 erreichbar ist.</p>',
            fields: [f.text('cmd', 'Befehl', 2, {
              check: (s) => {
                const t = s.trim().toLowerCase().split(/\s+/);
                return ['ping', 'tracert', 'traceroute', 'pathping', 'test-connection', 'test-netconnection'].includes(t[0]) && t[t.length - 1] === gwIp;
              },
              display: 'ping ' + gwIp + ' (auch: tracert ' + gwIp + ')',
              example: 'ping ' + gwIp,
              placeholder: 'z. B. befehl adresse',
            })],
          },
          {
            id: 'g', label: 'g)',
            prompt: '<p>Ordnen Sie anhand der Abbildungen 1 und 2 die IP-Adressen und physischen Adressen dem richtigen Gerät zu.</p>',
            figure: `<div class="duo">${ipcfg}${arp}</div>`,
            fields: [
              f.select('oi', 'Eigener PC – IP-Adresse', gOpts, gi(ownIp), 1),
              f.select('om', 'Eigener PC – physische Adresse', gOpts, gi(net.macWindows(ownMac)), 1),
              f.select('gi', 'Gegenstelle aus Abb. 2 – IP-Adresse', gOpts, gi(gwIp), 1),
              f.select('gm', 'Gegenstelle aus Abb. 2 – physische Adresse', gOpts, gi(net.macWindows(gwMac)), 1),
            ],
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 3
  const task3 = {
    id: 't3',
    title: '3. Aufgabe – Kundendaten und Hardware',
    points: 24,
    build(rng) {
      const N = rng.int(1500, 20000);
      const cbits = rng.pick([32, 64]);
      const cB = cbits / 8;
      const bytes = N * 3 * cB;
      const kib = bytes / 1024;

      const b = rng.pick([5, 6, 8, 10, 12, 16]);
      const colorExp = 3 * b;
      const colors = Math.pow(2, colorExp);
      const colorBytes = 3 * Math.ceil(b / 8);
      const pBase = 3 * cB, pWith = pBase + colorBytes;
      const pct = (colorBytes / pBase) * 100;

      const comps = [
        ['Mainboard', rng.step(15, 40, 5), 1],
        ['Prozessor', rng.pick([65, 105, 125, 170, 190, 253]), 1],
        ['Prozessorkühler', rng.int(4, 15), 1],
        ['Arbeitsspeicher-Modul', rng.pick([3, 4, 5]), rng.pick([2, 4])],
        ['Grafikkarte', rng.pick([160, 200, 220, 285, 320, 355, 450]), 1],
        ['M.2-SSD', rng.int(4, 9), rng.int(1, 3)],
        ['Gehäuselüfter', rng.int(2, 6), rng.int(2, 4)],
      ];
      const sumW = comps.reduce((a, c) => a + c[1] * c[2], 0);
      const buf = rng.pick([10, 15, 20]);
      const need = round(sumW * (1 + buf / 100), 2);
      const psu = Math.max(400, Math.ceil(need / 50 - 1e-9) * 50);

      const days = rng.pick([200, 210, 220, 230]), hours = rng.pick([7, 8, 9, 10]);
      const eff = rng.pick([85, 88, 90, 92]), load = rng.pick([40, 50, 60, 70]);
      const price = rng.pick([0.32, 0.35, 0.38, 0.4, 0.42]);
      const kwh = (days * hours * (psu / 1000) * (load / 100)) / (eff / 100);
      const cost = kwh * price;

      const colorNote = b % 8 === 0 ? '' : ` Jeder Farbkanal wird dabei auf ganze Byte aufgerundet gespeichert (${b} Bit → ${Math.ceil(b / 8)} Byte).`;

      return {
        intro: '<p>Ein Kunde schickt die Daten eines 3D-Laserscans als Punktwolke im Dateiformat <strong>E57</strong>. Dieses Format kennen Sie bisher nicht.</p>',
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: '<p>Nennen Sie drei Wege, wie Sie sich über ein Ihnen unbekanntes Dateiformat informieren können.</p>',
            fields: [f.free('info', 'Ihre Antwort', 3, ul(['Internetrecherche (Suchmaschine, Wikipedia)', 'Dokumentation oder Spezifikation des Formats', 'Hersteller der Software oder des Scanners fragen', 'Fachforen und Communitys', 'Fachliteratur und Handbücher', 'KI-Assistenten (Ergebnis prüfen!)', 'Kollegen oder den Kunden fragen']) + '<p>Je Nennung 1 Punkt, höchstens 3.</p>')],
          },
          {
            id: 'b', label: 'b)',
            prompt: '<p>Ihre Konstruktionssoftware kann Punktwolken nur in den Formaten LAS oder PTS einlesen. Beschreiben Sie eine Möglichkeit, die Kundendaten trotzdem zu nutzen.</p>',
            fields: [f.free('conv', 'Ihre Antwort', 2, ul(['Daten mit einem Konverter (Programm oder Online-Dienst) in LAS/PTS umwandeln', 'Prüfen, ob die Software ein Import-Plugin für E57 hat', 'Datei in einer anderen Software öffnen und als LAS/PTS exportieren', 'Den Kunden bitten, die Daten in einem passenden Format zu liefern']) + '<p>Bei Online-Konvertern auf den Datenschutz achten: Die Kundendaten verlassen dabei das Unternehmen.</p>', { rows: 3 })],
          },
          {
            id: 'c', label: 'c)',
            prompt: '<p>Punktwolken können als Textdatei (ASCII) oder als Binärdatei gespeichert werden. Erläutern Sie beide Varianten.</p>',
            fields: [
              f.free('ascii', 'Textdatei (ASCII)', 2, '<p>Die Werte stehen als <strong>lesbare Zeichen</strong> in der Datei, z. B. „12.375“. Man kann sie mit jedem Texteditor öffnen und bearbeiten. Die Datei ist dafür größer und wird langsamer eingelesen.</p>', { rows: 3 }),
              f.free('bin', 'Binärdatei', 2, '<p>Die Werte liegen direkt im <strong>internen Zahlenformat</strong> vor, z. B. als 4-Byte-Gleitkommazahl. Ohne passendes Programm ist der Inhalt nicht lesbar. Die Datei ist dafür kompakter und schneller zu verarbeiten.</p>', { rows: 3 }),
            ],
          },
          {
            id: 'da', label: 'da)',
            prompt: `<p>Die Punktwolke enthält <strong>${fmt(N)} Punkte</strong>. Jeder Punkt hat eine x-, y- und z-Koordinate, und jede Koordinate wird als ${cbits}-Bit-Gleitkommazahl gespeichert.</p>
              <p>Berechnen Sie den Speicherbedarf der Koordinaten in Byte und in Kibibyte (KiB). Header und Farbwerte bleiben unberücksichtigt. Runden Sie auf zwei Nachkommastellen.</p>`,
            fields: [
              f.num('byte', 'Speicherbedarf', bytes, 1, { unit: 'Byte' }),
              f.num('kib', 'Speicherbedarf', round(kib, 2), 2, { unit: 'KiB', tol: 0.01 }),
            ],
            explanation: `<p>${fmt(N)} × 3 × (${cbits} Bit ÷ 8) = ${fmt(N)} × 3 × ${cB} Byte = <strong>${fmt(bytes)} Byte</strong></p><p>${fmt(bytes)} Byte ÷ 1.024 = <strong>${fmt(round(kib, 2))} KiB</strong></p>`,
          },
          {
            id: 'db', label: 'db)',
            prompt: `<p>Zusätzlich soll jeder Punkt eine Farbe im RGB-Farbraum erhalten, mit <strong>${b} Bit pro Farbkanal</strong>. Wie viele verschiedene Farben lassen sich so darstellen?</p>`,
            fields: [f.text('col', 'Anzahl Farben', 2, {
              check: (s) => {
                const t = s.trim().replace(/\s+/g, '');
                const m = t.match(/^2\^(\d+)$/);
                if (m) return Number(m[1]) === colorExp;
                return AP1.scoring.numberCandidates(t).includes(colors);
              },
              display: `${fmt(colors)} (= 2^${colorExp})`,
              example: fmt(colors),
              placeholder: 'Zahl oder 2^n',
            })],
            explanation: `<p>2<sup>${b}</sup> × 2<sup>${b}</sup> × 2<sup>${b}</sup> = 2<sup>${colorExp}</sup> = <strong>${fmt(colors)}</strong> Farben</p>`,
          },
          {
            id: 'dc', label: 'dc)',
            prompt: `<p>Um wie viel Prozent steigt der Speicherbedarf pro Punkt, wenn die Farbwerte aus db) zusätzlich zu den Koordinaten aus da) gespeichert werden?${colorNote}</p>`,
            fields: [
              f.num('ohne', 'Speicher pro Punkt ohne Farbe', pBase, 1, { unit: 'Byte' }),
              f.num('mit', 'Speicher pro Punkt mit Farbe', pWith, 1, { unit: 'Byte' }),
              f.num('pct', 'Mehrbedarf', round(pct, 2), 1, { unit: '%', tol: 0.01 }),
            ],
            explanation: `<p>Ohne Farbe: 3 × ${cB} Byte = ${pBase} Byte. Farbe: 3 × ${Math.ceil(b / 8)} Byte = ${colorBytes} Byte. Mit Farbe: ${pWith} Byte.</p><p>${colorBytes} ÷ ${pBase} × 100 = <strong>${fmt(round(pct, 2))} %</strong> mehr</p>`,
          },
          {
            id: 'e', label: 'e)',
            prompt: `<p>Für einen Konstruktions-PC soll das Netzteil ausgewählt werden. Lieferbar sind Netzteile von 400 W bis 1.200 W in Schritten von 50 W. Auf die Leistungsaufnahme wird ein Puffer von <strong>${buf} %</strong> aufgeschlagen.</p>`,
            figure: fig.table(['Komponente', 'Max. Leistungsaufnahme je Stück', 'Anzahl'], comps.map((c) => [c[0], c[1] + ' W', c[2]])),
            fields: [
              f.num('sum', 'Leistungsaufnahme ohne Puffer', sumW, 1, { unit: 'W' }),
              f.num('need', 'Leistungsaufnahme mit Puffer', need, 2, { unit: 'W', tol: 0.01 }),
              f.num('psu', 'Gewähltes Netzteil', psu, 1, { unit: 'W' }),
            ],
            explanation: `<p>${comps.map((c) => (c[2] > 1 ? `${c[2]} × ${c[1]} W` : `${c[1]} W`)).join(' + ')} = <strong>${sumW} W</strong></p><p>${sumW} W × ${fmt(1 + buf / 100)} = <strong>${fmt(need)} W</strong> → nächstgrößeres Netzteil: <strong>${psu} W</strong></p>`,
          },
          {
            id: 'f', label: 'f)',
            prompt: `<p>Der PC läuft an ${days} Arbeitstagen je ${hours} Stunden. Das Netzteil aus e) ist im Durchschnitt zu ${load} % ausgelastet und hat einen Wirkungsgrad von ${eff} %. Die Kilowattstunde kostet ${fmt(price, 2)} EUR.</p>
              <p>Berechnen Sie den Energiebedarf und die Stromkosten pro Jahr. Runden Sie auf zwei Nachkommastellen.</p>`,
            fields: [
              f.num('kwh', 'Energiebedarf (aus dem Stromnetz)', round(kwh, 2), 1, { unit: 'kWh', tol: 0.1 }),
              f.num('cost', 'Stromkosten', round(cost, 2), 2, { unit: 'EUR', tol: 0.05 }),
            ],
            explanation: `<p>${days} × ${hours} h × ${fmt(psu / 1000, 2)} kW × ${fmt(load / 100, 2)} ÷ ${fmt(eff / 100, 2)} = <strong>${fmt(round(kwh, 2))} kWh</strong></p><p>${fmt(round(kwh, 2))} kWh × ${fmt(price, 2)} EUR/kWh = <strong>${eur(round(cost, 2))}</strong></p>
              <p>Weil das Netzteil Verluste hat, nimmt es mehr Energie aus dem Stromnetz auf, als es abgibt. Deshalb wird durch den Wirkungsgrad geteilt.</p>`,
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 4
  const task4 = {
    id: 't4',
    title: '4. Aufgabe – Mobiles Arbeiten und IT-Sicherheit',
    points: 26,
    build(rng, ctx) {
      const p = ctx.person;
      const gib = rng.pick([1, 2, 3, 4, 6]);
      const up = rng.int(1500, 9999) / 100;
      const down = round(up * (rng.int(140, 400) / 100), 2);
      const rate = Math.round(up * 100) * 10000; // bit/s, ganzzahlig
      const bits = gib * 1024 * 1024 * 1024 * 8;
      const secs = Math.ceil(bits / rate);
      const mm = Math.floor(secs / 60), ss = secs % 60;

      return {
        intro: `<p>${p.nom} arbeitet neu in der Konstruktion und soll Aufträge zeitweise direkt beim Kunden prüfen. Dafür gibt es ein leistungsstarkes Notebook. Weil die Konstruktionsdaten sehr groß sind, werden sie bei Außenterminen auf der lokalen SSD bearbeitet.</p>`,
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: `<p>${p.nom} möchte auch im Zug und in Cafés an Kundenprojekten arbeiten. Nennen Sie drei Maßnahmen oder Verhaltensregeln, die die Vertraulichkeit der Daten schützen. Geben Sie jeweils an, was passieren kann, wenn die Regel nicht beachtet wird.</p>
              <p class="hint">Beispiel: Blickschutzfilter verwenden → sonst können Unbefugte den Bildschirm mitlesen.</p>`,
            fields: [1, 2, 3].map((i) => f.free('m' + i, `Maßnahme ${i} und Folge bei Nichtbeachtung`, 2,
              i === 1
                ? ul(['Bildschirm sperren beim Verlassen des Platzes → Fremde können auf Daten zugreifen', 'Starkes Passwort und Mehr-Faktor-Anmeldung → unberechtigter Zugang zum Gerät', 'SSD verschlüsseln (z. B. BitLocker) → bei Verlust oder Diebstahl sind die Daten lesbar', 'Nur über VPN ins Firmennetz → Daten im öffentlichen WLAN können mitgelesen werden', 'Keine vertraulichen Telefonate in der Öffentlichkeit → Mithören durch Dritte', 'Notebook nie unbeaufsichtigt lassen → Diebstahl', 'Regelmäßig auf den Firmenserver sichern → Datenverlust bei Defekt']) + '<p>Je Zeile: 1 Punkt Maßnahme, 1 Punkt passende Folge.</p>'
                : '<p>Siehe Musterlösung bei Maßnahme 1. Jede sinnvolle, noch nicht genannte Maßnahme mit passender Folge zählt.</p>',
              { rows: 2 })),
          },
          {
            id: 'b', label: 'b)',
            prompt: `<p>${p.nom} soll Daten über VPN auf dem Server der Firma sichern. Erklären Sie, wie ein VPN funktioniert.</p>`,
            fields: [f.free('vpn', 'Ihre Antwort', 2, '<p>Ein <strong>Virtual Private Network</strong> baut über ein öffentliches Netz (Internet) einen <strong>verschlüsselten Tunnel</strong> zum Firmennetz auf. Das Notebook verhält sich dann, als wäre es direkt im Firmennetz. Dritte können die übertragenen Daten nicht mitlesen oder verändern.</p>', { rows: 3 })],
          },
          {
            id: 'c', label: 'c)',
            prompt: `<p>Unterwegs ist die Internetverbindung oft schlecht. Die Sicherheitsrichtlinie schreibt deshalb vor, lokale Daten täglich vollständig auf mehreren nummerierten externen Festplatten zu sichern. Nennen Sie ${p.dat} drei Punkte, die für eine zuverlässige und sichere Sicherung zu beachten sind.</p>`,
            fields: [f.free('backup', 'Ihre Antwort', 3, ul(['Festplatten verschlüsseln (Schutz bei Verlust)', 'Festplatten reihum in fester Reihenfolge nutzen, damit mehrere Sicherungsstände vorhanden sind (z. B. Generationenprinzip)', 'Festplatten getrennt vom Notebook aufbewahren und transportieren', 'Sicherungen regelmäßig auf Lesbarkeit prüfen (Test-Wiederherstellung)', 'Sicherung dokumentieren (Datum, Festplatten-Nr.)']) + '<p>Je sinnvollem Punkt 1 Punkt.</p>')],
          },
          {
            id: 'da', label: 'da)',
            prompt: `<p>Sie erklären ${p.dat} den Begriff „Malware“ (Schadsoftware). Nennen Sie drei Arten von Malware.</p>`,
            fields: [f.free('mw', 'Ihre Antwort', 3, ul(['Virus', 'Wurm', 'Trojaner', 'Ransomware (Erpressungstrojaner)', 'Spyware / Keylogger', 'Adware', 'Backdoor', 'Scareware', 'Rootkit']) + '<p>Je Nennung 1 Punkt.</p>', { rows: 3 })],
          },
          {
            id: 'db', label: 'db)',
            prompt: '<p>Beschreiben Sie zu jeder der in da) genannten Arten ein typisches Merkmal.</p>',
            fields: [f.free('mwm', 'Ihre Antwort', 3, ul([
              '<strong>Virus</strong>: hängt sich an andere Programme oder Dateien und verbreitet sich, wenn diese ausgeführt werden',
              '<strong>Wurm</strong>: verbreitet sich selbstständig über Netzwerke, ohne Wirtsprogramm',
              '<strong>Trojaner</strong>: gibt sich als nützliches Programm aus und führt im Hintergrund Schadfunktionen aus',
              '<strong>Ransomware</strong>: verschlüsselt Daten und fordert Lösegeld',
              '<strong>Spyware / Keylogger</strong>: spioniert Nutzer aus, zeichnet z. B. Tastatureingaben und Passwörter auf',
              '<strong>Adware</strong>: blendet unerwünschte Werbung ein, wertet das Nutzerverhalten aus',
              '<strong>Backdoor</strong>: öffnet Angreifern einen versteckten Zugang am Schutz vorbei',
              '<strong>Scareware</strong>: verunsichert mit falschen Warnungen, damit Nutzer Schadsoftware installieren oder zahlen',
            ]) + '<p>Je passendem Merkmal 1 Punkt.</p>')],
          },
          {
            id: 'e', label: 'e)',
            prompt: `<p>Auf dem Notebook ist bereits ein Virenschutzprogramm installiert. Erläutern Sie drei weitere technische oder organisatorische Maßnahmen gegen Malware.</p>`,
            fields: [f.free('schutz', 'Ihre Antwort', 3, ul(['Betriebssystem und Programme regelmäßig aktualisieren', 'Software nur aus vertrauenswürdigen Quellen installieren', 'Keine unbekannten USB-Sticks oder Datenträger anschließen', 'Makros und aktive Inhalte standardmäßig deaktivieren', 'Vorsicht bei E-Mail-Anhängen und Links (Phishing)', 'Mitarbeitende regelmäßig schulen', 'Arbeiten ohne Administratorrechte', 'Firewall aktiv lassen', 'Regelmäßige Datensicherung (gegen Ransomware)']))],
          },
          {
            id: 'f', label: 'f)',
            prompt: `<p>${p.nom} möchte <strong>${gib} GiB</strong> Konstruktionsdaten über die Internetverbindung beim Kunden auf dem Firmenserver speichern. Ein Speedtest ergibt die folgenden Werte.</p>
              <p>Berechnen Sie die Übertragungsdauer. Runden Sie auf volle Sekunden <strong>auf</strong> und geben Sie das Ergebnis zusätzlich in Minuten und Sekunden an.</p>`,
            figure: fig.speedtest(fmt(down, 2), fmt(up, 2)),
            fields: [
              f.num('bits', 'Datenmenge', bits, 1, { unit: 'Bit' }),
              f.num('rate', 'Übertragungsrate', rate, 1, { unit: 'Bit/s' }),
              f.num('secs', 'Übertragungsdauer (aufgerundet)', secs, 2, { unit: 's' }),
              f.num('mm', 'davon Minuten', mm, 1, { unit: 'min' }),
              f.num('ss', 'und Sekunden', ss, 1, { unit: 's' }),
            ],
            explanation: `<p>Beim Speichern auf dem Server werden Daten <strong>hochgeladen</strong>, entscheidend ist also der Upload-Wert.</p>
              ${ul([
                `${gib} GiB × 1.024 × 1.024 × 1.024 × 8 = <strong>${fmt(bits)} Bit</strong> (binäre Einheit)`,
                `${fmt(up, 2)} Mbit/s × 1.000 × 1.000 = <strong>${fmt(rate)} Bit/s</strong> (dezimale Einheit)`,
                `${fmt(bits)} ÷ ${fmt(rate)} = ${fmt(bits / rate, 2)} s → aufgerundet <strong>${fmt(secs)} s</strong>`,
                `${fmt(secs)} s = <strong>${mm} min ${ss} s</strong>`,
              ])}`,
          },
        ],
      };
    },
  };

  AP1.registerSet({
    id: 'ap1-2024-fruehjahr',
    kind: 'exam',
    order: 10,
    title: 'AP1 – Variante Frühjahr 2024',
    subtitle: 'Einrichten eines IT-gestützten Arbeitsplatzes · 4 Aufgaben · 100 Punkte',
    durationMin: 90,
    context(rng) {
      return { firma: rng.pick(FIRMEN), person: rng.pick(PERSONEN) };
    },
    intro(ctx) {
      return `<p>Sie sind Auszubildende bzw. Auszubildender in der IT-Abteilung der <strong>${ctx.firma.name}</strong>. Das Unternehmen ${ctx.firma.text}. Alle Aufgaben beziehen sich auf diese Ausgangssituation.</p>`;
    },
    tasks: [task1, task2, task3, task4],
  });
})();
