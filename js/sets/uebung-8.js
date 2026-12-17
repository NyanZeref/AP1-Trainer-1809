/*
 * AP1 – Übungsprüfung 8 (Einrichten eines IT-gestützten Arbeitsplatzes).
 * Eigenständige Übungsaufgaben zu typischen AP1-Themen; Szenario, Formulierungen,
 * Grafiken und Zahlenwerte werden bei jedem Durchgang neu erzeugt.
 */
(function () {
  'use strict';
  const { f, util, net, fig } = AP1;
  const { fmt, eur, round, esc } = util;
  const ul = (items) => '<ul>' + items.map((i) => `<li>${i}</li>`).join('') + '</ul>';
  const num = (n, d) => n.toLocaleString('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: d == null ? 2 : d });

  const HAEUSER = [
    { name: 'Vantera IT-Solutions AG', kunde: 'Brakel Antriebstechnik GmbH', branche: 'Komponenten für Elektroantriebe' },
    { name: 'Konnektor Systemhaus AG', kunde: 'Seewind Energietechnik GmbH', branche: 'Steuerungen für Windkraftanlagen' },
    { name: 'Polaris IT-Services AG', kunde: 'Ferrox Ladetechnik GmbH', branche: 'Ladesäulen für Elektrofahrzeuge' },
  ];

  // ---------------------------------------------------------------- Aufgabe 1
  const task1 = {
    id: 't1',
    title: '1. Aufgabe – Erstgespräch mit einem Neukunden',
    points: 25,
    build(rng, ctx) {
      const h = ctx.h;
      const offers = ['IT-Beratung und Projektsteuerung', 'Umzug von Daten und Anwendungen auf neue Systeme', 'Auswertung großer Datenbestände (Datenanalyse)', 'Betrieb von Servern im eigenen Rechenzentrum oder in der Cloud', 'Datenschutzberatung (DSGVO und BDSG)', 'Hosting von Webseiten und Onlineshops', 'Rücknahme und Wiedervermarktung von Altgeräten'];
      const shown = rng.sample(offers, 5);
      return {
        intro: `<p>Ein Außendienstmitarbeiter hat erfahren, dass bei der ${h.kunde} die gesamte IT-Konzeption erneuert werden soll. Das Unternehmen stellt ${h.branche} her, hat mehrere Standorte weltweit und kann das Projekt mangels Personal nicht selbst umsetzen. Es soll extern vergeben werden.</p>`,
        parts: [
          {
            id: 'aa', label: 'aa)',
            prompt: `<p>Für das Erstgespräch erstellen Sie eine Präsentationsfolie, die die ${h.name} vorstellt. Notieren Sie drei inhaltliche <strong>Botschaften</strong>, die Sie aus der Ausgangssituation ableiten.</p><p class="hint">Beispiel: Beständigkeit – seit über ${2026 - ctx.jahr} Jahren am Markt, also ein verlässlicher Partner auch für die Zukunft.</p>`,
            fields: [f.free('bot', 'Drei Botschaften', 6, ul([`Größe und Leistungsfähigkeit: ${fmt(ctx.ma)} Mitarbeitende können auch große Projekte stemmen`, 'Internationalität: Niederlassungen weltweit, Betreuung aller Standorte des Kunden möglich', 'Erfahrung mit großen und internationalen IT-Projekten', 'Krisenfestigkeit: Krise überstanden, neu aufgestellt, damit zukunftsfähig']) + '<p>Je Botschaft 2 Punkte.</p>', { rows: 4 })],
          },
          {
            id: 'ab', label: 'ab)',
            prompt: '<p>Formulieren Sie zu jeder Botschaft einen kurzen, präsentationsgeeigneten Aufzählungspunkt für die Folie.</p><p class="hint">Beispiel: „Seit ' + ctx.jahr + ' am Markt“</p>',
            fields: [f.free('fol', 'Drei Aufzählungspunkte', 3, ul([`${fmt(ctx.ma)} Mitarbeitende`, 'Niederlassungen weltweit', 'Spezialist für große, internationale IT-Projekte']) + '<p>Kurz, stichpunktartig, ohne ganze Sätze.</p>', { rows: 3 })],
          },
          {
            id: 'b', label: 'b)',
            prompt: `<p>Das Leistungsportfolio umfasst unter anderem: ${shown.join(', ')}. Wählen Sie drei Angebote aus und beschreiben Sie sie dem Kunden in ganzen Sätzen so, dass der Nutzen für ihn deutlich wird.</p>`,
            fields: [1, 2, 3].map((i) => f.free('l' + i, `Angebot ${i} mit Erläuterung`, 3, i === 1 ? ul([
              '<strong>Daten- und Systemumzug</strong>: Wir übertragen Ihre Daten und Anwendungen sicher in die neue Umgebung, ohne dass Ihr Betrieb stillsteht.',
              '<strong>Serverbetrieb in der Cloud</strong>: Wir betreiben Ihre Systeme sicher in der Cloud. So zahlen Sie nur, was Sie nutzen, und können jederzeit erweitern.',
              '<strong>Datenschutzberatung</strong>: Wir prüfen Ihre Prozesse auf DSGVO-Konformität und schützen Sie so vor Bußgeldern und Imageschäden.',
              '<strong>Datenanalyse</strong>: Wir werten Ihre Produktions- und Vertriebsdaten aus, damit Sie fundierte Entscheidungen treffen.',
              '<strong>Rücknahme von Altgeräten</strong>: Wir nehmen Ihre Altgeräte zurück, löschen die Daten zertifiziert und vermarkten sie weiter. Das spart Entsorgungskosten.',
            ]) + '<p>Je Angebot 3 Punkte: sachlich richtig, nutzenbezogen, ganze Sätze.</p>' : '<p>Siehe Musterlösung bei Angebot 1.</p>', { rows: 3 })),
          },
          {
            id: 'ca', label: 'ca)',
            prompt: '<p>Für das Angebot werden Informationen benötigt. Erläutern Sie, wozu die folgenden Informationen dienen.</p><p class="hint">Beispiel: Räumliche Gegebenheiten → Entfernungen bestimmen, um den logistischen Aufwand abzuschätzen.</p>',
            fields: [
              f.free('lh', 'Lastenheft', 2, '<p>Enthält die Anforderungen des Kunden, also was geliefert werden soll. Grundlage für Leistungsumfang und Kalkulation.</p>', { rows: 2 }),
              f.free('zr', 'Geplanter Zeitrahmen', 2, '<p>Daraus folgen Personaleinsatz, Ressourcenplanung und ggf. Zuschläge für kurze Fristen. Man prüft, ob der Termin überhaupt machbar ist.</p>', { rows: 2 }),
              f.free('ia', 'Ergebnisse der Ist-Analyse', 2, '<p>Zeigen die vorhandene Technik und Abläufe. Daraus ergibt sich, was weiterverwendet werden kann und was neu nötig ist, also der tatsächliche Aufwand.</p>', { rows: 2 }),
            ],
          },
          {
            id: 'cb', label: 'cb)',
            prompt: '<p>Neben der Adresse: Welche formale Information wird für das Angebot noch benötigt?</p>',
            fields: [f.free('form', 'Ihre Antwort', 1, '<p>z. B. Ansprechpartner beim Kunden, Firmenname mit Rechtsform, Anfragedatum bzw. Bezug zur Anfrage, Kundennummer.</p>', { rows: 1 })],
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 2
  const CPU_STEPS = [
    'Hebel am CPU-Sockel anheben',
    'CPU ohne Kraft einsetzen, Markierung (Pfeil/Dreieck) an der Sockelmarkierung ausrichten',
    'Hebel herunterdrücken und einrasten, um die CPU zu fixieren',
    'Wärmeleitpaste auf den Kühler auftragen',
    'CPU-Pins mit einem Tuch reinigen',
  ];
  const SLOT_PAIRS = ['DIMM A1 + DIMM A2', 'DIMM A2 + DIMM B2', 'DIMM B1 + DIMM B2', 'DIMM A1 + DIMM B2'];
  const PORTS = ['DisplayPort', 'HDMI', 'DVI', 'VGA', 'USB-C'];

  const task2 = {
    id: 't2',
    title: '2. Aufgabe – Standardarbeitsplätze zusammenbauen',
    points: 24,
    build(rng) {
      const order = rng.shuffle([0, 1, 2, 3, 4]);
      const stepOpts = order.map((i) => CPU_STEPS[i]);
      const ports = rng.shuffle(['DisplayPort', 'HDMI', 'DVI']);
      const L = ['A', 'B', 'C'];
      const ghz = rng.pick([2.8, 3.1, 3.4, 3.6, 3.85, 4.2, 4.7]);
      const cores = rng.pick([4, 6, 8, 12, 16, 24]);
      return {
        intro: '<p>Das Angebot wurde angenommen. Sie bauen die Standardarbeitsplätze zusammen und prüfen die Schnittstellen.</p>',
        parts: [
          {
            id: 'aa', label: 'aa)',
            prompt: `<p>Sie bauen die CPU ein. Die Anleitung lautet:</p>${fig.quote('<p>Open the socket by lifting the retention lever. The processor fits in only one orientation: line up the triangle mark on the CPU with the mark on the socket. Never press the CPU into the socket, otherwise the contacts may bend. Let it drop gently into place, then lower the lever until it locks.</p>')}<p>Bringen Sie die drei Schritte in die richtige Reihenfolge.</p>`,
            fields: [1, 2, 3].map((n) => f.select('s' + n, `Schritt ${n}`, stepOpts, stepOpts.indexOf(CPU_STEPS[n - 1]), 1)),
          },
          {
            id: 'ab', label: 'ab)',
            prompt: '<p>Welche zwei Punkte sind beim Einsetzen der CPU besonders zu beachten?</p>',
            fields: [f.free('acht', 'Ihre Antwort', 2, ul(['Richtige Ausrichtung: Markierung auf der CPU an der Markierung des Sockels ausrichten', 'Keine Kraft anwenden, CPU nur einlegen, damit keine Kontakte verbiegen']), { rows: 2 })],
          },
          {
            id: 'b', label: 'b)',
            prompt: '<p>Dem CPU-Kühler liegt Wärmeleitpaste bei. Erläutern Sie ihre Aufgabe.</p>',
            fields: [f.free('wlp', 'Ihre Antwort', 2, '<p>Sie füllt die mikroskopisch kleinen Unebenheiten und Lufteinschlüsse zwischen CPU und Kühler. Luft leitet Wärme schlecht, die Paste verbessert deshalb die <strong>Wärmeübertragung</strong> von der CPU auf den Kühler.</p>', { rows: 2 })],
          },
          {
            id: 'c', label: 'c)',
            prompt: `<p>Sie setzen zwei DDR4-Riegel ein und möchten <strong>Dual Channel</strong> nutzen. Das Mainboard hat die Steckplätze DIMM A1, A2, B1 und B2 (Kanal A und Kanal B). Laut Handbuch sind die farbig markierten Steckplätze A2 und B2 für zwei Module vorgesehen.</p>`,
            fields: [
              f.select('slot', 'Welche Steckplätze verwenden Sie?', SLOT_PAIRS, 1, 2),
              f.free('dc', 'Was ist außerdem zu beachten?', 1, '<p>Je ein Modul in <strong>jeden Kanal</strong> (A und B). Am besten zwei baugleiche Module (gleiche Größe, gleicher Takt, gleiche Timings), idealerweise als Kit.</p>', { rows: 2 }),
            ],
          },
          {
            id: 'd', label: 'd)',
            prompt: '<p>Nennen Sie je einen Vorteil und einen Nachteil einer M.2-NVMe-SSD gegenüber einer SATA-SSD.</p>',
            fields: [f.free('m2', 'Ihre Antwort', 2, '<p><strong>Vorteil</strong>: deutlich höhere Übertragungsraten (PCIe statt SATA), kein Kabel, kompakt. <strong>Nachteil</strong>: teurer, nicht jedes Mainboard hat (genügend) M.2-Steckplätze, kann ohne Kühlung heiß werden.</p>', { rows: 2 })],
          },
          {
            id: 'e', label: 'e)',
            prompt: '<p>Welche Anschlüsse hat die Grafikkarte?</p>',
            figure: `<div class="ports">${ports.map((p, i) => `<figure>${fig.port(p)}<figcaption>${L[i]}</figcaption></figure>`).join('')}</div>`,
            fields: ports.map((p, i) => f.select('p' + i, `Anschluss ${L[i]}`, PORTS, PORTS.indexOf(p), 1)),
          },
          {
            id: 'fa', label: 'fa)',
            prompt: '<p>Auf der Rückseite ist ein USB-Anschluss mit „BIOS“ beschriftet und eingerahmt, daneben eine Taste „BIOS FLBK“. Beschreiben Sie die Besonderheit.</p>',
            fields: [f.free('flbk', 'Ihre Antwort', 2, '<p><strong>BIOS-Flashback</strong>: Über diesen Anschluss lässt sich die Firmware (BIOS/UEFI) von einem USB-Stick aktualisieren bzw. wiederherstellen, auch ohne CPU, RAM oder lauffähiges System. Das ist nützlich, wenn eine neue CPU erst nach einem Update unterstützt wird oder ein Update fehlgeschlagen ist.</p>', { rows: 2 })],
          },
          {
            id: 'fb', label: 'fb)',
            prompt: '<p>Nennen Sie zwei Vorteile von USB-C gegenüber dem herkömmlichen USB-A-Anschluss (USB 3).</p>',
            fields: [f.free('usbc', 'Ihre Antwort', 2, ul(['Verdrehsicher (beidseitig steckbar)', 'Höhere Ladeleistung (USB Power Delivery)', 'Alternate Mode: auch Bildsignal (DisplayPort) und Thunderbolt möglich', 'Kleinere Bauform', 'Höhere Datenraten möglich']), { rows: 2 })],
          },
          {
            id: 'g', label: 'g)',
            prompt: `<p>Der Taskmanager zeigt: Basisgeschwindigkeit ${num(ghz)} GHz · Sockets 1 · Kerne ${cores} · Hyper-Threading bzw. SMT aktiv.</p>`,
            fields: [
              f.num('log', 'ga) Wie viele logische Prozessoren werden angezeigt?', cores * 2, 1),
              f.free('logb', 'ga) Erläutern Sie den Begriff „logische Prozessoren“.', 1, '<p>Jeder physische Kern kann per <strong>Hyper-Threading/SMT</strong> zwei Threads gleichzeitig abarbeiten. Das Betriebssystem sieht deshalb doppelt so viele (logische) Prozessoren wie Kerne.</p>', { rows: 2 }),
              f.free('cache', 'gb) Beschreiben Sie die Aufgabe eines Cache-Speichers.', 2, '<p>Ein kleiner, sehr schneller Zwischenspeicher nahe am Prozessor. Er hält häufig benötigte Daten und Befehle bereit, damit die CPU nicht auf den langsameren Arbeitsspeicher warten muss.</p>', { rows: 2 }),
              f.num('hz', `gc) Geben Sie ${num(ghz)} GHz in Hertz an.`, Math.round(ghz * 1e9), 1, { unit: 'Hz' }),
            ],
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 3
  const OSI_NAMES = ['Anwendungsschicht', 'Darstellungsschicht', 'Sitzungsschicht', 'Transportschicht', 'Vermittlungsschicht', 'Sicherungsschicht', 'Bitübertragungsschicht'];
  // Die ersten vier sind Lösungen bzw. die Vorgabe (Schicht 7, 4, 3, 2); dahinter Ablenker aus anderen Schichten
  const PROTO = ['DNS / DHCP / HTTP', 'TCP / UDP', 'IPv4 / IPv6', 'Ethernet / WLAN (IEEE 802.11)',
    'JPEG / MPEG / ASCII', 'NetBIOS / RPC', '1000BASE-T / RS-232'];
  const ADDR = ['Ports', 'IP-Adressen', 'MAC-Adressen', 'keine'];

  const task3 = {
    id: 't3',
    title: '3. Aufgabe – WLAN-Fehlersuche',
    points: 25,
    build(rng) {
      const prefix = rng.pick([22, 23, 24, 24, 25, 26]);
      const lan = net.randomPrivateLan(rng);
      const s0 = net.subnetInfo(lan + '.' + rng.int(1, 254), prefix);
      const hostInt = s0.networkInt + rng.int(2, s0.size - 2);
      const host = net.intToIp(hostInt >>> 0);
      const s = net.subnetInfo(host, prefix);
      const gw = s.firstHost;
      const mac = net.randomMac(rng);
      const ll = 'fe80::' + net.groupsShort([rng.int(0x1000, 0xffff), rng.int(0x1000, 0xffff), rng.int(0x1000, 0xffff), rng.int(0x1000, 0xffff)]);
      const rate = rng.pick([433, 866, 1201, 2402]);
      const ssid = rng.pick(['FIRMA-INTERN', 'Office-WLAN', 'Verwaltung-5G']);
      const l1Opts = ['Signalqualität', 'Übertragungsrate', 'IPv4-Konnektivität', 'Kennung (SSID)', 'Dauer'];
      const ipF = (id, label, ans, pts) => f.text(id, label, pts, { check: (v) => net.normIpv4(v) === ans, display: ans, placeholder: 'a.b.c.d' });
      // Auswahllisten der OSI-Tabelle mischen – in Schichtreihenfolge würde die Liste die Lösung verraten
      const osiN = rng.shuffle(OSI_NAMES), osiP = rng.shuffle(PROTO), osiA = rng.shuffle(ADDR);

      return {
        intro: '<p>Sie richten für ein Notebook den Zugang zum Firmen-WLAN ein (WPA2/WPA3-Personal, also mit Pre-Shared Key).</p>',
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: '<p>Welche zwei Informationen müssen Sie beim Administrator erfragen, um sich am WLAN anzumelden?</p>',
            fields: [f.free('info', 'Ihre Antwort', 2, ul(['SSID (Name des WLANs)', 'Pre-Shared Key (WLAN-Passwort)']), { rows: 2 })],
          },
          {
            id: 'b', label: 'b)',
            prompt: '<p>Neben WPA-Personal (PSK) gibt es WPA-Enterprise mit RADIUS-Server (EAP). Nennen Sie für WPA-Enterprise einen Vorteil, einen Nachteil und die typische Unternehmensgröße.</p><p class="hint">Beispiel PSK: einfach umzusetzen · unsicher, da das gemeinsame Passwort mit vielen Nutzern schnell weitergegeben wird · kleine Unternehmen.</p>',
            fields: [f.free('ent', 'Ihre Antwort', 3, '<p><strong>Vorteil</strong>: jeder Nutzer meldet sich mit eigenen Zugangsdaten bzw. Zertifikat an, einzelne Zugänge sind sperrbar, also höhere Sicherheit. <strong>Nachteil</strong>: aufwendiger, ein RADIUS-Server muss betrieben und abgesichert werden. <strong>Größe</strong>: mittlere und große Unternehmen.</p>', { rows: 3 })],
          },
          {
            id: 'c', label: 'c)',
            prompt: '<p>Die Verbindung klappt nicht. Sie bereiten eine Fehlersuche nach dem OSI-Modell vor. Ergänzen Sie die Tabelle und nennen Sie darunter je einen möglichen Fehler. Schicht 4 ist als Beispiel vorgegeben (typischer Fehler dort: Verlust eines Segments).</p>',
            // Auswahl direkt in der Tabelle
            figure: fig.table(['Schicht', 'Name', 'Protokolle', 'Adressen'], [
              ['<strong>7</strong>', '<span data-slot="n7"></span>', '<span data-slot="p7"></span>', '–'],
              ['<strong>4</strong>', 'Transportschicht', 'TCP / UDP', 'Ports'],
              ['<strong>3</strong>', '<span data-slot="n3"></span>', '<span data-slot="p3"></span>', '<span data-slot="a3"></span>'],
              ['<strong>2</strong>', '<span data-slot="n2"></span>', '<span data-slot="p2"></span>', '<span data-slot="a2"></span>'],
              ['<strong>1</strong>', '<span data-slot="n1"></span>', '–', '–'],
            ], 'data osi-in'),
            fields: [
              f.select('n7', 'Schicht 7 – Name', osiN, osiN.indexOf(OSI_NAMES[0]), 0.5),
              f.select('n3', 'Schicht 3 – Name', osiN, osiN.indexOf(OSI_NAMES[4]), 0.5),
              f.select('n2', 'Schicht 2 – Name', osiN, osiN.indexOf(OSI_NAMES[5]), 0.5),
              f.select('n1', 'Schicht 1 – Name', osiN, osiN.indexOf(OSI_NAMES[6]), 0.5),
              f.select('p7', 'Schicht 7 – Protokolle', osiP, osiP.indexOf(PROTO[0]), 0.5),
              f.select('p3', 'Schicht 3 – Protokolle', osiP, osiP.indexOf(PROTO[2]), 0.5),
              f.select('p2', 'Schicht 2 – Protokolle', osiP, osiP.indexOf(PROTO[3]), 0.5),
              f.select('a3', 'Schicht 3 – Adressen', osiA, osiA.indexOf(ADDR[1]), 0.5),
              f.select('a2', 'Schicht 2 – Adressen', osiA, osiA.indexOf(ADDR[2]), 0.5),
              f.free('err', 'Je ein möglicher Fehler für Schicht 7, 3 und 2', 1.5, ul(['7: Server falsch konfiguriert, Dienst (z. B. DNS) nicht erreichbar', '3: falsche oder fehlende IP-Adresse, falsches Gateway', '2: Netzwerkkarte bzw. WLAN-Adapter defekt oder Treiberproblem, MAC-Filter']), { rows: 3 }),
            ],
            explanation: fig.table(['Schicht', 'Name', 'typische Protokolle/Standards', 'Adressen'], [
              ['7', 'Anwendungsschicht', 'DNS, DHCP, HTTP', '–'],
              ['6', 'Darstellungsschicht', 'JPEG, MPEG, ASCII (Datenformate)', '–'],
              ['5', 'Sitzungsschicht', 'NetBIOS, RPC', '–'],
              ['4', 'Transportschicht', 'TCP, UDP', 'Ports'],
              ['3', 'Vermittlungsschicht', 'IPv4, IPv6', 'IP-Adressen'],
              ['2', 'Sicherungsschicht', 'Ethernet, WLAN (IEEE 802.11)', 'MAC-Adressen'],
              ['1', 'Bitübertragungsschicht', '1000BASE-T, RS-232 (Kabel, Stecker, Signale)', '–'],
            ]) + '<p>Eselsbrücke von Schicht 1 nach 7: <em>„Bitte Sende Vierzig Teure Socken Per Anhalter“</em> (Bitübertragung, Sicherung, Vermittlung, Transport, Sitzung, Präsentation/Darstellung, Anwendung).</p>',
          },
          {
            id: 'd', label: 'd)',
            prompt: '<p>Sie prüfen den Verbindungsstatus von unten nach oben (bottom-up):</p>',
            figure: fig.table(['Status von WLAN', ''], [['IPv4-Konnektivität', 'Kein Netzwerkzugriff'], ['IPv6-Konnektivität', 'Kein Netzwerkzugriff'], ['Medienstatus', 'Aktiviert'], ['Kennung (SSID)', ssid], ['Dauer', `${rng.int(0, 3)} Tage ${rng.int(1, 23)}:${String(rng.int(0, 59)).padStart(2, '0')}:${String(rng.int(0, 59)).padStart(2, '0')}`], ['Übertragungsrate', `${rate},0 Mbit/s`], ['Signalqualität', '▮▮▮▮▯ (gut)']]),
            fields: [
              f.multi('l1', 'Welche Werte betreffen die OSI-Schicht 1?', l1Opts, [0, 1], 2),
              f.free('int', 'Interpretation', 2, '<p>Signalqualität und Übertragungsrate sind gut, die Funkverbindung (Schicht 1) steht. Der Fehler muss in einer höheren Schicht liegen.</p>', { rows: 2 }),
            ],
          },
          {
            id: 'e', label: 'e)',
            prompt: '<p>Die Konsole zeigt trotz fehlender Verbindung zwei Adressen:</p>',
            figure: fig.terminal(['Drahtlos-LAN-Adapter WLAN:', '', ['Physische Adresse', net.macWindows(mac)], ['DHCP aktiviert', 'Ja'], ['Autokonfiguration aktiviert', 'Ja'], ['Verbindungslokale IPv6-Adresse', ll + '%7(Bevorzugt)']]),
            fields: [
              f.select('mac', `ea) Herkunft von ${net.macWindows(mac)}`, ['Fest vom Hersteller der Netzwerkkarte vergeben (Herstellerkennung + Seriennummer)', 'Vom DHCP-Server zugewiesen', 'Vom Router per NAT erzeugt', 'Vom Administrator manuell eingetragen'], 0, 2),
              f.select('ll', `eb) Herkunft von ${ll}`, ['Link-lokale IPv6-Adresse, die sich das Gerät selbst gibt', 'Vom DHCPv6-Server zugewiesen', 'Öffentliche Adresse des Internetanbieters', 'Loopback-Adresse'], 0, 2),
            ],
            explanation: '<p>Die ersten 3 Byte der MAC-Adresse (OUI) vergibt die IEEE an den Hersteller, die übrigen 3 Byte vergibt der Hersteller selbst. Link-lokale Adressen (fe80::/10) bildet jede IPv6-Schnittstelle automatisch, unabhängig vom Netz.</p>',
          },
          {
            id: 'f', label: 'f)',
            prompt: '<p>Nach <code>ipconfig /renew</code> erscheint:</p>',
            figure: fig.terminal(['Drahtlos-LAN-Adapter WLAN:', '', ['IPv4-Adresse', host], ['Subnetzmaske', s.mask], ['Standardgateway', gw]]) + `<p>Ein anschließendes <code>ping ${gw}</code> wird viermal beantwortet (0 % Verlust).</p>`,
            fields: [
              f.select('srv', 'fa) Welcher Server wurde kontaktiert?', ['DHCP-Server', 'DNS-Server', 'Webserver', 'RADIUS-Server'], 0, 1),
              ipF('net', 'fb) Netzadresse', s.network, 1),
              ipF('host', 'fb) Hostadresse', host, 1),
              ipF('bc', 'fb) Broadcastadresse', s.broadcast, 1),
              f.select('fehl', 'fc) Welcher Fehler lag vor?', ['Der Client hatte keine IP-Adresse erhalten', 'Der WLAN-Adapter war defekt', 'Das WLAN-Passwort war falsch', 'Der Router war ausgeschaltet'], 0, 2),
            ],
            explanation: `<p>Maske ${s.mask} = /${prefix}. Netz ${s.network}, Broadcast ${s.broadcast}. Nach dem Erneuern funktioniert alles, also hatte der Client vorher keine IP-Konfiguration vom DHCP-Server erhalten.</p>`,
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 4
  const FEATURES = ['Automatische Installation und Konfiguration von Software', 'Softwareverteilung über einen Agenten auf jedem PC', 'Patch- und Updatemanagement', 'Lizenzmanagement', 'Inventarisierung per Fernabfrage (z. B. SNMP)', 'Automatische Datensicherung in die Cloud', 'Virenschutz in Echtzeit', 'Videokonferenzen'];

  function nsdNested(L) {
    const row = (t) => `<div class="nsd-row">${t}</div>`;
    return `<div class="nsd">${row(L[0])}${row(L[1])}
      <div class="nsd-loop"><div class="nsd-row nsd-cond">${L[2]}</div><div class="nsd-body">${row(L[3])}${row(L[4])}
        <div class="nsd-loop"><div class="nsd-row nsd-cond">${L[5]}</div><div class="nsd-body">${row(L[6])}${row(L[7])}</div></div>
        ${row(L[8])}</div></div></div>`;
  }
  const STMT = [
    'PCListe[] = getPC()',
    'PCNr = 0',
    'Solange PCNr < Anzahl der Elemente in PCListe[]',
    'SoftwareListe[] = getSoftware(PCListe[PCNr])',
    'SoftwareNr = 0',
    'Solange SoftwareNr < Anzahl der Elemente in SoftwareListe[]',
    'installSoftware(SoftwareListe[SoftwareNr], PCListe[PCNr])',
    'SoftwareNr = SoftwareNr + 1',
    'PCNr = PCNr + 1',
  ];

  const task4 = {
    id: 't4',
    title: '4. Aufgabe – Workspace-Management',
    points: 26,
    build(rng) {
      const fOpts = rng.shuffle(FEATURES);
      const fOk = FEATURES.slice(0, 5).map((x) => fOpts.indexOf(x));

      const price = rng.pick([18, 20, 25, 30, 35]);
      const dev = rng.step(6000, 15000, 500);
      const maint = rng.step(80, 200, 10);
      const years = rng.pick([5, 8, 10]);
      const rate = rng.pick([60, 65, 70, 75, 80, 90]);
      const own = (dev + maint * years) * rate;
      const perLic = price * years;
      const breakEven = Math.floor(own / perLic) + 1;

      const sOrder = rng.shuffle(STMT.map((_, i) => i));
      const sOpts = sOrder.map((i) => `${sOrder.indexOf(i) + 1}. ${STMT[i]}`);
      const optFor = (i) => sOpts.findIndex((o) => o.endsWith(' ' + STMT[i]));

      const mib = rng.pick([50, 100, 150, 200, 250, 400]);
      const up = rng.pick([10, 20, 40, 50, 100]);
      const down = up * rng.pick([2, 2.5, 5]);
      const bits = mib * 1024 * 1024 * 8;
      const secs = Math.ceil(bits / (up * 1e6) - 1e-9);

      return {
        intro: '<p>Für die automatische Konfiguration der Standardarbeitsplätze soll eine Workspace-Management-Software eingesetzt werden.</p>',
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: `<p>Lesen Sie den Text und wählen Sie alle darin genannten Leistungsmerkmale aus.</p>${fig.quote('<p>A workspace management system sets up each PC by installing and configuring software automatically, so that users can start working right away. This works with prepared, silent setup packages that are rolled out by a distribution agent installed on every PC. Patches and updates are also managed and installed automatically. A built-in license manager compares purchased licences with the ones actually in use, which helps to avoid buying too many or too few. Hardware and software inventory is collected remotely, for example via SNMP, so nobody has to visit each device, and the data is kept up to date continuously instead of once a year.</p>')}`,
            fields: [f.multi('feat', 'Leistungsmerkmale laut Text', fOpts, fOk, 4)],
          },
          {
            id: 'b', label: 'b)',
            prompt: '<p>Die Software gibt es cloudbasiert oder on-premises. Nennen Sie je zwei Vor- und Nachteile der Cloud-Variante.</p>',
            fields: [
              f.free('cv', 'Zwei Vorteile', 2, ul(['Keine eigene Server-Hardware, geringere Investitionskosten', 'Wartung und Updates übernimmt der Anbieter', 'Schnell einsatzbereit und gut skalierbar', 'Nutzungsabhängige Abrechnung']), { rows: 2 }),
              f.free('cn', 'Zwei Nachteile', 2, ul(['Abhängigkeit vom Anbieter', 'Ohne Internet nicht verfügbar', 'Datenschutz: Daten liegen ggf. im Ausland', 'Weniger Anpassungsmöglichkeiten']), { rows: 2 }),
            ],
          },
          {
            id: 'c', label: 'c)',
            prompt: `<p>Lizenzen kosten bei einem externen Anbieter <strong>${eur(price)} je Lizenz und Jahr</strong>. Eine Eigenentwicklung würde <strong>${fmt(dev)} Stunden</strong> Entwicklung und <strong>${maint} Stunden Wartung pro Jahr</strong> erfordern. Eine Stunde kostet intern <strong>${eur(rate)}</strong>. Ab welcher Lizenzanzahl ist die Eigenentwicklung über <strong>${years} Jahre</strong> günstiger?</p>`,
            fields: [
              f.num('own', `Kosten der Eigenentwicklung für ${years} Jahre`, own, 2, { unit: 'EUR' }),
              f.num('lic', `Kosten einer Lizenz für ${years} Jahre`, perLic, 1, { unit: 'EUR' }),
              f.num('be', 'Eigenentwicklung ist günstiger ab', breakEven, 2, { unit: 'Lizenzen' }),
            ],
            explanation: `<p>(${fmt(dev)} h + ${maint} h × ${years}) × ${eur(rate)} = <strong>${eur(own)}</strong></p><p>Eine Lizenz: ${eur(price)} × ${years} = ${eur(perLic)}. ${eur(own)} ÷ ${eur(perLic)} = ${num(own / perLic, 2)} → ${Number.isInteger(own / perLic) ? 'bei genau dieser Zahl sind beide gleich teuer, also' : ''} günstiger ab <strong>${fmt(breakEven)} Lizenzen</strong>.</p>`,
          },
          {
            id: 'd', label: 'd)',
            prompt: '<p>Ein eigenes Programm soll alle PCs aus einer Datenbank lesen und auf jedem PC die zugewiesene Software installieren. Tragen Sie die Anweisungen in das Struktogramm ein.</p><p class="hint">getPC() liefert die Liste der PC-Namen, getSoftware(pc) die Software für einen PC, installSoftware(software, pc) installiert sie.</p>',
            figure: nsdNested(['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨'].map((m) => `<span class="nsd-mark">${m}</span>`)),
            fields: ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨'].map((m, i) => f.select('z' + i, `Feld ${m}`, sOpts, optFor(i), 1)),
            explanation: nsdNested(STMT.map(esc)) + '<p>Außen läuft die Schleife über alle PCs, innen über die Software des jeweiligen PCs. Die Zähler müssen vor der jeweiligen Schleife auf 0 gesetzt und am Ende des Schleifenkörpers erhöht werden.</p>',
          },
          {
            id: 'e', label: 'e)',
            prompt: `<p>Eine <strong>${mib} MiB</strong> große Datenbanksicherung soll in die Cloud übertragen werden. Der Anschluss hat ${down} Mbit/s Download und <strong>${up} Mbit/s Upload</strong>. Berechnen Sie die Übertragungszeit, aufgerundet auf volle Sekunden.</p>`,
            fields: [
              f.num('s', 'Übertragungszeit', secs, 3, { unit: 's' }),
              f.num('m', 'in Minuten (zwei Nachkommastellen)', round(secs / 60, 2), 1, { unit: 'min', tol: 0.011 }),
            ],
            explanation: `<p>Hochladen = Upload. ${mib} × 1.024 × 1.024 × 8 = ${fmt(bits)} Bit ÷ ${up} × 1.000.000 Bit/s = ${num(bits / (up * 1e6), 3)} s → <strong>${secs} s</strong> = ${num(secs / 60, 2)} min</p>`,
          },
        ],
      };
    },
  };

  AP1.registerSet({
    id: 'uebung-8',
    kind: 'exam',
    order: 35,
    title: 'Übungsprüfung 8',
    subtitle: 'Einrichten eines IT-gestützten Arbeitsplatzes · 4 Aufgaben · 100 Punkte',
    durationMin: 90,
    context(rng) {
      return { h: rng.pick(HAEUSER), jahr: rng.int(1979, 1996), ma: rng.step(350, 1200, 10) };
    },
    intro(ctx) {
      return `<p>Sie machen Ihre Ausbildung bei der <strong>${esc(ctx.h.name)}</strong>, einem ${ctx.jahr} gegründeten IT-Systemhaus mit ${fmt(ctx.ma)} Mitarbeitenden und Niederlassungen weltweit. Nach einer Krise und einem Wechsel in der Geschäftsführung hat sich das Unternehmen neu aufgestellt und betreut heute große, internationale IT-Projekte.</p>`;
    },
    tasks: [task1, task2, task3, task4],
  });
})();
