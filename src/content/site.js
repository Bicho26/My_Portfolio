// Everything the page says, in Portuguese and English. Each text is [pt, en].
//
// The journey is in the order of the voyage. `shot` is the id of the scene in
// src/world/route.js that is behind it.
export const profile = {
  name: 'Gonçalo Bicho',
  title: ['Gonçalo Bicho · Engenharia Informática e Cibersegurança', 'Gonçalo Bicho · Computer Science and Cybersecurity'],
  description: [
    'Gonçalo Bicho, estudante de Engenharia Informática no Técnico com foco em cibersegurança. O percurso e os projetos, numa viagem de barco do Algarve a Lisboa.',
    'Gonçalo Bicho, Computer Science student at Técnico, Lisbon, focused on cybersecurity. The journey and the projects, on a voyage from the Algarve to Lisbon.'
  ],
  lead: [
    'Estudo Engenharia Informática no Técnico e treino cibersegurança todas as semanas. Desce a página: o barco leva-te do Algarve a Lisboa, pelo caminho que fiz.',
    'I study Computer Science at Técnico, in Lisbon, and train in cybersecurity every week. Scroll down: the boat takes you from the Algarve to Lisbon, the way I came.'
  ],
  photo: { small: 'photos/goncalo-192.webp', large: 'photos/goncalo-384.webp' },
  photoAlt: ['Fotografia do Gonçalo', 'Photo of Gonçalo'],
  cv: [
    { file: 'cv.pdf', name: 'Goncalo-Bicho-CV.pdf' },
    { file: 'cv-en.pdf', name: 'Goncalo-Bicho-CV-EN.pdf' }
  ]
};

