/* Speicherung aller Versuche im localStorage des Browsers – nichts verlässt das Gerät. */
(function () {
  'use strict';
  const AP1 = (window.AP1 = window.AP1 || {});
  const KEY = 'ap1-trainer.v1';

  let memoryFallback = null; // falls localStorage blockiert ist (z. B. privater Modus)
  let available = true;

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      const data = raw ? JSON.parse(raw) : null;
      if (data && data.attempts) {
        // frühere Kennungen der Übungsprüfungen übernehmen (einmalig, danach gespeichert)
        if (AP1.migrateAttempt && Object.values(data.attempts).map((a) => AP1.migrateAttempt(a)).some(Boolean)) save(data);
        return data;
      }
    } catch (e) {
      available = false;
      if (memoryFallback) return memoryFallback;
    }
    return { version: 1, attempts: {} };
  }

  function save(data) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      available = true;
    } catch (e) {
      available = false;
      memoryFallback = data;
    }
  }

  function isAvailable() { return available; }

  function exportJson(data) {
    return JSON.stringify({ app: 'ap1-trainer', exportedAt: new Date().toISOString(), ...data }, null, 2);
  }

  /**
   * Fügt importierte Versuche hinzu (vorhandene mit gleicher ID werden überschrieben)
   * und übernimmt den Quiz-Fortschritt (je Begriff der zuletzt geübte Stand).
   */
  function importJson(data, text) {
    let parsed;
    try { parsed = JSON.parse(text); } catch (e) { throw new Error('Die Datei ist keine gültige Sicherungsdatei.'); }
    if (!parsed || typeof parsed.attempts !== 'object') throw new Error('Keine gültige Sicherungsdatei.');
    let attempts = 0, terms = 0;
    for (const [id, a] of Object.entries(parsed.attempts)) {
      if (a && a.setId && typeof a.seed === 'number') {
        if (AP1.migrateAttempt) AP1.migrateAttempt(a);
        data.attempts[id] = a;
        attempts++;
      }
    }
    if (parsed.quiz && typeof parsed.quiz === 'object') {
      data.quiz = data.quiz || {};
      for (const [id, q] of Object.entries(parsed.quiz)) {
        if (q && typeof q.box === 'number' && (!data.quiz[id] || (q.last || 0) > (data.quiz[id].last || 0))) {
          data.quiz[id] = q;
          terms++;
        }
      }
    }
    if (parsed.quizSettings && !data.quizSettings) data.quizSettings = parsed.quizSettings;
    if (parsed.settings && parsed.settings.examDate && !(data.settings && data.settings.examDate)) {
      data.settings = Object.assign({}, data.settings, { examDate: parsed.settings.examDate });
    }
    return { attempts, terms };
  }

  AP1.storage = { load, save, isAvailable, exportJson, importJson };
})();
