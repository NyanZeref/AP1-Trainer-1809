/*
 * AP1 – Übungsprüfung 2 (Einrichten eines IT-gestützten Arbeitsplatzes).
 * Eigenständige Übungsaufgaben zu typischen AP1-Themen; Szenario, Formulierungen,
 * Grafiken und Zahlenwerte werden bei jedem Durchgang neu erzeugt.
 */
(function () {
  'use strict';
  const { f, util, net, fig, pm } = AP1;
  const { fmt, eur, round, esc } = util;
  const ul = (items) => '<ul>' + items.map((i) => `<li>${i}</li>`).join('') + '</ul>';
  const num = (n, d) => n.toLocaleString('de-DE', { minimumFractionDigits: d == null ? 0 : d, maximumFractionDigits: d == null ? 2 : d });

  const BUEROS = [
    { name: 'Steuerberatung Kessler, Yıldız & Partner', wer: 'Steuerberater', kunden: 'Mandanten', berater: 'Steuerberaterin' },
    { name: 'Architekturbüro Nordlicht', wer: 'Architekten', kunden: 'Bauherren', berater: 'Architektin' },
    { name: 'Notariat am Marktplatz', wer: 'Notare', kunden: 'Mandanten', berater: 'Notarin' },
  ];

  // ---------------------------------------------------------------- Aufgabe 1
  const task1 = {
    id: 't1',
    title: '1. Aufgabe – Multifunktionsgeräte',
    points: 25,
    build(rng, ctx) {
      let D, tot, best;
      const rank = (vals, high) => vals.map((v) => 1 + vals.filter((o) => (high ? o < v : o > v)).length);
      for (let i = 0; i < 500; i++) {
        D = [0, 1, 2].map(() => ({ print: rng.step(30, 70, 5), scan: rng.step(20, 60, 5), maint: rng.step(10, 60, 5), price: rng.step(1500, 3900, 12), toner: rng.step(5000, 12000, 1000) }));
        const keys = ['print', 'scan', 'maint', 'price'];
        if (keys.some((k) => new Set(D.map((d) => d[k])).size < 3)) continue;
        const p = { print: rank(D.map((d) => d.print), true), scan: rank(D.map((d) => d.scan), true), maint: rank(D.map((d) => d.maint), false), price: rank(D.map((d) => d.price), false) };
        D.forEach((d, j) => { d.p = keys.map((k) => p[k][j]); });
        tot = D.map((d) => d.p.reduce((a, b) => a + b, 0));
        const max = Math.max(...tot);
        if (tot.filter((t) => t === max).length === 1) { best = tot.indexOf(max); break; }
      }
      const sw = rng.step(1000, 4000, 250), col = rng.step(200, 1200, 50);
      const pSw = rng.pick([0.03, 0.04, 0.05]), pCol = rng.pick([0.07, 0.08, 0.1, 0.12]);
      const b = D[best];
      const monthly = b.price / 36 + col * pCol + sw * pSw + b.maint;
      const devNames = D.map((_, i) => `Gerät ${i + 1}`);

      const ports = rng.shuffle(['RJ45', 'USB Typ A', 'USB Typ C', 'Kaltgerätebuchse']);
      const portOpts = ['RJ45', 'USB Typ A', 'USB Typ C', 'Kaltgerätebuchse', 'HDMI'];
      const syms = rng.sample(['WLAN', 'Bluetooth', 'NFC'], 2);
      const symOpts = ['WLAN', 'Bluetooth', 'NFC', 'Infrarot', 'Mobilfunk (LTE)'];

      const prefix = rng.pick([26, 27, 28]);
      const base = net.randomPrivateLan(rng);
      const size = Math.pow(2, 32 - prefix);
      const netStart = rng.int(0, 256 / size - 1) * size;
      const s = net.subnetInfo(`${base}.${netStart}`, prefix);
      const bcLast = Number(s.broadcast.split('.')[3]);
      const printer = `${base}.${bcLast - 2}`, gw = `${base}.${bcLast - 1}`;
      const pc1 = `${base}.${netStart + rng.int(1, Math.floor(size / 3))}`;
      const pc2 = `${base}.${netStart + rng.int(Math.floor(size / 3) + 1, size - 4)}`;

      return {
        intro: `<p>Das ${ctx.b.name} druckt im Monat etwa ${fmt(sw)} Seiten schwarz-weiß und ${fmt(col)} Seiten in Farbe. Es sollen neue Multifunktionsgeräte angeschafft werden. Wichtig sind hohe Druck- und Scangeschwindigkeit, niedrige Wartungskosten und ein günstiger Preis.</p>`,
        parts: [
          {
            id: 'aa', label: 'aa)',
            prompt: '<p>Drei Geräte stehen zur Auswahl. Vergeben Sie für jedes Kriterium Punkte von 3 (bester Wert) bis 1 (schlechtester Wert) und berechnen Sie das Ergebnis je Gerät.</p>',
            figure: fig.table(['Kriterium', ...devNames], [
              ['Druckgeschwindigkeit', ...D.map((d) => d.print + ' Seiten/min')],
              ['Scangeschwindigkeit', ...D.map((d) => d.scan + ' Seiten/min')],
              ['Druckauflösung', '1.200 × 1.200 dpi', '1.200 × 1.200 dpi', '1.200 × 1.200 dpi'],
              ['Wartungskosten', ...D.map((d) => eur(d.maint) + '/Monat')],
              ['Reichweite Toner', ...D.map((d) => fmt(d.toner) + ' Seiten')],
              ['Preis', ...D.map((d) => eur(d.price))],
            ]),
            fields: D.map((d, i) => f.num('t' + i, `Ergebnis ${devNames[i]}`, tot[i], 2)),
            explanation: fig.table(['', ...devNames], [['Druck', ...D.map((d) => d.p[0])], ['Scan', ...D.map((d) => d.p[1])], ['Wartung', ...D.map((d) => d.p[2])], ['Preis', ...D.map((d) => d.p[3])], ['<strong>Ergebnis</strong>', ...tot.map((t) => `<strong>${t}</strong>`)]]) + '<p>Bei Geschwindigkeit ist der höchste Wert am besten, bei Wartungskosten und Preis der niedrigste. Druckauflösung und Tonerreichweite waren keine Kriterien.</p>',
          },
          {
            id: 'ab', label: 'ab)',
            prompt: '<p>Welches Gerät wählen Sie aufgrund der Matrix?</p>',
            fields: [f.select('wahl', 'Auswahl', devNames, best, 1)],
          },
          {
            id: 'ac', label: 'ac)',
            prompt: `<p>Das gewählte Gerät wird gekauft und 3 Jahre genutzt. Der Kaufpreis wird gleichmäßig auf diese Zeit verteilt. Der Druck kostet ${num(pSw, 2)} EUR je S/W-Seite und ${num(pCol, 2)} EUR je Farbseite. Berechnen Sie die Kosten pro Monat und runden Sie auf ganze Euro.</p>`,
            fields: [f.num('mon', 'Kosten pro Monat', Math.round(monthly), 3, { unit: 'EUR' })],
            explanation: `<p>${eur(b.price)} ÷ 36 + ${fmt(sw)} × ${num(pSw, 2)} + ${fmt(col)} × ${num(pCol, 2)} + ${eur(b.maint)} = ${num(b.price / 36, 2)} + ${num(sw * pSw, 2)} + ${num(col * pCol, 2)} + ${num(b.maint, 2)} = ${num(monthly, 2)} → <strong>${Math.round(monthly)} EUR</strong></p>`,
          },
          {
            id: 'b', label: 'b)',
            prompt: '<p>Ordnen Sie die Anschlüsse auf der Rückseite der Geräte zu.</p>',
            figure: `<div class="ports">${ports.map((p, i) => `<figure>${fig.port(p)}<figcaption>Bild ${i + 1}</figcaption></figure>`).join('')}</div>`,
            fields: ports.map((p, i) => f.select('p' + i, `Bild ${i + 1}`, portOpts, portOpts.indexOf(p), 1)),
          },
          {
            id: 'c', label: 'c)',
            prompt: '<p>Auf dem Bedienfeld sind zwei Symbole zu sehen. Wofür stehen sie?</p>',
            figure: `<div class="ports">${syms.map((n, i) => `<figure>${fig.symbol(n)}<figcaption>Symbol ${i + 1}</figcaption></figure>`).join('')}</div>`,
            fields: syms.map((n, i) => f.select('s' + i, `Symbol ${i + 1}`, symOpts, symOpts.indexOf(n), 1)),
          },
          {
            id: 'd', label: 'd)',
            prompt: `<p>Die Geräte werden per LAN eingebunden. Netz: <code>${s.network}/${prefix}</code>. „PC 1“ hat <code>${pc1}</code>, „PC 2“ hat <code>${pc2}</code>. Die letzte nutzbare Adresse ist das Gateway. „Druckstation 1“ soll die <strong>vorletzte</strong> nutzbare Adresse erhalten.</p>`,
            fields: [f.text('ip', 'IP-Adresse der Druckstation 1', 2, { check: (v) => net.normIpv4(v) === printer, display: printer, placeholder: 'a.b.c.d' })],
            explanation: `<p>/${prefix} → Blockgröße ${size}. Netz ${s.network}, Broadcast ${s.broadcast}. Letzte nutzbare Adresse ${gw} (Gateway), vorletzte <strong>${printer}</strong>.</p>`,
          },
          {
            id: 'ea', label: 'ea)',
            prompt: '<p>Der Hersteller empfiehlt in seiner Anleitung Sicherheitsmaßnahmen für die Arbeitsplatzrechner. Nennen Sie vier Maßnahmen aus dem Text.</p>',
            figure: fig.quote('<p>To keep your workstations safe, we recommend the following steps. First, apply a security baseline: it is part of our free compliance toolkit and sets secure default configurations automatically. Second, protect every account with a strong, unique password – short or easily guessed passwords invite unauthorised access. Third, keep the built-in firewall switched on so that it can filter incoming and outgoing traffic and block unwanted connections. Fourth, turn on automatic updates; they close security gaps and fix bugs as soon as patches are released. Finally, enable memory integrity protection, which watches the RAM for suspicious changes and stops malicious code from being injected.</p>'),
            fields: [f.free('mass', 'Ihre Antwort', 4, ul(['Sicherheits-Baseline aus dem Compliance-Toolkit anwenden', 'Starke, eindeutige Passwörter verwenden', 'Integrierte Firewall aktiviert lassen', 'Automatische Updates einschalten', 'Speicherintegritätsschutz (Memory Integrity) aktivieren']) + '<p>Je Maßnahme 1 Punkt.</p>', { rows: 4 })],
          },
          {
            id: 'eb', label: 'eb)',
            prompt: '<p>Jemand schlägt vor, allen Benutzern Administratorrechte zu geben, damit sie sich seltener beim Support melden müssen. Erläutern Sie, warum das aus Sicherheitsgründen nicht zu empfehlen ist.</p>',
            fields: [f.free('adm', 'Ihre Antwort', 3, '<p>Schadsoftware läuft mit den Rechten des angemeldeten Benutzers. Mit Administratorrechten kann sie sich tief im System festsetzen, Schutzprogramme abschalten und sich im Netzwerk ausbreiten. Außerdem können Benutzer versehentlich oder absichtlich unerwünschte Software installieren oder Einstellungen ändern. Nach dem <strong>Prinzip der minimalen Rechte</strong> erhält jeder nur die Rechte, die er braucht.</p>', { rows: 3 })],
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 2
  const KEYS = (a, b) => [`öffentlicher Schlüssel ${a}`, `privater Schlüssel ${a}`, `öffentlicher Schlüssel ${b}`, `privater Schlüssel ${b}`];

  const task2 = {
    id: 't2',
    title: '2. Aufgabe – Sichere E-Mail-Kommunikation',
    points: 20,
    build(rng, ctx) {
      const fromB = rng.chance(0.5);
      const sender = fromB ? `der ${ctx.b.berater}` : 'des Kunden';
      const A = ctx.b.berater, K = 'Kunde';
      const from = fromB ? A : K, to = fromB ? K : A;
      const keyOpts = KEYS(A, K);
      const hash = Array.from({ length: 64 }, () => rng.pick('0123456789ABCDEF'.split(''))).join('');
      return {
        intro: `<p>Die ${ctx.b.wer} möchten mit ihren ${ctx.b.kunden} bei Bedarf verschlüsselt kommunizieren. Sie beraten das Büro.</p>`,
        parts: [
          {
            id: 'aa', label: 'aa)',
            prompt: `<p>Die E-Mails enthalten personenbezogene Daten der ${ctx.b.kunden}. Nennen Sie eine rechtliche Grundlage für deren Schutz.</p>`,
            fields: [f.free('ges', 'Ihre Antwort', 1, '<p>z. B. Datenschutz-Grundverordnung (DSGVO) oder Bundesdatenschutzgesetz (BDSG); zusätzlich Berufsgeheimnis (z. B. § 203 StGB).</p>', { rows: 2 })],
          },
          {
            id: 'ab', label: 'ab)',
            prompt: '<p>Beschreiben Sie den Zweck dieser Rechtsgrundlage.</p>',
            fields: [f.free('zw', 'Ihre Antwort', 2, '<p>Sie schützt natürliche Personen bei der Verarbeitung ihrer <strong>personenbezogenen Daten</strong> und sichert ihr Recht auf informationelle Selbstbestimmung. Sie regelt, wann Daten verarbeitet werden dürfen, und gibt Betroffenen Rechte wie Auskunft oder Löschung.</p>', { rows: 2 })],
          },
          {
            id: 'ba', label: 'ba)',
            prompt: `<p>Für eine asymmetrische Verschlüsselung haben beide Seiten ein Schlüsselpaar und ihre öffentlichen Schlüssel ausgetauscht. Eine E-Mail ${sender} soll verschlüsselt an ${fromB ? 'den Kunden' : `die ${A}`} gesendet werden.</p>`,
            fields: [
              f.select('enc', 'Verschlüsselt wird mit dem …', keyOpts, keyOpts.indexOf(`öffentlicher Schlüssel ${to}`), 2),
              f.select('dec', 'Entschlüsselt wird mit dem …', keyOpts, keyOpts.indexOf(`privater Schlüssel ${to}`), 2),
            ],
            explanation: `<p>Verschlüsselt wird immer mit dem <strong>öffentlichen Schlüssel des Empfängers</strong> (${to}). Nur der Empfänger besitzt den passenden <strong>privaten Schlüssel</strong> und kann die Nachricht entschlüsseln. (${from} signiert dagegen mit dem eigenen privaten Schlüssel.)</p>`,
          },
          {
            id: 'bb', label: 'bb)',
            prompt: '<p>Welches Schutzziel wird durch dieses Vorgehen erreicht?</p>',
            fields: [f.select('sz', 'Schutzziel', ['Vertraulichkeit', 'Integrität', 'Verfügbarkeit', 'Authentizität'], 0, 1)],
            explanation: '<p>Nur der Empfänger kann die Nachricht lesen, also <strong>Vertraulichkeit</strong>. Integrität und Authentizität würde eine digitale Signatur sichern.</p>',
          },
          {
            id: 'bc', label: 'bc)',
            prompt: '<p>Nennen Sie je einen Vor- und Nachteil der asymmetrischen gegenüber der symmetrischen Verschlüsselung.</p>',
            fields: [
              f.free('v', 'Vorteil', 1, '<p>Kein geheimer Schlüssel muss sicher übertragen werden, der öffentliche Schlüssel darf jeder kennen. Weniger Schlüssel bei vielen Teilnehmern.</p>', { rows: 2 }),
              f.free('n', 'Nachteil', 1, '<p>Deutlich höherer Rechenaufwand, also langsamer. In der Praxis wird deshalb hybrid verschlüsselt.</p>', { rows: 2 }),
            ],
          },
          {
            id: 'c', label: 'c)',
            prompt: '<p>Für die Verschlüsselung stehen eine Open-Source-Software und eine proprietäre Software des Betriebssystemherstellers zur Wahl. Nennen Sie je zwei Vorteile.</p>',
            fields: [
              f.free('os', 'Open Source', 2, ul(['Meist kostenlos, keine Lizenzgebühren', 'Quellcode ist offen und kann von allen geprüft werden (keine versteckten Hintertüren)', 'Anpassbar, große Community', 'Keine Abhängigkeit von einem Hersteller']), { rows: 2 }),
              f.free('prop', 'Proprietär', 2, ul(['Gute Integration in die Produkte des Herstellers', 'Garantierter Support und Wartung', 'Klare Haftung und Gewährleistung', 'Oft einfachere Bedienung und Einrichtung']), { rows: 2 }),
            ],
          },
          {
            id: 'da', label: 'da)',
            prompt: `<p>Auf der Download-Seite des E-Mail-Programms steht neben der Installationsdatei ein Hashwert:</p>${fig.table(['Datei', 'SHA-256'], [['mailclient_setup.exe', `<code>${hash.match(/.{8}/g).join("<wbr>")}</code>`]])}<p>Erläutern Sie, wozu dieser Hashwert dient.</p>`,
            fields: [f.free('hash', 'Ihre Antwort', 4, '<p>Nach dem Download berechnet man selbst den SHA-256-Hashwert der Datei und vergleicht ihn mit dem angegebenen Wert. Stimmen beide überein, ist die Datei <strong>unverändert</strong>, also nicht beschädigt und nicht manipuliert (Integrität). Schon die kleinste Änderung ergibt einen völlig anderen Hashwert.</p>', { rows: 3 })],
          },
          {
            id: 'db', label: 'db)',
            prompt: '<p>Beim Einrichten stehen IMAP und POP3 zur Wahl. Begründen Sie, warum Sie IMAP wählen.</p>',
            fields: [f.free('imap', 'Ihre Antwort', 2, '<p>Bei IMAP bleiben die E-Mails auf dem Server und werden dort synchronisiert. Das Postfach lässt sich so von mehreren Geräten aus mit gleichem Stand nutzen (Ordner, gelesen/ungelesen). Bei POP3 werden die Mails meist heruntergeladen und vom Server gelöscht.</p>', { rows: 2 })],
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 3
  const WEBNAMES = { A: 'Kick-off', B: 'Anforderungen erfassen', C: 'Design und Konzept', D: 'Inhalte erstellen', E: 'Webentwicklung', F: 'Suchmaschinenoptimierung', G: 'Hosting-Anbieter auswählen', H: 'Server mieten', I: 'Testen', J: 'Veröffentlichung' };

  // Bewertung einer Webseite (eigene Logik, Grenzwerte inklusive: „<=“ bzw. „>=“)
  function bewertung(lz, valid, mobil, seo) {
    if (lz <= 2.5) {
      if (valid) {
        if (mobil) return seo >= 75 ? 'Sehr gut' : seo >= 45 ? 'Gut – SEO verbessern' : 'SEO mangelhaft';
        return seo >= 75 ? 'Nicht responsiv, SEO in Ordnung' : 'Responsivität und SEO verbessern';
      }
      return mobil ? 'Code fehlerhaft, Layout responsiv' : 'Code fehlerhaft, Layout nicht responsiv';
    }
    if (valid) return mobil ? 'Zu langsam, sonst in Ordnung' : 'Zu langsam, Layout nicht responsiv';
    return 'Zu langsam, Code fehlerhaft';
  }
  const BEW_ALL = ['Sehr gut', 'Gut – SEO verbessern', 'SEO mangelhaft', 'Nicht responsiv, SEO in Ordnung', 'Responsivität und SEO verbessern', 'Code fehlerhaft, Layout responsiv', 'Code fehlerhaft, Layout nicht responsiv', 'Zu langsam, sonst in Ordnung', 'Zu langsam, Layout nicht responsiv', 'Zu langsam, Code fehlerhaft'];
  const PSEUDO = `Funktion pruefe_webseite(antwortzeit, code_fehlerfrei, responsiv, seo_punkte)
    Wenn antwortzeit <= 2.5 dann
        Wenn code_fehlerfrei dann
            Wenn responsiv dann
                Wenn seo_punkte >= 75 dann         urteil = "Sehr gut"
                Sonst wenn seo_punkte >= 45 dann   urteil = "Gut – SEO verbessern"
                Sonst                              urteil = "SEO mangelhaft"
            Sonst
                Wenn seo_punkte >= 75 dann urteil = "Nicht responsiv, SEO in Ordnung"
                Sonst                      urteil = "Responsivität und SEO verbessern"
        Sonst
            Wenn responsiv dann urteil = "Code fehlerhaft, Layout responsiv"
            Sonst               urteil = "Code fehlerhaft, Layout nicht responsiv"
    Sonst
        Wenn code_fehlerfrei dann
            Wenn responsiv dann urteil = "Zu langsam, sonst in Ordnung"
            Sonst               urteil = "Zu langsam, Layout nicht responsiv"
        Sonst
            urteil = "Zu langsam, Code fehlerhaft"
    Rückgabe urteil`;

  const task3 = {
    id: 't3',
    title: '3. Aufgabe – Website des Büros',
    points: 30,
    build(rng, ctx) {
      let nodes, r;
      for (let i = 0; i < 500; i++) {
        const d = { A: rng.int(1, 4), B: rng.int(10, 30), C: rng.int(15, 40), D: rng.int(20, 50), E: rng.int(40, 80), F: rng.int(8, 20), G: rng.int(4, 12), H: rng.int(1, 4), I: rng.int(8, 20), J: rng.int(2, 6) };
        const pred = { A: [], B: ['A'], C: ['B'], D: ['B'], E: ['C', 'D'], F: ['E'], G: ['B'], H: ['G'], I: ['E'], J: ['F', 'H', 'I'] };
        nodes = Object.keys(d).map((k) => ({ id: k, name: WEBNAMES[k], dur: d[k], pred: pred[k] }));
        r = pm.netzplan(nodes);
        if (r.byId.H.gp > 0 && r.byId.C.gp !== r.byId.D.gp) break;
      }
      const V = r.byId;
      const open = ['F', 'H', 'I', 'J'];
      const show = (id, c) => (open.includes(id) || (id === 'G' && c !== 'faz') ? '?' : V[id][c]);
      const ids = nodes.map((n) => n.id);

      const B = rng.step(4000, 20000, 100);
      const S = Math.round(B * (rng.int(150, 400) / 100));
      const Q = rng.int(Math.round(B * 0.2), Math.round(B * 0.7));
      const Bo = rng.int(Math.round(B * 0.3), Math.round(B * 0.8));
      const r1 = round(S / B, 2), r2 = round((Q / B) * 100, 2), r3 = round(((B - Bo) / B) * 100, 2);

      const calls = [];
      while (calls.length < 2) {
        const c = [rng.pick([0.9, 1.4, 2.0, 2.5, 2.6, 3.2]), rng.chance(0.7), rng.chance(0.5), rng.pick([30, 44, 45, 60, 74, 75, 88])];
        const res = bewertung(...c);
        if (!calls.some((x) => x.res === res)) calls.push({ c, res });
      }
      const fmtCall = (c) => `pruefe_webseite(${c[0]}, ${c[1] ? 'Wahr' : 'Falsch'}, ${c[2] ? 'Wahr' : 'Falsch'}, ${c[3]})`;

      return {
        intro: `<p>Für die ${ctx.b.kunden} soll eine Website aufgebaut werden. Sie arbeiten an der Planung mit.</p>`,
        parts: [
          {
            id: 'aa', label: 'aa)',
            prompt: '<p>Vervollständigen Sie den Netzplan (Angaben in Stunden). Ermitteln Sie die mit „?“ markierten Werte.</p>',
            figure: pm.netzplanTable(nodes, show, 'h'),
            fields: [
              ...open.flatMap((id) => [f.num('faz' + id, `${id}: FAZ`, V[id].faz, 0.5), f.num('saz' + id, `${id}: SAZ`, V[id].saz, 0.5), f.num('gp' + id, `${id}: GP`, V[id].gp, 0.5), f.num('fp' + id, `${id}: FP`, V[id].fp, 0.5)]),
              f.num('gpG', 'G: GP', V.G.gp, 1),
            ],
            explanation: pm.netzplanTable(nodes, (id, c) => V[id][c], 'h'),
          },
          {
            id: 'ab', label: 'ab)',
            prompt: '<p>Welche Vorgänge bilden den kritischen Pfad?</p>',
            fields: [f.multi('krit', 'Kritischer Pfad', ids, ids.map((id, i) => (r.critical.includes(id) ? i : -1)).filter((i) => i >= 0), 1)],
            explanation: `<p><strong>${r.critical.join(' → ')}</strong> (Gesamtpuffer 0), Projektdauer ${r.end} h.</p>`,
          },
          {
            id: 'b', label: 'b)',
            prompt: '<p>Die Website soll dynamisch sein. Erläutern Sie den Unterschied zu einer statischen Website.</p>',
            fields: [f.free('dyn', 'Ihre Antwort', 3, '<p>Eine <strong>statische</strong> Website besteht aus fertigen HTML-Dateien, die jedem Besucher unverändert ausgeliefert werden. Für Änderungen muss die Datei bearbeitet werden. Eine <strong>dynamische</strong> Website erzeugt die Inhalte erst beim Aufruf auf dem Server, oft aus einer Datenbank und abhängig von Benutzereingaben (z. B. Terminbuchung, Login, Suche).</p>', { rows: 3 })],
          },
          {
            id: 'c', label: 'c)',
            prompt: '<p>Nennen Sie drei Programmiersprachen, mit denen dynamische Webinhalte entwickelt werden.</p>',
            fields: [f.free('spr', 'Ihre Antwort', 3, ul(['PHP', 'JavaScript (z. B. Node.js)', 'Python', 'Java', 'C# (ASP.NET)', 'Ruby']) + '<p>HTML und CSS sind keine Programmiersprachen.</p>', { rows: 2 })],
          },
          {
            id: 'd', label: 'd)',
            prompt: '<p>Führen Sie einen Schreibtischtest für die folgende Funktion durch. Geben Sie die drei Rückgabewerte mit zwei Nachkommastellen an.</p>',
            figure: `<pre class="sql">def statistik(besucher, seitenaufrufe, von_suchmaschinen, absprünge):
    seiten_pro_besucher = seitenaufrufe / besucher
    anteil_suche = (von_suchmaschinen / besucher) * 100
    non_bounce_rate = ((besucher - absprünge) / besucher) * 100
    return (seiten_pro_besucher, anteil_suche, non_bounce_rate)

ergebnis = statistik(${B}, ${S}, ${Q}, ${Bo})</pre>`,
            fields: [
              f.num('r1', 'Seitenaufrufe pro Besucher', r1, 2, { tol: 0.01 }),
              f.num('r2', 'Anteil über Suchmaschinen', r2, 2, { unit: '%', tol: 0.01 }),
              f.num('r3', 'Non-Bounce-Rate', r3, 2, { unit: '%', tol: 0.01 }),
            ],
            explanation: ul([`${S} ÷ ${B} = <strong>${num(r1, 2)}</strong>`, `${Q} ÷ ${B} × 100 = <strong>${num(r2, 2)} %</strong>`, `(${B} − ${Bo}) ÷ ${B} × 100 = <strong>${num(r3, 2)} %</strong>`]),
          },
          {
            id: 'e', label: 'e)',
            prompt: `<p>Eine weitere Funktion beurteilt die Webseite:</p><pre class="sql">${esc(PSEUDO)}</pre><p>Welche Rückgabe liefern die folgenden Aufrufe?</p>`,
            fields: calls.map((x, i) => f.select('e' + i, `${i + 1}. ${fmtCall(x.c)}`, BEW_ALL, BEW_ALL.indexOf(x.res), 4)),
            explanation: ul(calls.map((x) => `${fmtCall(x.c)}: antwortzeit &lt;= 2.5 → ${x.c[0] <= 2.5 ? 'wahr' : 'falsch'}, code_fehlerfrei → ${x.c[1] ? 'wahr' : 'falsch'}, responsiv → ${x.c[2] ? 'wahr' : 'falsch'}${x.c[0] <= 2.5 && x.c[1] ? `, seo_punkte ${x.c[3]} &gt;= 75 → ${x.c[3] >= 75 ? 'wahr' : 'falsch'}${x.c[3] < 75 && x.c[2] ? `, &gt;= 45 → ${x.c[3] >= 45 ? 'wahr' : 'falsch'}` : ''}` : ''} ⇒ <strong>„${x.res}“</strong>`)) + '<p>Achtung: „&gt;=“ und „&lt;=“ schließen den Grenzwert ein – 2.5 Sekunden und genau 75 Punkte erfüllen die Bedingung.</p>',
          },
        ],
      };
    },
  };

  // ---------------------------------------------------------------- Aufgabe 4
  const PORTS = [[21, 'FTP – Steuerung'], [22, 'SSH – verschlüsselte Fernwartung und Dateiübertragung'], [23, 'Telnet – unverschlüsselte Fernwartung'], [25, 'SMTP – E-Mail-Versand zwischen Servern'], [53, 'DNS – Namensauflösung'], [80, 'HTTP – Webseiten (unverschlüsselt)'], [110, 'POP3 – E-Mail-Abruf'], [143, 'IMAP – E-Mail-Abruf'], [443, 'HTTPS – verschlüsselte Webseiten'], [3389, 'RDP – Remotedesktop']];

  const task4 = {
    id: 't4',
    title: '4. Aufgabe – Einsatz von KI',
    points: 25,
    build(rng, ctx) {
      const n = rng.int(2, 5), m = rng.step(40, 150, 10), s = rng.step(900, 2400, 100), h = rng.int(2, 4), rate = rng.step(120, 250, 10);
      const per = m * 12 + s + h * rate;
      const ip = `${rng.pick(['203.0.113', '198.51.100', '192.0.2'])}.${rng.int(2, 250)}`;
      return {
        intro: `<p>Das ${ctx.b.name} prüft, wo künstliche Intelligenz (KI) die Arbeit sinnvoll unterstützen kann.</p>`,
        parts: [
          {
            id: 'a', label: 'a)',
            prompt: `<p>Bei einer Anfrage nach einem Beratungstermin läuft es so ab:</p>${ul(['1. Kontaktdaten erfassen bzw. aktualisieren', '2. Anliegen grob aufnehmen (durch Assistenz)', '3. Termin für das Erstgespräch vereinbaren', `4. Kurze Vorabrecherche durch ${ctx.b.berater === 'Architektin' ? 'die Architektin' : 'die Fachkraft'}`, '5. Erstberatung'])}<p>Beschreiben Sie für drei Schritte, wie KI sinnvoll unterstützen kann.</p>`,
            fields: [f.free('ki', 'Ihre Antwort', 6, ul(['<strong>Schritt 1</strong>: Daten aus E-Mails oder Formularen automatisch übernehmen, Übersetzung bei fremdsprachigen Anfragen', '<strong>Schritt 2</strong>: Chatbot erfasst das Anliegen rund um die Uhr im Dialog und fasst es zusammen', '<strong>Schritt 3</strong>: Passenden freien Termin bei der fachlich passenden Person vorschlagen und automatisch bestätigen', '<strong>Schritt 4</strong>: Gesetze, Vorschriften oder ähnliche frühere Fälle suchen und zusammenfassen', '<strong>Schritt 5</strong>: Protokoll erstellen, Zusammenfassung in verständlicher Sprache für den Kunden formulieren']) + '<p>Je Schritt 2 Punkte.</p>', { rows: 5 })],
          },
          {
            id: 'b', label: 'b)',
            prompt: '<p>Einige Beschäftigte stehen KI skeptisch gegenüber. Erläutern Sie einen Vorteil für die Beschäftigten.</p>',
            fields: [f.free('vort', 'Ihre Antwort', 2, '<p>z. B. Routineaufgaben wie Recherche, Formulierungen oder Terminabsprachen werden abgenommen. Es bleibt mehr Zeit für anspruchsvolle Tätigkeiten und persönliche Beratung, Fehler durch Monotonie werden seltener.</p>', { rows: 2 })],
          },
          {
            id: 'c', label: 'c)',
            prompt: `<p>Angebot für einen KI-Assistenten:</p>${ul([`${eur(m)} pro Benutzer und Monat`, `eine jährliche Pflichtschulung von ${h} Stunden: ${eur(s)} pro Benutzer`])}<p>Berechnen Sie die jährlichen Kosten für <strong>${n} Benutzer</strong>. Berücksichtigen Sie auch den Umsatzausfall während der Schulung bei einem Stundensatz von ${eur(rate)}.</p>`,
            fields: [
              f.num('per', 'Kosten pro Benutzer und Jahr', per, 2, { unit: 'EUR' }),
              f.num('ges', 'Kosten gesamt pro Jahr', per * n, 2, { unit: 'EUR' }),
            ],
            explanation: `<p>(${eur(m)} × 12 + ${eur(s)} + ${h} h × ${eur(rate)}) = ${eur(per)} × ${n} = <strong>${eur(per * n)}</strong></p>`,
          },
          {
            id: 'd', label: 'd)',
            prompt: '<p>Auf der Website könnte ein kostenloser KI-Chatbot erste Auskünfte geben und so neue Kunden gewinnen. Beschreiben Sie je einen Vorteil und einen Nachteil für das Büro.</p>',
            fields: [
              f.free('dv', 'Vorteil', 2, '<p>Rund um die Uhr erreichbar, gewinnt neue Kunden ohne zusätzlichen Personalaufwand.</p>', { rows: 2 }),
              f.free('dn', 'Nachteil', 2, '<p>Falsche oder oberflächliche Auskünfte schaden dem Ruf und können Haftungsfragen auslösen. Manche Interessenten bleiben beim kostenlosen Chatbot, der persönliche Kontakt fehlt.</p>', { rows: 2 }),
            ],
          },
          {
            id: 'ea', label: 'ea)',
            prompt: `<p>Die KI-Anwendung läuft auf einem gemieteten Cloud-Server (IPv4 <code>${ip}</code>). Sie sollen eine <strong>gesicherte</strong> Verbindung für die Verwaltung aufbauen. Alle Dienste laufen auf ihrem Standardport.</p>${fig.table(['Port', 'Dienst'], rng.shuffle(PORTS).slice(0, 7).concat([PORTS[1], PORTS[2]]).filter((p, i, a) => a.findIndex((x) => x[0] === p[0]) === i).sort((x, y) => x[0] - y[0]).map((p) => [p[0], p[1]]))}`,
            fields: [
              f.text('host', 'Host / IP-Adresse', 1, { check: (v) => net.normIpv4(v) === ip, display: ip }),
              f.num('port', 'Port', 22, 1),
              f.select('typ', 'Verbindungstyp', ['SSH', 'Serial', 'Telnet'], 0, 1),
            ],
          },
          {
            id: 'eb', label: 'eb)',
            prompt: '<p>Begründen Sie, warum Sie sich nicht für die anderen Verbindungstypen entschieden haben.</p>',
            fields: [f.free('nt', 'Ihre Antwort', 2, '<p><strong>Telnet</strong> überträgt alles, auch Passwörter, unverschlüsselt im Klartext. <strong>Serial</strong> ist eine unverschlüsselte direkte Kabelverbindung und für einen entfernten Cloud-Server nicht nutzbar.</p>', { rows: 2 })],
          },
          {
            id: 'fa', label: 'fa)',
            prompt: `<p>Das Büro übernimmt den Kundenstamm eines anderen Büros. Die Kundentabelle enthält jedoch Redundanzen. Erklären Sie den Begriff.</p>`,
            fields: [f.free('red', 'Ihre Antwort', 2, '<p>Dieselbe Information ist <strong>mehrfach gespeichert</strong>, z. B. die Anschrift eines Kunden in mehreren Datensätzen.</p>', { rows: 2 })],
          },
          {
            id: 'fb', label: 'fb)',
            prompt: '<p>Beschreiben Sie ein Problem, das durch Redundanzen entstehen kann.</p>',
            fields: [f.free('prob', 'Ihre Antwort', 2, '<p><strong>Inkonsistenzen (Anomalien)</strong>: Wird eine Änderung nicht an allen Stellen vorgenommen, widersprechen sich die Daten. Außerdem mehr Speicherbedarf und Aufwand bei Änderungen.</p>', { rows: 2 })],
          },
        ],
      };
    },
  };

  AP1.registerSet({
    id: 'uebung-2',
    kind: 'exam',
    order: 3,
    title: 'Übungsprüfung 2',
    subtitle: 'Einrichten eines IT-gestützten Arbeitsplatzes · 4 Aufgaben · 100 Punkte',
    durationMin: 90,
    context(rng) { return { b: rng.pick(BUEROS) }; },
    intro(ctx) {
      return `<p>Die ${ctx.b.wer} des <strong>${esc(ctx.b.name)}</strong> eröffnen gemeinsam neue Büroräume und wollen ihre ${ctx.b.kunden} mit moderner Technik bestmöglich betreuen. Ihr Ausbildungsbetrieb, ein IT-Dienstleister, übernimmt die IT-Betreuung.</p>`;
    },
    tasks: [task1, task2, task3, task4],
  });
})();
