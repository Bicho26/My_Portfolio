import './style.css';
import { milestones, categoryOf } from './data/milestones.js';
import { renderCard, renderAboutCard } from './card.js';
import { renderLogbook } from './logbook.js';
import { renderContacts } from './contacts.js';
import { renderProjects, renderProjectsCard } from './projects.js';
import { setupIntro } from './intro.js';
import { t, L, applyStatic, setLang, onLangChange } from './i18n.js';

applyStatic(); // texts in the chosen language before anything shows

// Pages, chosen from the top menu. Two ways to read the portfolio, plus a
// contacts page:
// - 3D (default): sail a boat along the Portuguese coast, from the Algarve
//   to Lisbon. Each stop has a floating label; reaching it opens its card,
//   sailing away closes it. A small chart shows the way and sails anywhere.
// - 2D: a plain logbook with every chapter on one page. A second row under
//   the menu switches between the journey and the projects.
// - Contactos: professional networks and contacts.
// The 3D world (Three.js) is a separate file. In 2D it is shut down
// completely, and if the visit starts in 2D it is never downloaded.
const root = document.documentElement;
const container = document.querySelector('#scene');
const card = document.querySelector('#milestone-card');
const MODE_KEY = 'view-mode';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const smallScreen = window.matchMedia('(max-width: 800px)'); // the card is a sheet at the bottom
const CAMERA_HIGH = 3.2; // camera altitude at the top of the transition

let scene = null;
let busy = false;
let queued = null; // a page asked for during a transition, opened right after it
let entering = 0; // which enter3D call is current; an older one must stop
const visited = new Set();

// --- 3D interface: labels and the voyage indicator -------------------
const PORT = milestones.length; // dock index of the harbour
const labels = milestones.map((milestone, index) => {
  const label = document.createElement('span');
  label.className = 'island-label is-hidden';
  label.style.setProperty('--cat-color', categoryOf(milestone).color);
  label.innerHTML = '<b></b><span></span>';
  label.querySelector('b').textContent = String(index + 1).padStart(2, '0');
  return label;
});
// The harbour ("Porto de partida") has a label too; it is the last one.
const portLabel = document.createElement('span');
portLabel.className = 'island-label island-label--port is-hidden';
portLabel.style.setProperty('--cat-color', 'var(--port-color)');
portLabel.innerHTML = '<b>⚓&#xFE0E;</b><span></span>';
labels.push(portLabel);
// The shipyard (projects) comes after the harbour.
const PROJECTS = PORT + 1;
const yardLabel = document.createElement('span');
yardLabel.className = 'island-label island-label--yard is-hidden';
yardLabel.style.setProperty('--cat-color', 'var(--cat-project)');
yardLabel.innerHTML = '<b>✦&#xFE0E;</b><span></span>';
labels.push(yardLabel);
// A click on a label sails there (the chart does the same from the keyboard).
labels.forEach((label, i) => (label.dataset.sail = i));
document.querySelector('.island-labels').append(...labels);

function updateLabels() {
  labels.forEach((label, i) => {
    label.querySelector('span').textContent =
      i === PORT ? t('port.label') : i === PROJECTS ? t('projects.label') : L(milestones[i].title);
  });
}

const stopName = (i) => (i === PORT ? t('port.title') : i === PROJECTS ? t('projects.title') : L(milestones[i].short ?? milestones[i].title)).replace(/\.$/, '');

const dots = milestones.map((milestone) => {
  const dot = document.createElement('li');
  dot.className = 'voyage-dot';
  dot.style.setProperty('--cat-color', categoryOf(milestone).color);
  return dot;
});
document.querySelector('.voyage-dots').append(...dots);
const voyageText = document.querySelector('.voyage-text');
let hasMoved = false;

// A tip beside the autopilot button, shown once per visit until the
// visitor starts sailing (by hand or with the autopilot).
const HINT_KEY = 'pilot-hint-seen';
let hintTimer = 0;

