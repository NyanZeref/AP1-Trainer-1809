/* Themen-Trainings: Datenmengen, RAID, Strom & Energie, Kaufmännisches Rechnen. */
(function () {
  'use strict';
  const { f, util, fig } = AP1;
  const { fmt, eur, round } = util;
  const ul = (items) => '<ul>' + items.map((i) => `<li>${i}</li>`).join('') + '</ul>';
  const num = (n, d) => n.toLocaleString('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: d == null ? 2 : d });
  const part = (id, prompt, fields, explanation, figure) => ({ id, label: '', prompt, fields, explanation, figure });
  const KI = 1024, MI = KI * KI, GI = MI * KI, TI = GI * KI;

  // ================================================================ Datenmengen
  const dma = {
    id: 'a', title: '1. Einheiten umrechnen',
    build(rng) {
      const a = rng.int(2, 16), b = rng.pick([250, 500, 960, 1000, 2000]), c = rng.pick([5, 20, 64, 100, 250]), d = rng.pick([16, 50, 100, 250, 1000]), e = rng.pick([1, 2, 4, 8, 12]);
      return { parts: [part('a', '<p>Binäre Einheiten (KiB, MiB, GiB, TiB) rechnen mit 1.024, dezimale Einheiten (kB, MB, GB, TB, Mbit) mit 1.000. Runden Sie auf zwei Nachkommastellen.</p>', [
        f.num('a', `${a} GiB in Byte`, a * GI, 1, { unit: 'Byte' }),
        f.num('b', `${b} GB in GiB`, round((b * 1e9) / GI, 2), 1, { unit: 'GiB', tol: 0.01 }),
        f.num('c', `${c} MiB in Bit`, c * MI * 8, 1, { unit: 'Bit' }),
        f.num('d', `${d} Mbit/s in MB/s`, round(d / 8, 2), 1, { unit: 'MB/s', tol: 0.01 }),
        f.num('e', `${e} TB in TiB`, round((e * 1e12) / TI, 2), 1, { unit: 'TiB', tol: 0.01 }),
      ], ul([
        `${a} × 1.024³ = ${fmt(a * GI)} Byte`,
        `${b} × 1.000³ ÷ 1.024³ = ${num((b * 1e9) / GI, 4)} GiB – deshalb zeigt Windows bei einer „${b}-GB“-Festplatte weniger an`,
        `${c} × 1.024² × 8 = ${fmt(c * MI * 8)} Bit`,
        `${d} Mbit/s ÷ 8 = ${num(d / 8, 3)} MB/s`,
        `${e} × 1.000⁴ ÷ 1.024⁴ = ${num((e * 1e12) / TI, 4)} TiB`,
      ]))] };
    },
  };
  const dmb = {
    id: 'b', title: '2. Speicherbedarf eines Bildes',
    build(rng) {
      const r = rng.pick([[1280, 720], [1920, 1080], [2560, 1440], [3840, 2160], [4000, 3000], [6000, 4000]]);
      const depth = rng.pick([8, 16, 24, 32]);
      const bytes = (r[0] * r[1] * depth) / 8;
      const colors = Math.pow(2, Math.min(depth, 24));
      return { parts: [part('b', `<p>Ein unkomprimiertes Bild hat <strong>${r[0]} × ${r[1]} Pixel</strong> und eine Farbtiefe von <strong>${depth} Bit</strong>${depth === 32 ? ' (24 Bit Farbe + 8 Bit Transparenz)' : ''}.</p>`, [
        f.num('px', 'Anzahl Pixel', r[0] * r[1], 1),
        f.num('by', 'Speicherbedarf', bytes, 1, { unit: 'Byte' }),
        f.num('mib', 'Speicherbedarf (zwei Nachkommastellen)', round(bytes / MI, 2), 1, { unit: 'MiB', tol: 0.01 }),
        f.num('col', 'Wie viele Farben lassen sich darstellen?', colors, 1),
      ], ul([`${r[0]} × ${r[1]} = ${fmt(r[0] * r[1])} Pixel`, `× ${depth} Bit ÷ 8 = ${fmt(bytes)} Byte`, `÷ 1.024 ÷ 1.024 = ${num(bytes / MI, 4)} MiB`, `Farben: 2<sup>${Math.min(depth, 24)}</sup> = ${fmt(colors)}${depth === 32 ? ' (die 8 Transparenz-Bit erhöhen die Farbanzahl nicht)' : ''}`]))] };
    },
  };
  const dmc = {
    id: 'c', title: '3. Scannen',
    build(rng) {
      const w = rng.pick([4, 5, 6, 8]), h = rng.pick([6, 7, 10, 12]), dpi = rng.pick([150, 200, 300, 600]), depth = rng.pick([1, 8, 24]);
      const pw = w * dpi, ph = h * dpi;
      const bytes = (pw * ph * depth) / 8;
      return { parts: [part('c', `<p>Ein Foto von <strong>${w} × ${h} Zoll</strong> wird mit <strong>${dpi} dpi</strong> und ${depth} Bit Farbtiefe${depth === 1 ? ' (Schwarz-Weiß)' : depth === 8 ? ' (Graustufen)' : ''} gescannt. (1 Zoll = 2,54 cm)</p>`, [
        f.num('pw', 'Breite in Pixel', pw, 1), f.num('ph', 'Höhe in Pixel', ph, 1),
        f.num('mib', 'Datenmenge unkomprimiert (zwei Nachkommastellen)', round(bytes / MI, 2), 2, { unit: 'MiB', tol: 0.01 }),
      ], `<p>${w} Zoll × ${dpi} dpi = ${pw} Pixel, ${h} Zoll × ${dpi} dpi = ${ph} Pixel. ${fmt(pw * ph)} Pixel × ${depth} Bit ÷ 8 = ${fmt(bytes)} Byte ÷ 1.024² = <strong>${num(bytes / MI, 2)} MiB</strong></p>`)] };
    },
  };
  const dmd = {
    id: 'd', title: '4. Video: Datenrate und Speicherbedarf',
    build(rng) {
      const r = rng.pick([[1280, 720], [1920, 1080], [2560, 1440]]), fps = rng.pick([15, 25, 30]), comp = rng.pick([1, 2, 5, 10]);
      const rate = round((r[0] * r[1] * 24 * fps) / 1e6 * (comp / 100), 2);
      const hours = rng.pick([1, 8, 24]);
      const gib = (rate * 1e6 * 3600 * hours) / 8 / GI;
      return { parts: [part('d', `<p>Eine Kamera nimmt mit <strong>${r[0]} × ${r[1]}</strong> Pixel, <strong>${fps} fps</strong> und 24 Bit Farbtiefe auf. Durch Komprimierung bleiben <strong>${comp} %</strong> der Daten übrig.</p>`, [
        f.num('rate', 'Datenrate (zwei Nachkommastellen)', rate, 2, { unit: 'Mbit/s', tol: 0.01 }),
        f.num('gib', `Speicherbedarf für ${hours} Stunde${hours > 1 ? 'n' : ''} – mit der gerundeten Datenrate weiterrechnen`, round(gib, 2), 2, { unit: 'GiB', tol: 0.02 }),
      ], `<p>${r[0]} × ${r[1]} × 24 × ${fps} ÷ 1.000.000 × ${num(comp / 100)} = <strong>${num(rate, 2)} Mbit/s</strong></p><p>${num(rate, 2)} × 1.000.000 × 3.600 × ${hours} ÷ 8 ÷ 1.024³ = <strong>${num(gib, 2)} GiB</strong></p>`)] };
    },
  };
  const dme = {
    id: 'e', title: '5. Übertragungsdauer',
    build(rng) {
      const gib = rng.chance(0.5);
      const size = gib ? rng.pick([1, 2, 5, 10]) : rng.pick([100, 250, 500, 750]);
      const down = rng.pick([50, 100, 250, 500]), up = down / rng.pick([2, 5, 10]);
      const dir = rng.chance(0.5) ? 'hoch' : 'herunter';
      const r = dir === 'hoch' ? up : down;
      const bits = size * (gib ? GI : MI) * 8;
      const secs = Math.ceil(bits / (r * 1e6) - 1e-9);
      return { parts: [part('e', `<p>Eine Datei mit <strong>${size} ${gib ? 'GiB' : 'MiB'}</strong> soll ${dir}geladen werden. Der Anschluss hat ${down} Mbit/s Download und ${num(up)} Mbit/s Upload. Berechnen Sie die Dauer, auf volle Sekunden aufgerundet.</p>`, [
        f.num('s', 'Dauer', secs, 2, { unit: 's' }),
        f.num('m', 'davon volle Minuten', Math.floor(secs / 60), 1, { unit: 'min' }),
        f.num('r', 'und restliche Sekunden', secs % 60, 1, { unit: 's' }),
      ], `<p>${dir === 'hoch' ? 'Upload' : 'Download'} = ${num(r)} Mbit/s. ${size} × 1.024${gib ? '³' : '²'} × 8 = ${fmt(bits)} Bit ÷ ${fmt(r * 1e6)} Bit/s = ${num(bits / (r * 1e6), 2)} s → <strong>${secs} s = ${Math.floor(secs / 60)} min ${secs % 60} s</strong></p>`)] };
    },
  };
  AP1.registerSet({
    id: 'training-datenmengen', kind: 'training', order: 120,
    title: 'Training: Datenmengen & Übertragung',
    subtitle: 'Binäre und dezimale Einheiten, Bild- und Scangröße, Video, Übertragungsdauer',
    tasks: [dma, dmb, dmc, dmd, dme],
  });

  // ================================================================ RAID
  const FAIL = ['keine', 'genau 1', 'bis zu 2', 'mindestens 1 (je Spiegelpaar eine)'];
  const RAIDS = {
    'RAID 0': { min: 2, net: (n, s) => n * s, fail: 0, n: [2, 3, 4] },
    'RAID 1': { min: 2, net: (n, s) => s, fail: 1, n: [2] },
    'RAID 5': { min: 3, net: (n, s) => (n - 1) * s, fail: 1, n: [3, 4, 5, 6] },
    'RAID 6': { min: 4, net: (n, s) => (n - 2) * s, fail: 2, n: [4, 5, 6, 8] },
    'RAID 10': { min: 4, net: (n, s) => (n / 2) * s, fail: 3, n: [4, 6, 8] },
  };
  const SCEN = [
    ['Temporäre Videoschnitt-Daten: maximale Geschwindigkeit und volle Kapazität, ein Datenverlust ist egal.', 'RAID 0'],
    ['Systemlaufwerk eines Servers mit genau zwei Festplatten, der Ausfall einer Platte darf nicht stören.', 'RAID 1'],
    ['Dateiserver mit vier Platten: eine Platte darf ausfallen, möglichst wenig Kapazitätsverlust.', 'RAID 5'],
    ['Archiv mit sechs großen Platten: auch zwei gleichzeitig ausfallende Platten dürfen nicht zu Datenverlust führen.', 'RAID 6'],
    ['Datenbankserver mit vier Platten: hohe Schreibleistung und Ausfallsicherheit, Kapazität ist zweitrangig.', 'RAID 10'],
    ['Unterschiedlich große Altplatten sollen vollständig als ein Laufwerk genutzt werden, Redundanz ist egal.', 'JBOD'],
  ];
  const ra = {
    id: 'a', title: '1. Nettokapazität und Ausfallsicherheit',
    build(rng) {
      const lv = rng.sample(Object.keys(RAIDS), 3);
      const rows = lv.map((l) => ({ l, n: rng.pick(RAIDS[l].n), s: rng.pick([1, 2, 4, 8, 12]) }));
      // Eingaben direkt in der Tabelle: je Verbund Nettokapazität und erlaubte Ausfälle
      const tbl = fig.table(['Verbund', 'Platten', 'Nettokapazität (TB)', 'Ausfall möglich'],
        rows.map((r, i) => [`<strong>${r.l}</strong>`, `${r.n} × ${r.s} TB`, `<span data-slot="n${i}"></span>`, `<span data-slot="f${i}"></span>`]), 'data raid-in');
      return { parts: [part('a', '<p>Alle Festplatten im Verbund sind gleich groß. Ergänzen Sie die Tabelle.</p>', rows.flatMap((r, i) => [
        f.num('n' + i, `${r.l} mit ${r.n} × ${r.s} TB – Nettokapazität`, RAIDS[r.l].net(r.n, r.s), 1, { unit: 'TB' }),
        f.select('f' + i, `${r.l} – wie viele Platten dürfen ausfallen?`, FAIL, RAIDS[r.l].fail, 1),
      ]), ul(['<strong>RAID 0</strong> (Striping): n × Größe, keine Ausfallsicherheit', '<strong>RAID 1</strong> (Spiegelung): Kapazität einer Platte, eine darf ausfallen', '<strong>RAID 5</strong>: (n − 1) × Größe, eine Platte für Parität, mind. 3 Platten', '<strong>RAID 6</strong>: (n − 2) × Größe, zwei Platten für Parität, mind. 4 Platten', '<strong>RAID 10</strong>: gespiegelte Paare, die gestriped werden: n ÷ 2 × Größe; je Spiegelpaar darf eine Platte ausfallen']), tbl)] };
    },
  };
  const rb = {
    id: 'b', title: '2. Unterschiedlich große Platten',
    build(rng) {
      const c1 = rng.int(2, 3), s1 = rng.pick([4, 6, 8]), c2 = rng.int(2, 4), s2 = rng.pick([1, 2, 3].filter((x) => x < s1));
      const n = c1 + c2, mn = Math.min(s1, s2), lvl = rng.pick([5, 6]);
      return { parts: [part('b', `<p>Verfügbar sind ${c1} Platten mit je ${s1} TB und ${c2} Platten mit je ${s2} TB. Alle sollen genutzt werden.</p>`, [
        f.num('r0', 'Nettokapazität als RAID 0', n * mn, 1, { unit: 'TB' }),
        f.num('r', `Nettokapazität als RAID ${lvl}`, (n - (lvl === 5 ? 1 : 2)) * mn, 2, { unit: 'TB' }),
        f.num('j', 'Kapazität als JBOD', c1 * s1 + c2 * s2, 1, { unit: 'TB' }),
      ], `<p>Im RAID wird von jeder Platte nur die Größe der <strong>kleinsten</strong> Platte (${mn} TB) genutzt: RAID 0 = ${n} × ${mn} = ${n * mn} TB, RAID ${lvl} = (${n} − ${lvl === 5 ? 1 : 2}) × ${mn} = ${(n - (lvl === 5 ? 1 : 2)) * mn} TB. JBOD nutzt alles: ${c1} × ${s1} + ${c2} × ${s2} = ${c1 * s1 + c2 * s2} TB.</p>`)] };
    },
  };
  const rc = {
    id: 'c', title: '3. Passendes RAID-Level wählen',
    build(rng) {
      const items = rng.sample(SCEN, 4);
      const opts = ['RAID 0', 'RAID 1', 'RAID 5', 'RAID 6', 'RAID 10', 'JBOD'];
      return { parts: [part('c', '<p>Welches Verfahren passt am besten?</p>', items.map((s, i) => f.select('s' + i, s[0], opts, opts.indexOf(s[1]), 1)))] };
    },
  };
  const rd = {
    id: 'd', title: '4. RAID und Datensicherung',
    build(rng) {
      const opts = rng.shuffle([
        'Nein – RAID schützt nur vor dem Ausfall einer Platte, nicht vor Löschen, Ransomware, Brand oder Diebstahl.',
        'Ja – durch die Redundanz sind die Daten doppelt vorhanden und damit gesichert.',
        'Ja, aber nur bei RAID 6, weil zwei Platten ausfallen dürfen.',
        'Nein – RAID ist nur bei SSDs sinnvoll.',
      ]);
      const mins = rng.sample(['RAID 0', 'RAID 1', 'RAID 5', 'RAID 6', 'RAID 10'], 2);
      return { parts: [part('d', '<p>Der Kunde meint, wegen des RAID 1 brauche er keine Datensicherung mehr.</p>', [
        f.select('bk', 'Ersetzt ein RAID die Datensicherung?', opts, opts.findIndex((o) => o.startsWith('Nein – RAID schützt')), 2),
        ...mins.map((l, i) => f.num('m' + i, `Mindestanzahl Platten für ${l}`, RAIDS[l].min, 1)),
      ], '<p>Eine gelöschte oder verschlüsselte Datei wird im RAID sofort auf allen Platten gelöscht bzw. verschlüsselt. Nur eine getrennte Sicherung (z. B. 3-2-1-Regel: 3 Kopien, 2 Medien, 1 außer Haus) schützt davor.</p>')] };
    },
  };
  AP1.registerSet({
    id: 'training-raid', kind: 'training', order: 125,
    title: 'Training: RAID & Speicher',
    subtitle: 'Nettokapazität, Ausfallsicherheit, gemischte Plattengrößen, JBOD, Level wählen',
    tasks: [ra, rb, rc, rd],
  });

  // ================================================================ Strom & Energie
  const ea = {
    id: 'a', title: '1. Netzteil dimensionieren',
    build(rng) {
      const comps = [
        ['Mainboard', rng.step(20, 50, 5), 1], ['Prozessor', rng.pick([65, 95, 105, 125, 170]), 1], ['Grafikkarte', rng.pick([75, 150, 200, 285, 320]), 1],
        ['Arbeitsspeicher-Modul', rng.pick([3, 4, 5]), rng.pick([2, 4])], ['SSD', rng.int(3, 8), rng.int(1, 2)], ['Lüfter', rng.int(2, 5), rng.int(2, 4)],
      ];
      const sum = comps.reduce((a, c) => a + c[1] * c[2], 0);
      const buf = rng.pick([10, 15, 20, 25]);
      const need = round(sum * (1 + buf / 100), 2);
      const psu = Math.max(300, Math.ceil(need / 50 - 1e-9) * 50);
      return { parts: [part('a', `<p>Netzteile gibt es in Schritten von 50 W. Auf die maximale Leistungsaufnahme wird ein Puffer von <strong>${buf} %</strong> aufgeschlagen.</p>`, [
        f.num('s', 'Summe der Leistungsaufnahme', sum, 1, { unit: 'W' }),
        f.num('n', 'Mit Puffer', need, 1, { unit: 'W', tol: 0.01 }),
        f.num('p', 'Gewähltes Netzteil', psu, 1, { unit: 'W' }),
      ], `<p>${comps.map((c) => (c[2] > 1 ? `${c[2]} × ${c[1]}` : c[1])).join(' + ')} = ${sum} W × ${num(1 + buf / 100)} = ${num(need)} W → <strong>${psu} W</strong></p>`,
      fig.table(['Komponente', 'max. Leistung', 'Anzahl'], comps.map((c) => [c[0], c[1] + ' W', c[2]])))] };
    },
  };
  const eb = {
    id: 'b', title: '2. Energiekosten mit Wirkungsgrad',
    build(rng) {
      const P = rng.step(40, 300, 10), eff = rng.pick([70, 80, 85, 88, 90, 92]), h = rng.pick([8, 9, 10, 24]), d = rng.pick([220, 230, 250, 365]), ct = rng.pick([28, 30, 32, 35, 40]);
      const pin = round(P / (eff / 100), 2);
      const kwh = round((pin * h * d) / 1000, 2);
      const cost = round(kwh * ct / 100, 2);
      return { parts: [part('b', `<p>Die Komponenten eines Servers benötigen <strong>${P} W</strong>. Das Netzteil hat einen Wirkungsgrad von <strong>${eff} %</strong>. Der Server läuft ${h} Stunden an ${d} Tagen im Jahr, 1 kWh kostet ${ct} Cent.</p>`, [
        f.num('pin', 'Aufgenommene Leistung aus dem Stromnetz', pin, 1, { unit: 'W', tol: 0.02 }),
        f.num('kwh', 'Energiebedarf pro Jahr', kwh, 1, { unit: 'kWh', tol: 0.1 }),
        f.num('cost', 'Energiekosten pro Jahr', cost, 1, { unit: 'EUR', tol: 0.05 }),
      ], `<p>Das Netzteil nimmt mehr auf, als es abgibt: ${P} W ÷ ${num(eff / 100)} = ${num(pin)} W. ${num(pin)} W × ${h} h × ${d} ÷ 1.000 = ${num(kwh)} kWh × ${num(ct / 100)} EUR = <strong>${eur(cost)}</strong></p>`)] };
    },
  };
  const POE = ['IEEE 802.3af (PoE, bis 12,95 W)', 'IEEE 802.3at (PoE+, bis 25,5 W)', 'IEEE 802.3bt (PoE++, bis 71 W)'];
  const ec = {
    id: 'c', title: '3. Power over Ethernet',
    build(rng) {
      const w = rng.pick([4.5, 6, 9, 11, 13.5, 17, 21, 24, 30, 45, 60]);
      const std = w <= 12.95 ? 0 : w <= 25.5 ? 1 : 2;
      const ma = round((w / 48) * 1000, 1);
      return { parts: [part('c', `<p>Ein Gerät benötigt maximal <strong>${num(w)} W</strong> und soll per PoE versorgt werden (48 V).</p>`, [
        f.select('std', 'Mindestens benötigter Standard', POE, std, 1),
        f.num('ma', 'Stromstärke (I = P ÷ U)', ma, 1, { unit: 'mA', tol: 0.6 }),
      ], `<p>I = ${num(w)} W ÷ 48 V = ${num(w / 48, 4)} A = <strong>${num(ma, 1)} mA</strong></p>`)] };
    },
  };
  const ed = {
    id: 'd', title: '4. Mehrfachsteckdose',
    build(rng) {
      const amp = rng.pick([10, 16]);
      const devs = rng.sample([['PC', rng.step(150, 400, 10)], ['Monitor', rng.step(25, 60, 5)], ['Laserdrucker', rng.step(400, 900, 50)], ['Kaffeemaschine', rng.step(900, 1500, 100)], ['Wasserkocher', rng.step(1800, 2200, 100)], ['Heizlüfter', rng.step(1500, 2000, 100)], ['Notebook-Netzteil', rng.step(45, 90, 5)]], 4);
      const sum = devs.reduce((a, d) => a + d[1], 0);
      const max = 230 * amp;
      return { parts: [part('d', `<p>An eine Mehrfachsteckdose mit der Aufschrift „max. ${amp} A“ (230 V) sollen gleichzeitig angeschlossen werden: ${devs.map((d) => `${d[0]} (${fmt(d[1])} W)`).join(', ')}.</p>`, [
        f.num('max', 'Maximal zulässige Leistung', max, 1, { unit: 'W' }),
        f.num('sum', 'Summe der Geräte', sum, 1, { unit: 'W' }),
        f.select('ok', 'Ist der gleichzeitige Betrieb zulässig?', ['ja', 'nein'], sum <= max ? 0 : 1, 1),
      ], `<p>P = U × I = 230 V × ${amp} A = <strong>${fmt(max)} W</strong>. Summe ${fmt(sum)} W → ${sum <= max ? 'zulässig' : 'überlastet'}.</p>`)] };
    },
  };
  const ee = {
    id: 'e', title: '5. USV-Überbrückungszeit',
    build(rng) {
      const wh = rng.pick([150, 200, 300, 450, 600, 900]), eff = rng.pick([80, 85, 90]), load = rng.step(150, 600, 25);
      const min = Math.floor((wh * eff / 100 / load) * 60);
      return { parts: [part('e', `<p>Eine USV hat Akkus mit <strong>${wh} Wh</strong> nutzbarer Kapazität. Der Wechselrichter hat einen Wirkungsgrad von ${eff} %. Angeschlossen sind Geräte mit zusammen <strong>${load} W</strong>.</p>`, [
        f.num('min', 'Wie viele volle Minuten überbrückt die USV einen Stromausfall?', min, 2, { unit: 'min' }),
      ], `<p>${wh} Wh × ${num(eff / 100)} = ${num(wh * eff / 100)} Wh nutzbar ÷ ${load} W = ${num(wh * eff / 100 / load, 3)} h × 60 = ${num(wh * eff / 100 / load * 60, 2)} min → <strong>${min} volle Minuten</strong></p>`)] };
    },
  };
  AP1.registerSet({
    id: 'training-energie', kind: 'training', order: 130,
    title: 'Training: Strom & Energie',
    subtitle: 'Netzteil, Wirkungsgrad und Stromkosten, PoE, Steckdosenlast, USV',
    tasks: [ea, eb, ec, ed, ee],
  });

  // ================================================================ Kaufmännisches Rechnen
  const C = (x) => Math.round(x * 100);
  const e2 = (c) => eur(c / 100);
  const ka = {
    id: 'a', title: '1. Bezugspreiskalkulation',
    build(rng) {
      const L = C(rng.step(300, 2500, 1) + rng.int(0, 99) / 100), rab = rng.pick([5, 10, 15, 20, 25]), sko = rng.pick([2, 3]), bk = C(rng.pick([0, 4.9, 9.9, 12.5, 15, 25]));
      const R = Math.round(L * rab / 100), Z = L - R, S = Math.round(Z * sko / 100), B = Z - S;
      return { parts: [part('a', `<p>Listeneinkaufspreis ${e2(L)}, Liefererrabatt ${rab} %, Liefererskonto ${sko} %, Bezugskosten ${e2(bk)}.</p>`, [
        f.num('r', 'Liefererrabatt', R / 100, 1, { unit: 'EUR', tol: 0.01 }),
        f.num('z', 'Zieleinkaufspreis', Z / 100, 1, { unit: 'EUR', tol: 0.01 }),
        f.num('s', 'Liefererskonto', S / 100, 1, { unit: 'EUR', tol: 0.01 }),
        f.num('b', 'Bareinkaufspreis', B / 100, 1, { unit: 'EUR', tol: 0.01 }),
        f.num('bp', 'Bezugspreis', (B + bk) / 100, 1, { unit: 'EUR', tol: 0.01 }),
      ], fig.table(['Schema', 'Betrag'], [['Listeneinkaufspreis', e2(L)], [`− Rabatt ${rab} %`, e2(R)], ['= Zieleinkaufspreis', e2(Z)], [`− Skonto ${sko} %`, e2(S)], ['= Bareinkaufspreis', e2(B)], ['+ Bezugskosten', e2(bk)], ['= <strong>Bezugspreis</strong>', `<strong>${e2(B + bk)}</strong>`]]) + '<p>Rabatt vom Listenpreis, Skonto vom Zieleinkaufspreis.</p>')] };
    },
  };
  const kb = {
    id: 'b', title: '2. Nutzwertanalyse',
    build(rng) {
      const crit = rng.sample(['Preis', 'Leistung', 'Service', 'Lieferzeit', 'Energieverbrauch', 'Garantie'], 4);
      let W, P, T;
      for (let i = 0; i < 500; i++) {
        W = [rng.step(10, 40, 5), rng.step(10, 40, 5), rng.step(10, 40, 5)];
        const last = 100 - W[0] - W[1] - W[2];
        if (last < 10 || last > 40) continue;
        W.push(last);
        P = [0, 1, 2].map(() => crit.map(() => rng.int(1, 10)));
        T = P.map((p) => p.reduce((a, x, j) => a + x * W[j], 0));
        if (new Set(T).size === 3) break;
      }
      const best = T.indexOf(Math.max(...T));
      const names = ['Angebot A', 'Angebot B', 'Angebot C'];
      return { parts: [part('b', '<p>Berechnen Sie für jedes Angebot den Nutzwert (Summe aus Gewichtung in % × Punkte).</p>', [
        ...names.map((n, i) => f.num('t' + i, `Nutzwert ${n}`, T[i], 1)),
        f.select('w', 'Gewähltes Angebot', names, best, 1),
      ], ul(names.map((n, i) => `${n}: ${crit.map((_, j) => `${W[j]}·${P[i][j]}`).join(' + ')} = <strong>${T[i]}</strong>`)),
      fig.table(['Kriterium', 'Gewichtung', ...names], crit.map((c, j) => [c, W[j] + ' %', ...P.map((p) => p[j])])))] };
    },
  };
  const kc = {
    id: 'c', title: '3. Kauf oder Leasing',
    build(rng) {
      const price = rng.step(20000, 90000, 1000), m = rng.pick([24, 36, 48, 60]);
      const rate = Math.round((price / m) * rng.pick([0.95, 1.05, 1.1, 1.15]) / 10) * 10;
      const rest = rng.chance(0.5) ? rng.step(1000, 6000, 500) : 0;
      const total = rate * m + rest;
      return { parts: [part('c', `<p>Kaufpreis ${eur(price)} oder Leasing über ${m} Monate mit ${eur(rate)} pro Monat${rest ? ` und anschließender Übernahme zum Restwert von ${eur(rest)}` : ''}.</p>`, [
        f.num('t', `Gesamtkosten Leasing${rest ? ' inkl. Restwert' : ''}`, total, 1, { unit: 'EUR' }),
        f.num('d', 'Differenz zum Kauf (Leasing − Kauf)', total - price, 1, { unit: 'EUR' }),
        f.select('w', 'Was ist rein rechnerisch günstiger?', ['Kauf', 'Leasing'], total > price ? 0 : 1, 1),
      ], `<p>${eur(rate)} × ${m}${rest ? ` + ${eur(rest)}` : ''} = ${eur(total)}; ${eur(total)} − ${eur(price)} = <strong>${eur(total - price)}</strong>. Trotz höherer Kosten kann Leasing sinnvoll sein (Liquidität, planbare Raten, aktuelle Technik).</p>`)] };
    },
  };
  const kd = {
    id: 'd', title: '4. Ratendarlehen',
    build(rng) {
      const n = rng.pick([3, 4, 5]), p = rng.pick([3, 4, 5, 6, 7]);
      const amount = n * rng.step(2000, 12000, 500);
      const t = amount / n;
      const rest = Array.from({ length: n }, (_, i) => amount - i * t);
      const z = rest.map((r) => round(r * p / 100, 2));
      return { parts: [part('d', `<p>Darlehen über ${eur(amount)}, ${n} Jahre Laufzeit, ${p} % Zinsen pro Jahr, Tilgung in gleichen Jahresraten.</p>`, [
        f.num('t', 'Tilgung pro Jahr', t, 1, { unit: 'EUR', tol: 0.01 }),
        f.num('z1', 'Zinsen im 1. Jahr', z[0], 1, { unit: 'EUR', tol: 0.01 }),
        f.num('r2', 'Restschuld zu Beginn des 2. Jahres', rest[1], 1, { unit: 'EUR', tol: 0.01 }),
        f.num('z2', 'Zinsen im 2. Jahr', z[1], 1, { unit: 'EUR', tol: 0.01 }),
        f.num('zs', 'Zinsen insgesamt', round(z.reduce((a, b) => a + b, 0), 2), 1, { unit: 'EUR', tol: 0.02 }),
      ], fig.table(['Jahr', 'Restschuld', 'Zinsen', 'Tilgung', 'Zahlung'], rest.map((r, i) => [i + 1, eur(r), eur(z[i]), eur(t), eur(z[i] + t)])))] };
    },
  };
  const ke = {
    id: 'e', title: '5. Umsatzsteuer',
    build(rng) {
      const net = C(rng.step(50, 5000, 1) + rng.int(0, 99) / 100), gross = C(rng.step(100, 6000, 1) + rng.int(0, 99) / 100);
      const g1 = Math.round(net * 1.19), n2 = Math.round(gross / 1.19), u2 = gross - n2;
      return { parts: [part('e', '<p>Der Umsatzsteuersatz beträgt 19 %.</p>', [
        f.num('g', `Bruttopreis zu ${e2(net)} netto`, g1 / 100, 1, { unit: 'EUR', tol: 0.01 }),
        f.num('n', `Nettopreis zu ${e2(gross)} brutto`, n2 / 100, 1, { unit: 'EUR', tol: 0.01 }),
        f.num('u', `Enthaltene Umsatzsteuer in ${e2(gross)} brutto`, u2 / 100, 1, { unit: 'EUR', tol: 0.01 }),
      ], `<p>Brutto = Netto × 1,19. Netto = Brutto ÷ 1,19 (nicht Brutto − 19 %!). ${e2(gross)} ÷ 1,19 = ${e2(n2)}, Umsatzsteuer ${e2(u2)}.</p>`)] };
    },
  };
  const kf = {
    id: 'f', title: '6. Amortisation',
    build(rng) {
      const extra = rng.step(60, 600, 10), save = rng.int(150, 1500) / 100;
      const m = Math.ceil(extra / save - 1e-9);
      return { parts: [part('f', `<p>Ein energiesparendes Gerät kostet <strong>${eur(extra)}</strong> mehr, spart aber <strong>${eur(save)}</strong> Stromkosten pro Monat.</p>`, [
        f.num('m', 'Nach wie vielen vollen Monaten hat sich der Mehrpreis amortisiert?', m, 2, { unit: 'Monate' }),
      ], `<p>${eur(extra)} ÷ ${eur(save)} = ${num(extra / save, 2)} → nach <strong>${m} Monaten</strong> (angefangene Monate zählen voll).</p>`)] };
    },
  };
  const kg = {
    id: 'g', title: '7. Effektiver Stundensatz',
    build(rng) {
      const days = rng.pick([250, 252, 255]), h = rng.pick([7.5, 8]), ur = rng.int(25, 30), kr = rng.int(5, 12), fe = rng.int(8, 11), cost = rng.step(60000, 120000, 1000);
      const eff = days - ur - kr - fe, hrs = eff * h;
      return { parts: [part('g', `<p>Eine Fachkraft kostet ${eur(cost)} pro Jahr. ${days} Arbeitstage, ${num(h)} Stunden pro Tag, ${ur} Urlaubs-, ${kr} Krankheits- und ${fe} Feiertage.</p>`, [
        f.num('e', 'Effektive Arbeitstage', eff, 1),
        f.num('h', 'Effektive Arbeitsstunden', hrs, 1, { unit: 'h', tol: 0.01 }),
        f.num('s', 'Stundensatz (zwei Nachkommastellen)', round(cost / hrs, 2), 1, { unit: 'EUR', tol: 0.01 }),
      ], `<p>${days} − ${ur} − ${kr} − ${fe} = ${eff} Tage × ${num(h)} h = ${num(hrs)} h. ${eur(cost)} ÷ ${num(hrs)} h = <strong>${eur(round(cost / hrs, 2))}</strong></p>`)] };
    },
  };
  const kh = {
    id: 'h', title: '8. Break-even: Eigenentwicklung oder Lizenz',
    build(rng) {
      const price = rng.pick([15, 20, 25, 30, 40]), dev = rng.step(2000, 10000, 500), maint = rng.step(50, 200, 10), y = rng.pick([3, 5, 10]), rate = rng.pick([60, 70, 75, 80]);
      const own = (dev + maint * y) * rate, lic = price * y;
      const be = Math.floor(own / lic) + 1;
      return { parts: [part('h', `<p>Lizenz: ${eur(price)} je Nutzer und Jahr. Eigenentwicklung: ${fmt(dev)} Stunden Entwicklung + ${maint} Stunden Wartung pro Jahr, ${eur(rate)} je Stunde. Betrachtet werden ${y} Jahre.</p>`, [
        f.num('o', 'Kosten der Eigenentwicklung', own, 1, { unit: 'EUR' }),
        f.num('l', `Lizenzkosten je Nutzer für ${y} Jahre`, lic, 1, { unit: 'EUR' }),
        f.num('b', 'Ab wie vielen Nutzern ist die Eigenentwicklung günstiger?', be, 2),
      ], `<p>(${fmt(dev)} + ${maint} × ${y}) × ${eur(rate)} = ${eur(own)}; ${eur(own)} ÷ ${eur(lic)} = ${num(own / lic, 2)} → <strong>ab ${fmt(be)} Nutzern</strong></p>`)] };
    },
  };
  AP1.registerSet({
    id: 'training-kaufmaennisch', kind: 'training', order: 135,
    title: 'Training: Kaufmännisches Rechnen',
    subtitle: 'Bezugspreis, Nutzwertanalyse, Leasing, Darlehen, Umsatzsteuer, Amortisation, Stundensatz, Break-even',
    tasks: [ka, kb, kc, kd, ke, kf, kg, kh],
  });
})();
