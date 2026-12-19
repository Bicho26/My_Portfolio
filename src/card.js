import { categoryLabels } from './data/milestones.js';

// Fills the 3D mode's information card with one milestone.
export function renderCard(card, milestone, index) {
  card.className = `card card--${milestone.category}`;
  card.replaceChildren();

  const meta = document.createElement('p');
  meta.className = 'card-meta';
  meta.innerHTML = '<span class="card-number"></span><time></time><span class="badge"></span>';
  meta.querySelector('.card-number').textContent = String(index + 1).padStart(2, '0');
  meta.querySelector('time').textContent = milestone.date;
  meta.querySelector('.badge').textContent = categoryLabels[milestone.category] ?? milestone.category;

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
