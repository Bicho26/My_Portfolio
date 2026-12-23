import { milestones, categoryOf } from './data/milestones.js';
import { aboutItems, aboutPhoto, gradeList, logoTiles, linkList, tagList, widePicture } from './card.js';
import { profile } from './data/milestones.js';
import { projectHighlights } from './projects.js';
import { t, L } from './i18n.js';

// 2D reading mode, for someone in a hurry: who I am and my grades, then the
// projects, then every chapter from the newest (cybersecurity) to the oldest,
// and the rest about me at the end. Rendered when first needed, and again
// when the language changes.
export function renderLogbook() {
  const logbook = document.querySelector('#logbook');
  logbook.replaceChildren();

  // My portrait with my name and a one-line introduction, and my grades.
  const top = document.createElement('div');
  top.className = 'about';
  const intro = document.createElement('div');
  intro.className = 'about-intro';
  const line = document.createElement('p');
  line.innerHTML = '<strong></strong><span></span>';
  line.querySelector('strong').textContent = profile.name;
  line.querySelector('span').textContent = t('about.tagline');
  const portrait = aboutPhoto(window.innerWidth < 600 ? 88 : 104);
  if (portrait) intro.append(portrait);
  intro.append(line);
  top.append(intro, gradeList());

  // Languages, how I work and interests close the page.
  const more = document.createElement('section');
  more.className = 'about-more';
  const moreTitle = document.createElement('h2');
  moreTitle.className = 'section-title';
  moreTitle.textContent = t('port.title');
  const details = document.createElement('div');
  details.className = 'about';
  const items = document.createElement('dl');
  items.className = 'about-items';
  details.append(items);
  more.append(moreTitle, details);
  for (const { title, text } of aboutItems()) {
    const item = document.createElement('div');
    const term = document.createElement('dt');
    term.textContent = title;
    const detail = document.createElement('dd');
    detail.textContent = text;
    item.append(term, detail);
    items.append(item);
  }

  const journeyTitle = document.createElement('h2');
  journeyTitle.className = 'section-title';
  journeyTitle.textContent = t('logbook.chapters');
  const list = document.createElement('ol');
  list.className = 'entries';
  list.reversed = true;

  // Newest first; each keeps the number of its island in the 3D world.
  milestones.map((milestone, index) => [milestone, index]).reverse().forEach(([milestone, index], position) => {
    const entry = document.createElement('li');
    entry.className = 'entry';
    entry.style.setProperty('--i', position);
    entry.style.setProperty('--cat-color', categoryOf(milestone).color);

    const head = document.createElement('div');
    head.className = 'entry-head';
    const meta = document.createElement('p');
    meta.className = 'entry-meta';
    meta.innerHTML = '<span class="entry-number"></span><time></time><span class="entry-category"></span>';
    meta.querySelector('.entry-number').textContent = String(index + 1).padStart(2, '0');
    meta.querySelector('time').textContent = L(milestone.date);
    meta.querySelector('.entry-category').textContent = L(categoryOf(milestone).label);

    const title = document.createElement('h3');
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
    const photo = widePicture(milestone.photo, L(milestone.photoAlt), '(max-width: 760px) 90vw, 640px', 'entry-photo');
    if (photo) entry.append(photo);
    const tags = tagList(L(milestone.tags));
    if (tags) entry.append(tags);
    const links = linkList(milestone.links);
    if (links) entry.append(links);
    list.append(entry);
  });

  logbook.append(top, projectHighlights(), journeyTitle, list, more);
}
