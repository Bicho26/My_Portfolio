// Portfolio content, in chronological order.
//
// Each milestone has two texts:
// - `summary` and `tags3d`: short, for the card in the 3D world;
// - `description` and `tags`: longer, for the 2D logbook.
// `progress` (0 to 1) places each milestone's island along the route.
//
// TODO before publishing (marked below with "CONFIRMAR"):
// - full name of the secondary school;
// - name and year of the computer/mobile repair shop;
// - exact role after the promotion at Taruga Benagil Tours.
export const milestones = [
  {
    id: 'secondary-school',
    date: '2023/24 – 2025/26',
    category: 'education',
    title: 'Ensino secundário. Concluído.',
    organisation: 'Escola Secundária · Ciências e Tecnologias', // CONFIRMAR: "Escola Secundária Poeta Ant…"
    summary:
      'Três anos em Ciências e Tecnologias, de 2023/24 a 2025/26. Foi aqui que consolidei as bases de raciocínio lógico e resolução de problemas, cruzando o gosto pela tecnologia com o interesse por economia que me levou ao Técnico.',
    description:
      'Concluí os três anos do Ensino Secundário na área de Ciências e Tecnologias (2023/24 – 2025/26), um percurso onde consolidei o raciocínio lógico e o gosto pela resolução prática de problemas. Foi nesta fase que o interesse pela tecnologia, pela inovação digital e também pela economia se transformou numa direção clara e estruturada para o ensino superior.',
    tags: ['Ciências e Tecnologias', 'Raciocínio lógico', 'Ponto de partida'],
    links: [],
    progress: 0
  },
  {
    id: 'repair-shop',
    date: 'Julho', // CONFIRMAR o ano (e a posição na linha do tempo)
    category: 'experience',
    title: 'Da teoria ao hardware.',
    organisation: 'Loja de informática e reparação mobile', // CONFIRMAR o nome completo da loja "…Mobile"
    summary:
      'Uma primeira experiência prática com o lado físico da tecnologia: fiz diagnóstico, manutenção e reparação de telemóveis e computadores, bem como montagens à medida. O contacto direto com o cliente em loja ajudou-me a unir rigor técnico e aconselhamento claro.',
    description:
      'Experiência prática em diagnóstico, manutenção e reparação de telemóveis e computadores, acompanhada de apoio em atendimento ao público e secretaria. Realizei aconselhamento personalizado e montagem de equipamentos à medida, procurando sempre identificar rapidamente a origem de cada problema e entregar soluções fiáveis que garantissem a máxima satisfação de quem nos procurava.',
    tags: ['Diagnóstico & reparação', 'Montagem à medida', 'Apoio ao cliente'],
    links: [],
    progress: 0.2
  },
  {
    id: 'taruga',
    date: 'Verões 2025 – 2026',
    category: 'experience',
    title: 'Promoção a bordo.',
    organisation: 'Taruga Benagil Tours · Algarve',
    summary:
      'Dois verões a trabalhar literalmente no mar, no Algarve. Comecei como guia de caiaque e fui promovido no segundo verão após obter a Carta de Marinheiro. Conduzir visitas às grutas em três línguas trouxe-me calma sob pressão, gestão de grupo e espírito de equipa num ritmo exigente.',
    description:
      // CONFIRMAR o cargo exato após a promoção ("fui promovido a …").
      'Uma experiência literal no mar que encaixa na perfeição neste diário de bordo. Iniciei funções no Algarve como guia de caiaque e, no segundo verão, fui promovido após obter a Carta de Marinheiro. Fui responsável por conduzir visitas às grutas e aconselhar clientes em português, inglês e espanhol, desenvolvendo resiliência, coordenação de grupo e capacidade de resposta em ambientes de ritmo acelerado.',
    tags3d: ['Carta de Marinheiro', 'PT · EN · ES'],
    tags: ['Carta de Marinheiro', 'PT · EN · ES', 'Liderança & equipa', 'Gestão sob pressão'],
    links: [],
    progress: 0.4
  },
  {
    id: 'ist',
    date: '2026 – presente',
    category: 'education',
    title: 'Engenharia Informática.',
    organisation: 'Instituto Superior Técnico · Lisboa',
    summary:
      'Atualmente no 1.º ano de Engenharia Informática e de Computadores no IST, em Lisboa. Estou a aprender a pensar como engenheiro, uma linha de código de cada vez, combinando as bases académicas com desafios fora da sala de aula que me põem à prova.',
    description:
      'Atualmente no 1.º ano da Licenciatura em Engenharia Informática e de Computadores (LEIC) no Instituto Superior Técnico, em Lisboa. Estou a construir bases sólidas em programação, raciocínio algorítmico e pensamento estruturado, aproveitando ao mesmo tempo iniciativas extracurriculares, equipas estudantis e competições práticas para aplicar a tecnologia na resolução de problemas reais.',
    tags3d: ['LEIC · 1.º ano', 'Engenharia & lógica'],
    tags: ['LEIC · 1.º ano', 'Resolução de problemas', 'Inovação digital'],
    links: [],
    progress: 0.6
  },
  {
    id: 'junctionx',
    date: 'Outubro 2026',
    category: 'hackathon',
    title: 'Construir sob pressão.',
    organisation: 'JunctionX Lisbon 26 · Equipa mdm tagus (IST)',
    summary:
      'Em outubro de 2026, participei no hackathon JunctionX Lisbon 26 na equipa mdm tagus, com colegas do IST. Entre ideias rápidas, decisões sob pressão e código até ao fim, foi uma ótima experiência de colaboração e execução em tempo real.',
    description:
      'Em outubro de 2026, juntei-me a colegas do Instituto Superior Técnico para competir no hackathon JunctionX Lisbon 26 na equipa mdm tagus. Foi uma experiência intensa de transformação de ideias em protótipos num curto espaço de tempo, exigindo comunicação constante, gestão de prioridades sob pressão e capacidade de pôr em prática o lado mais criativo e pragmático da engenharia.',
    tags3d: ['Hackathon', 'mdm tagus'],
    tags: ['Hackathon', 'mdm tagus', 'Equipa IST', 'Execução sob pressão'],
    links: [],
    progress: 0.8
  },
  {
    id: 'stt-glacierctf',
    date: 'Novembro 2026',
    category: 'security',
    title: 'Primeiro CTF com a STT.',
    organisation: 'Security Team Técnico · GlacierCTF 26',
    summary:
      'Entrei na Security Team Técnico (STT) e, em novembro de 2026, competi no meu primeiro Capture The Flag: o GlacierCTF 26. Uma estreia desafiante de investigação, persistência e trabalho em equipa no mundo da cibersegurança e, espero, apenas a primeira de muitas.',
    description:
      'Juntei-me à STT (Security Team Técnico), um passo decisivo para entrar no universo prático da cibersegurança e aprender lado a lado com colegas do Técnico. Em novembro de 2026, participei com a equipa no meu primeiro Capture The Flag, o GlacierCTF 26: uma estreia intensa marcada pela curiosidade, investigação, persistência e colaboração. Espero que seja apenas o primeiro de muitos.',
    tags3d: ['Cibersegurança', 'GlacierCTF 26'],
    tags: ['Cibersegurança', 'GlacierCTF 26', 'Trabalho em equipa'],
    links: [],
    progress: 1
  }
];

