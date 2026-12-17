/*
 * AP1-Trainer – Oberfläche: Kopfzeile mit Logo und Reitern, Anzeige-Einstellungen (Hell/Dunkel, Schriftgröße, Taschenrechner).
 *
 * Die Dateien in js/app/ sind klassische Skripte und teilen sich einen gemeinsamen
 * Gültigkeitsbereich; die Reihenfolge steht in index.html (state.js zuerst, main.js zuletzt).
 */
'use strict';

const TABS = [
  ['#/', 'Prüfungssimulation'],
  ['#/training', 'Themen-Training'],
  ['#/quiz', 'Begriffs-Quiz'],
  ['#/verlauf', 'Fortschritt & Einstellungen'],
];

// Logo: Katze auf dem Monitor (gleiche Grafik wie icons/icon.svg)
const LOGO_SVG = '<svg class="brand-logo" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="22" fill="#1f5fbf"/><rect x="16" y="42" width="68" height="40" rx="5" fill="none" stroke="#fff" stroke-width="5"/><rect x="45" y="82" width="10" height="6" fill="#fff"/><rect x="34" y="88" width="32" height="4" rx="2" fill="#fff"/><path d="M27 56 L34 61.5 L27 67" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="37.5" y="65.3" width="9" height="3.4" rx="1.4" fill="#fff"/><path d="M51 21 L52 12 L57 18 Z M63 21 L62 12 L57 18 Z" fill="#fff"/><circle cx="57" cy="24" r="7.5" fill="#fff"/><path d="M49 42 C48 33 52 29 58 29 C65 29 68 34 67 42 Z" fill="#fff"/><path d="M66 41 C71 44 72 52 69 58" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/></svg>';

/** Kopfbereich mit Reitern – wird auch vom Quiz verwendet. */
AP1.nav = function (active) {
  return `<header class="topnav">
    <a class="brand" href="#/start" title="Startseite">${LOGO_SVG}<span>AP1-Trainer</span><span class="netbadge" title="Keine Internetverbindung – die App läuft aus dem Offline-Speicher">offline</span></a>
    <nav class="maintabs">${TABS.map(([href, label]) => `<a href="${href}" class="${href === active ? 'active' : ''}">${label}</a>`).join('')}</nav>
    ${displayBtn()}
  </header>`;
};

const displayBtn = () => `<button type="button" class="dispbtn" data-display title="Anzeige: Hell/Dunkel und Schriftgröße" aria-label="Anzeige: Hell/Dunkel und Schriftgröße">Aa</button>`;

const THEME_LABELS = { auto: ['Automatisch', 'wie im System eingestellt'], light: ['Hell', ''], dark: ['Dunkel', ''] };

const SIZE_LABELS = { s: 'Klein', m: 'Normal', l: 'Groß', xl: 'Sehr groß' };

// Taschenrechner: nur auf Touch-Geräten, nur wenn eingeschaltet, nur bei Aufgaben mit Zahlenfeldern
const calcOn = () => AP1.calc.isTouch() && !!(data.settings && data.settings.calc);

const hasNumbers = (t) => t.parts.some((p) => !p.contextOnly && p.fields.some((fd) => fd.type === 'number'));

app.addEventListener('focusin', (e) => {
  if (e.target.matches && e.target.matches('input[inputmode="decimal"][data-k]')) AP1.calc.setTarget(e.target);
});

function displayDialog() {
  const cur = AP1.display.read();
  const radios = (name, list, label) => list.map((v) => `<label class="seg${cur[name] === v ? ' on' : ''}${name === 'size' ? ' fs-' + v : ''}">
      <input type="radio" name="disp-${name}" value="${v}"${cur[name] === v ? ' checked' : ''}>${label(v)}</label>`).join('');
  const dlg = showDialog({
    title: 'Anzeige',
    body: `<fieldset class="dlg-field"><legend>Farbschema</legend><div class="segs">${radios('theme', AP1.display.THEMES, (v) => THEME_LABELS[v][0] + (THEME_LABELS[v][1] ? `<small>${THEME_LABELS[v][1]}</small>` : ''))}</div></fieldset>
      <fieldset class="dlg-field"><legend>Schriftgröße</legend><div class="segs">${radios('size', AP1.display.SIZES, (v) => `<span class="fs-demo">Aa</span>${SIZE_LABELS[v]}`)}</div></fieldset>
      ${AP1.calc.isTouch() ? `<fieldset class="dlg-field"><legend>🧮 Taschenrechner bei Rechenaufgaben</legend><div class="segs">
        <label class="seg${calcOn() ? '' : ' on'}"><input type="radio" name="disp-calc" value="off"${calcOn() ? '' : ' checked'}>Aus</label>
        <label class="seg${calcOn() ? ' on' : ''}"><input type="radio" name="disp-calc" value="on"${calcOn() ? ' checked' : ''}>An<small>Knopf unten rechts</small></label></div></fieldset>` : ''}
      <p class="small muted">Die Einstellung gilt nur in diesem Browser. Zusätzlich können Sie ${AP1.calc.isTouch() ? 'mit zwei Fingern' : 'mit Strg + Mausrad bzw. Strg + Plus/Minus'} zoomen.</p>`,
    buttons: [{ label: 'Fertig', primary: true, run: () => {} }],
  });
  dlg.wrap.addEventListener('change', (e) => {
    const r = e.target.closest('input[type=radio]');
    if (!r) return;
    if (r.name === 'disp-calc') {
      data.settings = Object.assign({}, data.settings, { calc: r.value === 'on' });
      if (!data.settings.calc) delete data.settings.calc;
      save();
      dlg.wrap.querySelectorAll('input[name="disp-calc"]').forEach((x) => x.closest('.seg').classList.toggle('on', x.checked));
      const att = currentAttempt();
      if (att && !att.finishedAt && /^#\/a\//.test(location.hash)) renderAttempt(att);
      return;
    }
    const key = r.name === 'disp-theme' ? 'theme' : 'size';
    const pref = Object.assign(AP1.display.read(), { [key]: r.value });
    data.settings = Object.assign({}, data.settings, { display: pref });
    save();
    AP1.display.apply(pref);
    fitNav();
    dlg.wrap.querySelectorAll(`input[name="${r.name}"]`).forEach((x) => x.closest('.seg').classList.toggle('on', x.checked));
  });
}

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-display]')) { e.preventDefault(); displayDialog(); }
});

/** Kopfzeile an den Platz anpassen: zweireihig bzw. als Raster, wenn die Reiter nicht in eine Reihe passen. */
function fitNav() {
  const nav = app.querySelector('.topnav');
  if (!nav) return;
  nav.classList.remove('nav-stack', 'nav-grid');
  const tabs = nav.querySelector('.maintabs'), brand = nav.querySelector('.brand'), aa = nav.querySelector('.dispbtn');
  if (!tabs || !brand || getComputedStyle(tabs).display === 'grid') return; // Handy: Raster per CSS
  const overflow = () => tabs.scrollWidth > tabs.clientWidth + 1;
  const wrapped = (el) => el && el.offsetTop > brand.offsetTop + brand.offsetHeight / 2;
  if (!overflow() && !wrapped(tabs) && !wrapped(aa)) return;
  nav.classList.add('nav-stack');
  if (overflow()) nav.classList.add('nav-grid');
}

new MutationObserver(fitNav).observe(app, { childList: true });

window.addEventListener('resize', fitNav);

function currentTab() {
  const h = location.hash || '#/';
  return TABS.some(([t]) => t === h) ? h : '#/';
}