function showPilotHint() {
  clearTimeout(hintTimer);
  try {
    if (sessionStorage.getItem(HINT_KEY)) return;
  } catch {}
  hintTimer = setTimeout(() => {
    if (!hasMoved && scene && !pilotState.active) root.classList.add('show-pilot-hint');
  }, 900);
}

function hidePilotHint() {
  clearTimeout(hintTimer);
  if (!root.classList.contains('show-pilot-hint')) return;
  root.classList.remove('show-pilot-hint');
  try {
    sessionStorage.setItem(HINT_KEY, '1');
  } catch {}
}

let docked = -1;

function updateVoyage(dockedIndex = docked) {
  dots.forEach((dot, i) => {
    dot.classList.toggle('is-visited', visited.has(i));
    dot.classList.toggle('is-here', i === dockedIndex);
  });
  const narrow = window.innerWidth < 480;
  const found = t(narrow ? 'voyage.foundShort' : 'voyage.found', visited.size, milestones.length);
  voyageText.textContent =
    !hasMoved && reducedMotion === false && window.matchMedia('(hover: hover)').matches
      ? `${found} · ${t('voyage.keys')}`
      : !hasMoved
        ? narrow
          ? t('voyage.touch')
          : `${found} · ${t('voyage.touch')}`
        : visited.size === milestones.length
          ? t('voyage.done')
          : found;
}

function onDock(index) {
  docked = index;
  if (index >= 0) card.scrollTop = 0; // a new card starts at its top
  if (index === PORT) {
    renderAboutCard(card);
  } else if (index === PROJECTS) {
    renderProjectsCard(card);
  } else if (index >= 0) {
    visited.add(index);
    renderCard(card, milestones[index], index);
  }
  addNext(index);
  addFold(index);
  root.classList.toggle('card-open', index >= 0);
  updateVoyage(index);
  chart?.update({ visited, docked: index });
  scene?.refreshFocus();
}

// At the end of each card, the way on: one click sails to the next stop. The
// harbour, where every visit starts, also has a short cut to the projects.
function addNext(index) {
  if (index < 0 || index === PROJECTS) return;
  const next = index === PORT ? 0 : index === PORT - 1 ? PROJECTS : index + 1;
  const row = document.createElement('div');
  row.className = 'card-next';
  const add = (stop, text) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.sail = stop;
    button.textContent = text;
    row.append(button);
  };
  add(next, index === PORT ? t('next.start') : t('next.go', stopName(next)));
  if (index === PORT) add(PROJECTS, t('next.projects'));
  card.append(row);
}

// On phones the card is a sheet over the sea. This button folds it down to its
// title, and it stays folded from stop to stop until it is opened again.
function addFold(index) {
  if (index < 0) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'card-fold';
  card.prepend(button);
  labelFold();
}

function labelFold() {
  const folded = root.classList.contains('card-folded');
  const button = card.querySelector('.card-fold');
  button?.setAttribute('aria-expanded', String(!folded));
  button?.setAttribute('aria-label', t(folded ? 'card.unfold' : 'card.fold'));
}

// Anywhere on a folded card opens it; only the button folds it.
card.addEventListener('click', (event) => {
  if (!smallScreen.matches) return;
  if (!root.classList.contains('card-folded') && !event.target.closest('.card-fold')) return;
  root.classList.toggle('card-folded');
  card.scrollTop = 0;
  labelFold();
});

// Sails straight to a stop (from the chart, a label or a card).
function sailTo(index) {
  if (!scene) return;
  if (!hasMoved) {
    hasMoved = true;
    updateVoyage();
  }
  hidePilotHint();
  scene.autopilot.goTo(index);
}

let chart = null; // arrives with the 3D world (see enter3D)

document.querySelector('.world').addEventListener('click', (event) => {
  const button = event.target.closest('[data-sail]');
  if (button) sailTo(Number(button.dataset.sail));
  else if (event.target.closest('[data-chart]')) chart?.toggle();
});