export const journey = [
  {
    shot: 'secundario',
    when: ['2023 a 2026 · Portimão', '2023 to 2026 · Portimão'],
    title: ['O ponto de partida.', 'Where it starts.'],
    text: [
      'Fiz o secundário em Ciências e Tecnologias, no Agrupamento Poeta António Aleixo. Foi aqui que o gosto por resolver problemas se tornou uma direção.',
      'Secondary school in Science and Technology, at Poeta António Aleixo. This is where a taste for solving problems became a direction.'
    ],
    logos: [['aepaa', 'Agrupamento de Escolas Poeta António Aleixo', 'https://portal.aepaa.pt/wp2025/']]
  },
  {
    shot: 'reparacao',
    when: ['Verão de 2024 · Portimão', 'Summer 2024 · Portimão'],
    title: ['Da teoria ao hardware.', 'From theory to hardware.'],
    text: [
      'Na Reparação Mobile diagnostiquei e reparei telemóveis e computadores, montei equipamentos à medida e aprendi a explicar tudo isso a quem estava do outro lado do balcão.',
      'At Reparação Mobile I diagnosed and repaired phones and computers, built custom machines, and learned to explain it all to the person across the counter.'
    ],
    logos: [['reparacao-mobile', 'Reparação Mobile', 'https://www.reparacaomobile.pt/en/']]
  },
  {
    shot: 'benagil',
    when: ['Verões de 2025 e 2026 · Benagil', 'Summers of 2025 and 2026 · Benagil'],
    title: ['Dois verões no mar.', 'Two summers at sea.'],
    text: [
      'Comecei como guia de caiaque na Taruga Benagil Tours. Tirei a Carta de Marinheiro, fui promovido, e passei a levar grupos às grutas em três línguas, a um ritmo que ensina a manter a calma.',
      'I started as a kayak guide at Taruga Benagil Tours. I earned my boating licence, was promoted, and went on to lead cave tours in three languages, at a pace that teaches you to stay calm.'
    ],
    logos: [['taruga', 'Taruga Benagil Tours', 'https://www.tripadvisor.com/Attraction_Review-g12741809-d7590403-Reviews-Taruga_Benagil_Tours-Benagil_Lagoa_Faro_District_Algarve.html']]
  },
  { shot: 'cabo', brief: true, title: ['Setembro de 2026. Rumo a norte.', 'September 2026. Heading north.'] },
  { shot: 'ponte', brief: true, title: ['Lisboa.', 'Lisbon.'] },
  {
    shot: 'tecnico',
    when: ['Desde setembro de 2026 · Lisboa', 'Since September 2026 · Lisbon'],
    title: ['Engenharia Informática, no Técnico.', 'Computer Science, at Técnico.'],
    text: [
      'Estou no 1.º ano da licenciatura, a construir bases em programação e raciocínio algorítmico.',
      'I am in the first year of the degree, building foundations in programming and algorithmic thinking.'
    ],
    // Portugal grades from 0 to 20. The comparisons come from the official
    // distributions of the first round: 2,521 of 36,812 Maths exams in 2026 scored
    // 18 or more, and 472 of 8,128 Descriptive Geometry exams in 2025 scored 19 or more.
    grades: [
      ['18,2', '18.2', ['média de entrada', 'admission average']],
      ['18,9', '18.9', ['exame de Matemática A, top 7% do país', 'national Maths exam, top 7% in the country'], 'https://eduqa.pt/wp-content/uploads/2026/07/enes_hmlg2026_F1_distrib.pdf'],
      ['19,7', '19.7', ['exame de Geometria Descritiva, top 6% do país', 'national Descriptive Geometry exam, top 6% in the country'], 'https://portugal.gov.pt/api/media/edge/Project/Portal-do-Governo/Portal-do-Governo/gc25/Files/Noticias/exames-nacionais-do-ensino-secundario-2025-resultados-da-1-fase/exames_nacionais_do_ensino_secundario_2025_-_distribuicoes_de_classificacoes_das_provas_escritas.pdf']
    ],
    scale: ['Notas de 0 a 20.', 'Grades run from 0 to 20; 10 is a pass.'],
    logos: [['ist', 'Instituto Superior Técnico', 'https://tecnico.ulisboa.pt/']]
  },
  {
    shot: 'junctionx',
    when: ['Outubro de 2026 · JunctionX Lisbon', 'October 2026 · JunctionX Lisbon'],
    title: ['Uma ideia, uma equipa, um júri.', 'One idea, one team, one jury.'],
    text: [
      'Com a equipa mdm tagus construí o QuantumTrace, uma ferramenta que encontra criptografia vulnerável a computadores quânticos. Fui eu quem o apresentou ao júri.',
      'With team mdm tagus I built QuantumTrace, a tool that finds cryptography vulnerable to quantum computers. I was the one who presented it to the jury.'
    ],
    logos: [['junctionx', 'JunctionX Lisbon', 'https://lisbon.hackjunction.com/']]
  },
  {
    shot: 'stt',
    when: ['Desde setembro de 2026 · Lisboa', 'Since September 2026 · Lisbon'],
    title: ['Atacar para aprender a defender.', 'Attack, to learn to defend.'],
    text: [
      'Todas as semanas treino red teaming e segurança ofensiva com a STT. Em novembro joguei o meu primeiro Capture The Flag, o GlacierCTF 26. O primeiro de muitos, espero.',
      'Every week I train red teaming and offensive security with STT. In November I played my first Capture The Flag, GlacierCTF 26. The first of many, I hope.'
    ],
    logos: [['stt', 'Security Team Técnico', 'https://sectt.github.io/'], ['glacierctf', 'GlacierCTF', 'https://glacierctf.com/']]
  }
];

