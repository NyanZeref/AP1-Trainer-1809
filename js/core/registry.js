/*
 * Registrierung der Aufgabensätze (Prüfungen und Trainings).
 *
 * Ein Satz wird in einer eigenen Datei unter js/sets/ mit AP1.registerSet({...}) angelegt.
 * Aufbau:
 *   {
 *     id: 'eindeutige-id', kind: 'exam' | 'training',
 *     title, subtitle, durationMin (optional), order (Sortierung),
 *     context(rng) -> Objekt mit gemeinsamen Werten (Firmenname usw.), optional
 *     intro(ctx) -> HTML der Ausgangssituation, optional
 *     tasks: [{ id, title, points, build(rng, ctx) -> { intro?, parts: [...] } }]
 *   }
 * Eine Teilaufgabe (part): { id, label, prompt (HTML), figure? (HTML), fields: [...], explanation? (HTML) }
 * Feldtypen: number | text | select | multi | free  (siehe README.md)
 */
(function () {
  'use strict';
  const AP1 = (window.AP1 = window.AP1 || {});
  const { createRng } = AP1.util;

  AP1.sets = [];

  AP1.registerSet = function (def) {
    if (!def || !def.id || !Array.isArray(def.tasks)) throw new Error('Ungültiger Aufgabensatz');
    if (AP1.sets.some((s) => s.id === def.id)) throw new Error('Doppelte Satz-ID: ' + def.id);
    AP1.sets.push(def);
    AP1.sets.sort((a, b) => (a.order || 0) - (b.order || 0));
  };

  /**
   * Frühere Kennungen der Übungsprüfungen. Gespeicherte Durchgänge, Sicherungsdateien und
   * alte Gruppenlinks werden darüber auf die aktuellen Kennungen umgestellt.
   */
  const LEGACY_IDS = { 'ap1-2026-fruehjahr': 'uebung-1', 'ap1-2025-fruehjahr': 'uebung-2', 'ap1-2024-herbst': 'uebung-3', 'ap1-2024-fruehjahr': 'uebung-4', 'ap1-2023-herbst': 'uebung-5', 'ap1-2023-fruehjahr': 'uebung-6', 'ap1-2022-herbst': 'uebung-7', 'ap1-2022-fruehjahr': 'uebung-8', 'ap1-2021-herbst': 'uebung-9' };
  const LEGACY_RE = new RegExp('(' + Object.keys(LEGACY_IDS).join('|') + ')(?=~)', 'g');
  AP1.currentSetId = (id) => LEGACY_IDS[id] || id;

  /** Stellt einen gespeicherten Durchgang auf aktuelle Kennungen um (auch Mix-Aufgaben „alt~t1“). Gibt true zurück, wenn sich etwas geändert hat. */
  AP1.migrateAttempt = function (att) {
    if (!att || typeof att !== 'object') return false;
    let changed = false;
    if (LEGACY_IDS[att.setId]) { att.setId = LEGACY_IDS[att.setId]; changed = true; }
    const fix = (v) => {
      if (typeof v === 'string') {
        LEGACY_RE.lastIndex = 0;
        if (!LEGACY_RE.test(v)) return v;
        changed = true;
        return v.replace(LEGACY_RE, (m) => LEGACY_IDS[m]);
      }
      if (Array.isArray(v)) return v.map(fix);
      if (v && typeof v === 'object') {
        const out = {};
        Object.keys(v).forEach((k) => { out[fix(k)] = fix(v[k]); });
        return out;
      }
      return v;
    };
    Object.keys(att).forEach((k) => { if (k !== 'setId') att[k] = fix(att[k]); });
    return changed;
  };

  AP1.getSet = function (id) {
    id = AP1.currentSetId(id);
    return AP1.sets.find((s) => s.id === id) || null;
  };

  /** Erzeugt aus Satz + Startwert eine konkrete Klausur. Gleicher Startwert = gleiche Aufgaben. */
  AP1.generate = function (set, seed, att) {
    if (set.generate) return set.generate(seed, att); // z. B. Prüfungsmix
    const ctx = set.context ? set.context(createRng(seed + ':context')) : {};
    const tasks = set.tasks.map((t) => {
      const rng = createRng(seed + ':' + t.id);
      const built = t.build(rng, ctx);
      const parts = built.parts.map((p) => ({
        ...p,
        points: p.fields.reduce((s, f) => s + (f.points || 0), 0),
      }));
      const sum = parts.reduce((s, p) => s + p.points, 0);
      if (t.points != null && Math.abs(sum - t.points) > 1e-9 && window.console) {
        console.warn('Punktsumme passt nicht: ' + set.id + '/' + t.id + ' erwartet ' + t.points + ', ist ' + sum);
      }
      return { id: t.id, title: t.title, intro: built.intro || '', parts, points: sum };
    });
    return {
      setId: set.id,
      title: set.title,
      intro: set.intro ? set.intro(ctx) : '',
      durationMin: set.durationMin || null,
      tasks,
      maxPoints: tasks.reduce((s, t) => s + t.points, 0),
    };
  };
})();
