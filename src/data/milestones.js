// Portfolio content, in chronological order, in Portuguese and English.
//
// Each milestone has two texts:
// - `summary` and `tags3d`: short, for the card in the 3D world;
// - `description` and `tags`: longer, for the 2D logbook.
// Text fields are { pt, en }. `logos` are files in public/logos/.
// `short` is its name on the chart and on the button that sails there. Its
// place on the map, by `id`, is in src/scene/layout.js.
//
// TODO before publishing (marked below with "CONFIRMAR"):
// - exact role after the promotion at Taruga Benagil Tours.
export const milestones = [
  {
    id: 'secondary-school',
    short: { pt: 'Escola secundária', en: 'Secondary school' },
    date: { pt: '2023/24 – 2025/26', en: '2023/24 – 2025/26' },
    category: 'education',
    title: { pt: 'Ensino secundário. Concluído.', en: 'Secondary school. Done.' },
    organisation: {
      pt: 'Agrupamento de Escolas Poeta António Aleixo · Ciências e Tecnologias',
      en: 'Poeta António Aleixo School Group · Science and Technology'
    },
    summary: {
      pt: 'Três anos em Ciências e Tecnologias, de 2023/24 a 2025/26. Foi aqui que consolidei as bases de raciocínio lógico e resolução de problemas, cruzando o gosto pela tecnologia com o interesse por economia que me levou ao Técnico.',
      en: 'Three years in Science and Technology, from 2023/24 to 2025/26. This is where I built my foundations in logical reasoning and problem solving, bringing together a love of technology and an interest in economics that led me to Técnico.'
    },
    description: {
      pt: 'Concluí os três anos do Ensino Secundário na área de Ciências e Tecnologias (2023/24 – 2025/26), um percurso onde consolidei o raciocínio lógico e o gosto pela resolução prática de problemas. Foi nesta fase que o interesse pela tecnologia, pela inovação digital e também pela economia se transformou numa direção clara e estruturada para o ensino superior.',
      en: 'I completed three years of secondary school in Science and Technology (2023/24 – 2025/26), where I strengthened my logical reasoning and my taste for solving problems in practice. It was during this time that my interest in technology, digital innovation and economics turned into a clear, structured direction for higher education.'
    },
    tags: {
      pt: ['Ciências e Tecnologias', 'Raciocínio lógico', 'Ponto de partida'],
      en: ['Science and Technology', 'Logical reasoning', 'Starting point']
    },
    logos: [{ src: 'logos/aepaa.webp', name: 'Agrupamento de Escolas Poeta António Aleixo' }],
    links: [{ label: 'aepaa.pt', url: 'https://portal.aepaa.pt/wp2025/' }]
  },
  {
    id: 'repair-shop',
    short: { pt: 'Reparação Mobile', en: 'Reparação Mobile' },
    date: { pt: 'Verão 2024', en: 'Summer 2024' },
    category: 'experience',
    title: { pt: 'Da teoria ao hardware.', en: 'From theory to hardware.' },
    organisation: { pt: 'Reparação Mobile · Portimão', en: 'Reparação Mobile · Portimão' },
    summary: {
      pt: 'Uma primeira experiência prática com o lado físico da tecnologia: fiz diagnóstico, manutenção e reparação de telemóveis e computadores, bem como montagens à medida. O contacto direto com o cliente em loja ajudou-me a unir rigor técnico e aconselhamento claro.',
      en: 'My first hands-on experience with the physical side of technology: diagnosing, maintaining and repairing phones and computers, and building custom machines. Working directly with customers in the shop taught me to pair technical rigour with clear advice.'
    },
    description: {
      pt: 'Experiência prática em diagnóstico, manutenção e reparação de telemóveis e computadores, acompanhada de apoio em atendimento ao público e secretaria. Realizei aconselhamento personalizado e montagem de equipamentos à medida, procurando sempre identificar rapidamente a origem de cada problema e entregar soluções fiáveis que garantissem a máxima satisfação de quem nos procurava.',
      en: 'Hands-on experience diagnosing, maintaining and repairing phones and computers, alongside front-desk and office support. I gave tailored advice and built custom equipment, always aiming to find the root of each problem quickly and deliver reliable solutions that left every customer fully satisfied.'
    },
    tags: {
      pt: ['Diagnóstico & reparação', 'Montagem à medida', 'Apoio ao cliente'],
      en: ['Diagnosis & repair', 'Custom builds', 'Customer support']
    },
    logos: [{ src: 'logos/reparacao-mobile.webp', name: 'Reparação Mobile' }],
    links: [{ label: 'reparacaomobile.pt', url: 'https://www.reparacaomobile.pt/en/' }]
  },
  {
    id: 'taruga',
    short: { pt: 'Taruga Benagil', en: 'Taruga Benagil' },
    date: { pt: 'Verões 2025 – 2026', en: 'Summers 2025 – 2026' },
    category: 'experience',
    title: { pt: 'Promoção a bordo.', en: 'Promoted on board.' },
    organisation: { pt: 'Taruga Benagil Tours · Algarve', en: 'Taruga Benagil Tours · Algarve' },
    summary: {
      pt: 'Dois verões a trabalhar literalmente no mar, no Algarve. Comecei como guia de caiaque e fui promovido no segundo verão após obter a Carta de Marinheiro. Conduzir visitas às grutas em três línguas trouxe-me calma sob pressão, gestão de grupo e espírito de equipa num ritmo exigente.',
      en: 'Two summers working quite literally at sea, in the Algarve. I started as a kayak guide and was promoted in my second summer after earning my boating licence. Leading cave tours in three languages taught me to stay calm under pressure, manage groups and work as a team at a demanding pace.'
    },
    description: {
      // CONFIRMAR o cargo exato após a promoção ("fui promovido a …").
      pt: 'Uma experiência literal no mar que encaixa na perfeição neste diário de bordo. Iniciei funções no Algarve como guia de caiaque e, no segundo verão, fui promovido após obter a Carta de Marinheiro. Fui responsável por conduzir visitas às grutas e aconselhar clientes em português, inglês e espanhol, desenvolvendo resiliência, coordenação de grupo e capacidade de resposta em ambientes de ritmo acelerado.',
      en: "A job at sea, which fits this captain's log perfectly. I started in the Algarve as a kayak guide and, in my second summer, was promoted after earning my boating licence (Carta de Marinheiro). I led tours to the sea caves and advised customers in Portuguese, English and Spanish, building resilience, group coordination and quick thinking in a fast-paced environment."
    },
    tags3d: {
      pt: ['Carta de Marinheiro', 'PT · EN · ES'],
      en: ['Boating licence', 'PT · EN · ES']
    },
    tags: {
      pt: ['Carta de Marinheiro', 'PT · EN · ES', 'Liderança & equipa', 'Gestão sob pressão'],
      en: ['Boating licence', 'PT · EN · ES', 'Leadership & teamwork', 'Working under pressure']
    },
    logos: [{ src: 'logos/taruga.webp', name: 'Taruga Benagil Tours' }],
    links: [
      {
        label: 'Tripadvisor',
        url: 'https://www.tripadvisor.com/Attraction_Review-g12741809-d7590403-Reviews-Taruga_Benagil_Tours-Benagil_Lagoa_Faro_District_Algarve.html'
      }
    ]
  },
  {
    id: 'ist',
    short: { pt: 'Técnico', en: 'Técnico' },
    date: { pt: '2026 – presente', en: '2026 – present' },
    category: 'education',
    title: { pt: 'Engenharia Informática.', en: 'Computer Science and Engineering.' },
    organisation: { pt: 'Instituto Superior Técnico · Lisboa', en: 'Instituto Superior Técnico · Lisbon' },
    summary: {
      pt: 'Atualmente no 1.º ano de Engenharia Informática e de Computadores no IST, em Lisboa. Estou a aprender a pensar como engenheiro, uma linha de código de cada vez, combinando as bases académicas com desafios fora da sala de aula que me põem à prova.',
      en: "Currently in my first year of Computer Science and Engineering at IST, in Lisbon. I'm learning to think like an engineer, one line of code at a time, combining the academic foundations with challenges outside the classroom that put me to the test."
    },
    description: {
      pt: 'Atualmente no 1.º ano da Licenciatura em Engenharia Informática e de Computadores (LEIC) no Instituto Superior Técnico, em Lisboa. Estou a construir bases sólidas em programação, raciocínio algorítmico e pensamento estruturado, aproveitando ao mesmo tempo iniciativas extracurriculares, equipas estudantis e competições práticas para aplicar a tecnologia na resolução de problemas reais. Entrei com média de 18,2 valores, com 18,9 valores no Exame Nacional de Matemática A (1.ª fase, 2026) e 19,7 valores no Exame Nacional de Geometria Descritiva A (1.ª fase, 2025).',
      en: "Currently in my first year of the BSc in Computer Science and Engineering (LEIC) at Instituto Superior Técnico, in Lisbon. I'm building solid foundations in programming, algorithmic reasoning and structured thinking, while making the most of extracurricular initiatives, student teams and hands-on competitions to apply technology to real problems. I was admitted with an average of 18.2 out of 20, scoring 18.9 out of 20 in the National Mathematics Exam (first round, 2026) and 19.7 out of 20 in the National Descriptive Geometry Exam (first round, 2025)."
    },
    grades: true, // the 3D card shows src/data/grades.js
    tags3d: {
      pt: ['LEIC · 1.º ano'],
      en: ['LEIC · 1st year']
    },
    tags: {
      pt: ['LEIC · 1.º ano', 'Programação', 'Resolução de problemas'],
      en: ['LEIC · 1st year', 'Programming', 'Problem solving']
    },
    logos: [{ src: 'logos/ist.webp', name: 'Instituto Superior Técnico' }],
    links: [{ label: 'tecnico.ulisboa.pt', url: { pt: 'https://tecnico.ulisboa.pt/pt/', en: 'https://tecnico.ulisboa.pt/en/' } }]
  },
  {
    id: 'junctionx',
    short: { pt: 'JunctionX Lisbon', en: 'JunctionX Lisbon' },
    date: { pt: 'Outubro 2026', en: 'October 2026' },
    category: 'hackathon',
    title: { pt: 'Construir sob pressão.', en: 'Building under pressure.' },
    organisation: {
      pt: 'JunctionX Lisbon 26 · Equipa mdm tagus (IST)',
      en: 'JunctionX Lisbon 26 · Team mdm tagus (IST)'
    },
    summary: {
      pt: 'Em outubro de 2026, participei no hackathon JunctionX Lisbon 26 na equipa mdm tagus, com colegas do IST. Entre ideias rápidas, decisões sob pressão e código até ao fim, foi uma ótima experiência de colaboração e execução em tempo real. No fim, fui eu quem apresentou o nosso projeto, o QuantumTrace, ao júri.',
      en: 'In October 2026, I took part in the JunctionX Lisbon 26 hackathon with team mdm tagus, alongside fellow IST students. Between quick ideas, decisions under pressure and coding to the very end, it was a great experience in collaboration and real-time execution. At the end, I presented our project, QuantumTrace, to the jury.'
    },
    description: {
      pt: 'Em outubro de 2026, juntei-me a colegas do Instituto Superior Técnico para competir no hackathon JunctionX Lisbon 26 na equipa mdm tagus. Foi uma experiência intensa de transformação de ideias em protótipos num curto espaço de tempo, exigindo comunicação constante, gestão de prioridades sob pressão e capacidade de pôr em prática o lado mais criativo e pragmático da engenharia. Fui eu quem apresentou o projeto da equipa, o QuantumTrace, ao júri.',
      en: 'In October 2026, I teamed up with fellow students from Instituto Superior Técnico to compete in the JunctionX Lisbon 26 hackathon as team mdm tagus. It was an intense experience of turning ideas into prototypes in a short time, demanding constant communication, prioritising under pressure and putting the most creative and pragmatic side of engineering into practice. I was the one who presented the team’s project, QuantumTrace, to the jury.'
    },
    tags3d: { pt: ['Hackathon', 'mdm tagus'], en: ['Hackathon', 'mdm tagus'] },
    tags: {
      pt: ['Hackathon', 'mdm tagus', 'Equipa IST', 'Execução sob pressão'],
      en: ['Hackathon', 'mdm tagus', 'IST team', 'Delivering under pressure']
    },
    logos: [{ src: 'logos/junctionx.webp', name: 'JunctionX Lisbon' }],
    // A 16:10 picture for the 2D logbook, { small: 640 px, large: 1200 px }.
    photo: { small: 'photos/junctionx-640.webp', large: 'photos/junctionx-1200.webp' },
    photoAlt: {
      pt: 'Dezenas de participantes a programar ao ar livre no JunctionX Lisbon 26.',
      en: 'Dozens of participants coding outdoors at JunctionX Lisbon 26.'
    },
    links: [{ label: 'lisbon.hackjunction.com', url: 'https://lisbon.hackjunction.com/' }]
  },
  {
    id: 'stt-glacierctf',
    short: { pt: 'STT e GlacierCTF', en: 'STT and GlacierCTF' },
    date: { pt: 'Setembro 2026 – presente', en: 'September 2026 – present' },
    category: 'security',
    title: { pt: 'Primeiro CTF com a STT.', en: 'First CTF with STT.' },
    organisation: { pt: 'Security Team Técnico · GlacierCTF 26', en: 'Security Team Técnico · GlacierCTF 26' },
    summary: {
      pt: 'Em setembro de 2026, entrei na Security Team Técnico (STT), onde tenho reuniões semanais que funcionam como aulas de red teaming e segurança ofensiva. Em novembro, competi no meu primeiro Capture The Flag: o GlacierCTF 26. Espero que seja apenas o primeiro de muitos.',
      en: 'In September 2026, I joined Security Team Técnico (STT), where weekly meetings work as classes on red teaming and offensive security. In November, I competed in my first Capture The Flag: GlacierCTF 26. I hope it is only the first of many.'
    },
    description: {
      pt: 'Em setembro de 2026, juntei-me à STT (Security Team Técnico), um passo decisivo para entrar no universo prático da cibersegurança. Todas as semanas temos reuniões que funcionam como aulas sobre red teaming e segurança ofensiva, cada uma dedicada a um tema diferente, e aprendo lado a lado com colegas do Técnico. Em novembro de 2026, participei com a equipa no meu primeiro Capture The Flag, o GlacierCTF 26: uma estreia intensa marcada pela curiosidade, investigação, persistência e colaboração. Espero que seja apenas o primeiro de muitos.',
      en: 'In September 2026, I joined STT (Security Team Técnico), a decisive step into hands-on cybersecurity. Every week we hold meetings that work as classes on red teaming and offensive security, each on a different topic, and I learn side by side with fellow Técnico students. In November 2026, I competed with the team in my first Capture The Flag, GlacierCTF 26: an intense debut driven by curiosity, research, persistence and collaboration. I hope it is only the first of many.'
    },
    tags3d: { pt: ['Cibersegurança', 'GlacierCTF 26'], en: ['Cybersecurity', 'GlacierCTF 26'] },
    tags: {
      pt: ['Cibersegurança', 'Red teaming', 'Segurança ofensiva', 'GlacierCTF 26', 'Trabalho em equipa'],
      en: ['Cybersecurity', 'Red teaming', 'Offensive security', 'GlacierCTF 26', 'Teamwork']
    },
    logos: [
      { src: 'logos/stt.webp', name: 'Security Team Técnico' },
      { src: 'logos/glacierctf.webp', name: 'GlacierCTF' }
    ],
    links: [
      { label: 'Security Team Técnico', url: 'https://sectt.github.io/' },
      { label: 'GlacierCTF', url: 'https://glacierctf.com/' }
    ]
  }
];

