import { CHANNEL, COAST, ISLETS, TOWER, createStops } from './scene/layout.js';
import { categoryOf } from './data/milestones.js';
import { t } from './i18n.js';

// The chart: a small 2D map of the whole coast, drawn from the same data as the
// 3D world, with the boat on it. Each stop is a button that sails there.
// A plain SVG that never repaints: only the boat's arrow moves.
const VIEW = { x: -42, z: -69, w: 96, h: 94 };
const OPEN_KEY = 'chart-open';

// A soft curve through the points, as an SVG path.
function curve(points, closed) {
  const n = points.length,
    at = (i) => (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${points[0].join(' ')}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const p = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, ...c];
    d += `C${p.map((v) => v.toFixed(1)).join(' ')}`;
  }
  return closed ? d + 'Z' : d;
}

export function createChart(element, { milestones, name, onPick, onToggle }) {
  const root = document.documentElement;
  const stops = createStops(milestones);
  const circles = [...stops, ...ISLETS, TOWER].map((s) => `<circle cx="${s.x}" cy="${s.z}" r="${s.radius + 0.2}"/>`).join('');
  element.innerHTML = `
    <div class="chart-map">
      <svg viewBox="${VIEW.x} ${VIEW.z} ${VIEW.w} ${VIEW.h}" aria-hidden="true">
        <g class="chart-shelf"><path d="${curve(COAST, true)}"/>${circles}</g>
        <g class="chart-land"><path d="${curve(COAST, true)}"/>${circles}</g>
        <path class="chart-route" d="${curve(CHANNEL, false)}"/>
        <text x="21" y="-13">Algarve</text>
        <text x="21" y="-61.5" data-lisbon></text>
        <path class="chart-boat" d="M0 3.4 2.3 -2.6 0 -1.4 -2.3 -2.6Z"/>
      </svg>
    </div>
    <p class="chart-caption"></p>
    <ul class="chart-list"></ul>`;
  const map = element.querySelector('.chart-map');
  const boat = element.querySelector('.chart-boat');
  const caption = element.querySelector('.chart-caption');
  const list = element.querySelector('.chart-list');
  const toggles = document.querySelectorAll('[data-chart]');
  const state = { visited: new Set(), docked: -1, target: -1 };

  // In the order of the voyage, for the keyboard: harbour, chapters, shipyard.
  const order = [milestones.length, ...milestones.keys(), milestones.length + 1];
  // Each stop is on the map and, where there is no pointer to hover it with
  // (phones and tablets), also in a list of names below. CSS shows the list.
  const buttons = [];
  const rows = [];
  for (const i of order) {
    const stop = stops[i],
      button = document.createElement('button');
    button.type = 'button';
    button.className = 'chart-stop';
    button.dataset.stop = i;
    button.textContent = stop.port ? '⚓\uFE0E' : stop.yard ? '✦\uFE0E' : i + 1;
    button.style.left = `${((stop.x - VIEW.x) / VIEW.w) * 100}%`;
    button.style.top = `${((stop.z - VIEW.z) / VIEW.h) * 100}%`;
    const color = stop.port ? 'var(--port-color)' : stop.yard ? 'var(--cat-project)' : categoryOf(milestones[i]).color;
    button.style.setProperty('--cat-color', color);
    buttons[i] = button;
    map.append(button);

    const item = document.createElement('li'),
      row = document.createElement('button');
    row.type = 'button';
    row.className = 'chart-row';
    row.dataset.stop = i;
    row.style.setProperty('--cat-color', color);
    row.innerHTML = '<i aria-hidden="true"></i><span></span>';
    row.firstChild.textContent = button.textContent;
    rows[i] = row;
    item.append(row);
    list.append(item);
  }

  function describe(i = -1) {
    caption.textContent = i >= 0 ? name(i) : state.target >= 0 ? t('chart.sailing', name(state.target)) : t('chart.pick');
  }
  function translate() {
    buttons.forEach((button, i) => button.setAttribute('aria-label', name(i)));
    rows.forEach((row, i) => (row.lastChild.textContent = name(i)));
    element.querySelector('[data-lisbon]').textContent = t('region.lisbon');
    describe();
  }

  // Open from the start where there is room for it; a button elsewhere.
  const roomy = window.matchMedia('(min-width: 1100px) and (min-height: 640px)');
  function setOpen(open) {
    root.classList.toggle('chart-open', open);
    element.inert = !open;
    for (const el of toggles) el.setAttribute('aria-expanded', String(open));
  }
  let saved = null;
  try {
    saved = sessionStorage.getItem(OPEN_KEY);
  } catch {}
  // With the list in view, the keyboard and screen readers use it, not the map.
  function fit() {
    map.setAttribute('aria-hidden', String(!roomy.matches));
    for (const button of buttons) button.tabIndex = roomy.matches ? 0 : -1;
  }
  fit();
  setOpen(roomy.matches && saved !== '0');
  roomy.addEventListener('change', () => {
    fit();
    setOpen(roomy.matches);
  });

  element.addEventListener('click', (event) => {
    const button = event.target.closest('[data-stop]');
    if (!button) return;
    onPick(Number(button.dataset.stop));
    if (!roomy.matches) setOpen(false);
  });
  const hovered = (event) => event.target.closest?.('[data-stop]')?.dataset.stop;
  for (const type of ['pointerover', 'focusin']) element.addEventListener(type, (event) => describe(Number(hovered(event) ?? -1)));
  for (const type of ['pointerleave', 'focusout']) element.addEventListener(type, () => describe());
  translate();

  return {
    translate,
    toggle() {
      const open = !root.classList.contains('chart-open');
      setOpen(open);
      if (roomy.matches)
        try {
          sessionStorage.setItem(OPEN_KEY, open ? '1' : '0');
        } catch {}
      onToggle?.();
    },
    update(next) {
      Object.assign(state, next);
      for (const group of [buttons, rows])
        group.forEach((button, i) => {
          button.classList.toggle('is-visited', state.visited.has(i));
          button.classList.toggle('is-target', i === state.target);
          if (i === state.docked) button.setAttribute('aria-current', 'location');
          else button.removeAttribute('aria-current');
        });
      describe();
    },
    // The boat, a few times a second. (Its arrow points down the page at 0.)
    move(x, z, heading) {
      boat.setAttribute('transform', `translate(${x.toFixed(1)} ${z.toFixed(1)}) rotate(${((-heading * 180) / Math.PI).toFixed(0)})`);
    }
  };
}
