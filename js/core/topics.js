/*
 * Themen für die Schwächenanalyse.
 *
 * Jede Teilaufgabe einer Prüfung ist genau einem Thema zugeordnet. Themen-Trainings zählen
 * vollständig zu ihrem Thema. Der Selbsttest meldet Teilaufgaben ohne Thema und Einträge,
 * die es nicht (mehr) gibt.
 *
 * Neue Prüfung eintragen: unter EXAMS je Aufgabe eine Zeile "teilaufgabe:thema …".
 */
(function () {
  'use strict';
  const AP1 = (window.AP1 = window.AP1 || {});

  // id, Bezeichnung, passende Trainings, passende Quiz-Kategorien
  const LIST = [
    { id: 'subnetz', label: 'IPv4-Adressen & Subnetting', trainings: ['training-subnetting'], quiz: ['net'] },
    { id: 'ipv6', label: 'IPv6', trainings: ['training-ipv6'], quiz: ['net'] },
    { id: 'netz', label: 'Netzwerk-Grundlagen & Fehlersuche', trainings: ['training-netzwerk'], quiz: ['net'] },
    { id: 'daten', label: 'Datenmengen & Zahlensysteme', trainings: ['training-datenmengen', 'training-zahlensysteme'], quiz: ['hw'] },
    { id: 'raid', label: 'Speicher, RAID & Datensicherung', trainings: ['training-raid'], quiz: ['hw'] },
    { id: 'energie', label: 'Energie & Stromversorgung', trainings: ['training-energie'], quiz: ['hw'] },
    { id: 'kauf', label: 'Kaufmännisches Rechnen', trainings: ['training-kaufmaennisch'], quiz: ['biz'] },
    { id: 'projekt', label: 'Projektmanagement & Netzplan', trainings: ['training-netzplan'], quiz: ['biz'] },
    { id: 'db', label: 'Datenbanken & SQL', trainings: ['training-sql'], quiz: ['db'] },
    { id: 'prog', label: 'Programmierung & Modellierung', trainings: ['training-programm'], quiz: ['sw'] },
    { id: 'hw', label: 'Hardware & Schnittstellen', trainings: ['training-hardware', 'training-peripherie'], quiz: ['hw'] },
    { id: 'sw', label: 'Software, Betriebssysteme & Cloud', trainings: ['training-software'], quiz: ['sw'] },
    { id: 'sec', label: 'IT-Sicherheit', trainings: ['training-sicherheit'], quiz: ['sec'] },
    { id: 'recht', label: 'Datenschutz & Recht', trainings: ['training-recht'], quiz: ['law'] },
    { id: 'wirt', label: 'Kunden, Arbeitsplatz & Wirtschaft', trainings: ['training-wirtschaft'], quiz: ['biz'] },
  ];

  const EXAMS = {
    'uebung-1': {
      t1: 'aa:sec ab:hw ac:energie ad:daten b:daten ca:hw cb:hw cc:hw',
      t2: 'a:subnetz b:netz c:ipv6 d:ipv6 e:projekt',
      t3: 'a:recht ba:wirt bb:wirt ca:recht cb:wirt da:subnetz db:netz ea:wirt eb:wirt ec:wirt',
      t4: 'a:prog ba:prog bb:prog c:db',
    },
    'uebung-2': {
      t1: 'aa:kauf ab:kauf ac:kauf b:hw c:hw d:subnetz ea:sec eb:sec',
      t2: 'aa:recht ab:recht ba:sec bb:sec bc:sec c:sw da:sec db:netz',
      t3: 'aa:projekt ab:projekt b:sw c:prog d:prog e:prog',
      t4: 'a:wirt b:wirt c:kauf d:wirt ea:netz eb:netz fa:db fb:db',
    },
    'uebung-3': {
      t1: 'a:sec b:sec c:sec da:subnetz db:subnetz dc:netz dd:netz',
      t2: 'a:wirt b:prog c:prog d:prog e:prog f:kauf',
      t3: 'a:kauf ba:hw bb:hw bc:hw ca:sec cb:sec cc:sec cd:sec',
      t4: 'a:projekt b:db c:wirt d:wirt e:wirt',
    },
    'uebung-4': {
      t1: 'aa:kauf ab:kauf b:kauf c:hw d:recht e:recht fa:recht fb:recht',
      t2: 'a:netz b:netz c:ipv6 d:netz e:netz f:netz g:netz',
      t3: 'a:sw b:sw c:sw da:daten db:daten dc:daten e:energie f:energie',
      t4: 'a:sec b:sec c:raid da:sec db:sec e:sec f:daten',
    },
    'uebung-5': {
      t1: 'a:prog ba:wirt bb:wirt c:wirt d:wirt e:wirt',
      t2: 'a:wirt b:wirt c:wirt d:wirt e:kauf f:wirt',
      t3: 'a:recht b:sec ca:sec cb:sec cc:sec cd:sec da:sec db:sec',
      t4: 'aa:projekt ab:db ba:projekt bb:projekt bc:projekt ca:db cb:db cc:db cd:db',
    },
    'uebung-6': {
      t1: 'a:hw b:kauf c:hw d:kauf',
      t2: 'aa:kauf ab:kauf ba:kauf bb:kauf bc:wirt bd:wirt',
      t3: 'a:sw ba:sec bb:sec bc:sec bd:sec be:sw ca:sec cb:recht',
      t4: 'a:wirt ba:projekt bb:projekt c:prog da:db db:db',
    },
    'uebung-7': {
      t1: 'a:wirt b:projekt c:projekt d:projekt e:kauf f:recht',
      t2: 'a:daten ba:daten bb:daten ca:raid cb:raid cc:raid d:raid e:hw',
      t3: 'a:ipv6 b:ipv6 c:ipv6 d:ipv6 e:ipv6 f:ipv6 g:kauf',
      t4: 'aa:db ab:db ac:db b:prog c:db',
    },
    'uebung-8': {
      t1: 'aa:wirt ab:wirt b:wirt ca:projekt cb:wirt',
      t2: 'aa:hw ab:hw b:hw c:hw d:hw e:hw fa:hw fb:hw g:hw',
      t3: 'a:netz b:netz c:netz d:netz e:netz f:netz',
      t4: 'a:wirt b:sw c:kauf d:prog e:daten',
    },
    'uebung-9': {
      t1: 'a:projekt b:projekt c:projekt d:projekt e:projekt',
      t2: 'a:energie b:energie c:energie d:energie e:prog',
      t3: 'a:projekt ba:kauf bb:kauf c:wirt d:wirt e:raid',
      t4: 'a:sec b:sec c:sec d:recht e:sec fa:raid fb:raid',
    },
  };

  const byId = Object.fromEntries(LIST.map((t) => [t.id, t]));
  const trainingTopic = {};
  LIST.forEach((t) => t.trainings.forEach((s) => { trainingTopic[s] = t.id; }));

  const map = {};
  Object.entries(EXAMS).forEach(([setId, tasks]) => {
    map[setId] = {};
    Object.entries(tasks).forEach(([tid, line]) => line.trim().split(/\s+/).forEach((pair) => {
      const [pid, topic] = pair.split(':');
      map[setId][tid + '.' + pid] = topic;
    }));
  });

  /** Thema einer Teilaufgabe (oder null). */
  function of(setId, taskId, partId) {
    if (taskId.includes('~')) [setId, taskId] = taskId.split('~'); // Prüfungsmix: Herkunft steckt in der Aufgaben-ID
    if (trainingTopic[setId]) return trainingTopic[setId];
    return (map[setId] && map[setId][taskId + '.' + partId]) || null;
  }

  /** Für den Selbsttest: Fehler in der Zuordnung. */
  function check() {
    const errors = [];
    Object.entries(map).forEach(([setId, parts]) => {
      const set = AP1.getSet(setId);
      if (!set) { errors.push(`Themen: Satz ${setId} gibt es nicht`); return; }
      const inst = AP1.generate(set, 1);
      const real = new Set();
      inst.tasks.forEach((t) => t.parts.forEach((p) => real.add(t.id + '.' + p.id)));
      Object.entries(parts).forEach(([k, topic]) => {
        if (!byId[topic]) errors.push(`Themen: ${setId} ${k} – unbekanntes Thema „${topic}“`);
        if (!real.has(k)) errors.push(`Themen: ${setId} ${k} – Teilaufgabe gibt es nicht`);
      });
    });
    Object.keys(trainingTopic).forEach((s) => { if (!AP1.getSet(s)) errors.push(`Themen: Training ${s} gibt es nicht`); });
    AP1.sets.forEach((set) => {
      if (set.kind === 'exam' && !set.mix && !map[set.id]) errors.push(`Themen: Prüfung ${set.id} hat keine Themenzuordnung`);
      if (set.kind !== 'exam' && !trainingTopic[set.id]) errors.push(`Themen: Training ${set.id} ist keinem Thema zugeordnet`);
    });
    return errors;
  }

  AP1.topics = { list: LIST, byId, of, check };
})();