// Category name and colour (used for labels, dots, flags and cards).
export const categories = {
  education: { label: { pt: 'Formação', en: 'Education' }, color: '#1f9d8b' },
  'academic-achievement': { label: { pt: 'Conquista académica', en: 'Academic achievement' }, color: '#b8860b' },
  experience: { label: { pt: 'Experiência', en: 'Experience' }, color: '#e3572b' },
  project: { label: { pt: 'Projeto', en: 'Project' }, color: '#3a5ccc' },
  hackathon: { label: { pt: 'Hackathon', en: 'Hackathon' }, color: '#d6336c' },
  security: { label: { pt: 'Cibersegurança', en: 'Cybersecurity' }, color: '#5b4bdb' },
  other: { label: { pt: 'Conquista', en: 'Achievement' }, color: '#8e4ec6' }
};

export const categoryOf = (milestone) =>
  categories[milestone.category] ?? { label: milestone.category, color: '#0071e3' };

// About me: shown at the top of the 2D logbook and in the harbour
// ("Porto de partida") in the 3D world.
//
// Age is calculated from `birthDate` (YYYY-MM-DD), so it stays correct every
// year. Leave it empty to hide the age.
export const profile = {
  birthDate: '', // CONFIRMAR, e.g. '2008-03-15'
  // A square portrait in public/photos/, in two sizes (the larger one for
  // sharp screens). WebP, a few KB each. Leave `photo` empty to hide it.
  photo: { small: 'photos/goncalo-192.webp', large: 'photos/goncalo-384.webp' },
  name: 'Gonçalo Bicho'
};