// The region's name, for a moment, when the boat enters it.
const regionEl = document.querySelector('.region');
let region = null;
let regionTimer = 0;

function onSail(x, z, heading) {
  chart?.move(x, z, heading);
  // Between regions nothing changes, so the edges don't flicker.
  const now = z < -34 && x > -27.5 ? 'lisbon' : x < -21 && z < 9 ? 'cape' : z > -6 && x > -14 ? 'algarve' : region;
  if (now === region) return;
  region = now;
  showRegion();
  regionEl.classList.add('is-shown');
  clearTimeout(regionTimer);
  regionTimer = setTimeout(() => regionEl.classList.remove('is-shown'), 3200);
}

function showRegion() {
  if (!region) return;
  regionEl.querySelector('b').textContent = t(`region.${region}`);
  regionEl.querySelector('span').textContent = t(`region.${region}Text`);
}

window.addEventListener(
  'keydown',
  (event) => {
    if (/^(Key[WASD]|Arrow)/.test(event.code) && !hasMoved) {
      hasMoved = true;
      hidePilotHint();
      updateVoyage();
    }
  },
  { passive: true }
);
container.addEventListener('pointerdown', () => {
  if (!hasMoved) {
    hasMoved = true;
    hidePilotHint();
    updateVoyage();
  }
});

// --- Autopilot -----------------------------------------------------------------
const pilotEl = document.querySelector('.pilot');
const pilotToggle = pilotEl.querySelector('.pilot-toggle');
const pilotControls = pilotEl.querySelector('.pilot-controls');
const pilotPlay = pilotEl.querySelector('.pilot-play');
const pilotRing = pilotEl.querySelector('.pilot-ring');
let pilotState = { active: false, paused: false, holding: false, holdMs: 0 };

function onAutopilot(state) {
  pilotState = state;
  chart?.update({ target: state.target ?? -1 });
  root.classList.toggle('pilot-on', state.active);
  root.classList.toggle('pilot-paused', state.paused);
  pilotToggle.setAttribute('aria-pressed', String(state.active));
  pilotControls.inert = !state.active;
  pilotPlay.setAttribute('aria-label', t(state.paused ? 'pilot.play' : 'pilot.pause'));
  // The ring around pause fills while the boat waits at a stop.
  pilotRing.classList.remove('is-holding');
  if (state.holding) {
    pilotRing.style.setProperty('--hold', `${state.holdMs}ms`);
    void pilotRing.getBoundingClientRect(); // restart the animation
    pilotRing.classList.add('is-holding');
  }
  if (state.active) hidePilotHint();
  if (state.active && !hasMoved) {
    hasMoved = true;
    hidePilotHint();
    updateVoyage();
  }
}

pilotEl.addEventListener('click', (event) => {
  const button = event.target.closest('[data-pilot]');
  if (!button || !scene) return;
  const action = button.dataset.pilot;
  if (action === 'toggle') scene.autopilot.toggle();
  else if (action === 'pause') scene.autopilot.pause();
  else scene.autopilot[action]();
});

// On narrower screens the voyage bar sits beside the autopilot, so it needs
// to know how wide the autopilot is (it changes as the controls slide out).
new ResizeObserver(([entry]) => {
  root.style.setProperty('--pilot-w', `${Math.ceil(entry.borderBoxSize?.[0]?.inlineSize ?? pilotEl.offsetWidth)}px`);
}).observe(pilotEl);

// The part of the screen not covered by the interface; the boat is kept
// in the middle of it.
function focusArea() {
  const menu = document.querySelector('.mode-menu').getBoundingClientRect();
  const voyage = document.querySelector('.voyage').getBoundingClientRect();
  const open = root.classList.contains('card-open');
  const box = card.getBoundingClientRect();
  const sidePanel = open && box.left > window.innerWidth / 2;
  // The open chart covers the bottom left corner: lean a little to the right.
  const charted = window.innerWidth >= 1100 && window.innerHeight >= 640 && root.classList.contains('chart-open');
  return {
    left: charted ? 130 : 0,
    right: sidePanel ? box.left : window.innerWidth,
    top: menu.bottom,
    bottom: open && !sidePanel ? Math.min(voyage.top, box.top) : voyage.top
  };
}

