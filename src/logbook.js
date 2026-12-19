import { milestones, categoryOf, about } from './data/milestones.js';

// 2D reading mode: every milestone on one page, in order, like entries in a
// ship's logbook. Rendered once, the first time it is needed.
let rendered = false;

export function renderLogbook() {
  if (rendered) return;
  rendered = true;
  const logbook = document.querySelector('#logbook');
  const list = document.createElement('ol');
  list.className = 'entries';

  milestones.forEach((milestone, index) => {
    const entry = document.createElement('li');
    entry.className = 'entry';
    entry.style.setProperty('--i', index);
    entry.style.setProperty('--cat-color', categoryOf(milestone).color);

    const meta = document.createElement('p');
    meta.className = 'entry-meta';
    meta.innerHTML = '<span class="entry-number"></span><time></time><span class="entry-category"></span>';
    meta.querySelector('.entry-number').textContent = String(index + 1).padStart(2, '0');
    meta.querySelector('time').textContent = milestone.date;
    meta.querySelector('.entry-category').textContent = categoryOf(milestone).label;

    const title = document.createElement('h2');
    title.textContent = milestone.title;

    const organisation = document.createElement('p');
    organisation.className = 'entry-org';
    organisation.textContent = milestone.organisation;

    const description = document.createElement('p');
    description.className = 'entry-text';
    description.textContent = milestone.description;

    entry.append(meta, title, organisation, description);

    if (milestone.tags?.length) {
      const tags = document.createElement('ul');
      tags.className = 'tags';
      for (const highlight of milestone.tags) {
        const tag = document.createElement('li');
        tag.textContent = highlight;
        tags.append(tag);
      }
      entry.append(tags);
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
      entry.append(links);
    }

    list.append(entry);
  });

  logbook.append(list);

  // A short closing block for those reading with time.
  const extra = document.createElement('dl');
  extra.className = 'about';
  extra.style.setProperty('--i', milestones.length);
  for (const { title, text } of about) {
    const item = document.createElement('div');
    const term = document.createElement('dt');
    term.textContent = title;
    const detail = document.createElement('dd');
    detail.textContent = text;
    item.append(term, detail);
    extra.append(item);
  }
  logbook.append(extra);
}