export function ageFrom(birthDate, today = new Date()) {
  if (!birthDate) return null;
  const birth = new Date(`${birthDate}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return null;
  const age = today.getFullYear() - birth.getFullYear();
  const beforeBirthday =
    today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate());
  return beforeBirthday ? age - 1 : age;
}

export const about = [
  {
    title: { pt: 'Idiomas', en: 'Languages' },
    text: {
      pt: 'Português (materno) · Inglês (avançado / proficiente) · Espanhol (fluente em contexto turístico).',
      en: 'Portuguese (native) · English (advanced / proficient) · Spanish (fluent in a tourism setting).'
    }
  },
  {
    title: { pt: 'Como trabalho', en: 'How I work' },
    text: {
      pt: 'Contacto próximo com o cliente, comunicação multilingue, trabalho em equipa e capacidade de manter o foco em ambientes sob pressão.',
      en: 'Close contact with customers, multilingual communication, teamwork and the ability to stay focused under pressure.'
    }
  },
  {
    title: { pt: 'Interesses', en: 'Interests' },
    text: {
      pt: 'Forte interesse por novas tecnologias, cibersegurança, inteligência artificial e criptografia. Acompanho também o mundo das criptomoedas e a economia.',
      en: 'A strong interest in new technologies, cybersecurity, artificial intelligence and cryptography. I also follow the world of cryptocurrencies and economics.'
    }
  }
];
