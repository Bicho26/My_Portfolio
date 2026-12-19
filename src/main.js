import './style.css';
import { milestones } from './data/milestones.js';
import { renderCard } from './card.js';
import { renderLogbook } from './logbook.js';
import { setupIntro } from './intro.js';

// Two ways to read the portfolio:
// - 3D (default): sail a boat between islands. Each island has a floating
//   label; reaching it opens its card, sailing away closes it.
// - 2D: a plain logbook with every chapter on one page.
// The 3D world (Three.js) is a separate file. In 2D it is shut down
// completely, and if the visit starts in 2D it is never downloaded.
const root = document.documentElement;
const container = document.querySelector('#scene');
const card = document.querySelector('#milestone-card');
const MODE_KEY = 'view-mode';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const CAMERA_HIGH = 3.2; // camera altitude at the top of the transition

let scene = null;
let busy = false;
const visited = new Set();

// --- 3D interface: island labels and the voyage indicator -------------------
const labels = milestones.map((milestone, index) => {
  const label = document.createElement('span');
  label.className = `island-label island-label--${milestone.category} is-hidden`;
  label.innerHTML = '<b></b><span></span>';
  label.querySelector('b').textContent = String(index + 1).padStart(2, '0');
  label.querySelector('span').textContent = milestone.title;
  return label;
});
document.querySelector('.island-labels').append(...labels);

const dots = milestones.map((milestone) => {
  const dot = document.createElement('li');
  dot.className = `voyage-dot voyage-dot--${milestone.category}`;
  return dot;
});
document.querySelector('.voyage-dots').append(...dots);
const voyageText = document.querySelector('.voyage-text');
let hasMoved = false;

function updateVoyage(dockedIndex) {
  dots.forEach((dot, i) => {
    dot.classList.toggle('is-visited', visited.has(i));
    dot.classList.toggle('is-here', i === dockedIndex);
  });
  const found = `${visited.size} de ${milestones.length} capítulos descobertos`;
  voyageText.textContent =
    !hasMoved && reducedMotion === false && window.matchMedia('(hover: hover)').matches
      ? `${found} · Navega com WASD ou as setas`
      : !hasMoved
        ? `${found} · Toca no mar para navegar`
        : visited.size === milestones.length
          ? 'Todos os capítulos descobertos. Boa viagem!'
          : found;
}

function onDock(index) {
  if (index >= 0) {
    visited.add(index);
    renderCard(card, milestones[index], index);
  }
  root.classList.toggle('card-open', index >= 0);
  updateVoyage(index);
  scene?.refreshFocus();
}

window.addEventListener(
  'keydown',
  (event) => {
    if (/^(Key[WASD]|Arrow)/.test(event.code) && !hasMoved) {
      hasMoved = true;
      updateVoyage(-1);
    }
  },
  { passive: true }
);
container.addEventListener('pointerdown', () => {
  if (!hasMoved) {
    hasMoved = true;
    updateVoyage(-1);
  }
});

// The part of the screen not covered by the interface; the boat is kept
// in the middle of it.
function focusArea() {
  const menu = document.querySelector('.mode-menu').getBoundingClientRect();
  const voyage = document.querySelector('.voyage').getBoundingClientRect();
  const open = root.classList.contains('card-open');
  const box = card.getBoundingClientRect();
  const sidePanel = open && box.left > window.innerWidth / 2;
  return {
    left: 0,
    right: sidePanel ? box.left : window.innerWidth,
    top: menu.bottom,
    bottom: open && !sidePanel ? Math.min(voyage.top, box.top) : voyage.top
  };
}

// --- Modes -------------------------------------------------------------------
// The mode is remembered for this visit only: every new visit starts with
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

function updateMenu(mode) {
  for (const button of document.querySelectorAll('[data-mode]')) {
    button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  }
}

// 2D → 3D: the page fades to white, the world appears high above the sea,
// then the camera glides down to the boat as the white lifts.
async function enter3D({ animate = true } = {}) {
  if (scene || busy) return;
  busy = true;
  try {
    if (animate) {
      setVeil(true);
      await wait(450);
    }
    const { createScene } = await import('./scene.js');
    root.classList.add('has-3d');
    root.classList.remove('want-3d', 'is-2d', 'card-open');
    updateMenu('3d');
    window.scrollTo(0, 0);
    scene = createScene(container, {
      milestones,
      labels,
      focusArea,
      onDock,
      reducedMotion,
      startAltitude: CAMERA_HIGH
    });
    saveMode('3d');
    updateVoyage(-1);

    // Let the first frames render, then reveal and descend together.
    await wait(60);
    setVeil(false);
    await scene.fly(1, 1400);
  } catch (error) {
    console.error(error);
    show2D();
  } finally {
    busy = false;
  }
}

// 3D → 2D: the camera rises into the haze, the white closes in, and the
// logbook entries rise in one by one.
async function enter2D() {
  if (busy) return;
  busy = true;
  if (scene) {
    setVeil(true);
    await scene.fly(CAMERA_HIGH, 900);
    scene.dispose(); // no loop, no GPU memory, no listeners
    scene = null;
  }
  saveMode('2d');
  show2D({ focus: true });
  window.scrollTo(0, 0);
  setVeil(false);
  busy = false;
}

function show2D({ focus = false } = {}) {
  renderLogbook();
  root.classList.remove('has-3d', 'want-3d', 'card-open');
  root.classList.add('is-2d');
  updateMenu('2d');
  if (focus) document.querySelector('.site-header h1').focus({ preventScroll: true });
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-mode]');
  if (!button || button.getAttribute('aria-pressed') === 'true') return;
  if (button.dataset.mode === '2d') enter2D();
  else enter3D();
});

setupIntro();

// Start right away: the page is covered (by the welcome screen or a white
// veil) until the world is ready, and returning visitors have it cached.
const canUse3D = container && !navigator.connection?.saveData && supportsWebGL();
if (canUse3D) root.classList.add('can-3d');

if (canUse3D && root.classList.contains('want-3d')) {
  setVeil(true);
  enter3D({ animate: false });
} else {
  show2D();
}
