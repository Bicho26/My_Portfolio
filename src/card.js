import { categoryOf, about, ageFrom, profile } from './data/milestones.js';
import { grades } from './data/grades.js';
import { t, L, getLang } from './i18n.js';

// About items in the current language, with the age first when known.
export function aboutItems() {
  const age = ageFrom(profile.birthDate);
  const items = about.map(({ title, text }) => ({ title: L(title), text: L(text) }));
  return age === null ? items : [{ title: t('about.age'), text: t('about.ageValue', age) }, ...items];
}

// My portrait, round, for "About me". `size` is its width on screen in
// pixels; the browser picks the file that is sharp enough.
export function aboutPhoto(size) {
  const { photo, name } = profile;
  if (!photo?.small) return null;
  const img = document.createElement('img');
  img.className = 'about-photo';
  img.src = `${import.meta.env.BASE_URL}${photo.small}`;
  if (photo.large) img.srcset = `${img.src} 192w, ${import.meta.env.BASE_URL}${photo.large} 384w`;
  img.sizes = `${size}px`;
  img.width = img.height = size;
  img.alt = t('about.photo', name);
  img.decoding = 'async';
  return img;
}

// A wide picture (16:10) in two sizes, { small, large }: the browser picks
// the one that fits, loads it only when it comes near the screen, and the
// frame keeps its shape while it loads, so nothing jumps.
export function widePicture(image, alt, sizes, className) {
  if (!image?.small) return null;
  const frame = document.createElement('div');
  frame.className = className;
  const img = document.createElement('img');
  const base = import.meta.env.BASE_URL;
  // Before `src`, or the browser may start the download straight away.
  img.loading = 'lazy';
  img.src = base + image.small;
  if (image.large) img.srcset = `${base}${image.small} 640w, ${base}${image.large} 1200w`;
  img.sizes = sizes;
  img.alt = alt || '';
  img.width = 1200;
  img.height = 750;
  img.decoding = 'async';
  frame.append(img);
  return frame;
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

// My grades, each drawn on its 0 to 20 scale so they read at a glance in any
// country, with a line explaining the scale and its sources.
export function gradeList({ short = false } = {}) {
  const block = document.createElement('div');
  block.className = 'grades';
  const list = document.createElement('dl');
  for (const { value, label, short: brief, note } of grades.items) {
    const item = document.createElement('div');
    item.className = 'grade';
    item.style.setProperty('--fill', value / grades.max);
    item.innerHTML = '<dt></dt><dd><b></b><span class="grade-max"></span><i class="grade-bar"></i></dd>';
    item.querySelector('dt').textContent = L(short ? brief : label);
    item.querySelector('b').textContent = value.toLocaleString(getLang());
    item.querySelector('.grade-max').textContent = `/${grades.max}`;
    if (note) {
      const extra = document.createElement('span');
      extra.className = 'grade-note';
      extra.textContent = L(note);
      item.querySelector('dt').append(extra);
    }
    list.append(item);
  }
  const scale = document.createElement('p');
  scale.className = 'grades-scale';
  scale.append(L(grades.scale));
  for (const { label, url } of grades.sources) {
    const source = document.createElement('a');
    source.href = url;
    source.target = '_blank';
    source.rel = 'noopener noreferrer';
    source.textContent = L(label);
    scale.append(' ', source);
  }
  block.append(list, scale);
  return block;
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

  card.append(head);
  if (milestone.grades) card.append(gradeList({ short: true })); // before the text, in plain sight
  card.append(description);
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

  // The portrait beside the heading.
  const head = document.createElement('div');
  head.className = 'card-about-head';
  const headText = document.createElement('div');
  headText.append(meta, title);
  const photo = aboutPhoto(64);
  if (photo) head.append(photo);
  head.append(headText);

  const list = document.createElement('dl');
  list.className = 'card-about';
  for (const { title: term, text } of aboutItems()) {
    const dt = document.createElement('dt');
    dt.textContent = term;
    const dd = document.createElement('dd');
    dd.textContent = text;
    list.append(dt, dd);
  }

  card.append(head, list);
}
