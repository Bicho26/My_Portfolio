import './style.css';

// The page is complete without this file. What it adds is the voyage: the
// scroll position becomes a place on the route, and the world draws it.
const root = document.documentElement;
const holder = document.querySelector('#world');
const scenes = [...document.querySelectorAll('.scene')];
const night = document.querySelector('.night');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let world = null;

// --- Scroll to route -------------------------------------------------------------
// Each scene holds still while its text is being read, and the sailing happens
// between one scene and the next.
let stops = [], // [scroll position, moment], in order
  nightTop = 0, nightEnd = 0, view = 0;
function measure() {
  view = innerHeight;
  const top = (el) => el.getBoundingClientRect().top + scrollY;
  stops = [];
  for (const scene of scenes) {
    const start = top(scene), room = Math.max(0, scene.offsetHeight - view), shot = Number(scene.dataset.shot);
    stops.push([start + room * 0.3, shot], [start + room * 0.72, shot]);
  }
  nightTop = top(night);
  nightEnd = nightTop + night.offsetHeight;
}
function momentAt(y) {
  // Behind the projects nothing is seen: the last leg is not sailed but skipped.
  const last = stops.at(-1)[1];
  if (y > nightEnd - view * 1.05) return last;
  if (y > nightTop - view) return last - 1;
  for (let i = 1; i < stops.length; i++) {
    const [y1, b] = stops[i], [y0, a] = stops[i - 1];
    if (y < y1) return y <= y0 ? a : a + ((b - a) * (y - y0)) / (y1 - y0);
  }
  return last;
}

let cutting = 0;
function follow() {
  const y = scrollY, middle = y + view / 2;
  for (const scene of scenes) {
    const box = scene.getBoundingClientRect(), p = (view / 2 - box.top) / box.height;
    scene.classList.toggle('is-on', p > 0.2 && p < (scene.classList.contains('scene--last') ? 2 : 0.8));
  }
  root.classList.toggle('in-night', middle > nightTop && middle < nightEnd);
  if (!world) return;
  const covered = y > nightTop && y + view < nightEnd;
  covered || document.hidden ? world.pause() : world.play();

  const t = calm ? Math.round(momentAt(y)) : momentAt(y);
  // A long way in one go (a link in the menu): cut to it, as in a film.
  if (Math.abs(t - world.at) > 2.4 && !cutting) {
    holder.classList.add('is-cut');
    cutting = setTimeout(() => {
      world.jump(momentAt(scrollY));
      holder.classList.remove('is-cut');
      cutting = 0;
    }, 220);
  } else if (!cutting) (covered ? world.jump : world.sail)(t);
}
// A turned phone changes the height of every scene: stay in the same one.
let width = innerWidth, place = null;
function remember() {
  const el = [...document.querySelectorAll('main > section')].findLast((s) => s.getBoundingClientRect().top <= 1);
  if (el) place = { el, part: -el.getBoundingClientRect().top / Math.max(1, el.offsetHeight - innerHeight) };
}
function resized() {
  if (innerWidth !== width && place) {
    width = innerWidth;
    const { el, part } = place;
    scrollTo({ top: el.getBoundingClientRect().top + scrollY + part * Math.max(1, el.offsetHeight - innerHeight), behavior: 'instant' });
  }
  measure();
  later();
}
let queued = false;
const later = () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    if (innerWidth === width) remember();
    follow();
  });
};
addEventListener('scroll', later, { passive: true });
addEventListener('resize', resized);
document.addEventListener('visibilitychange', later);
new ResizeObserver(() => (measure(), later())).observe(document.querySelector('main'));
measure();
remember();
follow();

// Addresses of the previous site, still out there.
const moved = { '#percurso': '#secundario', '#contactos': '#contacto' }[location.hash];
if (moved) location.replace(moved);

// --- Language: the other page opens at the same place ------------------------------
document.querySelector('.lang').addEventListener('click', (event) => {
  try {
    localStorage.lang = event.currentTarget.hreflang;
  } catch {}
  const here = [...document.querySelectorAll('main > section')].findLast((s) => s.getBoundingClientRect().top < view / 2);
  if (here && here.id !== 'inicio') event.currentTarget.hash = here.id;
});

// --- The dots of QuantumTrace fill in when they are seen ----------------------------
new IntersectionObserver(
  ([entry], observer) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-seen');
    observer.disconnect();
  },
  { threshold: 0.35 }
).observe(document.querySelector('.found'));

// --- The world ---------------------------------------------------------------------
// After the first paint, and only where it can run well. Until then, and
// otherwise, a still picture of the first scene stands in for it.
async function setSail() {
  if (navigator.connection?.saveData) return;
  try {
    const { createWorld } = await import('./world/index.js');
    world = await createWorld(holder, { calm });
    world.jump(momentAt(scrollY));
    root.classList.add('has-world');
    follow();
  } catch (error) {
    console.warn('The 3D world is not available here.', error);
    root.classList.add('no-world');
  }
}
if (document.readyState === 'complete') setSail();
else addEventListener('load', () => setTimeout(setSail), { once: true });