// --- Modes -------------------------------------------------------------------
// The page is remembered for this visit only: every new visit starts with
// the welcome screen and then the 3D world.
function saveMode(mode) {
  try {
    sessionStorage.setItem(MODE_KEY, mode);
  } catch {}
}

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    gl?.getExtension('WEBGL_lose_context')?.loseContext(); // free the test context
    return Boolean(gl);
  } catch {
    return false;
  }
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, reducedMotion ? 0 : ms));

function setVeil(visible) {
  root.classList.toggle('veil-on', visible);
}

// The projects page is part of the 2D reading: in the top menu it keeps
// "2D" pressed, and the row under it says which of the two is open.
let currentView = null;

function updateMenu(mode) {
  currentView = mode;
  for (const button of document.querySelectorAll('.mode-menu [data-mode]')) {
    const page = mode === 'projects' ? '2d' : mode;
    button.setAttribute('aria-pressed', String(button.dataset.mode === page));
  }
  for (const button of document.querySelectorAll('.sub-menu [data-mode]')) {
    button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  }
}

// 2D → 3D: the page fades to white, the world appears high above the sea,
// then the camera glides down to the boat as the white lifts.
async function enter3D({ animate = true, after = null } = {}) {
  if (scene || busy) return;
  busy = true;
  const run = ++entering;
  const dropped = () => run !== entering; // the visitor chose 2D meanwhile
  try {
    if (animate) {
      setVeil(true);
      await wait(450);
    } else if (!after) {
      // Reopening straight into the world: a sky-blue veil (not white)
      // that clears like haze once the world is drawn.
      root.classList.add('veil-sky');
    }
    const { createScene, createChart } = await import('./scene.js');
    if (dropped()) return;
    chart ??= createChart(document.querySelector('#chart'), {
      milestones,
      name: stopName,
      onPick: sailTo,
      onToggle: () => scene?.refreshFocus()
    });
    region = 'algarve'; // no announcement at the start
    root.classList.add('has-3d');
    root.classList.remove('want-3d', 'is-2d', 'view-contacts', 'view-projects', 'card-open');
    updateMenu('3d');
    window.scrollTo(0, 0);
    docked = -1; // the scene reports the harbour right away
    const created = await createScene(container, {
      milestones,
      labels,
      focusArea,
      onDock,
      onAutopilot,
      onSail,
      reducedMotion,
      night: root.classList.contains('night'),
      startAltitude: animate || after ? CAMERA_HIGH : 1.35,
      covered: Boolean(after)
    });
    if (dropped()) return void created.dispose();
    scene = created;
    scene.setNight(root.classList.contains('night')); // in case it changed meanwhile
    saveMode('3d');
    updateVoyage();

    // Reveal only once the first frame is drawn (and, on a first visit,
    // once the welcome screen closes), then descend: the same entrance as
    // from the 2D page.
    await Promise.all([scene.ready, after]);
    if (dropped()) return;
    setVeil(false);
    await scene.fly(1, animate || after ? 1400 : 1100);
    root.classList.remove('veil-sky');
    showPilotHint();
  } catch (error) {
    if (dropped()) return;
    // The 3D file didn't arrive or the world couldn't start: open the 2D
    // reading, and lift the veil that was covering the switch.
    console.error(error);
    scene?.dispose();
    scene = null;
    container.replaceChildren();
    showPage('2d');
    history.replaceState(null, '', HASHES['2d']);
    root.classList.remove('veil-sky');
    setVeil(false);
  } finally {
    if (!dropped()) settle();
  }
}

