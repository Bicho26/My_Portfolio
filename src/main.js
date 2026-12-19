import './style.css';
import { createTimeline } from './timeline.js';

// The 2D timeline loads first and always works on its own.
// The 3D scene (Three.js) is loaded afterwards, in a separate file, so it
// never delays the content. If 3D is unavailable, the page stays 2D.
let scene = null;

const timeline = createTimeline({
  onChange: (milestone) => scene?.moveTo(milestone.progress)
});

async function loadScene() {
  const container = document.querySelector('#scene');
  const saveData = navigator.connection?.saveData;
  if (!container || saveData) return;

  const { createScene, supportsWebGL } = await import('./scene.js');
  if (!supportsWebGL()) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  scene = createScene(container, { reducedMotion });
  scene.moveTo(timeline.current.progress);
  document.documentElement.classList.add('has-3d');
}

// Wait until the page has painted and the browser is idle.
const whenIdle = window.requestIdleCallback ?? ((callback) => setTimeout(callback, 200));
window.addEventListener('load', () => whenIdle(() => loadScene().catch(console.error), { timeout: 1500 }));
