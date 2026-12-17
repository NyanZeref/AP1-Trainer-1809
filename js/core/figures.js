/* Selbst gezeichnete Grafiken (SVG) und Darstellungsbausteine für Aufgaben. */
(function () {
  'use strict';
  const AP1 = (window.AP1 = window.AP1 || {});
  const { esc } = AP1.util;

  const stroke = 'stroke="currentColor" stroke-width="2" fill="none"';

  // Vorderansicht von Buchsen/Steckern, schematisch.
  const PORTS = {
    HDMI: `<svg viewBox="0 0 120 70" class="port"><polygon points="20,22 100,22 100,36 90,48 30,48 20,36" ${stroke}/>
      <rect x="32" y="30" width="56" height="8" rx="1" fill="currentColor" opacity=".35"/></svg>`,
    DisplayPort: `<svg viewBox="0 0 120 70" class="port"><polygon points="22,20 98,20 98,40 90,50 22,50" ${stroke}/>
      <rect x="32" y="29" width="54" height="8" rx="1" fill="currentColor" opacity=".35"/></svg>`,
    'USB-C': `<svg viewBox="0 0 120 70" class="port"><rect x="30" y="25" width="60" height="20" rx="10" ${stroke}/>
      <rect x="42" y="32" width="36" height="6" rx="3" fill="currentColor" opacity=".35"/></svg>`,
    DVI: (function () {
      let pins = '';
      for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) pins += `<circle cx="${18 + c * 7}" cy="${27 + r * 8}" r="1.8" fill="currentColor"/>`;
      return `<svg viewBox="0 0 120 70" class="port"><polygon points="6,16 114,16 108,56 12,56" ${stroke}/>${pins}
        <rect x="80" y="33" width="24" height="4" fill="currentColor"/>
        <circle cx="84" cy="25" r="1.8" fill="currentColor"/><circle cx="100" cy="25" r="1.8" fill="currentColor"/>
        <circle cx="84" cy="45" r="1.8" fill="currentColor"/><circle cx="100" cy="45" r="1.8" fill="currentColor"/></svg>`;
    })(),
    VGA: (function () {
      let pins = '';
      const rows = [[5, 30], [5, 34], [5, 30]];
      rows.forEach(([n, x0], r) => { for (let c = 0; c < n; c++) pins += `<circle cx="${x0 + c * 13}" cy="${26 + r * 10}" r="2.2" fill="currentColor"/>`; });
      return `<svg viewBox="0 0 120 70" class="port"><polygon points="16,16 104,16 96,56 24,56" ${stroke}/>${pins}</svg>`;
    })(),
  };

  // Weitere Anschlüsse (nicht Teil der Monitor-Auswahl PORT_NAMES)
  const PORTS_EXTRA = {
    RJ45: `<svg viewBox="0 0 120 70" class="port"><rect x="35" y="10" width="50" height="50" rx="3" ${stroke}/>
      <path d="M43 20 H77 V44 H70 V52 H50 V44 H43 Z" ${stroke}/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<line x1="${47 + i * 3.7}" y1="22" x2="${47 + i * 3.7}" y2="29" stroke="currentColor" stroke-width="1.4"/>`).join('')}</svg>`,
    'USB Typ A': `<svg viewBox="0 0 120 70" class="port"><rect x="28" y="24" width="64" height="22" rx="2" ${stroke}/>
      <rect x="34" y="29" width="52" height="7" fill="currentColor" opacity=".35"/>
      ${[0, 1, 2, 3].map((i) => `<rect x="${40 + i * 11}" y="30" width="6" height="4" fill="currentColor"/>`).join('')}</svg>`,
    'USB Typ C': PORTS['USB-C'],
    Kaltgerätebuchse: `<svg viewBox="0 0 120 70" class="port"><path d="M38 14 H82 V44 L72 56 H48 L38 44 Z" ${stroke}/>
      <rect x="47" y="26" width="5" height="14" fill="currentColor"/><rect x="58" y="22" width="5" height="12" fill="currentColor"/><rect x="69" y="26" width="5" height="14" fill="currentColor"/></svg>`,
  };

  function port(name) { return PORTS[name] || PORTS_EXTRA[name]; }

  /** Funk-Symbole */
  const SYMBOLS = {
    WLAN: `<svg viewBox="0 0 60 60" class="sym"><path d="M8 24 A32 32 0 0 1 52 24" ${stroke} stroke-width="4" stroke-linecap="round"/>
      <path d="M16 32 A21 21 0 0 1 44 32" ${stroke} stroke-width="4" stroke-linecap="round"/><path d="M23 40 A10 10 0 0 1 37 40" ${stroke} stroke-width="4" stroke-linecap="round"/>
      <circle cx="30" cy="48" r="3.5" fill="currentColor"/></svg>`,
    Bluetooth: `<svg viewBox="0 0 60 60" class="sym"><path d="M20 20 L40 38 L30 47 V13 L40 22 L20 40" ${stroke} stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></svg>`,
    NFC: `<svg viewBox="0 0 60 60" class="sym"><path d="M22 14 A22 22 0 0 1 22 46" ${stroke} stroke-width="4" stroke-linecap="round"/><path d="M31 9 A28 28 0 0 1 31 51" ${stroke} stroke-width="4" stroke-linecap="round"/>
      <path d="M13 20 A14 14 0 0 1 13 40" ${stroke} stroke-width="4" stroke-linecap="round"/></svg>`,
  };
  function symbol(name) { return SYMBOLS[name]; }

  /** Netzwerkbuchse mit LED (on = Farbe der LED oben rechts). */
  function rj45(ledColor) {
    return `<svg viewBox="0 0 160 120" class="fig-rj45" role="img" aria-label="Netzwerkbuchse mit leuchtender LED oben rechts">
      <rect x="10" y="10" width="140" height="100" rx="6" fill="#3a3f46"/>
      <rect x="18" y="16" width="26" height="14" rx="2" fill="#6b7178"/>
      <rect x="116" y="16" width="26" height="14" rx="2" fill="${ledColor}"/>
      <path d="M30 42 H130 V96 H104 V104 H56 V96 H30 Z" fill="#15181c"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${47 + i * 9}" y="46" width="4" height="12" fill="#c9a227"/>`).join('')}
    </svg>`;
  }

  /** Konsolenausgabe (z. B. ipconfig). lines: Array aus [Bezeichnung, Wert] oder Strings. */
  function terminal(lines, title) {
    const body = lines.map((l) => {
      if (typeof l === 'string') return esc(l);
      const label = l[0] + ' ';
      const dots = '. '.repeat(Math.max(1, Math.floor((34 - label.length) / 2)));
      return esc((label + dots).padEnd(36, ' ') + ': ' + l[1]);
    }).join('\n');
    return `<figure class="terminal">${title ? `<figcaption>${esc(title)}</figcaption>` : ''}<pre>${body}</pre></figure>`;
  }

  /** Einfache Tabelle aus Kopfzeile und Zeilen (Werte werden als HTML eingesetzt). */
  function table(head, rows, cls) {
    return `<div class="table-wrap"><table class="${cls || 'data'}"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
      <tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }

  /** Ergebnis-Kacheln eines Speedtests. */
  function speedtest(download, upload) {
    return `<div class="speedtest">
      <div><span>Download</span><strong>${download}</strong><small>Mbit/s</small></div>
      <div><span>Upload</span><strong>${upload}</strong><small>Mbit/s</small></div></div>`;
  }

  // --- UML-Anwendungsfalldiagramm ---------------------------------------
  function wrap(text, max) {
    const words = String(text).split(' ');
    const lines = [];
    let cur = '';
    words.forEach((w) => {
      if (cur && (cur + ' ' + w).length > max) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w;
    });
    if (cur) lines.push(cur);
    return lines;
  }
  function svgText(x, y, text, cls) {
    const lines = wrap(text, 18);
    const start = y - ((lines.length - 1) * 15) / 2;
    return `<text x="${x}" y="${start}" class="${cls || ''}" text-anchor="middle" dominant-baseline="middle">${lines
      .map((l, i) => `<tspan x="${x}" y="${start + i * 15}">${esc(l)}</tspan>`).join('')}</text>`;
  }

  /**
   * Anwendungsfalldiagramm mit festem Aufbau:
   * Akteur A – u1; Akteur B – u2, u3 (u3 «include» u3i); Akteur C – u4 (u4 «include» u4i).
   * L: { A, B, C, u1, u2, u3, u3i, u4, u4i } – Texte (Lücken z. B. als "①" übergeben).
   */
  function useCase(L) {
    const ell = (cx, cy, t) => `<ellipse cx="${cx}" cy="${cy}" rx="95" ry="31" class="uc-line"/>${svgText(cx, cy, t)}`;
    const actor = (x, y, t) => `<g class="uc-line"><circle cx="${x}" cy="${y - 30}" r="9"/><line x1="${x}" y1="${y - 21}" x2="${x}" y2="${y + 4}"/>
      <line x1="${x - 14}" y1="${y - 12}" x2="${x + 14}" y2="${y - 12}"/><line x1="${x}" y1="${y + 4}" x2="${x - 11}" y2="${y + 20}"/>
      <line x1="${x}" y1="${y + 4}" x2="${x + 11}" y2="${y + 20}"/></g>${svgText(x, y + 40, t)}`;
    const inc = (x1, y1, x2, y2, lx, ly, anchor) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="uc-line" stroke-dasharray="5 4" marker-end="url(#uc-arr)"/>
      <text x="${lx}" y="${ly}" class="uc-small" text-anchor="${anchor}">«include»</text>`;
    return `<div class="fig-scroll"><svg viewBox="0 0 720 420" class="fig-uml" role="img" aria-label="UML-Anwendungsfalldiagramm">
      <defs><marker id="uc-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10" fill="none" stroke="currentColor" stroke-width="1.5"/></marker></defs>
      <rect x="120" y="10" width="480" height="400" rx="4" class="uc-line"/>
      ${ell(225, 50, L.u3i)}${ell(475, 130, L.u3)}${ell(225, 215, L.u1)}${ell(475, 215, L.u2)}${ell(475, 295, L.u4)}${ell(225, 370, L.u4i)}
      ${inc(380, 130, 321, 52, 358, 84, 'start')}${inc(380, 295, 321, 368, 344, 326, 'end')}
      <g class="uc-line"><line x1="74" y1="203" x2="130" y2="215"/><line x1="651" y1="163" x2="570" y2="130"/>
        <line x1="651" y1="168" x2="570" y2="215"/><line x1="651" y1="298" x2="570" y2="295"/></g>
      ${actor(60, 215, L.A)}${actor(665, 175, L.B)}${actor(665, 310, L.C)}
    </svg></div>`;
  }

  // --- Gantt-Diagramm als Tabelle ------------------------------------------
  /** rows: [{ name, start, end, note }] – start/end als Tagnummer (1-basiert) oder null für leer. */
  function gantt(rows, days) {
    const head = Array.from({ length: days }, (_, i) => `<th>${i + 1}</th>`).join('');
    const body = rows.map((r) => `<tr><th class="g-name">${esc(r.name)}</th>${Array.from({ length: days }, (_, i) => {
      const d = i + 1;
      const on = r.start != null && d >= r.start && d <= r.end;
      return `<td class="${on ? 'on' : ''}">${on && r.note && d === r.start ? esc(r.note) : ''}</td>`;
    }).join('')}</tr>`).join('');
    return `<div class="table-wrap"><table class="gantt"><thead><tr><th>Tag</th>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
  }

  /**
   * Anwendungsfalldiagramm mit Vererbung zwischen Akteuren:
   * Akteur M – u1, u2; Akteur A – u3; A erbt von M (Beziehung rel); u1, u2, u3 «include» inc.
   * L: { M, A, u1, u2, u3, inc, rel }  (rel = Beschriftung am Pfeil, z. B. "⑤" oder "")
   */
  function useCaseGen(L) {
    const ell = (cx, cy, t) => `<ellipse cx="${cx}" cy="${cy}" rx="95" ry="31" class="uc-line"/>${svgText(cx, cy, t)}`;
    const actor = (x, y, t) => `<g class="uc-line"><circle cx="${x}" cy="${y - 30}" r="9"/><line x1="${x}" y1="${y - 21}" x2="${x}" y2="${y + 4}"/>
      <line x1="${x - 14}" y1="${y - 12}" x2="${x + 14}" y2="${y - 12}"/><line x1="${x}" y1="${y + 4}" x2="${x - 11}" y2="${y + 20}"/>
      <line x1="${x}" y1="${y + 4}" x2="${x + 11}" y2="${y + 20}"/></g>${svgText(x, y + 40, t)}`;
    const inc = (x1, y1, x2, y2, lx, ly) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="uc-line" stroke-dasharray="5 4" marker-end="url(#ucg-arr)"/>
      <text x="${lx}" y="${ly}" class="uc-small" text-anchor="middle">«include»</text>`;
    return `<div class="fig-scroll"><svg viewBox="0 0 720 420" class="fig-uml" role="img" aria-label="UML-Anwendungsfalldiagramm mit Vererbung">
      <defs><marker id="ucg-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10" fill="none" stroke="currentColor" stroke-width="1.5"/></marker>
        <marker id="ucg-gen" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="14" markerHeight="14" orient="auto-start-reverse">
        <path d="M0,0 L11,6 L0,12 Z" class="uc-tri"/></marker></defs>
      <rect x="150" y="10" width="555" height="400" rx="4" class="uc-line"/>
      <text x="428" y="30" text-anchor="middle" class="uc-small">System</text>
      ${ell(295, 85, L.u1)}${ell(295, 200, L.u2)}${ell(295, 330, L.u3)}${ell(575, 200, L.inc)}
      ${inc(385, 95, 495, 180, 455, 125)}${inc(390, 200, 480, 200, 435, 192)}${inc(385, 318, 495, 222, 455, 290)}
      <g class="uc-line"><line x1="84" y1="128" x2="200" y2="88"/><line x1="84" y1="133" x2="200" y2="195"/><line x1="84" y1="318" x2="200" y2="330"/></g>
      <line x1="70" y1="288" x2="70" y2="200" class="uc-line" marker-end="url(#ucg-gen)"/>
      ${L.rel ? `<text x="88" y="250" class="uc-small" text-anchor="start">${esc(L.rel)}</text>` : ''}
      ${actor(70, 140, L.M)}${actor(70, 330, L.A)}
    </svg></div>`;
  }

  /** Netzwerkskizze: Router oben, Switch, drei Endgeräte. labels: { router, sw, d1, d2, d3 } (HTML erlaubt) */
  function topology(L) {
    const box = (x, y, w, h, title, body) => `<foreignObject x="${x}" y="${y}" width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml" class="topo-box"><strong>${title}</strong>${body}</div></foreignObject>`;
    return `<div class="fig-scroll"><svg viewBox="0 0 760 420" class="fig-topo" role="img" aria-label="Netzwerkskizze">
      <g class="uc-line"><line x1="380" y1="80" x2="380" y2="170"/><line x1="380" y1="205" x2="130" y2="300"/><line x1="380" y1="205" x2="380" y2="300"/><line x1="380" y1="205" x2="630" y2="300"/></g>
      <rect x="345" y="30" width="70" height="50" rx="25" class="topo-dev"/><text x="380" y="60" text-anchor="middle" class="topo-ico">R</text>
      <rect x="335" y="170" width="90" height="35" rx="4" class="topo-dev"/><text x="380" y="193" text-anchor="middle" class="topo-ico">SW</text>
      <rect x="95" y="300" width="70" height="30" rx="4" class="topo-dev"/><rect x="345" y="300" width="70" height="30" rx="4" class="topo-dev"/><rect x="595" y="300" width="70" height="30" rx="4" class="topo-dev"/>
      ${box(430, 10, 320, 80, 'Router', L.router)}${box(435, 140, 320, 80, 'Switch', L.sw)}
      ${box(5, 335, 250, 85, L.n1, L.d1)}${box(255, 335, 250, 85, L.n2, L.d2)}${box(505, 335, 250, 85, L.n3, L.d3)}
    </svg></div>`;
  }

  /**
   * Struktogramm (Nassi-Shneiderman) mit einer Schleife.
   * head: Anweisungen vor der Schleife, loop: Schleifenkopf, body: Anweisungen in der Schleife.
   */
  function struktogramm(title, head, loop, body) {
    const mark = (s) => esc(s).replace(/[①-⑳]/g, (m) => `<span class="nsd-mark">${m}</span>`);
    return `<div class="nsd"><div class="nsd-row nsd-title">${esc(title)}</div>
      ${head.map((h) => `<div class="nsd-row">${mark(h)}</div>`).join('')}
      <div class="nsd-loop"><div class="nsd-row nsd-cond">${mark(loop)}</div>
        <div class="nsd-body">${body.map((b) => `<div class="nsd-row">${mark(b)}</div>`).join('')}</div></div></div>`;
  }

  /** Englischer Lesetext */
  function quote(html, lang) {
    return `<blockquote class="quote" lang="${lang || 'en'}">${html}</blockquote>`;
  }

  /** Weiche Trennstellen für lange Wörter in schmalen Tabellen (Handy); unbekannte Wörter bleiben unverändert. */
  const SHY = {
    Notebook: 'Note|book', Gewichtung: 'Gewich|tung', Platzbedarf: 'Platz|bedarf', Ergonomie: 'Ergo|nomie',
    Performance: 'Perfor|mance', Verfügbarkeit: 'Verfüg|barkeit', Erweiterung: 'Erwei|terung', gewichtete: 'gewich|tete',
    Prozessorleistung: 'Prozessor|leistung', Grafikleistung: 'Grafik|leistung', Arbeitsspeicher: 'Arbeits|speicher',
    Bildschirmqualität: 'Bildschirm|qualität', Anbieter: 'Anbie|ter', Nutzwert: 'Nutz|wert',
  };
  const shy = (text) => String(text).replace(/[A-Za-zÄÖÜäöüß]{8,}/g, (w) => (SHY[w] ? SHY[w].replace(/\|/g, '&shy;') : w));

  AP1.fig = { port, symbol, rj45, terminal, table, shy, speedtest, useCase, useCaseGen, topology, struktogramm, gantt, quote, PORT_NAMES: Object.keys(PORTS) };
})();