// 3D → 2D page: the camera rises into the haze, the white closes in, and
// the page's content rises in. Between the 2D pages, a quick white fade.
async function enterPage(view) {
  if (busy) return;
  busy = true;
  setVeil(true);
  clearTimeout(hintTimer);
  root.classList.remove('show-pilot-hint');
  if (scene) {
    await scene.fly(CAMERA_HIGH, 900);
    scene.dispose(); // no loop, no GPU memory, no listeners
    scene = null;
    onAutopilot({ active: false, paused: false, holding: false, holdMs: 0 });
  } else {
    await wait(300);
  }
  saveMode(view);
  showPage(view, { focus: true });
  window.scrollTo(0, 0);
  setVeil(false);
  settle();
}

// --- Addresses -----------------------------------------------------------------
// Each page has its own address, so it can be linked to (from a CV, for
// example) and the browser's Back button moves between pages instead of
// leaving the site.
const HASHES = { '3d': '#3d', '2d': '#percurso', projects: '#projetos', contacts: '#contactos' };
const viewFromHash = () => Object.keys(HASHES).find((view) => HASHES[view] === location.hash);

function open(view) {
  if (busy) return void (queued = view);
  if (view === currentView) return;
  if (view === '3d') enter3D();
  else enterPage(view);
}

// A transition ended: open the page asked for while it was running, if any.
function settle() {
  busy = false;
  const next = queued;
  queued = null;
  if (next) open(next);
}

function navigate(view) {
  if (view === (queued ?? currentView)) return;
  history.pushState(null, '', HASHES[view]);
  open(view);
}

window.addEventListener('popstate', () => {
  if (root.classList.contains('intro-open')) return;
  const view = viewFromHash() ?? (canUse3D ? '3d' : '2d');
  open(view === '3d' && !canUse3D ? '2d' : view);
});

function showPage(view, { focus = false } = {}) {
  root.classList.remove('lang-swapped');
  if (view === 'contacts') renderContacts();
  else if (view === 'projects') renderProjects();
  else renderLogbook();
  root.classList.remove('has-3d', 'want-3d', 'card-open');
  root.classList.add('is-2d');
  root.classList.toggle('view-contacts', view === 'contacts');
  root.classList.toggle('view-projects', view === 'projects');
  updateMenu(view);
  const heading = { contacts: '#contacts-title', projects: '#projects-title' }[view] ?? '.site-header h1';
  if (focus) document.querySelector(heading).focus({ preventScroll: true });
}

// Language: everything visible is rewritten in place; the 3D world keeps
// sailing and the reader keeps their scroll position.
onLangChange(() => {
  updateLabels();
  chart?.translate();
  showRegion();
  pilotPlay.setAttribute('aria-label', t(pilotState.paused ? 'pilot.play' : 'pilot.pause'));
  if (root.classList.contains('has-3d')) {
    if (docked === PORT) renderAboutCard(card);
    else if (docked === PROJECTS) renderProjectsCard(card);
    else if (docked >= 0) renderCard(card, milestones[docked], docked);
    addNext(docked);
    addFold(docked);
    updateVoyage();
  } else if (root.classList.contains('view-contacts')) renderContacts();
  else if (root.classList.contains('view-projects')) renderProjects();
  else if (root.classList.contains('is-2d')) renderLogbook();
});
updateLabels();

// The switch itself: the visible text slips up and fades, the new language
// rises in. Only opacity and transform are animated (cheap on the GPU), on
// a handful of elements, and the whole thing takes about half a second.
let langBusy = false;

function langTargets() {
  const intro = document.querySelector('.intro-open #intro');
  if (intro) return [...intro.querySelectorAll('.intro-content > *')];
  if (root.classList.contains('has-3d')) return [...card.children, voyageText];
  const page = root.classList.contains('view-contacts')
    ? '.contacts'
    : root.classList.contains('view-projects')
      ? '.projects'
      : '.site-header, .logbook';
  return [...document.querySelectorAll(page)];
}

