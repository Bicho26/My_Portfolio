import './style.css';
import { milestones } from './data/milestones.js';
import { createTimeline } from './timeline.js';
import { renderLogbook } from './logbook.js';
import { setupIntro } from './intro.js';

// Two ways to read the portfolio:
// - 3D (default): sail a boat between islands; one card at a time.
// - 2D: a plain logbook with every chapter on one page.
// The 3D world (Three.js) is a separate file. In 2D it is shut down
// completely, and if the visit starts in 2D it is never downloaded.
const root = document.documentElement;
const container = document.querySelector('#scene');
const MODE_KEY = 'view-mode';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const CAMERA_HIGH = 3.2; // camera altitude at the top of the transition

let scene = null;
let busy = false;

const timeline = createTimeline({
  onChange: (_milestone, index) => scene?.setActive(index)
});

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

// The part of the screen not covered by the interface; the boat is kept
// in the middle of it.
function focusArea() {
  const menu = document.querySelector('.mode-menu').getBoundingClientRect();
  const card = document.querySelector('#milestone-card').getBoundingClientRect();
  const bar = document.querySelector('.timeline').getBoundingClientRect();
  const cardIsSidePanel = card.left > window.innerWidth / 2;
  return {
    left: 0,
    right: cardIsSidePanel ? card.left : window.innerWidth,
    top: menu.bottom,
    bottom: cardIsSidePanel ? bar.top : Math.min(bar.top, card.top)
  };
}

function setVeil(visible) {
  root.classList.toggle('veil-on', visible);
}

// --- 2D → 3D: the page fades to white, the world appears high above the sea,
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
    root.classList.remove('want-3d', 'is-2d');
    scene = createScene(container, {
      milestones,
      focusArea,
      // Sailing close to a milestone's island opens its card.
      onSelect: (index) => timeline.select(index),
      reducedMotion,
      startAltitude: CAMERA_HIGH
    });
    scene.setActive(milestones.indexOf(timeline.current));
    // In 3D, WASD and the arrow keys steer the boat instead of the timeline.
    timeline.setArrowKeys(false);
    saveMode('3d');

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

// --- 3D → 2D: the camera rises into the haze, the white closes in, and the
// logbook writes itself in, entry by entry.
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
  root.classList.remove('has-3d', 'want-3d');
  root.classList.add('is-2d');
  timeline.setArrowKeys(true);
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
