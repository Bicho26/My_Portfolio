// Portfolio content, in chronological order.
// These entries are EXAMPLES: replace them with real milestones.
// Categories: education, academic-achievement, experience, project, other.
// `progress` (0 to 1) will place each stop along the boat's route in Phase 3.
export const milestones = [
  {
    id: 'secondary-school',
    date: '2025',
    category: 'education',
    title: 'Concluí o ensino secundário',
    organisation: 'Escola (exemplo)',
    description: 'Uma frase curta sobre este marco e porque foi importante.',
    highlights: ['Exemplo de competência', 'Exemplo de resultado'],
    links: [],
    progress: 0
  },
  {
    id: 'computer-engineering',
    date: '2025 – presente',
    category: 'education',
    title: 'Entrei em Engenharia Informática',
    organisation: 'Universidade (exemplo)',
    description: 'O que estou a estudar e o que mais me interessa no curso.',
    highlights: ['Programação', 'Matemática'],
    links: [],
    progress: 0.35
  },
  {
    id: 'first-project',
    date: '2026',
    category: 'project',
    title: 'O meu primeiro projeto',
    organisation: 'Projeto pessoal',
    description: 'O que o projeto faz e o que aprendi ao construí-lo.',
    highlights: ['JavaScript', 'Resolução de problemas'],
    links: [{ label: 'Código fonte', url: 'https://github.com/Bicho26' }],
    progress: 0.7
  },
  {
    id: 'this-portfolio',
    date: '2026',
    category: 'project',
    title: 'Sailing Through My Journey',
    organisation: 'Projeto pessoal',
    description: 'Este portfolio: uma linha temporal que, em breve, vai ser percorrida por um barco num mar 3D.',
    highlights: ['HTML', 'CSS', 'JavaScript', 'Vite', 'Three.js'],
    links: [{ label: 'Código fonte', url: 'https://github.com/Bicho26/My_Portfolio' }],
    progress: 1
  }
];

export const categoryLabels = {
  education: 'Formação',
  'academic-achievement': 'Conquista académica',
  experience: 'Experiência profissional',
  project: 'Projeto',
  other: 'Outra conquista'
};
