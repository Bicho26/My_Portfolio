import { milestones, categoryOf } from './data/milestones.js';
import { aboutItems, logoTiles, linkList, tagList } from './card.js';
import { L } from './i18n.js';

// 2D reading mode: about me, then every milestone on one page, in order,
// like entries in a ship's logbook. Rendered when first needed, and again
// when the language changes.
export function renderLogbook() {
  const logbook = document.querySelector('#logbook');
  logbook.replaceChildren();

  // About me first.
  const extra = document.createElement('dl');
  extra.className = 'about';
  for (const { title, text } of aboutItems()) {
    const item = document.createElement('div');
    const term = document.createElement('dt');
    term.textContent = title;
    const detail = document.createElement('dd');
    detail.textContent = text;
    item.append(term, detail);
    extra.append(item);
  }

  const list = document.createElement('ol');
  list.className = 'entries';

  milestones.forEach((milestone, index) => {
    const entry = document.createElement('li');
    entry.className = 'entry';
    entry.style.setProperty('--i', index);
    entry.style.setProperty('--cat-color', categoryOf(milestone).color);

    const head = document.createElement('div');
    head.className = 'entry-head';
    const meta = document.createElement('p');
    meta.className = 'entry-meta';
    meta.innerHTML = '<span class="entry-number"></span><time></time><span class="entry-category"></span>';
    meta.querySelector('.entry-number').textContent = String(index + 1).padStart(2, '0');
    meta.querySelector('time').textContent = L(milestone.date);
    meta.querySelector('.entry-category').textContent = L(categoryOf(milestone).label);

    const title = document.createElement('h2');
    title.textContent = L(milestone.title);

    const organisation = document.createElement('p');
    organisation.className = 'entry-org';
    organisation.textContent = L(milestone.organisation);

    const description = document.createElement('p');
    description.className = 'entry-text';
    description.textContent = L(milestone.description);

    // Date, title and place on the left, logos beside them on the right.
    const text = document.createElement('div');
    text.className = 'head-text';
    text.append(meta, title, organisation);
    // Logos come first so that on phones they can float beside the text.
    const logos = logoTiles(milestone.logos);
    if (logos) head.append(logos);
    head.append(text);

    entry.append(head, description);
    const tags = tagList(L(milestone.tags));
    if (tags) entry.append(tags);
    const links = linkList(milestone.links);
    if (links) entry.append(links);
    list.append(entry);
  });

  logbook.append(extra, list);
}
