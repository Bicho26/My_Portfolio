import { contacts } from './data/contacts.js';

// Portuguese / English. Interface strings live here; content (milestones,
// about, contacts) is written as { pt, en } in the data files.
// The first visit follows the browser's language; a choice made with the
// PT/EN buttons is remembered on this device.
const STORAGE_KEY = 'lang';
const listeners = new Set();
const cv = contacts.find((contact) => contact.id === 'cv');

export const strings = {
  pt: {
    'meta.title': 'Gonçalo Bicho · Engenharia Informática e Cibersegurança',
    'meta.description': 'Gonçalo Bicho, estudante de Engenharia Informática no Técnico com foco em cibersegurança. Projetos, percurso e CV, num mundo 3D para explorar de barco ou numa leitura rápida.',
    'intro.eyebrow': 'Engenharia Informática · Técnico · Cibersegurança',
    'intro.hello': 'Olá, sou o',
    'intro.cv': 'Descarregar CV (PDF)',
    'intro.lead':
      'Estou no 1.º ano de Engenharia Informática no Técnico e treino segurança ofensiva todas as semanas com a Security Team Técnico. Este ano estreei-me em CTFs no GlacierCTF 26 e, no JunctionX Lisbon 26, ajudei a construir uma ferramenta que encontra criptografia vulnerável a computadores quânticos.',
    'intro.choose': 'Como queres ver o portfolio',
    'intro.go3d': 'Explorar a viagem em 3D',
    'intro.go3dText': 'Navega do Algarve a Lisboa pelo meu percurso e projetos.',
    'intro.go2d': 'Leitura rápida em 2D',
    'intro.go2dText': 'Tudo numa página, direto ao assunto.',
    'intro.keys': 'Enter abre a viagem em 3D',
    'menu.pages': 'Páginas',
    'menu.language': 'Idioma',
    'menu.theme': 'Aparência',
    'theme.night': 'Modo noite',
    'menu.3d': 'Mundo 3D',
    'menu.3dShort': '3D',
    'menu.2d': 'Leitura 2D',
    'menu.2dShort': '2D',
    'menu.contacts': 'Contactos | CV',
    'menu.contactsShort': 'Contactos',
    'menu.reading': 'Leitura 2D',
    'menu.journey': 'Percurso',
    'menu.projects': 'Projetos',
    'logbook.eyebrow': 'Diário de bordo',
    'logbook.title': 'O meu percurso.',
    'logbook.lead': 'O essencial primeiro: projetos e cibersegurança. Depois, o resto do caminho.',
    'logbook.label': 'Capítulos',
    'logbook.chapters': 'Capítulos.',
    'contacts.eyebrow': 'Contactos | CV',
    'contacts.title': 'Vamos falar.',
    'contacts.lead': 'Estágios, projetos ou uma boa conversa sobre tecnologia. Escolhe o caminho mais curto.',
    'projects.eyebrow': 'Estaleiro',
    'projects.title': 'Projetos.',
    'projects.lead': 'O que construí, do primeiro esboço até à água. Cada um ensinou-me alguma coisa.',
    'projects.label': 'Estaleiro · Projetos',
    'projects.badge': 'Estaleiro',
    'projects.openAll': 'Ver todos os projetos',
    'projects.details': 'Ver os projetos em detalhe',
    'projects.enlarge': (caption) => `Abrir a captura em grande: ${caption}`,
    'projects.more': 'Há mais projetos em construção no estaleiro. Em breve, aqui.',
    'contacts.copy': 'Copiar',
    'contacts.copied': 'Copiado',
    'contacts.copyFailed': 'Não foi possível copiar',
    'voyage.found': (n, total) => `${n} de ${total} capítulos descobertos`,
    'voyage.foundShort': (n, total) => `${n}/${total} descobertos`,
    'voyage.keys': 'Navega com WASD ou as setas',
    'voyage.touch': 'Toca no mar',
    'voyage.done': 'Todos os capítulos descobertos. Boa viagem!',
    'port.label': 'Porto de partida · Sobre mim',
    'port.badge': 'Porto de partida',
    'port.title': 'Sobre mim.',
    'pilot.label': 'Piloto automático',
    'pilot.prev': 'Paragem anterior',
    'pilot.next': 'Paragem seguinte',
    'pilot.pause': 'Ficar nesta paragem',
    'pilot.play': 'Continuar viagem',
    'pilot.hint': 'Carrega aqui e o piloto automático leva-te a todas as paragens.',
    'chart.label': 'Mapa',
    'chart.close': 'Fechar o mapa',
    'chart.pick': 'Escolhe uma paragem',
    'chart.sailing': (name) => `A caminho: ${name}`,
    'card.fold': 'Recolher o cartão',
    'card.unfold': 'Abrir o cartão',
    'next.go': (name) => `Seguir para ${name}`,
    'next.start': 'Começar a viagem',
    'next.projects': 'Ver os projetos',
    'region.algarve': 'Algarve',
    'region.algarveText': 'Onde tudo começou',
    'region.cape': 'Cabo de São Vicente',
    'region.capeText': 'Rumo a norte',
    'region.lisbon': 'Lisboa',
    'region.lisbonText': 'Onde estou agora',
    'about.age': 'Idade',
    'about.tagline': 'Estudante de Engenharia Informática e de Computadores no Técnico, em Lisboa, com foco em cibersegurança.',
    'about.photo': (name) => `Fotografia de ${name}`,
    'about.ageValue': (n) => `${n} anos`,
    'logo.alt': (name) => `Logótipo: ${name}`
  },
  en: {
    'meta.title': 'Gonçalo Bicho · Computer Science and Cybersecurity',
    'meta.description': 'Gonçalo Bicho, Computer Science student at Técnico, Lisbon, focused on cybersecurity. Projects, journey and CV, in a 3D world to explore by boat or as a quick read.',
    'intro.eyebrow': 'Computer Science · Técnico · Cybersecurity',
    'intro.hello': "Hi, I'm",
    'intro.cv': 'Download CV (PDF)',
    'intro.lead':
      "I'm a first-year Computer Science and Engineering student at Técnico, and I train in offensive security every week with Security Team Técnico. This year I played my first CTF, GlacierCTF 26, and at JunctionX Lisbon 26 I helped build a tool that finds cryptography vulnerable to quantum computers.",
    'intro.choose': 'How would you like to see the portfolio',
    'intro.go3d': 'Explore the 3D voyage',
    'intro.go3dText': 'Sail from the Algarve to Lisbon through my journey and projects.',
    'intro.go2d': 'Quick 2D reading',
    'intro.go2dText': 'Everything on one page, straight to the point.',
    'intro.keys': 'Enter opens the 3D voyage',
    'menu.pages': 'Pages',
    'menu.language': 'Language',
    'menu.theme': 'Appearance',
    'theme.night': 'Night mode',
    'menu.3d': '3D World',
    'menu.3dShort': '3D',
    'menu.2d': '2D Reading',
    'menu.2dShort': '2D',
    'menu.contacts': 'Contact | CV',
    'menu.contactsShort': 'Contact',
    'menu.reading': '2D Reading',
    'menu.journey': 'Journey',
    'menu.projects': 'Projects',
    'logbook.eyebrow': "Captain's log",
    'logbook.title': 'My journey.',
    'logbook.lead': 'The essentials first: projects and cybersecurity. Then the rest of the way.',
    'logbook.label': 'Chapters',
    'logbook.chapters': 'Chapters.',
    'contacts.eyebrow': 'Contact | CV',
    'contacts.title': "Let's talk.",
    'contacts.lead': 'Internships, projects or a good conversation about technology. Pick the shortest route.',
    'projects.eyebrow': 'Shipyard',
    'projects.title': 'Projects.',
    'projects.lead': 'What I have built, from the first sketch to the water. Each one taught me something.',
    'projects.label': 'Shipyard · Projects',
    'projects.badge': 'Shipyard',
    'projects.openAll': 'See all projects',
    'projects.details': 'See the projects in detail',
    'projects.enlarge': (caption) => `Open the full-size capture: ${caption}`,
    'projects.more': 'More projects are being built in the shipyard. Coming soon.',
    'contacts.copy': 'Copy',
    'contacts.copied': 'Copied',
    'contacts.copyFailed': "Couldn't copy",
    'voyage.found': (n, total) => `${n} of ${total} chapters discovered`,
    'voyage.foundShort': (n, total) => `${n}/${total} discovered`,
    'voyage.keys': 'Sail with WASD or the arrow keys',
    'voyage.touch': 'Tap the sea',
    'voyage.done': 'Every chapter discovered. Fair winds!',
    'port.label': 'Home port · About me',
    'port.badge': 'Home port',
    'port.title': 'About me.',
    'pilot.label': 'Autopilot',
    'pilot.prev': 'Previous stop',
    'pilot.next': 'Next stop',
    'pilot.pause': 'Stay at this stop',
    'pilot.play': 'Resume voyage',
    'pilot.hint': 'Press here and the autopilot takes you to every stop.',
    'chart.label': 'Map',
    'chart.close': 'Close the map',
    'chart.pick': 'Choose a stop',
    'chart.sailing': (name) => `On the way: ${name}`,
    'card.fold': 'Fold the card',
    'card.unfold': 'Open the card',
    'next.go': (name) => `Sail to ${name}`,
    'next.start': 'Start the voyage',
    'next.projects': 'See the projects',
    'region.algarve': 'Algarve',
    'region.algarveText': 'Where it all began',
    'region.cape': 'Cape St. Vincent',
    'region.capeText': 'Heading north',
    'region.lisbon': 'Lisbon',
    'region.lisbonText': 'Where I am now',
    'about.age': 'Age',
    'about.tagline': 'Computer Science and Engineering student at Técnico, in Lisbon, focused on cybersecurity.',
    'about.photo': (name) => `Photo of ${name}`,
    'about.ageValue': (n) => `${n} years old`,
    'logo.alt': (name) => `Logo: ${name}`
  }
};

function initialLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'pt' || saved === 'en') return saved;
  } catch {}
  // First visit: Portuguese for anyone who reads it, English for the rest.
  const wanted = navigator.languages?.length ? navigator.languages : [navigator.language || 'pt'];
  return wanted.some((code) => /^pt\b/i.test(code)) ? 'pt' : 'en';
}

let lang = initialLang();

export const getLang = () => lang;

// Translate an interface key, calling it with `args` when it is a function.
export function t(key, ...args) {
  const value = strings[lang][key] ?? strings.pt[key] ?? key;
  return typeof value === 'function' ? value(...args) : value;
}

// Pick the current language from a content value: { pt, en } or a string.
export function L(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value[lang] ?? value.pt;
  return value;
}

// Fill every [data-i18n] element (text) and [data-i18n-aria] (aria-label).
export function applyStatic(root = document) {
  document.documentElement.lang = lang === 'en' ? 'en' : 'pt';
  document.title = t('meta.title');
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.description'));
  for (const el of root.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  for (const el of root.querySelectorAll('[data-i18n-aria]')) el.setAttribute('aria-label', t(el.dataset.i18nAria));
  // The CV link on the welcome screen follows the language too.
  for (const link of root.querySelectorAll('[data-cv]')) {
    link.hidden = !cv?.url;
    if (link.hidden) continue;
    link.href = import.meta.env.BASE_URL + L(cv.url);
    link.download = L(cv.download);
  }
  for (const button of document.querySelectorAll('[data-lang]')) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
  }
}

export function setLang(next) {
  if (next === lang || !strings[next]) return;
  lang = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {}
  applyStatic();
  listeners.forEach((listener) => listener(lang));
}

export const onLangChange = (listener) => listeners.add(listener);
