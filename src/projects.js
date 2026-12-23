import { projects } from './data/projects.js';
import { linkList, tagList, widePicture } from './card.js';
import { t, L } from './i18n.js';


function meta(project, className) {
  const line = document.createElement('p');
  line.className = className;
  line.innerHTML = '<time></time><span class="project-kind"></span>';
  line.querySelector('time').textContent = L(project.date);
  line.querySelector('.project-kind').textContent = L(project.kind);
  return line;
}

// Captures of a project working, each with a caption. The picture links to
// its large file, so that small text can be read on a phone.
function gallery(captures = []) {
  if (!captures.length) return null;
  const list = document.createElement('ul');
  list.className = 'project-gallery';
  captures.forEach((capture, index) => {
    const caption = L(capture.caption);
    const item = document.createElement('li');
    const figure = document.createElement('figure');
    const link = document.createElement('a');
    link.href = import.meta.env.BASE_URL + capture.large;
    link.target = '_blank';
    link.rel = 'noopener';
    const sizes = index ? '(max-width: 600px) 86vw, 320px' : '(max-width: 760px) 86vw, 656px';
    link.append(widePicture(capture, t('projects.enlarge', caption), sizes, 'project-image'));
    const text = document.createElement('figcaption');
    text.textContent = caption;
    figure.append(link, text);
    item.append(figure);
    list.append(item);
  });
  return list;
}

// "Projetos" page (2D): one card per project, then a note that more are
// on the way. Rendered when first needed, and again when the language
// changes.
export function renderProjects() {
  const list = document.querySelector('#projects-list');
  list.replaceChildren();
  projects.forEach((project, index) => {
    const item = document.createElement('li');
    item.className = 'project';
    item.style.setProperty('--i', index);

    const body = document.createElement('div');
    body.className = 'project-body';
    const title = document.createElement('h2');
    title.textContent = L(project.title);
    const text = document.createElement('p');
    text.className = 'project-text';
    text.textContent = L(project.description ?? project.summary);
    body.append(meta(project, 'project-meta'), title, text);
    if (project.result) {
      const result = document.createElement('p');
      result.className = 'project-text project-result';
      result.textContent = L(project.result);
      body.append(result);
    }
    const captures = gallery(project.gallery);
    if (captures) body.append(captures);
    const tags = tagList(L(project.tags));
    if (tags) body.append(tags);
    const links = linkList(project.links);
    if (links) body.append(links);

    const image = widePicture(project.image, L(project.imageAlt), '(max-width: 760px) 100vw, 720px', 'project-image');
    if (image) item.append(image);
    item.append(body);
    list.append(item);
  });

  const more = document.createElement('li');
  more.className = 'project project--more';
  more.style.setProperty('--i', projects.length);
  more.innerHTML = '<p></p>';
  more.querySelector('p').textContent = t('projects.more');
  list.append(more);
}

// The projects in short, for the top of the 2D reading: picture, summary and
// links, then a button to the full page.
export function projectHighlights() {
  const section = document.createElement('section');
  section.className = 'highlights';
  const heading = document.createElement('h2');
  heading.className = 'section-title';
  heading.textContent = t('projects.title');
  const list = document.createElement('ul');
  for (const project of projects) {
    const item = document.createElement('li');
    const name = document.createElement('h3');
    name.textContent = L(project.title);
    const text = document.createElement('p');
    text.textContent = L(project.summary ?? project.description);
    const image = widePicture(project.image, L(project.imageAlt), '(max-width: 600px) 90vw, 350px', 'project-image');
    if (image) item.append(image);
    const body = document.createElement('div');
    body.className = 'highlight-body';
    body.append(meta(project, 'project-meta'), name, text);
    const links = linkList(project.links);
    if (links) body.append(links);
    item.append(body);
    list.append(item);
  }
  const all = document.createElement('button');
  all.type = 'button';
  all.className = 'card-action';
  all.dataset.mode = 'projects';
  all.textContent = t('projects.details');
  section.append(heading, list, all);
  return section;
}

// The shipyard island's card in the 3D world: every project in short, and
// a button to the full page.
export function renderProjectsCard(card) {
  card.className = 'card card--projects';
  card.style.setProperty('--cat-color', 'var(--cat-project)');
  card.replaceChildren();

  const head = document.createElement('p');
  head.className = 'card-meta';
  const badge = document.createElement('span');
  badge.className = 'badge';
  badge.textContent = t('projects.badge');
  head.append(badge);

  const title = document.createElement('h2');
  title.textContent = t('projects.title');

  const list = document.createElement('ul');
  list.className = 'card-projects';
  for (const project of projects) {
    const item = document.createElement('li');
    const name = document.createElement('h3');
    name.textContent = L(project.title);
    const summary = document.createElement('p');
    summary.textContent = L(project.summary ?? project.description);
    const image = widePicture(project.image, L(project.imageAlt), '(max-width: 800px) 92vw, 340px', 'card-project-image');
    if (image) item.append(image);
    item.append(meta(project, 'card-project-meta'), name, summary);
    const links = linkList(project.links);
    if (links) item.append(links);
    list.append(item);
  }

  const all = document.createElement('button');
  all.type = 'button';
  all.className = 'card-action';
  all.dataset.mode = 'projects';
  all.textContent = t('projects.openAll');

  card.append(head, title, list, all);
}
