import { categoryOf, about, ageFrom, profile } from './data/milestones.js';
import { t, L } from './i18n.js';

// About items in the current language, with the age first when known.
export function aboutItems() {
  const age = ageFrom(profile.birthDate);
  const items = about.map(({ title, text }) => ({ title: L(title), text: L(text) }));
  return age === null ? items : [{ title: t('about.age'), text: t('about.ageValue', age) }, ...items];
}

// Small logo tiles. Images are tiny WebP files, lazy and async-decoded.
export function logoTiles(logos = []) {
  if (!logos.length) return null;
  const tiles = document.createElement('div');
  tiles.className = 'logos';
  for (const { src, name } of logos) {
    const tile = document.createElement('span');
    tile.className = 'logo-tile';
    const img = document.createElement('img');
    img.src = `${import.meta.env.BASE_URL}${src}`;
    img.alt = t('logo.alt', name);
    img.loading = 'lazy';
    img.decoding = 'async';
    tile.append(img);
    tiles.append(tile);
  }
  return tiles;
}

export function linkList(links = []) {
  if (!links.length) return null;
  const list = document.createElement('ul');
  list.className = 'links';
  for (const { label, url } of links) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = L(url);
    a.textContent = L(label);
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    li.append(a);
    list.append(li);
  }
  return list;
}

export function tagList(tags = []) {
  if (!tags.length) return null;
  const list = document.createElement('ul');
  list.className = 'tags';
  for (const tag of tags) {
    const li = document.createElement('li');
    li.textContent = tag;
    list.append(li);
  }
  return list;
}

// Fills the 3D mode's information card with one milestone.
export function renderCard(card, milestone, index) {
  card.className = 'card';
  card.style.setProperty('--cat-color', categoryOf(milestone).color);
  card.replaceChildren();

  const head = document.createElement('div');
  head.className = 'card-head';

  const meta = document.createElement('p');
  meta.className = 'card-meta';
  meta.innerHTML = '<span class="card-number"></span><time></time><span class="badge"></span>';
  meta.querySelector('.card-number').textContent = String(index + 1).padStart(2, '0');
  meta.querySelector('time').textContent = L(milestone.date);
  meta.querySelector('.badge').textContent = L(categoryOf(milestone).label);

  const title = document.createElement('h2');
  title.textContent = L(milestone.title);

  const organisation = document.createElement('p');
  organisation.className = 'card-org';
  organisation.textContent = L(milestone.organisation);

  const description = document.createElement('p');
  description.textContent = L(milestone.summary ?? milestone.description);

  // Date, title and place on the left, logos beside them on the right.
  const text = document.createElement('div');
  text.className = 'head-text';
  text.append(meta, title, organisation);
  // Logos come first so that on phones they can float beside the text.
  const logos = logoTiles(milestone.logos);
  if (logos) head.append(logos);
  head.append(text);

  card.append(head, description);
  const tags = tagList(L(milestone.tags3d ?? milestone.tags));
  if (tags) card.append(tags);
  const links = linkList(milestone.links);
  if (links) card.append(links);
}

// The harbour's card in the 3D world: a short "about me".
export function renderAboutCard(card) {
  card.className = 'card card--about';
  card.style.setProperty('--cat-color', 'var(--port-color)');
  card.replaceChildren();

  const meta = document.createElement('p');
  meta.className = 'card-meta';
  const badge = document.createElement('span');
  badge.className = 'badge';
  badge.textContent = t('port.badge');
  meta.append(badge);

  const title = document.createElement('h2');
  title.textContent = t('port.title');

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
