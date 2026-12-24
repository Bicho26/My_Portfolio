import { t } from './i18n.js';

// The helm: the only control of the 3D world. A dot for each stop, in the
// order of the voyage, and one button that always says what comes next.
//
// `order` lists the stops; `name(stop)` and `color(stop)` describe them;
// `onSail(stop)` sails there and `onEnd()` is what follows the last one.
export function createHelm(element, { order, name, color, onSail, onEnd }) {
  const dots = document.createElement('ol');
  dots.className = 'helm-stops';
  for (const stop of order) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.style.setProperty('--cat-color', color(stop));
    button.addEventListener('click', () => onSail(stop));
    item.append(button);
    dots.append(item);
  }
  const go = document.createElement('button');
  go.type = 'button';
  go.className = 'helm-go';
  go.innerHTML =
    '<span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" /></svg>';
  const hint = document.createElement('p');
  hint.className = 'helm-hint';
  element.replaceChildren(hint, dots, go);

  // `at` is the stop the boat is moored at (-1 at sea), `last` the latest one
  // and `target` the one it is sailing to (-1 when someone else steers).
  const state = { at: -1, last: order[0], target: -1, visited: new Set(), moved: false };
  const following = () => order[order.indexOf(state.last) + 1];

  go.addEventListener('click', () => {
    if (state.target >= 0) return;
    const next = following();
    if (next === undefined) onEnd();
    else onSail(next);
  });

  function show() {
    const { at, target, visited } = state,
      next = following(),
      sailing = target >= 0;
    [...dots.querySelectorAll('button')].forEach((button, i) => {
      const stop = order[i];
      button.setAttribute('aria-label', name(stop));
      button.title = name(stop);
      button.classList.toggle('is-visited', visited.has(stop));
      button.classList.toggle('is-target', stop === target);
      if (stop === at) button.setAttribute('aria-current', 'location');
      else button.removeAttribute('aria-current');
    });
    go.classList.toggle('is-sailing', sailing);
    go.setAttribute('aria-disabled', String(sailing));
    const starting = state.last === order[0] && at === order[0];
    const place = sailing ? target : starting ? undefined : next;
    // The words before the name are left out on phones (see .helm-go i).
    const lead = document.createElement('i');
    lead.textContent = sailing ? t('helm.sailing') : t('helm.next');
    const text = place === undefined ? [t(starting ? 'helm.start' : 'helm.end')] : [lead, name(place)];
    go.querySelector('span').replaceChildren(...text);
    hint.textContent = t(matchMedia('(hover: hover)').matches ? 'helm.keys' : 'helm.touch');
    hint.classList.toggle('is-hidden', state.moved);
  }

  return {
    update(change = {}) {
      Object.assign(state, change);
      if (change.at >= 0) {
        state.last = change.at;
        state.visited.add(change.at);
      }
      show();
    }
  };
}
