/*
 * AP1 – Übungsprüfung 1 (Einrichten eines IT-gestützten Arbeitsplatzes).
 * Eigenständige Übungsaufgaben zu typischen AP1-Themen; Szenario, Formulierungen,
 * Grafiken und Zahlenwerte werden bei jedem Durchgang neu erzeugt.
 */
(function () {
  'use strict';
  const { f, util, net, fig, pm } = AP1;
  const { fmt, eur, round, esc } = util;
  const ul = (items) => '<ul>' + items.map((i) => `<li>${i}</li>`).join('') + '</ul>';
  const num = (n, d) => n.toLocaleString('de-DE', { minimumFractionDigits: d == null ? 0 : d, maximumFractionDigits: d == null ? 2 : d });

  const KUNDEN = [
    { name: 'Weidental Frischelogistik AG', ware: 'Kühlware für den Lebensmittelhandel' },
    { name: 'Orbis Ersatzteilzentrum AG', ware: 'Ersatzteile für Landmaschinen' },
    { name: 'Medivert Klinikbedarf AG', ware: 'Verbrauchsmaterial für Kliniken' },
  ];

  // ---------------------------------------------------------------- Aufgabe 1
  const RES = [[1280, 720, '720p'], [1920, 1080, '1080p'], [2560, 1440, '1440p']];

  const task1 = {
    id: 't1',
    title: '1. Aufgabe – Videoüberwachung der Ladezone',
    points: 25,
    build(rng, ctx) {
      const typ = rng.int(3, 6), noHeat = rng.int(9, 12), heat = rng.int(16, 25);
      const mA = round((heat / 48) * 1000, 1);
      const res = rng.pick(RES), fps = rng.pick([15, 20, 25, 30]), comp = rng.pick([20, 25, 30, 40]);
      const mbitExact = (res[0] * res[1] * 24 * fps) / 1e6 * (comp / 100);
      const mbit = Math.round(mbitExact);
      const cams = rng.int(2, 6), hours = rng.pick([24, 48, 72, 96, 168]);
      const tib = (cams * mbit * 1e6 * 3600 * hours) / 8 / Math.pow(1024, 4);
      const ifaces = ['HDMI', 'DisplayPort', 'Thunderbolt (USB-C)', 'USB Typ A', 'RJ45'];

      return {
        intro: `<p>Die ${ctx.k.name} lässt ein neues Logistikzentrum bauen. Ihr Systemhaus plant die IT. Für die Überwachung der Ladezone wurden Netzwerkkameras mit folgenden Daten ausgewählt:</p>
          ${fig.table(['Merkmal', 'Wert'], [
            ['Bildsensor', '8 MP (4K)'],
            ['Nachtsicht', 'automatischer Nachtmodus, IR-LEDs 850 nm'],
            ['Leistungsaufnahme', `typisch ${typ} W · max. ohne Heizung, mit IR ${noHeat} W · max. mit Heizung und IR ${heat} W`],
            ['Stromversorgung', 'PoE+ (IEEE 802.3at) Normalbetrieb · PoE (802.3af) ohne Heizung und IR · USB-C nur zur Einrichtung'],
            ['Netzwerk', '10/100/1000 Mbit/s Ethernet'],
            ['Einrichtung', 'kein Standardpasswort ab Werk'],
          ])}`,
        parts: [
          {
            id: 'aa', label: 'aa)',
            prompt: '<p>Laut Datenblatt hat die Kamera „kein Standardpasswort ab Werk“. Beschreiben Sie zwei Folgen dieser Voreinstellung.</p>',
            fields: [f.free('pw', 'Ihre Antwort', 4, ul(['Bei der Einrichtung muss zwingend ein eigenes Passwort vergeben werden', 'Es gibt kein bekanntes Herstellerpasswort, mit dem Angreifer viele Geräte gleichzeitig übernehmen könnten', 'Ohne gesetztes Passwort ist kein Zugriff möglich, das Passwort muss sicher dokumentiert werden', 'Geht das Passwort verloren, ist oft ein Zurücksetzen auf Werkseinstellungen nötig']) + '<p>Je Folge 2 Punkte.</p>', { rows: 3 })],
          },
          {
            id: 'ab', label: 'ab)',
            prompt: '<p>Warum gibt es Betriebsarten mit IR-LEDs bzw. mit Heizung?</p>',
            fields: [f.free('ir', 'Ihre Antwort', 2, '<p><strong>IR</strong>: Aufnahmen bei Dunkelheit (Nachtsicht). <strong>Heizung</strong>: verhindert bei Kälte Beschlag und Vereisung der Linse bzw. des Gehäuses.</p>', { rows: 2 })],
          },
          {
            id: 'ac', label: 'ac)',
            prompt: `<p>Die Kamera soll in der Betriebsart „mit Heizung und IR“ per Power over Ethernet versorgt werden. Wählen Sie den nötigen PoE-Standard und berechnen Sie die maximale Stromstärke bei 48 V (P = U × I).</p>${fig.table(['Leistung am Gerät', 'Standard'], [['bis 12,95 W', 'IEEE 802.3af (PoE)'], ['bis 25,50 W', 'IEEE 802.3at (PoE+)'], ['bis 71 W', 'IEEE 802.3bt (PoE++)']])}`,
            fields: [
              f.select('std', 'PoE-Standard', ['IEEE 802.3af (PoE)', 'IEEE 802.3at (PoE+)', 'IEEE 802.3bt (PoE++)'], 1, 2),
              f.num('ma', 'Maximale Stromstärke', mA, 2, { unit: 'mA', tol: 0.6 }),
            ],
            explanation: `<p>${heat} W &gt; 12,95 W, aber ≤ 25,50 W → <strong>802.3at</strong>. I = P ÷ U = ${heat} W ÷ 48 V = ${num(heat / 48, 4)} A = <strong>${num(mA, 1)} mA</strong></p>`,
          },
          {
            id: 'ad', label: 'ad)',
            prompt: `<p>Die Kamera wird auf <strong>${res[0]} × ${res[1]} bei ${fps} fps</strong> eingestellt und streamt live über das Netzwerk. Berechnen Sie die Datenrate in Mbit/s bei 24 Bit Farbtiefe und einer Komprimierung auf <strong>${comp} %</strong>. Runden Sie auf volle Mbit/s.</p>`,
            fields: [f.num('mbit', 'Datenrate', mbit, 4, { unit: 'Mbit/s' })],
            explanation: `<p>${res[0]} × ${res[1]} × 24 Bit × ${fps} ÷ 1.000 ÷ 1.000 × ${num(comp / 100, 2)} = ${num(mbitExact, 4)} → <strong>${mbit} Mbit/s</strong></p>`,
          },
          {
            id: 'b', label: 'b)',
            prompt: `<p>Die Aufnahmen von <strong>${cams} Kameras</strong> sollen <strong>${hours} Stunden</strong> gespeichert werden. Berechnen Sie den Speicherbedarf in TiB mit der Datenrate aus ad) und runden Sie auf volle TiB <strong>auf</strong>.</p>`,
            fields: [
              f.num('tib', 'Speicherbedarf (ungerundet)', round(tib, 2), 3, { unit: 'TiB', tol: 0.02 }),
              f.num('tibr', 'Aufgerundet', Math.ceil(tib), 2, { unit: 'TiB' }),
            ],
            explanation: `<p>${cams} × ${mbit} × 1.000 × 1.000 Bit/s × 3.600 s × ${hours} ÷ 8 ÷ 1.024⁴ = ${num(tib, 3)} TiB → <strong>${Math.ceil(tib)} TiB</strong></p><p>Mbit ist eine dezimale Einheit (× 1.000), TiB eine binäre (÷ 1.024).</p>`,
          },
          {
            id: 'ca', label: 'ca)',
            prompt: `<p>Die Kamerabilder sollen auf vier Monitoren angezeigt werden. Bei der Recherche stoßen Sie auf diesen Text:</p>${fig.quote('<p>With daisy chaining you can drive several monitors from a single video output: only the first display is connected to the computer, and every further display is connected to the one before it. Both the computer and the monitors must support Multi-Stream Transport (MST) via DisplayPort or Thunderbolt.</p>')}<p>Nennen Sie einen Vorteil dieser Anschlussart.</p>`,
            fields: [f.free('dc', 'Ihre Antwort', 1, '<p>Weniger Kabel zum PC, aufgeräumter Arbeitsplatz, und am PC wird nur ein Videoausgang belegt.</p>', { rows: 2 })],
          },
          {
            id: 'cb', label: 'cb)',
            prompt: '<p>Erläutern Sie die technische Voraussetzung dafür.</p>',
            fields: [f.free('mst', 'Ihre Antwort', 3, '<p>PC (Grafikkarte) <strong>und</strong> Monitore müssen <strong>Multi-Stream Transport (MST)</strong> unterstützen. Die Verbindung läuft über DisplayPort bzw. Thunderbolt, und die Monitore brauchen dafür einen DP-Ausgang (DP-Out).</p>', { rows: 2 })],
          },
          {
            id: 'cc', label: 'cc)',
            prompt: '<p>Der PC hat die folgenden Anschlüsse. Welche eignen sich für den ersten Monitor der Kette?</p>',
            fields: [f.multi('if', 'Geeignete Anschlüsse', ifaces, [1, 2], 2)],
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 2
  const NP = { A: 'Bestandsaufnahme', B: 'Planung', C: 'Verkabelung', D: 'Switches bestellen', E: 'Switches einbauen', F: 'Access Points konfigurieren', G: 'Abnahme' };
  const FIELDS = ['faz', 'fez', 'saz', 'sez', 'gp', 'fp'];

  const task2 = {
    id: 't2',
    title: '2. Aufgabe – Netzwerk und Fehlersuche',
    points: 25,
    build(rng) {
      const prefix = rng.int(22, 28);
      const host = net.randomPrivateLan(rng) + '.' + rng.int(1, 254);
      const s = net.subnetInfo(host, prefix);
      const ipF = (id, label, ans) => f.text(id, label, 1, { check: (v) => net.normIpv4(v) === ans, display: ans, placeholder: 'a.b.c.d' });

      // e) Netzplan mit Fehlern
      let nodes, r;
      for (let i = 0; i < 300; i++) {
        const d = { A: rng.int(3, 8), B: rng.int(1, 4), C: rng.int(4, 8), D: rng.int(1, 3), E: rng.int(3, 6), F: rng.int(2, 4), G: rng.int(1, 2) };
        const pred = { A: [], B: ['A'], C: ['B'], D: ['B'], E: ['C', 'D'], F: ['D'], G: ['E', 'F'] };
        nodes = Object.keys(d).map((k) => ({ id: k, name: NP[k], dur: d[k], pred: pred[k] }));
        r = pm.netzplan(nodes);
        if (r.byId.D.gp > 0 && r.byId.F.gp > 0) break;
      }
      const V = r.byId;
      const cells = [];
      ['C', 'D', 'E', 'F', 'G'].forEach((id) => FIELDS.forEach((c) => cells.push([id, c])));
      const errs = rng.sample(cells, 3).sort((a, b) => (a[0] + FIELDS.indexOf(a[1])).localeCompare(b[0] + FIELDS.indexOf(b[1])));
      const wrong = {};
      errs.forEach(([id, c]) => {
        let w;
        do { w = V[id][c] + rng.pick([-3, -2, -1, 1, 2, 3, 4]); } while (w < 0 || w === V[id][c]);
        wrong[id + c] = w;
      });
      const shown = (id, c) => (wrong[id + c] != null ? wrong[id + c] : V[id][c]);
      const cellOpts = cells.map(([id, c]) => `${id} – ${pm.HEAD[c]}`);

      return {
        intro: '<p>Es werden weitere Kameras installiert. Sie stimmen die Adressierung mit dem Netzwerkadministrator ab.</p>',
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: `<p>Die erste Kamera erhält die Adresse <code>${host}/${prefix}</code>. Berechnen Sie:</p>`,
            fields: [ipF('mask', 'Subnetzmaske', s.mask), f.num('hosts', 'Anzahl nutzbarer IP-Adressen', s.hosts, 1), ipF('net', 'Netzadresse', s.network), ipF('bc', 'Broadcastadresse', s.broadcast)],
            explanation: `<p>/${prefix} → Maske ${s.mask}, Blockgröße ${fmt(s.size)} → ${fmt(s.hosts)} Hosts. Netz ${s.network}, Broadcast ${s.broadcast}.</p>`,
          },
          {
            id: 'b', label: 'b)',
            prompt: '<p>Ein Notebook kann keine Webseite aufrufen. Geben Sie für jeden möglichen Fehler eine Überprüfung und eine Behebung an.</p><p class="hint">Beispiel: Gateway-Adresse falsch → mit <code>ipconfig /all</code> prüfen → richtige Adresse eintragen bzw. per DHCP zuweisen lassen.</p>',
            fields: [
              f.free('b1', 'Patchkabel defekt', 2, '<p>Prüfen: Link-LED an der Buchse leuchtet nicht, Kabeltester. Beheben: Kabel austauschen.</p>', { rows: 2 }),
              f.free('b2', 'IP-Adresse liegt nicht im richtigen Netz', 2, '<p>Prüfen: <code>ipconfig</code> und mit den Netzvorgaben vergleichen. Beheben: richtige Adresse eintragen bzw. per DHCP beziehen (<code>ipconfig /renew</code>).</p>', { rows: 2 }),
              f.free('b3', 'Netzwerkdose ist nicht gepatcht', 2, '<p>Prüfen: funktionierendes Gerät oder Netzwerktester an der Dose anschließen, Patchfeld kontrollieren. Beheben: Dose im Verteiler auf den Switch patchen lassen oder andere Dose nutzen.</p>', { rows: 2 }),
              f.free('b4', 'Namensauflösung funktioniert nicht', 2, '<p>Prüfen: <code>ping</code> auf eine IP-Adresse klappt, auf einen Namen nicht; <code>nslookup</code>. Beheben: DNS-Server-Eintrag korrigieren, DNS-Cache leeren (<code>ipconfig /flushdns</code>), Störung melden.</p>', { rows: 2 }),
            ],
          },
          {
            id: 'c', label: 'c)',
            prompt: '<p>Beim Kunden gibt es IPv4- und IPv6-Netze. Beschreiben Sie zwei Unterschiede der Protokolle.</p>',
            fields: [f.free('v46', 'Ihre Antwort', 4, ul(['Adresslänge 32 Bit vs. 128 Bit, also ein viel größerer Adressraum', 'Schreibweise: dezimal mit Punkten vs. hexadezimal mit Doppelpunkten', 'IPv6: automatische Konfiguration (SLAAC), kein NAT nötig', 'IPv6: vereinfachter Header, kein Broadcast (Multicast stattdessen)', 'IPsec ist bei IPv6 fest vorgesehen']) + '<p>Je Unterschied 2 Punkte.</p>', { rows: 3 })],
          },
          {
            id: 'd', label: 'd)',
            prompt: '<p>Erläutern Sie eine Möglichkeit, IPv4 und IPv6 gemeinsam zu betreiben.</p>',
            fields: [f.free('ds', 'Ihre Antwort', 3, '<p><strong>Dual-Stack</strong>: Geräte und Netz haben gleichzeitig IPv4- und IPv6-Adressen und nutzen je nach Gegenstelle das passende Protokoll. Alternativ <strong>Tunneling</strong> (z. B. 6to4: IPv6-Pakete werden in IPv4-Pakete verpackt) oder <strong>Übersetzung</strong> (NAT64/DNS64).</p>', { rows: 3 })],
          },
          {
            id: 'e', label: 'e)',
            prompt: '<p>Ein Mitauszubildender hat diesen Netzplan (Angaben in Tagen) erstellt. Drei Werte sind falsch. Finden Sie die Fehler (in alphabetischer Reihenfolge der Vorgänge) und geben Sie den richtigen Wert an.</p>',
            // Eintragen direkt in einer kleinen Tabelle unter dem Netzplan
            figure: pm.netzplanTable(nodes, shown, 'Tage') + fig.table(['Fehler', 'Vorgang und Wert', 'richtiger Wert'],
              errs.map((_, i) => [`<strong>${i + 1}.</strong>`, `<span data-slot="w${i}"></span>`, `<span data-slot="k${i}"></span>`]), 'data err-in'),
            fields: errs.flatMap(([id, c], i) => [
              f.select('w' + i, `${i + 1}. Fehler: Vorgang und Wert`, cellOpts, cells.findIndex((x) => x[0] === id && x[1] === c), 1),
              f.num('k' + i, `${i + 1}. Fehler: richtiger Wert`, V[id][c], 1),
            ]),
            explanation: pm.netzplanTable(nodes, (id, c) => (wrong[id + c] != null ? `<strong>${V[id][c]}</strong> <s>${wrong[id + c]}</s>` : V[id][c]), 'Tage'),
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 3
  const CM = [
    ['restructuring a company', 'Umstrukturierung des Unternehmens'],
    ['moving resources to other tasks', 'Umverteilung von Ressourcen'],
    ['improving business processes and systems', 'Verbesserung von Geschäftsprozessen und -systemen'],
    ['introducing or updating digital technology', 'Einführung oder Aktualisierung digitaler Technik'],
  ];

  const task3 = {
    id: 't3',
    title: '3. Aufgabe – Lieferverkehr und Veränderungen',
    points: 25,
    build(rng, ctx) {
      const base = '192.168.' + rng.int(0, 254);
      const names = rng.shuffle(['Tor Nord', 'Tor Süd', 'Rampe West']);
      const hosts = rng.sample([20, 31, 44, 57, 100, 104, 107, 120, 133, 150], 3);
      const bad = rng.int(0, 2);
      const pings = hosts.map((h, i) => {
        const times = i === bad ? rng.shuffle([rng.int(25, 60), rng.int(300, 900), rng.int(80, 200), rng.int(400, 950)]) : [0, 0, 0, 0].map(() => rng.int(2, 30));
        return { ip: `${base}.${h}`, times, min: Math.min(...times), max: Math.max(...times), avg: Math.round(times.reduce((a, b) => a + b, 0) / 4) };
      });
      const out = pings.map((p) => [
        `C:\\>ping ${p.ip}`, '', `Ping wird ausgeführt für ${p.ip} mit 32 Bytes Daten:`,
        ...p.times.map((t) => `Antwort von ${p.ip}: Bytes=32 Zeit=${t}ms TTL=64`), '',
        `Ping-Statistik für ${p.ip}:`, '    Pakete: Gesendet = 4, Empfangen = 4, Verloren = 0 (0% Verlust),',
        `    Minimum = ${p.min}ms, Maximum = ${p.max}ms, Mittelwert = ${p.avg}ms`, '',
      ].join('\n')).join('\n');
      const camOpts = names.map((n, i) => `${n} (${pings[i].ip})`);
      const cmOpts = rng.shuffle(CM.map((c) => c[1]).concat(['Kündigung aller Mitarbeitenden', 'Senkung der Mehrwertsteuer']));

      return {
        intro: `<p>Vor dem Haupttor liegt ein Wartebereich für die Lkw der An- und Ablieferungen. Er gehört zum Betriebsgelände. Kameras unterstützen die Steuerung des Lieferverkehrs. Die ${ctx.k.name} liefert ${ctx.k.ware}, deshalb kommt es auf pünktliche Lieferung an.</p>`,
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: '<p>Videoaufnahmen unterliegen rechtlichen Vorgaben. Beschreiben Sie eine Pflicht, die sich daraus ergibt.</p>',
            fields: [f.free('pfl', 'Ihre Antwort', 2, ul(['Gut sichtbarer Hinweis (Schild) auf die Videoüberwachung', 'Keine Aufnahmen öffentlicher Bereiche (Gehweg, Straße)', 'Speicherdauer begrenzen und Aufnahmen fristgerecht löschen', 'Aufnahmen vor unbefugtem Zugriff schützen', 'Zweck festlegen und dokumentieren, ggf. Betriebsrat beteiligen']), { rows: 2 })],
          },
          {
            id: 'ba', label: 'ba)',
            prompt: '<p>Erläutern Sie eine Möglichkeit, wie die Videoerfassung die An- und Ablieferungen unterstützen kann.</p>',
            fields: [f.free('vid', 'Ihre Antwort', 3, '<p>z. B. automatische Kennzeichenerkennung: Das System erkennt das ankommende Fahrzeug, ordnet es der erwarteten Lieferung zu, weist eine freie Rampe zu und erfasst Datum und Uhrzeit automatisch für die Dokumentation.</p>', { rows: 3 })],
          },
          {
            id: 'bb', label: 'bb)',
            prompt: '<p>Nennen Sie zwei wirtschaftliche Vorteile eines verbesserten Ablaufs.</p>',
            fields: [f.free('wv', 'Ihre Antwort', 2, ul(['Kürzere Standzeiten der Lkw', 'Bessere Auslastung der Rampen', 'Schnellere Auslieferung an Kunden', 'Weniger Personalaufwand für Erfassung', 'Weniger Wartezeitgebühren']), { rows: 2 })],
          },
          {
            id: 'ca', label: 'ca)',
            prompt: '<p>Beschreiben Sie ein Recht, das Kunden bei Lieferverzug haben können.</p>',
            fields: [f.free('lv', 'Ihre Antwort', 2, ul(['Weiterhin auf Lieferung bestehen (Erfüllung)', 'Lieferung und Schadenersatz wegen Verzögerung verlangen', 'Nach angemessener Nachfrist vom Vertrag zurücktreten', 'Schadenersatz statt der Leistung, z. B. Mehrkosten beim Deckungskauf']), { rows: 2 })],
          },
          {
            id: 'cb', label: 'cb)',
            prompt: '<p>Ein Lieferverzug kann auch zu einem Imageverlust führen. Beschreiben Sie eine negative Folge.</p>',
            fields: [f.free('img', 'Ihre Antwort', 2, '<p>z. B. Kunden wechseln zum Wettbewerb, Umsatzrückgang, schwierigere Neukundengewinnung oder Probleme bei der Personalgewinnung.</p>', { rows: 2 })],
          },
          {
            id: 'da', label: 'da)',
            prompt: `<p>Drei Kameras haben statische Adressen: ${names.map((n, i) => `${n}: <code>${pings[i].ip}/24</code>`).join(', ')}. Wie verhalten sich diese Adressen in Bezug auf die Erreichbarkeit aus dem Internet?</p>`,
            fields: [f.select('priv', 'Aussage', ['Es sind private Adressen. Sie werden im Internet nicht geroutet und sind von dort nicht direkt erreichbar.', 'Es sind öffentliche Adressen, die weltweit eindeutig erreichbar sind.', 'Es sind Loopback-Adressen, die nur das Gerät selbst erreicht.', 'Es sind APIPA-Adressen, die sich das Gerät selbst vergeben hat.'], 0, 2)],
          },
          {
            id: 'db', label: 'db)',
            prompt: '<p>Die folgende Ausgabe deutet auf ein Problem mit einer Kamera hin.</p>',
            figure: `<pre class="sql">${esc(out)}</pre>`,
            fields: [
              f.select('cam', 'Betroffene Kamera', camOpts, bad, 1),
              f.free('prob', 'Kritischer Wert und mögliches Problem', 2, `<p>Kritisch sind die stark schwankenden und hohen Antwortzeiten bei ${pings[bad].ip} (Maximum ${pings[bad].max} ms, Mittelwert ${pings[bad].avg} ms). Folgen: ruckelndes oder einfrierendes Bild, Verbindungsabbrüche (Timeouts). Ursachen könnten Überlast, ein schlechtes Kabel oder eine Störung sein.</p>`, { rows: 2 }),
            ],
          },
          {
            id: 'ea', label: 'ea)',
            prompt: `<p>Einige Arbeitsplätze werden umorganisiert und digitalisiert. Lesen Sie den Text und wählen Sie alle Beispiele aus, die dort für sinnvolles Change Management genannt werden.</p>${fig.quote('<p>Change management is about guiding people, teams and leaders through changes in an organisation. It is especially helpful when a company is planning major changes such as ' + CM.map((c) => c[0]).join(', ').replace(/, ([^,]*)$/, ' or $1') + '.</p>')}`,
            fields: [f.multi('cm', 'Im Text genannte Beispiele', cmOpts, CM.map((c) => cmOpts.indexOf(c[1])), 3)],
          },
          {
            id: 'eb', label: 'eb)',
            prompt: '<p>Ein neues Warenerfassungssystem wird eingeführt: entweder Sofortumstellung oder befristeter Parallelbetrieb. Beschreiben Sie einen Nachteil der Sofortumstellung.</p>',
            fields: [f.free('sof', 'Ihre Antwort', 2, '<p>Treten Fehler im neuen System auf, gibt es kein funktionierendes Altsystem als Rückfallebene. Störungen wirken sich direkt auf den Betrieb aus, und der Druck auf die Mitarbeitenden ist hoch.</p>', { rows: 2 })],
          },
          {
            id: 'ec', label: 'ec)',
            prompt: '<p>Ein Arbeitsplatz besteht nur aus einem kleinen Tisch mit Notebook und einem einfachen Holzstuhl. Nennen Sie vier Maßnahmen, um ihn ergonomischer zu gestalten.</p>',
            fields: [f.free('erg', 'Ihre Antwort', 4, ul(['Großer, separater, höhenverstellbarer Monitor', 'Externe Tastatur und Maus', 'Höhenverstellbarer Schreibtisch mit ausreichender Fläche', 'Ergonomischer, verstellbarer Bürostuhl', 'Blendfreie Beleuchtung, Monitor seitlich zum Fenster', 'Kabelmanagement gegen Stolperfallen']), { rows: 3 })],
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 4
  const task4 = {
    id: 't4',
    title: '4. Aufgabe – Versandsoftware',
    points: 25,
    build(rng) {
      const maxW = rng.pick([20, 25, 30, 31.5]);
      const sur = rng.pick([7.95, 9.9, 11.5, 12.95]);
      const low = rng.pick([4.99, 5.49, 6.98, 7.49]);
      const high = rng.pick([10.99, 12.49, 13.98, 15.9]);
      const thr = rng.pick([30, 40, 50]);
      const fac = rng.pick([0.9, 0.875, 0.85]);
      const pk = [0, 1, 2].map(() => ({ w: rng.pick([1.5, 2.8, 3.2, 4.6, 7.5, 8.0, 9.9, 10.0, 10.5, 12.0, 14.7, 18.0]), x: rng.chance(0.5) }));
      if (rng.chance(0.3)) pk[rng.int(0, 2)].w = maxW + rng.pick([0.5, 2, 4.5]);
      const cents = (e) => Math.round(e * 100);
      const cost = pk.map((p) => (p.w > maxW ? 0 : (p.w <= 10 ? cents(low) : cents(high)) + (p.x ? cents(sur) : 0)));
      const sumC = cost.reduce((a, b) => a + b, 0);
      const totalC = sumC >= thr * 100 ? Math.round(sumC * fac) : sumC;

      const attrOpts = rng.shuffle(['- maxGewicht: double', '- expressZuschlag: double', '- preisBis10kg: double', '- preisUeber10kg: double', '+ maxGewicht: double', '- expressZuschlag: int', '- preisBis10kg(): double', '+ berechneKosten(pakete: List<Paket>): double']);
      const attrOk = ['- maxGewicht: double', '- expressZuschlag: double', '- preisBis10kg: double', '- preisUeber10kg: double'].map((a) => attrOpts.indexOf(a));
      const ent = rng.shuffle(['ArtikelNr', 'Bezeichnung', 'Einzelgewicht', 'FahrzeugNr', 'Kennzeichen', 'Lkw-Typ', 'Verladezeit', 'Menge']);
      const pick = (arr) => arr.map((a) => ent.indexOf(a));
      const code = `FUNKTION berechneKosten(pakete)
    gesamt = 0
    FÜR JEDES paket IN pakete
        gewicht = paket["gewicht"]
        express = paket["express"]
        WENN gewicht > maxGewicht DANN
            AUSGABE "Fehler: Paket zu schwer"
        SONST
            WENN gewicht <= 10 DANN kosten = preisBis10kg
            SONST kosten = preisUeber10kg
            WENN express DANN kosten = kosten + expressZuschlag
            gesamt = gesamt + kosten
        ENDE WENN
    ENDE FÜR
    WENN gesamt >= ${thr} DANN          // Rabatt ab ${thr} EUR
        gesamt = gesamt * ${fac}
    RÜCKGABE gesamt`;

      return {
        intro: '<p>Ihr Systemhaus entwickelt eine Software, die Versandkosten für Pakete berechnet.</p>',
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: '<p>Nennen Sie zwei Vorteile objektorientierter gegenüber prozeduraler Programmierung.</p>',
            fields: [f.free('oop', 'Ihre Antwort', 2, ul(['Bessere Wiederverwendbarkeit (Klassen, Vererbung)', 'Leichter erweiterbar und wartbar', 'Kapselung: Daten sind vor direktem Zugriff geschützt', 'Polymorphie', 'Realitätsnahe Modellierung durch Objekte']), { rows: 2 })],
          },
          {
            id: 'ba', label: 'ba)',
            prompt: '<p>Die Klasse <strong>VersandRechner</strong> hat die Attribute maxGewicht, expressZuschlag, preisBis10kg und preisUeber10kg (alle vom Typ double, Sichtbarkeit private) sowie die öffentliche Methode berechneKosten. Ergänzen Sie das UML-Klassendiagramm.</p>',
            figure: '<div class="nsd" style="max-width:420px"><div class="nsd-row nsd-title" style="text-align:center">①</div><div class="nsd-row" style="min-height:5rem">②</div><div class="nsd-row">+ berechneKosten(pakete: List&lt;Paket&gt;): double</div></div>',
            fields: [
              f.text('cls', '① Klassenname', 1, { accept: ['VersandRechner'], display: 'VersandRechner' }),
              f.multi('attr', '② Attribute (UML-Schreibweise)', attrOpts, attrOk, 4),
            ],
            explanation: '<p>Private Sichtbarkeit wird mit <code>-</code> gekennzeichnet, öffentliche mit <code>+</code>. Attribute haben keine Klammern, Schreibweise: <code>- name: Typ</code>.</p>',
          },
          {
            id: 'bb', label: 'bb)',
            prompt: `<p>Der Konstruktor setzt: maxGewicht = ${num(maxW)}, expressZuschlag = ${num(sur, 2)}, preisBis10kg = ${num(low, 2)}, preisUeber10kg = ${num(high, 2)}. Die Kosten werden so berechnet:</p><pre class="sql">${esc(code)}</pre>
              <p>Gegeben: ${pk.map((p, i) => `Paket ${i + 1}: ${num(p.w)} kg, ${p.x ? 'Express' : 'Standard'}`).join(' · ')}. Berechnen Sie die Preise und den Rückgabewert. Geben Sie für ein nicht berechnetes Paket 0 an.</p>`,
            fields: [
              ...cost.map((c, i) => f.num('p' + i, `Preis Paket ${i + 1}`, c / 100, 2, { unit: 'EUR', tol: 0.005 })),
              f.num('ges', 'Rückgabewert (gesamt)', totalC / 100, 4, { unit: 'EUR', tol: 0.01 }),
            ],
            explanation: ul(pk.map((p, i) => `Paket ${i + 1}: ${p.w > maxW ? `${num(p.w)} kg &gt; ${num(maxW)} kg → Fehlermeldung, wird nicht berechnet (0 EUR)` : `${num(p.w)} kg ${p.w <= 10 ? '≤' : '&gt;'} 10 → ${eur(p.w <= 10 ? low : high)}${p.x ? ` + ${eur(sur)} Express` : ''} = <strong>${eur(cost[i] / 100)}</strong>`}`)) +
              `<p>Summe ${eur(sumC / 100)}${sumC >= thr * 100 ? ` ≥ ${thr} EUR → × ${num(fac, 3)} = <strong>${eur(totalC / 100)}</strong>` : ` &lt; ${thr} EUR → kein Rabatt: <strong>${eur(totalC / 100)}</strong>`}</p>`,
          },
          {
            id: 'c', label: 'c)',
            prompt: '<p>Die Versanddaten kommen in eine Datenbank. Artikel werden auf mehreren Lkw verladen, ein Lkw transportiert mehrere Artikel. Gespeichert werden: Artikelnummer, Bezeichnung und Einzelgewicht des Artikels, Fahrzeugnummer, Kennzeichen und Typ des Lkw sowie die Verladezeit und die Menge je Artikel. Erstellen Sie das ER-Modell.</p>',
            fields: [
              f.select('kard', 'Kardinalität Artikel – Lkw', ['1:1', '1:n', 'n:1', 'm:n'], 3, 1),
              f.multi('art', 'Attribute der Entität Artikel', ent, pick(['ArtikelNr', 'Bezeichnung', 'Einzelgewicht']), 1.5),
              f.multi('lkw', 'Attribute der Entität Lkw', ent, pick(['FahrzeugNr', 'Kennzeichen', 'Lkw-Typ']), 1.5),
              f.multi('bez', 'Attribute der Beziehung „verladen“', ent, pick(['Verladezeit', 'Menge']), 2),
              f.select('pk1', 'Primärschlüssel Artikel', ['ArtikelNr', 'Bezeichnung', 'Einzelgewicht'], 0, 1),
              f.select('pk2', 'Primärschlüssel Lkw', ['FahrzeugNr', 'Kennzeichen', 'Lkw-Typ'], 0, 1),
            ],
            explanation: '<p>Artikel(<u>ArtikelNr</u>, Bezeichnung, Einzelgewicht) <strong>m : n</strong> Lkw(<u>FahrzeugNr</u>, Kennzeichen, Lkw-Typ). Verladezeit und Menge hängen von Artikel <em>und</em> Lkw ab und gehören deshalb an die Beziehung „verladen“. In Tabellen wird daraus eine eigene Verladung-Tabelle mit beiden Fremdschlüsseln.</p><p>Hinweis: Auch das Kennzeichen wäre als Schlüssel denkbar, es kann sich aber ändern. Deshalb wurde die Fahrzeugnummer vorgegeben.</p>',
          },
        ],
      };
    },
  };

  AP1.registerSet({
    id: 'uebung-1',
    kind: 'exam',
    order: 1,
    title: 'Übungsprüfung 1',
    subtitle: 'Einrichten eines IT-gestützten Arbeitsplatzes · 4 Aufgaben · 100 Punkte',
    durationMin: 90,
    context(rng) { return { k: rng.pick(KUNDEN) }; },
    intro(ctx) {
      return `<p>Sie sind Auszubildende bzw. Auszubildender in einem Systemhaus, das Hard- und Software verkauft, Support leistet und IT-Projekte umsetzt. Ihr Stammkunde, die <strong>${esc(ctx.k.name)}</strong>, baut ein neues Logistikzentrum. Sie gehören zum Team, das die Arbeitsplätze an der Verladung einrichtet.</p>`;
    },
    tasks: [task1, task2, task3, task4],
  });
})();
