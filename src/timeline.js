import { milestones, categoryLabels } from './data/milestones.js';

// Creates the timeline UI and returns a small API.
// `onChange(milestone, index)` is called every time the active milestone changes,
// so the 3D scene can follow along later (Phase 3).
export function createTimeline({ onChange } = {}) {
  const list = document.querySelector('#timeline-list');
  const card = document.querySelector('#milestone-card');
  const prevBtn = document.querySelector('#prev-btn');
  const nextBtn = document.querySelector('#next-btn');
  const position = document.querySelector('#position');

  let current = 0;
  let arrowKeys = true; // turned off when the 3D boat uses the arrow keys

  const stops = milestones.map((milestone, index) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `stop stop--${milestone.category}`;
    button.innerHTML = `<span class="stop-dot" aria-hidden="true"></span><span class="stop-date"></span>`;
    button.querySelector('.stop-date').textContent = milestone.date;
    button.setAttribute('aria-label', `${milestone.date}: ${milestone.title}`);
    button.addEventListener('click', () => select(index));
    item.append(button);
    list.append(item);
    return button;
  });

  function renderCard(milestone) {
    card.className = `card card--${milestone.category}`;
    card.replaceChildren();

    const meta = document.createElement('p');
    meta.className = 'card-meta';
    meta.innerHTML = `<span class="badge"></span><time></time>`;
    meta.querySelector('.badge').textContent = categoryLabels[milestone.category] ?? milestone.category;
    meta.querySelector('time').textContent = milestone.date;

    const title = document.createElement('h2');
    title.textContent = milestone.title;

    const organisation = document.createElement('p');
    organisation.className = 'card-org';
    organisation.textContent = milestone.organisation;

    const description = document.createElement('p');
    description.textContent = milestone.description;

    card.append(meta, title, organisation, description);

    if (milestone.highlights?.length) {
      const tags = document.createElement('ul');
      tags.className = 'tags';
      for (const highlight of milestone.highlights) {
        const tag = document.createElement('li');
        tag.textContent = highlight;
        tags.append(tag);
      }
      card.append(tags);
    }

    if (milestone.links?.length) {
      const links = document.createElement('ul');
      links.className = 'links';
      for (const { label, url } of milestone.links) {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = url;
        a.textContent = label;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        li.append(a);
        links.append(li);
      }
      card.append(links);
    }
  }

  function select(index) {
    current = Math.max(0, Math.min(milestones.length - 1, index));
    const milestone = milestones[current];

    stops.forEach((stop, i) => {
      stop.classList.toggle('is-active', i === current);
      if (i === current) stop.setAttribute('aria-current', 'step');
      else stop.removeAttribute('aria-current');
    });
    stops[current].scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });

    renderCard(milestone);
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === milestones.length - 1;
    position.textContent = `${current + 1} de ${milestones.length}`;

    onChange?.(milestone, current);
  }

  prevBtn.addEventListener('click', () => select(current - 1));
  nextBtn.addEventListener('click', () => select(current + 1));

  document.addEventListener('keydown', (event) => {
    if (!arrowKeys || event.target.closest('input, textarea, select')) return;
    if (event.key === 'ArrowRight') select(current + 1);
    if (event.key === 'ArrowLeft') select(current - 1);
  });

  select(0);

  return {
    select,
    next: () => select(current + 1),
    previous: () => select(current - 1),
    setArrowKeys(enabled) {
      arrowKeys = enabled;
    },
    get current() {
      return milestones[current];
    }
  };
}
