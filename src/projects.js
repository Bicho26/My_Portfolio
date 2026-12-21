import { projects } from './data/projects.js';
import { linkList, tagList } from './card.js';
import { t, L } from './i18n.js';

// Optional project picture: lazy, async-decoded, and with a fixed aspect
// ratio so nothing jumps while it loads.
function picture(project) {
  if (!project.image) return null;
  const frame = document.createElement('div');
  frame.className = 'project-image';
  const img = document.createElement('img');
  img.src = `${import.meta.env.BASE_URL}${project.image}`;
  img.alt = L(project.imageAlt) || '';
  img.width = 1200;
  img.height = 750;
  img.loading = 'lazy';
  img.decoding = 'async';
  frame.append(img);
  return frame;
}

function meta(project, className) {
  const line = document.createElement('p');
  line.className = className;
  line.innerHTML = '<time></time><span class="project-kind"></span>';
  line.querySelector('time').textContent = L(project.date);
  line.querySelector('.project-kind').textContent = L(project.kind);
  return line;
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
    const tags = tagList(L(project.tags));
    if (tags) body.append(tags);
    const links = linkList(project.links);
    if (links) body.append(links);

    const image = picture(project);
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
