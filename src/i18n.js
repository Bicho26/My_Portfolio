// Portuguese / English. Interface strings live here; content (milestones,
// about, contacts) is written as { pt, en } in the data files.
// The first visit follows the browser's language; a choice made with the
// language button is remembered on this device.
const STORAGE_KEY = 'lang';
const listeners = new Set();

export const strings = {
  pt: {
    'meta.title': 'Gonçalo Bicho · Engenharia Informática e Cibersegurança',
    'meta.description': 'Gonçalo Bicho, estudante de Engenharia Informática no Técnico com foco em cibersegurança. Projetos, percurso e CV, num mundo 3D para explorar de barco ou numa leitura rápida.',
    'intro.eyebrow': 'Engenharia Informática · Técnico · Cibersegurança',
    'intro.hello': 'Olá, sou o',
    'intro.lead': 'Estudo no Técnico, treino segurança ofensiva com a Security Team Técnico e ajudei a construir uma ferramenta que encontra criptografia vulnerável a computadores quânticos.',
    'intro.go3d': 'Zarpar',
    'intro.go2d': 'Prefiro ler',
    'menu.pages': 'Páginas',
    'menu.3d': 'Viagem',
    'menu.2d': 'Resumo',
    'menu.contacts': 'Contacto | CV',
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
    'port.label': 'Porto de partida · Sobre mim',
    'port.badge': 'Porto de partida',
    'port.title': 'Sobre mim.',
    'helm.label': 'Paragens',
    'helm.start': 'Zarpar',
    'helm.next': 'Seguir para ',
    'helm.sailing': 'A caminho: ',
    'helm.end': 'Falar comigo',
    'helm.keys': 'Ou navega tu: WASD, setas ou o rato no mar',
    'helm.touch': 'Ou navega tu: carrega no mar',
    'menu.language': 'Idioma',
    'menu.theme': 'Aparência',
    'theme.night': 'Modo escuro',
    'card.fold': 'Recolher o cartão',
    'card.unfold': 'Abrir o cartão',
    'region.algarve': 'Algarve',
    'region.algarveText': 'Onde tudo começou',
    'region.cape': 'Cabo de São Vicente',
    'region.capeText': 'Rumo a norte',
    'region.alentejo': 'Alentejo',
    'region.alentejoText': 'Searas, sobreiros e aldeias brancas',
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
    'intro.lead': 'I study at Técnico, in Lisbon, train in offensive security with Security Team Técnico, and helped build a tool that finds cryptography vulnerable to quantum computers.',
    'intro.go3d': 'Set sail',
    'intro.go2d': "I'd rather read",
    'menu.pages': 'Pages',
    'menu.3d': 'Voyage',
    'menu.2d': 'Summary',
    'menu.contacts': 'Contact | CV',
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
    'port.label': 'Home port · About me',
    'port.badge': 'Home port',
    'port.title': 'About me.',
    'helm.label': 'Stops',
    'helm.start': 'Set sail',
    'helm.next': 'Sail to ',
    'helm.sailing': 'On the way: ',
    'helm.end': 'Get in touch',
    'helm.keys': 'Or steer yourself: WASD, arrows or the mouse on the sea',
    'helm.touch': 'Or steer yourself: press on the sea',
    'menu.language': 'Language',
    'menu.theme': 'Appearance',
    'theme.night': 'Dark mode',
    'card.fold': 'Fold the card',
    'card.unfold': 'Open the card',
    'region.algarve': 'Algarve',
    'region.algarveText': 'Where it all began',
    'region.cape': 'Cape St. Vincent',
    'region.capeText': 'Heading north',
    'region.alentejo': 'Alentejo',
    'region.alentejoText': 'Wheat fields, cork oaks and white villages',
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
