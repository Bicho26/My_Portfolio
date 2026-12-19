import './style.css';
import { milestones } from './data/milestones.js';
import { createTimeline } from './timeline.js';
import { setupIntro } from './intro.js';

setupIntro();

// The 2D timeline loads first and always works on its own.
// The 3D world (Three.js) is loaded afterwards, in a separate file, so it
// never delays the content. Visitors can switch to a simpler 2D reading
// mode at any time; in 2D, Three.js is not loaded (or is shut down).
const root = document.documentElement;
const container = document.querySelector('#scene');
const MODE_KEY = 'view-mode';
let scene = null;
let switching = false;

const timeline = createTimeline({
  onChange: (_milestone, index) => scene?.setActive(index)
});

function savedMode() {
  try {
    return localStorage.getItem(MODE_KEY) === '2d' ? '2d' : '3d';
  } catch {
    return '3d';
  }
}

function saveMode(mode) {
  try {
    localStorage.setItem(MODE_KEY, mode);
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

function updateMenu(mode) {
  for (const button of document.querySelectorAll('[data-mode]')) {
    button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  }
}

async function enter3D() {
  if (scene || switching) return;
  switching = true;
  try {
    const { createScene } = await import('./scene.js');
    // Switch the layout first, so the scene can measure the free space.
    root.classList.add('has-3d');
    updateMenu('3d');
    scene = createScene(container, {
      milestones,
      focusArea,
      // Sailing close to a milestone's island opens its card.
      onSelect: (index) => timeline.select(index),
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches
    });
    scene.setActive(milestones.indexOf(timeline.current));
    // In 3D, WASD and the arrow keys steer the boat instead of the timeline.
    timeline.setArrowKeys(false);
    saveMode('3d');
  } catch (error) {
    console.error(error);
    root.classList.remove('has-3d', 'can-3d');
  } finally {
    switching = false;
  }
}

function enter2D() {
  // Shut the 3D world down completely: no loop, no GPU memory, no listeners.
  scene?.dispose();
  scene = null;
  root.classList.remove('has-3d');
  updateMenu('2d');
  timeline.setArrowKeys(true);
  saveMode('2d');
  document.querySelector('#milestone-card').focus({ preventScroll: true });
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-mode]');
  if (!button) return;
  if (button.dataset.mode === '2d') enter2D();
  else enter3D();
});

// Wait until the page has painted and the browser is idle.
const whenIdle = window.requestIdleCallback ?? ((callback) => setTimeout(callback, 200));
window.addEventListener('load', () =>
  whenIdle(
    () => {
      if (!container || navigator.connection?.saveData || !supportsWebGL()) return;
      root.classList.add('can-3d');
      if (savedMode() === '3d') enter3D();
    },
    { timeout: 1500 }
  )
);