// Category name and colour (used for labels, dots, flags and cards).
export const categories = {
  education: { label: 'Formação', color: '#1f9d8b' },
  'academic-achievement': { label: 'Conquista académica', color: '#b8860b' },
  experience: { label: 'Experiência', color: '#e3572b' },
  project: { label: 'Projeto', color: '#3a5ccc' },
  hackathon: { label: 'Hackathon', color: '#d6336c' },
  security: { label: 'Cibersegurança', color: '#5b4bdb' },
  other: { label: 'Conquista', color: '#8e4ec6' }
};

export const categoryOf = (milestone) =>
  categories[milestone.category] ?? { label: milestone.category, color: '#0071e3' };

// About me: shown at the top of the 2D logbook and in the harbour
// ("Porto de partida") in the 3D world.
//
// Age is calculated from `birthDate` (YYYY-MM-DD), so it stays correct every
// year. Leave it empty to hide the age.
export const profile = {
  birthDate: '' // CONFIRMAR, e.g. '2008-03-15'
};

export function ageFrom(birthDate, today = new Date()) {
  if (!birthDate) return null;
  const birth = new Date(`${birthDate}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return null;
  let age = today.getFullYear() - birth.getFullYear();
  const beforeBirthday =
    today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate());
  return beforeBirthday ? age - 1 : age;
}

// The about items, with the age first when it is known.
export function aboutItems() {
  const age = ageFrom(profile.birthDate);
  return age === null ? about : [{ title: 'Idade', text: `${age} anos` }, ...about];
}

export const about = [
  {
    title: 'Idiomas',
    text: 'Português (materno) · Inglês (avançado / proficiente) · Espanhol (fluente em contexto turístico).'
  },
  {
    title: 'Como trabalho',
    text: 'Contacto próximo com o cliente, comunicação multilingue, trabalho em equipa e capacidade de manter o foco em ambientes sob pressão.'
  },
  {
    title: 'Além do código',
    text: 'Forte interesse em economia, análise de mercados financeiros e investimentos (ações, ETFs e criptomoedas).'
  }
];
