import { categoryOf, aboutItems } from './data/milestones.js';

// Fills the 3D mode's information card with one milestone.
export function renderCard(card, milestone, index) {
  card.className = 'card';
  card.style.setProperty('--cat-color', categoryOf(milestone).color);
  card.replaceChildren();

  const meta = document.createElement('p');
  meta.className = 'card-meta';
  meta.innerHTML = '<span class="card-number"></span><time></time><span class="badge"></span>';
  meta.querySelector('.card-number').textContent = String(index + 1).padStart(2, '0');
  meta.querySelector('time').textContent = milestone.date;
  meta.querySelector('.badge').textContent = categoryOf(milestone).label;

  const title = document.createElement('h2');
  title.textContent = milestone.title;

  const organisation = document.createElement('p');
  organisation.className = 'card-org';
  organisation.textContent = milestone.organisation;

  const description = document.createElement('p');
  description.textContent = milestone.summary ?? milestone.description;

  card.append(meta, title, organisation, description);

  const tagList = milestone.tags3d ?? milestone.tags;
  if (tagList?.length) {
    const tags = document.createElement('ul');
    tags.className = 'tags';
    for (const highlight of tagList) {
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

// The harbour's card in the 3D world: a short "about me".
export function renderAboutCard(card) {
  card.className = 'card card--about';
  card.style.setProperty('--cat-color', '#0b2545');
  card.replaceChildren();

  const meta = document.createElement('p');
  meta.className = 'card-meta';
  meta.innerHTML = '<span class="badge">Porto de partida</span>';

  const title = document.createElement('h2');
  title.textContent = 'Sobre mim.';

  const list = document.createElement('dl');
  list.className = 'card-about';
  for (const { title: term, text } of aboutItems()) {
    const dt = document.createElement('dt');
    dt.textContent = term;
    const dd = document.createElement('dd');
    dd.textContent = text;
    list.append(dt, dd);
  }

  card.append(meta, title, list);
}
