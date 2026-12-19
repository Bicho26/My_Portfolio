// Portfolio content, in chronological order.
// These entries are EXAMPLES: replace them with real milestones.
// Writing style: short, confident sentences. A title that states the moment,
// a description that says why it mattered. Less is more.
// Categories: education, academic-achievement, experience, project, other.
// `progress` (0 to 1) places each milestone's island along the route.
export const milestones = [
  {
    id: 'secondary-school',
    date: '2025',
    category: 'education',
    title: 'Ensino secundário. Concluído.',
    organisation: 'Escola (exemplo)',
    description: 'O primeiro grande capítulo. E o ponto de partida para tudo o que veio depois.',
    highlights: ['Exemplo de competência', 'Exemplo de resultado'],
    links: [],
    progress: 0
  },
  {
    id: 'computer-engineering',
    date: '2025 – presente',
    category: 'education',
    title: 'Engenharia Informática.',
    organisation: 'Universidade (exemplo)',
    description: 'Aprender a pensar como um engenheiro. Uma linha de código de cada vez.',
    highlights: ['Programação', 'Matemática'],
    links: [],
    progress: 0.35
  },
  {
    id: 'first-project',
    date: '2026',
    category: 'project',
    title: 'O primeiro projeto.',
    organisation: 'Projeto pessoal',
    description: 'Da ideia ao código. O que faz, e tudo o que aprendi pelo caminho.',
    highlights: ['JavaScript', 'Resolução de problemas'],
    links: [{ label: 'Ver o código', url: 'https://github.com/Bicho26' }],
    progress: 0.7
  },
  {
    id: 'this-portfolio',
    date: '2026',
    category: 'project',
    title: 'Este portfolio.',
    organisation: 'Projeto pessoal',
    description: 'Um mundo 3D, um barco e um percurso. Feito à mão, pensado para ser rápido.',
    highlights: ['HTML', 'CSS', 'JavaScript', 'Vite', 'Three.js'],
    links: [{ label: 'Ver o código', url: 'https://github.com/Bicho26/My_Portfolio' }],
    progress: 1
  }
];

export const categoryLabels = {
  education: 'Formação',
  'academic-achievement': 'Conquista académica',
  experience: 'Experiência',
  project: 'Projeto',
  other: 'Conquista'
};
