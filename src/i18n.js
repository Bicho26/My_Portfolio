// Portuguese / English. Interface strings live here; content (milestones,
// about, contacts) is written as { pt, en } in the data files.
// The choice is remembered on this device.
const STORAGE_KEY = 'lang';
const listeners = new Set();

export const strings = {
  pt: {
    'meta.title': 'O meu percurso · Portfolio',
    'meta.description': 'O meu percurso, contado como uma viagem. Um portfolio interativo para explorar ao leme de um barco.',
    'intro.eyebrow': 'Engenharia Informática · Técnico · Cibersegurança',
    'intro.hello': 'Olá, sou o Gonçalo.',
    'intro.hook': 'Gosto de perceber como as coisas funcionam, e onde falham.',
    'intro.lead':
      'Estou no 1.º ano de Engenharia Informática no Técnico e treino segurança ofensiva todas as semanas com a Security Team Técnico. Este ano estreei-me em CTFs no GlacierCTF 26 e, no JunctionX Lisbon 26, ajudei a construir uma ferramenta que encontra criptografia vulnerável a computadores quânticos.',
    'intro.s1': 'Mentalidade de atacante',
    'intro.s1text': 'Red teaming semanal na STT e o primeiro CTF já feito.',
    'intro.s2': 'Construir sob pressão',
    'intro.s2text': 'O QuantumTrace, do zero à demo, num hackathon.',
    'intro.s3': 'Calma ao leme',
    'intro.s3text': 'Guia no mar do Algarve, com Carta de Marinheiro e em três línguas.',
    'intro.choose': 'Como queres ver o portfolio',
    'intro.go3d': 'Explorar a viagem em 3D',
    'intro.go3dText': 'Navega de ilha em ilha pelo meu percurso e projetos.',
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
    'logbook.lead': 'Todos os capítulos, do primeiro ao mais recente. Para ler com calma.',
    'logbook.label': 'Capítulos',
    'contacts.eyebrow': 'Contactos | CV',
    'contacts.title': 'Vamos falar.',
    'contacts.lead': 'Estágios, projetos ou uma boa conversa sobre tecnologia. Escolhe o caminho mais curto.',
    'projects.eyebrow': 'Estaleiro',
    'projects.title': 'Projetos.',
    'projects.lead': 'O que construí, do primeiro esboço até à água. Cada um ensinou-me alguma coisa.',
    'projects.label': 'Estaleiro · Projetos',
    'projects.badge': 'Estaleiro',
    'projects.openAll': 'Ver todos os projetos',
    'projects.more': 'Há mais projetos em construção no estaleiro. Em breve, aqui.',
    'contacts.copy': 'Copiar',
    'contacts.copied': 'Copiado',
    'contacts.copyFailed': 'Não foi possível copiar',
    'voyage.found': (n, total) => `${n} de ${total} capítulos descobertos`,
    'voyage.foundShort': (n, total) => `${n}/${total} descobertos`,
    'voyage.keys': 'Navega com WASD ou as setas',
    'voyage.touch': 'Toca no mar para navegar',
    'voyage.done': 'Todos os capítulos descobertos. Boa viagem!',
    'port.label': 'Porto de partida · Sobre mim',
    'port.badge': 'Porto de partida',
    'port.title': 'Sobre mim.',
    'pilot.label': 'Piloto automático',
    'pilot.prev': 'Ilha anterior',
    'pilot.next': 'Ilha seguinte',
    'pilot.pause': 'Pausar nesta ilha',
    'pilot.play': 'Continuar viagem',
    'pilot.hint': 'Carrega aqui para navegar com o piloto automático.',
    'about.age': 'Idade',
    'about.tagline': 'Estudante de Engenharia Informática e de Computadores no Técnico, em Lisboa.',
    'about.photo': (name) => `Fotografia de ${name}`,
    'about.ageValue': (n) => `${n} anos`,
    'logo.alt': (name) => `Logótipo: ${name}`
  },
  en: {
    'meta.title': 'My journey · Portfolio',
    'meta.description': 'My journey, told as a voyage. An interactive portfolio to explore at the helm of a boat.',
    'intro.eyebrow': 'Computer Science · Técnico · Cybersecurity',
    'intro.hello': "Hi, I'm Gonçalo.",
    'intro.hook': 'I like to understand how things work, and where they break.',
    'intro.lead':
      "I'm a first-year Computer Science and Engineering student at Técnico, and I train in offensive security every week with Security Team Técnico. This year I played my first CTF, GlacierCTF 26, and at JunctionX Lisbon 26 I helped build a tool that finds cryptography vulnerable to quantum computers.",
    'intro.s1': "An attacker's mindset",
    'intro.s1text': 'Weekly red teaming at STT, and a first CTF under my belt.',
    'intro.s2': 'Building under pressure',
    'intro.s2text': 'QuantumTrace, from scratch to demo, at a hackathon.',
    'intro.s3': 'Calm at the helm',
    'intro.s3text': 'A guide at sea in the Algarve, with a boating licence and three languages.',
    'intro.choose': 'How would you like to see the portfolio',
    'intro.go3d': 'Explore the 3D voyage',
    'intro.go3dText': 'Sail from island to island through my journey and projects.',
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
    'logbook.lead': 'Every chapter, from the first to the latest. To read at your own pace.',
    'logbook.label': 'Chapters',
    'contacts.eyebrow': 'Contact | CV',
    'contacts.title': "Let's talk.",
    'contacts.lead': 'Internships, projects or a good conversation about technology. Pick the shortest route.',
    'projects.eyebrow': 'Shipyard',
    'projects.title': 'Projects.',
    'projects.lead': 'What I have built, from the first sketch to the water. Each one taught me something.',
    'projects.label': 'Shipyard · Projects',
    'projects.badge': 'Shipyard',
    'projects.openAll': 'See all projects',
    'projects.more': 'More projects are being built in the shipyard. Coming soon.',
    'contacts.copy': 'Copy',
    'contacts.copied': 'Copied',
    'contacts.copyFailed': "Couldn't copy",
    'voyage.found': (n, total) => `${n} of ${total} chapters discovered`,
    'voyage.foundShort': (n, total) => `${n}/${total} discovered`,
    'voyage.keys': 'Sail with WASD or the arrow keys',
    'voyage.touch': 'Tap the sea to sail',
    'voyage.done': 'Every chapter discovered. Fair winds!',
    'port.label': 'Home port · About me',
    'port.badge': 'Home port',
    'port.title': 'About me.',
    'pilot.label': 'Autopilot',
    'pilot.prev': 'Previous island',
    'pilot.next': 'Next island',
    'pilot.pause': 'Stay on this island',
    'pilot.play': 'Resume voyage',
    'pilot.hint': 'Press here to sail on autopilot.',
    'about.age': 'Age',
    'about.tagline': 'Computer Science and Engineering student at Técnico, in Lisbon.',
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
  return 'pt';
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
