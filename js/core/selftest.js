/*
 * Selbsttest für alle Aufgabensätze. Aufruf: index.html?selftest  (optional &runs=500)
 * Prüft für viele Startwerte: Punktsummen, Musterantworten werden als richtig erkannt,
 * keine "undefined"/"NaN" im Text, eindeutige Feld-IDs und Auswahloptionen.
 */
(function () {
  'use strict';
  const AP1 = (window.AP1 = window.AP1 || {});

  AP1.selftest = function (runs) {
    const { fmt, esc } = AP1.util;
    const S = AP1.scoring;
    const errors = [];
    const stats = [];
    const err = (set, seed, where, msg) => { if (errors.length < 200) errors.push(`${set.id} · Startwert ${seed} · ${where}: ${msg}`); };

    AP1.sets.forEach((set) => {
      let fields = 0;
      for (let seed = 1; seed <= runs; seed++) {
        let inst;
        try { inst = AP1.generate(set, seed); } catch (e) { err(set, seed, 'generate', e.message); continue; }
        if (inst.intro && /undefined|NaN/.test(inst.intro)) err(set, seed, 'intro', 'enthält undefined/NaN');
        inst.tasks.forEach((t, ti) => {
          const declared = set.tasks[ti] ? set.tasks[ti].points : null;
          if (declared != null && Math.abs(declared - t.points) > 1e-9) err(set, seed, t.id, `Punkte ${t.points} statt ${declared}`);
          const html = [t.intro].concat(t.parts.map((p) => [p.prompt, p.figure, p.explanation].join(''))).join('');
          if (/\bundefined\b|\bNaN\b|Infinity/.test(html)) err(set, seed, t.id, 'Text enthält undefined/NaN/Infinity');
          t.parts.forEach((p) => {
            if (AP1.topics && !AP1.topics.of(set.id, t.id, p.id)) err(set, seed, `${t.id}.${p.id}`, 'keinem Thema zugeordnet (js/core/topics.js)');
            const ids = new Set();
            // Eingabefelder in der Abbildung (<span data-slot="…">) müssen zu einem Zahl- oder Textfeld gehören
            String(p.figure || '').replace(/<span data-slot="([^"]+)"><\/span>/g, (m, sid) => {
              const sf = p.fields.find((x) => x.id === sid);
              // Zellen ohne Feld bleiben als „?“ (Hilfswert) stehen; ein Feld mit falschem Typ ist ein Fehler
              if (sf && sf.type !== 'number' && sf.type !== 'text' && sf.type !== 'select') err(set, seed, `${t.id}.${p.id}.${sid}`, 'Tabellenfeld ohne passendes Zahl-/Text-/Auswahlfeld');
              return m;
            });
            p.fields.forEach((fd) => {
              fields++;
              const where = `${t.id}.${p.id}.${fd.id}`;
              if (ids.has(fd.id)) err(set, seed, where, 'doppelte Feld-ID');
              ids.add(fd.id);
              if (!(fd.points > 0)) err(set, seed, where, 'keine Punkte');
              let inputs = [];
              switch (fd.type) {
                case 'number':
                  if (typeof fd.answer !== 'number' || !isFinite(fd.answer)) { err(set, seed, where, 'Antwort ist keine Zahl'); return; }
                  inputs = [String(fd.answer), fmt(fd.answer)];
                  break;
                case 'text':
                  inputs = [fd.example || fd.display || (fd.accept || [])[0]];
                  break;
                case 'select':
                  if (!(fd.answer >= 0 && fd.answer < fd.options.length)) err(set, seed, where, 'Antwortindex außerhalb');
                  if (new Set(fd.options).size !== fd.options.length) err(set, seed, where, 'doppelte Optionen');
                  inputs = [String(fd.answer)];
                  break;
                case 'multi':
                  if (!fd.answer.length) err(set, seed, where, 'keine richtige Option');
                  inputs = [fd.answer.map(String)];
                  break;
                case 'free':
                  if (!fd.solution) err(set, seed, where, 'Musterlösung fehlt');
                  if (S.scoreField(fd, 'x', fd.points).score !== fd.points) err(set, seed, where, 'Selbstbewertung fehlerhaft');
                  return;
                default:
                  err(set, seed, where, 'unbekannter Feldtyp ' + fd.type);
                  return;
              }
              inputs.forEach((inp) => {
                const r = S.scoreField(fd, inp, null);
                if (r.state !== 'correct') err(set, seed, where, `Musterantwort „${inp}“ nicht als richtig erkannt`);
              });
              if (S.scoreField(fd, '', null).score !== 0) err(set, seed, where, 'leere Antwort gibt Punkte');
            });
          });
        });
      }
      stats.push(`${set.id}: ${runs} Durchläufe, ${fields} Felder geprüft`);
    });

    // Abgleich Freitext ↔ Musterlösung: die Musterlösung selbst muss alle Punkte treffen
    if (AP1.kw) {
      let n = 0;
      AP1.sets.filter((set) => !set.mix).forEach((set) => AP1.generate(set, 1).tasks.forEach((t) => t.parts.forEach((p) => p.fields.forEach((fd) => {
        if (fd.type !== 'free') return;
        n++;
        const a = AP1.kw.analyze(fd.solution.replace(/<[^>]+>/g, ' '), fd.solution);
        if (a.hits !== a.total) errors.push(`Abgleich: ${set.id} ${t.id}.${p.id}.${fd.id} findet die eigene Musterlösung nicht vollständig`);
      }))));
      stats.push(`Abgleich Freitext: ${n} Musterlösungen geprüft`);
    }

    // Taschenrechner
    if (AP1.calc) {
      const cases = [['1+2×3', 7], ['(1+2)×3', 9], ['10÷4', 2.5], ['12,5×2', 25], ['√16+3²', 13], ['200×15%', 30], ['200+10%', 220], ['50−20%', 40], ['10%', 0.1], ['(100+50)×10%', 15], ['80−(10+10)%', 64], ['−3+5', 2], ['2×(3+4', 14], ['0,1+0,2', 0.3], ['√(3²+4²)', 5], ['7÷0', null], ['3++', null], ['1,2,3', null], ['', null]];
      cases.forEach(([e, want]) => { const got = AP1.calc.evaluate(e); if (got !== want) errors.push(`Taschenrechner: „${e}“ ergibt ${got} statt ${want}`); });
      stats.push(`Taschenrechner: ${cases.length} Rechnungen geprüft`);
    }

    // Themen-Zuordnung
    if (AP1.topics) {
      AP1.topics.check().forEach((e) => errors.push(e));
      stats.push(`Themen: ${AP1.topics.list.length} Themen, Zuordnung geprüft`);
    }

    // Begriffs-Quiz
    if (AP1.quiz) {
      const qc = AP1.quiz.selfcheck();
      qc.errs.forEach((e) => errors.push('Quiz: ' + e));
      stats.push(`Begriffs-Quiz: ${qc.count} Begriffe geprüft`);
    }

    // Zahlen-Parser
    const pn = [['44,53', 44.53], ['44.53', 44.53], ['1.234,5', 1234.5], ['8.589.934.592', 8589934592], ['616 W', 616], [' 2137,50 EUR', 2137.5]];
    pn.forEach(([i, o]) => { if (S.parseNumber(i) !== o) errors.push(`parseNumber("${i}") = ${S.parseNumber(i)} statt ${o}`); });
    if (!S.numberCandidates('46.080').includes(46080)) errors.push('46.080 wird nicht als 46080 erkannt');

    document.title = errors.length ? 'SELFTEST FEHLER' : 'SELFTEST OK';
    document.getElementById('app').innerHTML = `<h1>Selbsttest: ${errors.length ? `<span style="color:var(--bad)">${errors.length} Fehler</span>` : '<span style="color:var(--ok)">alles in Ordnung</span>'}</h1>
      <ul id="stats">${stats.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
      <ol id="errors">${errors.map((e) => `<li>${esc(e)}</li>`).join('')}</ol>`;
  };
})();