async function switchLang(next) {
  if (reducedMotion) return setLang(next);
  if (langBusy) return;
  langBusy = true;
  const quiet = [...document.querySelectorAll('.mode-menu .mode-btn, .sub-menu .mode-btn, .island-label > span')];
  const out = [
    ...langTargets().map((el) =>
      el.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-6px)' }], { duration: 170, easing: 'ease-in', fill: 'forwards' })
    ),
    ...quiet.map((el) => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 170, easing: 'ease-in', fill: 'forwards' }))
  ];
  await Promise.all(out.map((a) => a.finished.catch(() => {})));
  // The content is rewritten, not re-shown: no staggered entrance again.
  root.classList.add('lang-swapped');
  setLang(next);
  const ease = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
  for (const el of langTargets()) {
    el.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: ease });
  }
  for (const el of quiet) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: ease });
  out.forEach((a) => a.cancel());
  langBusy = false;
}

// Night mode: remembered on this device. In 3D the sky darkens over about a
// second; elsewhere the page cross-fades (one snapshot, cheap) where the
// browser supports it, and switches at once where it doesn't.
const themeButton = document.querySelector('[data-theme-toggle]');
const themeColor = document.querySelector('meta[name="theme-color"]');

function showTheme() {
  const night = root.classList.contains('night');
  themeButton.setAttribute('aria-pressed', String(night));
  themeColor?.setAttribute('content', night ? '#0b1220' : '#ffffff');
}
showTheme();

function toggleNight() {
  const night = !root.classList.contains('night');
  try {
    localStorage.setItem('theme', night ? 'night' : 'day');
  } catch {}
  const apply = () => {
    root.classList.toggle('night', night);
    showTheme();
  };
  if (scene) {
    apply();
    scene.setNight(night);
  } else if (document.startViewTransition && !reducedMotion) {
    document.startViewTransition(apply);
  } else {
    apply();
  }
}

document.addEventListener('click', (event) => {
  if (event.target.closest('[data-theme-toggle]')) return toggleNight();
  const lang = event.target.closest('[data-lang]');
  if (lang) {
    if (lang.getAttribute('aria-pressed') !== 'true') switchLang(lang.dataset.lang);
    return;
  }
  const button = event.target.closest('[data-mode]');
  if (button) navigate(button.dataset.mode);
});

// The welcome screen; the world loads behind it and makes its entrance
// when it closes.
// Choosing the 2D reading there shows it at once; the world that was
// loading behind is dropped as soon as it arrives (see enter3D).
const canUse3D = container && !navigator.connection?.saveData && supportsWebGL();
root.classList.toggle('can-3d', Boolean(canUse3D));

let introClosed;
const introDone = new Promise((resolve) => (introClosed = resolve));
const introShown = !root.classList.contains('intro-seen') && document.querySelector('#intro');
setupIntro({
  onClose: (choice) => {
    // (If the 3D world failed to load meanwhile, the 2D reading is what opens.)
    if (choice) history.replaceState(null, '', HASHES[currentView === '2d' ? '2d' : choice]);
    if (choice !== '2d') return wait(450).then(introClosed); // the greeting fades first
    entering++; // whatever is still loading stops when it arrives
    busy = false;
    introClosed();
    if (scene) {
      scene.dispose();
      scene = null;
    }
    // The 2D page is ready at once, under the fading welcome screen.
    saveMode('2d');
    showPage('2d', { focus: true });
    window.scrollTo(0, 0);
    root.classList.remove('veil-sky');
    setVeil(false);
  }
});

// Start right away: the page is covered (by the welcome screen or a white
// veil) until the world is ready, and returning visitors have it cached.

if (canUse3D && root.classList.contains('want-3d')) {
  setVeil(true);
  enter3D({ animate: false, after: introShown ? introDone : null });
} else {
  let saved = viewFromHash();
  try {
    saved ??= sessionStorage.getItem(MODE_KEY);
  } catch {}
  if (saved !== 'contacts' && saved !== 'projects') saved = '2d';
  saveMode(saved);
  showPage(saved);
  if (root.classList.contains('intro-seen')) history.replaceState(null, '', HASHES[saved]);
}
