/* Projektmanagement-Hilfen: Netzplanberechnung (Vorwärts-/Rückwärtsrechnung) und Darstellung. */
(function () {
  'use strict';
  const AP1 = (window.AP1 = window.AP1 || {});

  /**
   * nodes: [{ id, name?, dur, pred: [ids] }] in topologischer Reihenfolge (Vorgänger stehen vorher).
   * Ergebnis: { byId: { id: { faz, fez, saz, sez, gp, fp } }, end, critical: [ids] }
   */
  function netzplan(nodes) {
    const v = {};
    nodes.forEach((n) => {
      const faz = n.pred.length ? Math.max(...n.pred.map((p) => v[p].fez)) : 0;
      v[n.id] = { faz, fez: faz + n.dur };
    });
    const end = Math.max(...nodes.map((n) => v[n.id].fez));
    const succ = {};
    nodes.forEach((n) => { succ[n.id] = []; });
    nodes.forEach((n) => n.pred.forEach((p) => succ[p].push(n.id)));
    nodes.slice().reverse().forEach((n) => {
      const s = succ[n.id];
      const sez = s.length ? Math.min(...s.map((x) => v[x].saz)) : end;
      v[n.id].sez = sez;
      v[n.id].saz = sez - n.dur;
      v[n.id].gp = v[n.id].saz - v[n.id].faz;
      v[n.id].fp = (s.length ? Math.min(...s.map((x) => v[x].faz)) : end) - v[n.id].fez;
    });
    return { byId: v, end, succ, critical: nodes.filter((n) => v[n.id].gp === 0).map((n) => n.id) };
  }

  const COLS = ['faz', 'fez', 'saz', 'sez', 'gp', 'fp'];
  const HEAD = { faz: 'FAZ', fez: 'FEZ', saz: 'SAZ', sez: 'SEZ', gp: 'GP', fp: 'FP' };

  /**
   * Netzplan als Tabelle. show(id, key) liefert den angezeigten Wert, '' für leer oder z. B. '?'.
   * withDesc: Spalte Beschreibung anzeigen.
   */
  function netzplanTable(nodes, show, unit) {
    const esc = AP1.util.esc;
    const desc = nodes.some((n) => n.name);
    return `<div class="table-wrap"><table class="data np-table${desc ? '' : ' np-nodesc'}"><thead><tr><th>Vorgang</th>${desc ? '<th>Beschreibung</th>' : ''}<th>Dauer${unit ? '&nbsp;(' + unit + ')' : ''}</th><th>Vorgänger</th>${COLS.map((c) => `<th>${HEAD[c]}</th>`).join('')}</tr></thead><tbody>
      ${nodes.map((n) => `<tr><td><strong>${esc(n.id)}</strong></td>${desc ? `<td>${esc(n.name || '')}</td>` : ''}<td>${n.dur}</td><td>${n.pred.join(', ') || '–'}</td>${COLS.map((c) => {
        const val = show(n.id, c);
        // offene Zellen werden zu Eingabefeldern (data-slot), sofern die Teilaufgabe ein Feld „<spalte><vorgang>“ hat
        return val === '?' ? `<td class="np-open"><span data-slot="${c}${esc(n.id)}"></span></td>` : `<td>${val}</td>`;
      }).join('')}</tr>`).join('')}
    </tbody></table></div>
    <p class="muted small">FAZ/FEZ = frühester Anfangs-/Endzeitpunkt · SAZ/SEZ = spätester Anfangs-/Endzeitpunkt · GP = Gesamtpuffer (SAZ − FAZ) · FP = freier Puffer (kleinster FAZ der Nachfolger − eigener FEZ)</p>`;
  }

  AP1.pm = { netzplan, netzplanTable, COLS, HEAD };
})();