export const quantum = {
  title: 'QuantumTrace',
  when: ['JunctionX Lisbon 26, com a equipa mdm tagus', 'JunctionX Lisbon 26, with team mdm tagus'],
  lead: [
    'Que parte da criptografia de uma empresa um computador quântico conseguiria quebrar? O QuantumTrace procura-a no tráfego TLS, no código e nas configurações da AWS, e diz por que alternativa a trocar.',
    'How much of a company’s cryptography could a quantum computer break? QuantumTrace looks for it in TLS traffic, source code and AWS configurations, and says what to replace it with.'
  ],
  // What it found in the sample data.
  found: { total: 325, critical: 123, medium: 160, safe: 42 },
  foundText: ['usos de criptografia encontrados nos dados de exemplo. Cada ponto é um.', 'uses of cryptography found in the sample data. Each dot is one.'],
  levels: [
    ['critical', ['críticos: um computador quântico potente quebra-os', 'critical: a powerful quantum computer breaks them']],
    ['medium', ['de risco médio', 'medium risk']],
    ['safe', ['seguros', 'safe']]
  ],
  role: [
    'Com o Enzo, fiz a análise de código (Python, Java e Go) e de configurações. As recomendações seguem as normas pós-quânticas NIST FIPS 203, 204 e 205, e o inventário exporta-se em CycloneDX. No fim, apresentei o projeto ao júri.',
    'With Enzo, I built the scanning of source code (Python, Java and Go) and configurations. Recommendations follow the post-quantum standards NIST FIPS 203, 204 and 205, and the inventory exports to CycloneDX. At the end, I presented the project to the jury.'
  ],
  photo: ['projects/quantumtrace', ['A equipa mdm tagus no JunctionX Lisbon 26, com o Gonçalo à direita a apresentar o QuantumTrace ao júri.', 'Team mdm tagus at JunctionX Lisbon 26, with Gonçalo on the right presenting QuantumTrace to the jury.']],
  shots: [
    ['projects/quantumtrace-report', ['O relatório, com o índice de risco.', 'The report, with its risk score.']],
    ['projects/quantumtrace-risk', ['O risco por gravidade e por origem.', 'Risk by severity and by source.']],
    ['projects/quantumtrace-cbom', ['O inventário em CycloneDX 1.6.', 'The inventory in CycloneDX 1.6.']]
  ],
  link: 'https://github.com/MDM-Tagus/MDM_Quantum_Trace',
  linkText: ['Ver o código no GitHub', 'See the code on GitHub']
};

export const thisSite = {
  title: ['Este site', 'This site'],
  text: [
    'A costa que acabaste de percorrer não tem modelos nem imagens: cada casa, falésia e cabo da ponte é geometria gerada em código, fora da thread principal, enquanto lias a primeira frase. A qualidade ajusta-se sozinha ao teu aparelho.',
    'The coast you have just sailed has no models and no images: every house, cliff and bridge cable is geometry generated in code, off the main thread, while you read the first sentence. Quality adjusts itself to your device.'
  ],
  tools: 'Three.js · WebGL · JavaScript · Vite',
  link: 'https://github.com/Bicho26/My_Portfolio'
};

export const contact = {
  title: ['Vamos falar.', 'Let’s talk.'],
  text: [
    'Estágios, projetos ou uma boa conversa sobre segurança. Respondo em português, inglês ou espanhol.',
    'Internships, projects or a good conversation about security. I answer in Portuguese, English or Spanish.'
  ],
  email: 'g_bicho@outlook.com',
  links: [
    ['LinkedIn', 'https://www.linkedin.com/in/gon%C3%A7alo-bicho/'],
    ['GitHub', 'https://github.com/Bicho26']
  ]
};

export const ui = {
  journey: ['Percurso', 'Journey'],
  projects: ['Projetos', 'Projects'],
  contact: ['Contacto', 'Contact'],
  cv: ['CV em PDF', 'CV as PDF'],
  seeProjects: ['Ver os projetos', 'See the projects'],
  scroll: ['Desce para zarpar', 'Scroll to set sail'],
  menu: ['Secções', 'Sections'],
  source: ['fonte', 'source'],
  skip: ['Saltar para os projetos', 'Skip to the projects'],
  enlarge: ['Ver em grande', 'View full size'],
  code: ['Ver o código', 'See the code']
};
