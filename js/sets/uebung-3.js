/*
 * AP1 – Übungsprüfung 3 (Einrichten eines IT-gestützten Arbeitsplatzes).
 * Eigenständige Übungsaufgaben zu typischen AP1-Themen; Szenario, Formulierungen,
 * Grafiken und Zahlenwerte werden bei jedem Durchgang neu erzeugt.
 */
(function () {
  'use strict';
  const { f, util, net, fig } = AP1;
  const { fmt, eur, round } = util;
  const ul = (items) => '<ul>' + items.map((i) => `<li>${i}</li>`).join('') + '</ul>';

  const FIRMEN = [
    { name: 'Riegel & Brandt OHG', text: 'entwickelt elektronische Schließ- und Zutrittssysteme' },
    { name: 'Secunova OHG', text: 'stellt Ausweiskarten und Kartenleser für Unternehmen her' },
    { name: 'Lochmann Sicherheitstechnik OHG', text: 'produziert Transponder und elektronische Türschlösser' },
  ];

  // ---------------------------------------------------------------- Aufgabe 1
  const RISKS = [
    ['Nutzung des Raums durch Externe (z. B. Kunden, Dienstleister)', 'Vertrauliche Informationen auf Unterlagen, Whiteboards oder Bildschirmen gelangen an Externe'],
    ['Lose über den Boden verlegte Kabel', 'Stolpergefahr, Verbindungen werden versehentlich getrennt, Geräte können beschädigt werden'],
    ['Nutzung privater Geräte (BYOD) im Raum', 'Schadsoftware kann ins Firmennetz gelangen, Daten können unkontrolliert abfließen'],
    ['Frei zugängliche Netzwerkdosen', 'Fremde Geräte können sich mit dem Firmennetz verbinden'],
    ['Präsentationsrechner bleibt unbeaufsichtigt und angemeldet', 'Unbefugte können Daten kopieren oder Schadsoftware installieren'],
    ['Whiteboards werden nach Besprechungen nicht gereinigt', 'Nachfolgende Nutzer lesen vertrauliche Inhalte'],
  ];

  const task1 = {
    id: 't1',
    title: '1. Aufgabe – Absicherung eines Besprechungsraums',
    points: 25,
    build(rng) {
      const risks = rng.sample(RISKS, 3);
      const k = rng.int(0, 2);
      const base = k === 0 ? '192.168.' + rng.int(1, 254) : k === 1 ? '10.' + rng.int(0, 254) + '.' + rng.int(0, 254) : '172.' + rng.int(16, 31) + '.' + rng.int(0, 254);
      const dhcpStart = rng.step(20, 100, 10);
      const router = base + '.1';
      const apipa = `169.254.${rng.int(1, 254)}.${rng.int(1, 254)}`;
      const ipOk = (s) => {
        const ip = net.normIpv4(s);
        if (!ip || !ip.startsWith(base + '.')) return false;
        const h = Number(ip.split('.')[3]);
        return h >= 2 && h < dhcpStart;
      };
      const macOk = (s) => /^([0-9a-f]{2}[-:]){5}[0-9a-f]{2}$/i.test(s.trim()) || /^([0-9a-f]{4}\.){2}[0-9a-f]{4}$/i.test(s.trim());
      const cmds = ['ipconfig /all', 'getmac', 'getmac /v', 'ip link', 'ip link show', 'ip a', 'ip addr', 'ip address', 'ifconfig', 'ifconfig -a', 'get-netadapter', 'arp -a'];
      const daOpts = rng.shuffle([
        'Der PC ist auf automatischen Adressbezug (DHCP) eingestellt, hat aber keinen DHCP-Server erreicht und sich deshalb selbst eine APIPA-Adresse gegeben.',
        'Der Administrator hat diese Adresse statisch eingetragen, damit der PC im Firmennetz erreichbar ist.',
        'Es handelt sich um eine öffentliche Adresse, die der Internetanbieter zugewiesen hat.',
        'Die Adresse ist die Loopback-Adresse, mit der der PC sich selbst anspricht.',
      ]);

      return {
        intro: '<p>Ein Besprechungsraum soll nach den Empfehlungen des BSI IT-Grundschutz-Kompendiums abgesichert werden. Sie wirken an der Umsetzung mit.</p>',
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: '<p>Die Eingangstür soll eine automatische Zutrittskontrolle erhalten. Nennen Sie drei technische Möglichkeiten dafür.</p>',
            fields: [f.free('zk', 'Ihre Antwort', 3, ul(['Chipkarte bzw. RFID-Transponder mit Kartenleser', 'PIN-Eingabe über eine Zahlentastatur', 'Fingerabdruckscanner', 'Gesichts- oder Iriserkennung', 'Smartphone-App (z. B. per NFC oder Bluetooth)', 'Kombination, z. B. Karte und PIN']) + '<p>Je Nennung 1 Punkt.</p>', { rows: 3 })],
          },
          {
            id: 'b', label: 'b)',
            prompt: '<p>Beschreiben Sie jeweils das Sicherheitsrisiko der folgenden Situationen.</p><p class="hint">Beispiel: Fenster und Türen bleiben nach der Besprechung offen → Unterlagen oder Geräte können gestohlen werden.</p>',
            fields: risks.map((r, i) => f.free('r' + i, r[0], 1, `<p>${r[1]}</p>`, { rows: 2 })),
          },
          {
            id: 'c', label: 'c)',
            prompt: '<p>Im Raum steht ein Präsentationsrechner, der an Beamer bzw. Display angeschlossen wird. Begründen Sie die beiden vom BSI empfohlenen Maßnahmen.</p>',
            fields: [
              f.free('min', 'Minimalkonfiguration mit fest vorgegebener Software', 2, '<p>Weniger installierte Software bedeutet <strong>weniger Angriffsfläche</strong> und weniger Sicherheitslücken. Der Rechner ist einfacher zu pflegen, weniger fehleranfällig und für jeden Nutzer gleich.</p>', { rows: 2 }),
              f.free('netz', 'Anschluss an ein vom Firmen-LAN getrenntes Netz', 2, '<p>Wenn ein Gast oder ein infizierter USB-Stick den Rechner kompromittiert, gelangt der Angreifer <strong>nicht ins Firmennetz</strong>. Umgekehrt können Nutzer des Präsentationsrechners nicht auf interne Daten zugreifen.</p>', { rows: 2 }),
            ],
          },
          {
            id: 'da', label: 'da)',
            prompt: `<p>Der Präsentationsrechner soll eine statische Adresse erhalten. Der Administrator nennt diese Vorgaben:</p>
              ${fig.table(['Netz', 'DHCP-Bereich', 'Router'], [[`${base}.0/24`, `${base}.${dhcpStart} – ${base}.254`, router]])}
              <p>Bei der Kontrolle zeigt der PC jedoch die Adresse <code>${apipa}</code>. Wie kommt es zu dieser Adresse?</p>`,
            fields: [f.select('apipa', 'Erklärung', daOpts, daOpts.findIndex((o) => o.includes('APIPA')), 2)],
            explanation: '<p>Adressen aus 169.254.0.0/16 heißen APIPA bzw. Link-Local. Ein PC vergibt sie sich selbst, wenn er auf DHCP eingestellt ist und keinen DHCP-Server erreicht.</p>',
          },
          {
            id: 'db', label: 'db)',
            prompt: '<p>Stellen Sie die Netzwerkkonfiguration des Präsentationsrechners nach den Vorgaben des Administrators ein. Die Adresse darf nicht mit dem DHCP-Bereich oder dem Router kollidieren.</p>',
            fields: [
              f.select('mode', 'Einstellung', ['IP-Adresse automatisch beziehen', 'Folgende IP-Adresse verwenden'], 1, 1),
              f.text('ip', 'IP-Adresse', 1, { check: ipOk, display: `z. B. ${base}.10 (gültig: ${base}.2 bis ${base}.${dhcpStart - 1})`, example: `${base}.${Math.min(10, dhcpStart - 1)}`, placeholder: 'a.b.c.d', wide: true }),
              f.text('mask', 'Subnetzmaske', 1, { check: (s) => net.normIpv4(s) === '255.255.255.0', display: '255.255.255.0' }),
              f.text('gw', 'Standardgateway', 1, { check: (s) => net.normIpv4(s) === router, display: router }),
            ],
            explanation: `<p>Statisch, also „Folgende IP-Adresse verwenden“. Die Adresse muss im Netz ${base}.0/24 liegen, darf nicht die Netzadresse (.0), nicht der Router (.1) und nicht im DHCP-Bereich (ab .${dhcpStart}) sein. Gültig ist also ${base}.2 bis ${base}.${dhcpStart - 1}. /24 entspricht 255.255.255.0, das Gateway ist der Router ${router}.</p>`,
          },
          {
            id: 'dc', label: 'dc)',
            prompt: '<p>Das Netz des Präsentationsrechners ist vom Firmennetz getrennt. Im Raum gibt es eine unbeschriftete Doppel-Netzwerkdose: Eine Buchse führt ins Firmennetz, die andere ins Präsentationsnetz. Sie haben ein Patchkabel und die Kommandozeile des Präsentationsrechners. Beschreiben Sie stichpunktartig, wie Sie die richtige Buchse finden und kennzeichnen.</p>',
            fields: [f.free('dose', 'Vorgehensweise', 5, ul([
              'PC mit der statischen Konfiguration aus db) per Patchkabel an die linke Buchse anschließen',
              `Erreichbarkeit des Routers prüfen: <code>ping ${router}</code>`,
              'Antwortet der Router, ist das die Buchse des Präsentationsnetzes. Buchse beschriften (z. B. „Präsentation“), die andere mit „Firmennetz“',
              'Antwortet er nicht, Kabel in die rechte Buchse stecken und den Ping wiederholen',
              'Bei Erfolg die rechte Buchse beschriften. Ergebnis dokumentieren',
            ]) + '<p>Je sinnvollem Schritt 1 Punkt.</p>', { rows: 5 })],
          },
          {
            id: 'dd', label: 'dd)',
            prompt: '<p>Der Administrator braucht die MAC-Adresse des Präsentationsrechners. Geben Sie einen Konsolenbefehl an, der sie anzeigt, und ein Beispiel für eine MAC-Adresse in strukturierter Hexadezimalschreibweise.</p>',
            fields: [
              f.text('cmd', 'Konsolenbefehl', 2, { check: (s) => cmds.includes(s.trim().toLowerCase().replace(/\s+/g, ' ')), display: 'ipconfig /all (auch: getmac, ip link, ifconfig)', example: 'ipconfig /all' }),
              f.text('mac', 'Beispiel-MAC-Adresse', 2, { check: macOk, display: 'z. B. 3C-52-82-1A-7F-04', example: '3C-52-82-1A-7F-04', placeholder: 'xx-xx-xx-xx-xx-xx' }),
            ],
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 2
  const UCG = [
    { M: 'Mitarbeiter', A: 'Administrator', u1: 'Tür öffnen', u2: 'Tür abschließen', u3: 'Schloss programmieren', inc: 'Berechtigung prüfen',
      text: ['Ein Mitarbeiter kann Türen öffnen und abschließen. Dabei wird immer die Berechtigung geprüft.', 'Ein Administrator kann alles, was ein Mitarbeiter kann. Zusätzlich programmiert er die Schlösser. Auch dabei wird immer die Berechtigung geprüft.'] },
    { M: 'Leser', A: 'Bibliothekar', u1: 'Medium ausleihen', u2: 'Medium zurückgeben', u3: 'Bestand pflegen', inc: 'Ausweis prüfen',
      text: ['Ein Leser kann Medien ausleihen und zurückgeben. Dabei wird immer sein Ausweis geprüft.', 'Ein Bibliothekar kann alles, was ein Leser kann. Zusätzlich pflegt er den Bestand. Auch dabei wird immer der Ausweis geprüft.'] },
    { M: 'Anwender', A: 'Teamleiter', u1: 'Urlaub beantragen', u2: 'Zeiten erfassen', u3: 'Urlaub genehmigen', inc: 'Anmeldung prüfen',
      text: ['Ein Anwender kann Urlaub beantragen und Arbeitszeiten erfassen. Dabei wird immer die Anmeldung geprüft.', 'Ein Teamleiter kann alles, was ein Anwender kann. Zusätzlich genehmigt er Urlaubsanträge. Auch dabei wird immer die Anmeldung geprüft.'] },
  ];
  const REL = ['Generalisierung (Vererbung)', '«include»-Beziehung', '«extend»-Beziehung', 'Ungerichtete Assoziation'];

  const task2 = {
    id: 't2',
    title: '2. Aufgabe – Software für das Schließsystem',
    points: 25,
    build(rng) {
      const v = rng.pick(UCG);
      const shown = { M: v.M, u1: v.u1, A: '①', u2: '②', u3: '③', inc: '④', rel: '⑤' };
      const lblOpts = rng.shuffle([v.A, v.u2, v.u3, v.inc, v.M, v.u1, 'Datenbank', 'Gast']);

      // e) checkAuthority
      let rows, qid, qroom, found, comparisons, hitRow, hitCol;
      const nRows = rng.int(3, 4);
      const ids = rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], nRows).sort((a, b) => a - b);
      rows = ids.map((id) => ({ id, rooms: rng.sample([12, 14, 17, 20, 32, 47, 56, 103, 124, 154, 223, 235, 236, 312, 334, 401, 412, 518], rng.int(3, 6)) }));
      const target = rng.int(Math.max(0, nRows - 2), nRows - 1);
      qid = rows[target].id;
      found = rng.chance(0.5);
      if (found) {
        hitCol = rng.int(1, rows[target].rooms.length);
        qroom = rows[target].rooms[hitCol - 1];
      } else {
        const others = rows.filter((r, i) => i !== target).flatMap((r) => r.rooms).filter((x) => !rows[target].rooms.includes(x));
        qroom = others.length ? rng.pick(others) : 999;
      }
      hitRow = target;
      comparisons = found
        ? rows.slice(0, target).reduce((a, r) => a + r.rooms.length, 0) + hitCol
        : rows.reduce((a, r) => a + r.rooms.length, 0);
      const maxCols = Math.max(...rows.map((r) => r.rooms.length));
      const pseudo = `1  Funktion pruefeZutritt(id, raumNr)
2    Für i von 0 bis (Anzahl Zeilen von schluessel) - 1
3      Für j von 1 bis (Anzahl belegter Spalten in Zeile i) - 1
4        Wenn id = schluessel[i][0] und raumNr = schluessel[i][j] dann
5          Rückgabe wahr
6        Ende Wenn
7      Ende Für
8    Ende Für
9    Rückgabe falsch
10 Ende Funktion`;

      // f) Kosten
      const nCyl = rng.int(30, 90), pCyl = rng.step(38000, 62000, 50);
      const nTr = rng.int(40, 150), pTr = rng.step(2500, 4500, 10);
      const pDev = rng.step(150000, 300000, 1000);
      const pLic = rng.step(24900, 49900, 1000);
      const years = rng.pick([3, 4, 5, 6]);
      const cCyl = nCyl * pCyl, cTr = nTr * pTr, cLic = years * pLic;
      const netC = cCyl + cTr + pDev + cLic;
      const grossC = Math.round(netC * 1.19);
      const e = (c) => eur(c / 100);
      const kunde = rng.pick(['eine Schule', 'ein Seniorenheim', 'eine Stadtverwaltung', 'ein Hotel']);

      return {
        intro: '<p>Für die Schließsysteme wird eine neue Software benötigt. Sie arbeiten in der Softwareentwicklung an der Planung mit und erstellen eine Kostenübersicht für einen Kunden.</p>',
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: '<p>Wegen eines Personalengpasses wird überlegt, die Entwicklung an ein anderes Unternehmen zu vergeben. Nennen Sie zwei Argumente gegen diese Fremdvergabe.</p>',
            fields: [f.free('fremd', 'Ihre Antwort', 2, ul(['Know-how über die eigene Sicherheitstechnik gelangt nach außen', 'Abhängigkeit vom Dienstleister (Wartung, Weiterentwicklung)', 'Höherer Abstimmungs- und Kontrollaufwand', 'Sicherheits- und Datenschutzbedenken bei sensiblen Schließdaten', 'Eigenes Wissen wird nicht aufgebaut']), { rows: 3 })],
          },
          {
            id: 'b', label: 'b)',
            prompt: '<p>Die Software wird selbst entwickelt. Nennen Sie ein allgemeines Kriterium für die Wahl der Programmiersprache und begründen Sie es kurz.</p>',
            fields: [f.free('sprache', 'Kriterium und Begründung', 3, ul(['<strong>Eignung für die Aufgabe</strong>: Manche Sprachen passen besser zu bestimmten Anwendungen (z. B. hardwarenah, Web)', '<strong>Know-how der Entwickler</strong>: Vorhandene Erfahrung spart Einarbeitung und Fehler', '<strong>Verfügbare Bibliotheken und Frameworks</strong>: beschleunigen die Entwicklung', '<strong>Zukunftssicherheit</strong>: Wird die Sprache weiter gepflegt?', '<strong>Plattform und Performance</strong>: Läuft sie auf der Zielhardware schnell genug?']) + '<p>1 Punkt Kriterium, 2 Punkte Begründung.</p>', { rows: 3 })],
          },
          {
            id: 'c', label: 'c)',
            prompt: '<p>Erläutern Sie den wesentlichen Unterschied zwischen Compiler- und Interpretersprachen.</p>',
            fields: [f.free('comp', 'Ihre Antwort', 3, '<p>Ein <strong>Compiler</strong> übersetzt den gesamten Quellcode <strong>vor</strong> der Ausführung einmal in Maschinencode. Das Programm läuft danach schnell und ohne Compiler. Ein <strong>Interpreter</strong> übersetzt den Code <strong>während</strong> der Ausführung Anweisung für Anweisung. Das ist langsamer, dafür lässt sich ohne Übersetzungsschritt testen, und der Code ist plattformunabhängig, solange es einen Interpreter gibt.</p>')],
          },
          {
            id: 'd', label: 'd)',
            prompt: `<p>Für die Software soll ein UML-Anwendungsfalldiagramm entstehen. Die Anforderungen:</p>${ul(v.text)}<p>Ergänzen Sie die Lücken ① bis ⑤ im Diagramm.</p>`,
            figure: fig.useCaseGen(shown),
            fields: [
              f.select('l1', 'Lücke ① (Akteur)', lblOpts, lblOpts.indexOf(v.A), 1),
              f.select('l2', 'Lücke ② (Anwendungsfall)', lblOpts, lblOpts.indexOf(v.u2), 1),
              f.select('l3', 'Lücke ③ (Anwendungsfall)', lblOpts, lblOpts.indexOf(v.u3), 1),
              f.select('l4', 'Lücke ④ (eingebundener Anwendungsfall)', lblOpts, lblOpts.indexOf(v.inc), 1),
              f.select('l5', 'Lücke ⑤ Art der Beziehung zwischen den Akteuren', REL, 0, 1),
            ],
            explanation: fig.useCaseGen(Object.assign({}, v, { rel: 'erbt von' })) + `<p>„Kann alles, was ein ${v.M} kann“ wird als <strong>Generalisierung</strong> dargestellt: ein Pfeil mit hohler Spitze vom ${v.A} zum ${v.M}. Die immer stattfindende Prüfung ist ein <strong>«include»</strong>.</p>`,
          },
          {
            id: 'e', label: 'e)',
            prompt: `<p>Eine Kollegin hat die Funktion <code>pruefeZutritt(id, raumNr)</code> geschrieben. Sie greift auf das zweidimensionale Array <code>schluessel[][]</code> zu. In Spalte 0 steht die Mitarbeiter-ID, in den weiteren Spalten die Räume, für die eine Berechtigung besteht. Zeilen- und Spaltenindex beginnen bei 0.</p>
              ${fig.table(['Zeile i', 'Spalte 0 (ID)', ...Array.from({ length: maxCols }, (_, c) => `Spalte ${c + 1}`)], rows.map((r, i) => [i, r.id, ...Array.from({ length: maxCols }, (_, c) => (r.rooms[c] != null ? r.rooms[c] : ''))]))}
              <pre class="sql">${util.esc(pseudo)}</pre>
              <p>Die Funktion wird mit <strong>id = ${qid}</strong> und <strong>raumNr = ${qroom}</strong> aufgerufen.</p>`,
            fields: [
              f.select('ret', 'Rückgabewert', ['wahr', 'falsch'], found ? 0 : 1, 2),
              f.num('cmp', 'Wie oft wird die Bedingung in Zeile 4 ausgewertet, bis die Funktion endet?', comparisons, 2),
              f.free('begr', 'Begründung', 2, found
                ? `<p>In Zeile ${hitRow} steht die ID ${qid}. Dort findet die Funktion den Raum ${qroom} in Spalte ${hitCol} und gibt <strong>wahr</strong> zurück.</p>`
                : `<p>Die ID ${qid} steht in Zeile ${hitRow}. Dort ist Raum ${qroom} nicht eingetragen. ${rows.some((r) => r.id !== qid && r.rooms.includes(qroom)) ? `Raum ${qroom} steht zwar bei einer anderen ID, aber die Bedingung verlangt, dass ID <em>und</em> Raum in derselben Zeile übereinstimmen. ` : ''}Alle Schleifen laufen durch, deshalb wird <strong>falsch</strong> zurückgegeben.</p>`,
                { rows: 3 }),
            ],
            explanation: `<p>Die Bedingung wird für jede belegte Raumspalte jeder Zeile geprüft, bis ein Treffer kommt. ${found ? `Zeilen 0 bis ${hitRow - 1}: ${rows.slice(0, hitRow).map((r) => r.rooms.length).join(' + ') || '0'} Prüfungen, in Zeile ${hitRow} noch ${hitCol}` : `Alle Zeilen: ${rows.map((r) => r.rooms.length).join(' + ')}`} = <strong>${comparisons}</strong> Auswertungen.</p>`,
          },
          {
            id: 'f', label: 'f)',
            prompt: `<p>${kunde.charAt(0).toUpperCase() + kunde.slice(1)} möchte ein Schließsystem anschaffen:</p>
              ${ul([`${nCyl} Schließzylinder zu je ${e(pCyl)}`, `${nTr} Transponder zu je ${e(pTr)}`, `ein Programmiergerät zu ${e(pDev)}`, `Verwaltungssoftware mit einer Lizenzgebühr von ${e(pLic)} pro Jahr`])}
              <p>Alle Preise sind Nettopreise. Berechnen Sie die Gesamtkosten für <strong>${years} Jahre</strong> netto und brutto (19 % Umsatzsteuer).</p>`,
            fields: [
              f.num('cyl', 'Schließzylinder gesamt', cCyl / 100, 1, { unit: 'EUR', tol: 0.01 }),
              f.num('tr', 'Transponder gesamt', cTr / 100, 1, { unit: 'EUR', tol: 0.01 }),
              f.num('lic', `Lizenzgebühren für ${years} Jahre`, cLic / 100, 1, { unit: 'EUR', tol: 0.01 }),
              f.num('net', 'Gesamtkosten netto', netC / 100, 1.5, { unit: 'EUR', tol: 0.01 }),
              f.num('gross', 'Gesamtkosten brutto', grossC / 100, 1.5, { unit: 'EUR', tol: 0.02 }),
            ],
            explanation: ul([
              `${nCyl} × ${e(pCyl)} = ${e(cCyl)}`,
              `${nTr} × ${e(pTr)} = ${e(cTr)}`,
              `Programmiergerät: ${e(pDev)}`,
              `${years} × ${e(pLic)} = ${e(cLic)}`,
              `Netto: <strong>${e(netC)}</strong>, brutto: ${e(netC)} × 1,19 = <strong>${e(grossC)}</strong>`,
            ]),
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 3
  const RAM = [
    { have: 'DDR4-3200', wrong: 'DDR5-4800', fast: 'DDR4-3600', gen: 'DDR4', slow: '3200 MHz' },
    { have: 'DDR5-4800', wrong: 'DDR4-3200', fast: 'DDR5-5600', gen: 'DDR5', slow: '4800 MHz' },
  ];
  const COMPAT = ['nicht kompatibel', 'kompatibel, läuft aber nur mit dem niedrigeren Takt', 'kompatibel (gleicher Typ und Takt)'];

  const task3 = {
    id: 't3',
    title: '3. Aufgabe – Beschaffung und IT-Sicherheit',
    points: 24,
    build(rng, ctx) {
      const amount = rng.step(9000, 36000, 3000);
      const p = rng.pick([4, 5, 6, 7, 8]);
      const tilg = amount / 3;
      const rest = [amount, amount - tilg, amount - 2 * tilg];
      const zins = rest.map((r) => round((r * p) / 100, 2));
      const pay = zins.map((z) => round(z + tilg, 2));
      const y = rng.pick([2025, 2026]);
      const m = rng.pick([1, 4, 7, 10]);
      const per = (i) => `01.${String(m).padStart(2, '0')}.${y + i} – ${m === 1 ? `31.12.${y + i}` : `${String(new Date(y + i + 1, m - 1, 0).getDate())}.${String(m - 1).padStart(2, '0')}.${y + i + 1}`}`;
      const n = rng.int(8, 15);

      const r = rng.pick(RAM);
      const mods = rng.shuffle([
        { name: `16 GB ${r.wrong} SO-DIMM`, c: 0 },
        { name: `16 GB ${r.fast} SO-DIMM`, c: 1 },
        { name: `16 GB ${r.have} SO-DIMM`, c: 2 },
      ]);
      const prices = rng.sample([31.8, 39.9, 44.5, 52.9, 64.9, 75.7, 82.2], 3).sort((a, b) => a - b);
      // Preise: kompatible Module unterschiedlich, das inkompatible beliebig
      mods.forEach((md, i) => { md.price = prices[i]; });
      const compat = mods.filter((md) => md.c > 0);
      const best = compat.reduce((a, b) => (a.price <= b.price ? a : b));

      return {
        intro: `<p>Die ${ctx.firma.name} schafft neue Computer an und rüstet vorhandene Notebooks auf. Sie begleiten die Beschaffung.</p>`,
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: `<p>${n} neue Computer kosten zusammen <strong>${eur(amount)}</strong>. Sie werden über ein Ratendarlehen der Bank finanziert: Nominalzins <strong>${p} % pro Jahr</strong>, Laufzeit 36 Monate, Tilgung in gleich hohen Beträgen jeweils zum Jahresende.</p>
              <p>Ermitteln Sie für jedes Jahr Restschuld, Zinsen und Zahlung sowie die Summen.</p>`,
            // Werte werden direkt in den Tilgungsplan eingetragen (Beträge in EUR)
            figure: fig.table(['Zeitraum', 'Restschuld zu Beginn', 'Zinsen', 'Tilgung', 'Zahlung'], [0, 1, 2].map((i) => [per(i),
              i === 0 ? eur(amount) : `<span data-slot="r${i + 1}"></span>`, `<span data-slot="z${i}"></span>`,
              i === 0 ? '<span data-slot="t"></span>' : '<span class="muted">wie Jahr 1</span>', `<span data-slot="p${i}"></span>`])
              .concat([['<strong>Summe</strong>', '', '<span data-slot="zs"></span>', eur(amount), '<span data-slot="ps"></span>']]), 'data nwa'),
            fields: [
              f.num('t', 'Tilgung pro Jahr', tilg, 1, { unit: 'EUR', tol: 0.01 }),
              f.num('r2', 'Restschuld Jahr 2', rest[1], 0.5, { unit: 'EUR', tol: 0.01 }),
              f.num('r3', 'Restschuld Jahr 3', rest[2], 0.5, { unit: 'EUR', tol: 0.01 }),
              ...[0, 1, 2].map((i) => f.num('z' + i, `Zinsen Jahr ${i + 1}`, zins[i], 0.5, { unit: 'EUR', tol: 0.01 })),
              ...[0, 1, 2].map((i) => f.num('p' + i, `Zahlung Jahr ${i + 1}`, pay[i], 0.5, { unit: 'EUR', tol: 0.01 })),
              f.num('zs', 'Zinsen gesamt', round(zins[0] + zins[1] + zins[2], 2), 1, { unit: 'EUR', tol: 0.01 }),
              f.num('ps', 'Zahlungen gesamt', round(pay[0] + pay[1] + pay[2], 2), 1, { unit: 'EUR', tol: 0.01 }),
            ],
            explanation: fig.table(['Jahr', 'Restschuld', 'Zinsen', 'Tilgung', 'Zahlung'], [0, 1, 2].map((i) => [i + 1, eur(rest[i]), eur(zins[i]), eur(tilg), eur(pay[i])]).concat([['Summe', '', eur(zins[0] + zins[1] + zins[2]), eur(amount), eur(pay[0] + pay[1] + pay[2])]])) +
              `<p>Beim Ratendarlehen ist die Tilgung gleich (${eur(amount)} ÷ 3). Die Zinsen (${p} % der Restschuld) sinken jedes Jahr, deshalb sinkt auch die Zahlung.</p>`,
          },
          {
            id: 'ba', label: 'ba)',
            prompt: `<p>Ein Entwicklungswerkzeug verlangt 32 GB Arbeitsspeicher. Die Notebooks der Entwickler haben <strong>16 GB ${r.have}</strong> und einen freien SO-DIMM-Steckplatz. Der Händler bietet drei Module an:</p>
              ${fig.table(['Modul', 'Preis'], mods.map((md, i) => [`Modul ${i + 1}: ${md.name}`, eur(md.price)]))}
              <p>Beurteilen Sie für jedes Modul die Kompatibilität mit dem Notebook.</p>`,
            fields: mods.map((md, i) => f.select('m' + i, `Modul ${i + 1}: ${md.name}`, COMPAT, md.c, 1)),
            explanation: `<p>${r.gen === 'DDR4' ? 'DDR4 und DDR5' : 'DDR5 und DDR4'} sind elektrisch und mechanisch nicht kompatibel (andere Kerbe, andere Spannung). Ein schnelleres Modul derselben Generation funktioniert, alle Module laufen dann aber mit dem niedrigsten gemeinsamen Takt (${r.slow}).</p>`,
          },
          {
            id: 'bb', label: 'bb)',
            prompt: '<p>Welches Modul empfehlen Sie zur Anschaffung?</p>',
            fields: [f.select('emp', 'Empfehlung', mods.map((md, i) => `Modul ${i + 1}: ${md.name}`), mods.indexOf(best), 2)],
            explanation: `<p>Beide kompatiblen Module laufen im Notebook gleich schnell (${r.slow}). Wirtschaftlich sinnvoll ist das günstigere: <strong>${best.name}</strong> für ${eur(best.price)}.</p>`,
          },
          {
            id: 'bc', label: 'bc)',
            prompt: '<p>Im Lager stehen noch einige ältere Notebooks mit Festplatte (HDD), die als Ersatzgeräte dienen sollen. Sie schlagen vor, die HDD durch eine SSD zu ersetzen. Nennen Sie drei Vorteile einer SSD.</p>',
            fields: [f.free('ssd', 'Ihre Antwort', 3, ul(['Deutlich schnellere Zugriffszeiten und Übertragungsraten', 'Kürzere Start- und Ladezeiten', 'Unempfindlich gegen Stöße (keine beweglichen Teile)', 'Geräuschlos', 'Geringerer Stromverbrauch, längere Akkulaufzeit', 'Leichter und kompakter']), { rows: 3 })],
          },
          {
            id: 'ca', label: 'ca)',
            prompt: '<p>Mit dem Hardwarelieferanten werden viele E-Mails ausgetauscht. Beschreiben Sie eine Gefahr, die von Phishing-Mails ausgeht.</p>',
            fields: [f.free('ph1', 'Ihre Antwort', 2, '<p>Über gefälschte Links oder Formulare werden <strong>Zugangsdaten abgegriffen</strong>, mit denen Angreifer an vertrauliche Daten oder Systeme gelangen. Über Anhänge kann außerdem Schadsoftware (z. B. Ransomware) eingeschleust werden. Gefälschte Zahlungsaufforderungen können zu Überweisungen an Betrüger führen.</p>', { rows: 2 })],
          },
          {
            id: 'cb', label: 'cb)',
            prompt: '<p>Nennen Sie drei Anzeichen, an denen man eine Phishing-Mail erkennen kann.</p>',
            fields: [f.free('ph2', 'Ihre Antwort', 3, ul(['Absenderadresse passt nicht zum angeblichen Absender', 'Unpersönliche Anrede', 'Rechtschreib- und Grammatikfehler', 'Zeitdruck oder Drohungen („Konto wird gesperrt“)', 'Aufforderung, Passwörter oder persönliche Daten einzugeben', 'Link-Ziel weicht vom angezeigten Text ab', 'Unerwartete Anhänge'])) ],
          },
          {
            id: 'cc', label: 'cc)',
            prompt: '<p>Nennen Sie zwei Maßnahmen, die <strong>das Unternehmen</strong> zum Schutz vor Phishing ergreifen sollte.</p>',
            fields: [f.free('ph3', 'Ihre Antwort', 2, ul(['Wirksame Spam- und Phishing-Filter einsetzen', 'Mitarbeitende regelmäßig schulen', 'Simulierte Phishing-Kampagnen zur Übung', 'Mehr-Faktor-Authentifizierung einführen', 'Links und Anhänge automatisch prüfen lassen (Sandbox)']), { rows: 2 })],
          },
          {
            id: 'cd', label: 'cd)',
            prompt: '<p>Nennen Sie zwei Verhaltensregeln, die das Unternehmen <strong>den Mitarbeitenden</strong> beim Umgang mit E-Mails vorgibt.</p>',
            fields: [f.free('ph4', 'Ihre Antwort', 2, ul(['Niemals Passwörter per E-Mail weitergeben', 'Keine Links in verdächtigen Mails anklicken', 'Anhänge unbekannter Absender nicht öffnen', 'Verdachtsfälle sofort der IT melden', 'Bei Zahlungsaufforderungen telefonisch beim Absender nachfragen']), { rows: 2 })],
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 4
  const HEFT = [
    ['Rahmenbedingungen, z. B. maximale Reaktionszeit des Systems', 0],
    ['Einhaltung des Datenschutzes als Anforderung', 0],
    ['Gewünschte Funktionen aus Sicht der Fachabteilung', 0],
    ['Festlegung, welche Teilleistungen erbracht werden sollen', 0],
    ['Technische Umsetzung mit gewählter Datenbank und Programmiersprache', 1],
    ['Zeitplan und Ansprechpartner beim Auftragnehmer', 1],
    ['Testszenarien und Abnahmekriterien', 1],
    ['Systemarchitektur der geplanten Lösung', 1],
  ];
  const ERDV = [
    { e1: 'Mitarbeiter', e2: 'Auftrag', rel: 'bearbeitet', id1: 'Mitarbeiter-ID', id2: 'Auftrag-ID', name: 'Mitarbeiter_Name', text: 'Ein Auftrag wird immer von genau einem Mitarbeiter bearbeitet. Neben dem Namen ist auch der Vorname des Mitarbeiters zu speichern. Jeder Auftrag hat einen Beginn und ein Ende der Bearbeitung.' },
    { e1: 'Techniker', e2: 'Wartungseinsatz', rel: 'führt durch', id1: 'Techniker-ID', id2: 'Einsatz-ID', name: 'Techniker_Name', text: 'Ein Wartungseinsatz wird immer von genau einem Techniker durchgeführt. Neben dem Namen ist auch der Vorname des Technikers zu speichern. Jeder Einsatz hat einen Beginn und ein Ende.' },
    { e1: 'Fahrer', e2: 'Auslieferung', rel: 'übernimmt', id1: 'Fahrer-ID', id2: 'Auslieferung-ID', name: 'Fahrer_Name', text: 'Eine Auslieferung wird immer von genau einem Fahrer übernommen. Neben dem Namen ist auch der Vorname des Fahrers zu speichern. Jede Auslieferung hat einen Beginn und ein Ende.' },
  ];

  const task4 = {
    id: 't4',
    title: '4. Aufgabe – Dokumentation, Datenmodell und Leasing',
    points: 26,
    build(rng) {
      const ex = [rng.pick(HEFT.filter((h) => h[1] === 0)), rng.pick(HEFT.filter((h) => h[1] === 1))];
      const exs = rng.shuffle(ex);
      const v = rng.pick(ERDV);
      const correct = [`${v.e1}: Vorname`, `${v.e2}: ${v.id2} (Primärschlüssel)`, `${v.e2}: Beginn`, `${v.e2}: Ende`];
      const attrOpts = rng.shuffle(correct.concat([`${v.e1}: ${v.id2}`, `${v.e1}: Beginn`, `${v.e2}: ${v.name}`, `${v.e2}: Vorname`]));

      return {
        intro: '<p>Alle Vorgänge in der Produktion sollen dokumentiert werden. Grundlage ist ein Datenmodell.</p>',
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: '<p>Auch bei internen Aufträgen werden Lasten- und Pflichtenheft erstellt. Erklären Sie jeweils den Zweck und ordnen Sie die Beispielinhalte zu.</p>',
            fields: [
              f.free('lh', 'Zweck des Lastenhefts', 2, '<p>Der <strong>Auftraggeber</strong> beschreibt darin alle Anforderungen an die Lösung, also <strong>was</strong> und <strong>wofür</strong> sie leisten soll.</p>', { rows: 2 }),
              f.free('ph', 'Zweck des Pflichtenhefts', 2, '<p>Der <strong>Auftragnehmer</strong> beschreibt darin, <strong>wie</strong> und <strong>womit</strong> er die Anforderungen aus dem Lastenheft umsetzen wird.</p>', { rows: 2 }),
              ...exs.map((h, i) => f.select('ex' + i, `Beispielinhalt: „${h[0]}“`, ['Lastenheft', 'Pflichtenheft'], h[1], 1)),
            ],
          },
          {
            id: 'b', label: 'b)',
            prompt: `<p>Erweitern Sie das Datenmodell redundanzfrei. Vorhanden ist bereits die Entität <strong>${v.e1}</strong> mit den Attributen ${v.id1} (Primärschlüssel) und ${v.name} sowie die Beziehung „${v.rel}“.</p><p>${v.text} Jede Entität braucht einen Primärschlüssel.</p>`,
            fields: [
              f.select('kard', `Kardinalität ${v.e1} : ${v.e2}`, ['1:1', '1:n', 'n:1', 'm:n'], 1, 1),
              f.multi('attr', 'Welche Attribute müssen ergänzt werden?', attrOpts, correct.map((c) => attrOpts.indexOf(c)), 5),
            ],
            explanation: `<p>${v.e1}(<u>${v.id1}</u>, ${v.name}, Vorname) <strong>1 : n</strong> ${v.e2}(<u>${v.id2}</u>, Beginn, Ende, ${v.id1}#). Ein ${v.e1} kann viele ${v.e2 === 'Auftrag' ? 'Aufträge' : v.e2 + 'e'} übernehmen, jede bzw. jeder davon hat genau einen ${v.e1}. Beginn und Ende gehören zum ${v.e2}, nicht zum ${v.e1}.</p>`,
          },
          {
            id: 'c', label: 'c)',
            prompt: '<p>Eine störanfällige Maschine zur Herstellung von Ausweiskarten soll ersetzt werden. Beschreiben Sie drei Vorteile einer Beschaffung über Leasing.</p>',
            fields: [1, 2, 3].map((i) => f.free('l' + i, `Vorteil ${i}`, 2, i === 1 ? ul(['Liquidität wird geschont, statt des vollen Kaufpreises fallen nur Raten an', 'Gleichbleibende, gut kalkulierbare Kosten', 'Leasingraten sind als Betriebsausgaben steuerlich absetzbar', 'Austausch gegen neuere Technik nach Vertragsende leichter möglich', 'Wartung kann pauschal im Vertrag enthalten sein', 'Kein Kredit nötig, Kreditrahmen bleibt frei']) : '<p>Siehe Musterlösung bei Vorteil 1.</p>', { rows: 2 })),
          },
          {
            id: 'd', label: 'd)',
            prompt: '<p>Nach Ablauf des Leasingvertrags gibt es mehrere Möglichkeiten, wie es mit der Maschine weitergeht. Beschreiben Sie zwei davon.</p>',
            fields: [1, 2].map((i) => f.free('d' + i, `Möglichkeit ${i}`, 2, i === 1 ? ul(['Rückgabe an den Leasinggeber', 'Vertragsverlängerung, meist mit niedrigeren Raten', 'Kauf der Maschine zum Restwert', 'Austausch gegen ein neues Modell mit neuem Vertrag']) : '<p>Siehe Musterlösung bei Möglichkeit 1.</p>', { rows: 2 })),
          },
          {
            id: 'e', label: 'e)',
            prompt: '<p>Bei einer Neuanschaffung zählen nicht nur finanzielle, sondern auch ökologische Gesichtspunkte. Beschreiben Sie zwei ökologische Aspekte.</p>',
            fields: [1, 2].map((i) => f.free('e' + i, `Aspekt ${i}`, 2, i === 1 ? ul(['Neue Maschinen verbrauchen oft weniger Energie', 'Weniger Ausschuss spart Material und Rohstoffe', 'Geringere Emissionen (Lärm, Wärme, Staub)', 'Herstellung der neuen Maschine verbraucht selbst Ressourcen und Energie', 'Die alte Maschine muss fachgerecht entsorgt oder weiterverwendet werden']) : '<p>Siehe Musterlösung bei Aspekt 1.</p>', { rows: 2 })),
          },
        ],
      };
    },
  };

  AP1.registerSet({
    id: 'uebung-3',
    kind: 'exam',
    order: 5,
    title: 'Übungsprüfung 3',
    subtitle: 'Einrichten eines IT-gestützten Arbeitsplatzes · 4 Aufgaben · 100 Punkte',
    durationMin: 90,
    context(rng) { return { firma: rng.pick(FIRMEN) }; },
    intro(ctx) {
      return `<p>Sie sind Auszubildende bzw. Auszubildender bei der <strong>${ctx.firma.name}</strong>. Das Unternehmen ${ctx.firma.text} und legt großen Wert auf Sicherheit.</p>`;
    },
    tasks: [task1, task2, task3, task4],
  });
})();
