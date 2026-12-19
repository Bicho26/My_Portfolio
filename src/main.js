import './style.css';
import { milestones } from './data/milestones.js';
import { createTimeline } from './timeline.js';
import { setupIntro } from './intro.js';

setupIntro();

// The 2D timeline loads first and always works on its own.
// The 3D world (Three.js) is loaded afterwards, in a separate file, so it
// never delays the content. If 3D is unavailable, the page stays 2D.
let scene = null;

const timeline = createTimeline({
  onChange: (_milestone, index) => scene?.setActive(index)
});

// The part of the screen not covered by the interface; the boat is kept
// in the middle of it.
function focusArea() {
  const header = document.querySelector('.site-header').getBoundingClientRect();
  const card = document.querySelector('#milestone-card').getBoundingClientRect();
  const bar = document.querySelector('.timeline').getBoundingClientRect();
  const cardIsSidePanel = card.left > window.innerWidth / 2;
  return {
    left: 0,
    right: cardIsSidePanel ? card.left : window.innerWidth,
    top: header.bottom,
    bottom: cardIsSidePanel ? bar.top : Math.min(bar.top, card.top)
  };
}

async function loadScene() {
  const container = document.querySelector('#scene');
  if (!container || navigator.connection?.saveData) return;

  const { createScene, supportsWebGL } = await import('./scene.js');
  if (!supportsWebGL()) return;

  // Switch the layout first, so the scene can measure the free space.
  document.documentElement.classList.add('has-3d');
  scene = createScene(container, {
    milestones,
    focusArea,
    // Sailing close to a milestone's island opens its card.
    onSelect: (index) => timeline.select(index),
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches
  });
  scene.setActive(milestones.indexOf(timeline.current));
  // In 3D, WASD and the arrow keys steer the boat instead of the timeline.
  timeline.disableArrowKeys();
}

// Wait until the page has painted and the browser is idle.
const whenIdle = window.requestIdleCallback ?? ((callback) => setTimeout(callback, 200));
window.addEventListener('load', () =>
  whenIdle(
    () =>
      loadScene().catch((error) => {
        console.error(error);
        document.documentElement.classList.remove('has-3d');
      }),
    { timeout: 1500 }
  )
);
