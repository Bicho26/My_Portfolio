// Projects: shown on the "Projetos" page (2D) and on the shipyard island,
// the big island in the south of the 3D world.
//
// Each project:
// - `title`, `summary` (short, for the 3D card) and `description` (longer,
//   for the 2D page), as { pt, en };
// - `date`, `kind` (a short label such as "Web" or "Hackathon"), as { pt, en };
// - `tags`: a list in each language;
// - `links`: { label, url } (`url` can be { pt, en });
// - `image` (optional): a picture in public/projects/, ideally a WebP about
//   1200 × 750 px and under 120 KB, with `imageAlt` describing it. Pictures
//   are loaded only when they scroll into view.
//
// Newest first.
export const projects = [
  {
    id: 'portfolio',
    date: { pt: '2026', en: '2026' },
    kind: { pt: 'Web · 3D', en: 'Web · 3D' },
    title: { pt: 'Este portfolio.', en: 'This portfolio.' },
    summary: {
      pt: 'Um mundo 3D onde se navega de ilha em ilha pelo meu percurso, com uma leitura 2D sempre à mão. Feito para correr fluido em qualquer telemóvel.',
      en: 'A 3D world where you sail from island to island through my journey, with a 2D reading always at hand. Built to run smoothly on any phone.'
    },
    description: {
      pt: 'Um portfolio interativo em que cada capítulo do meu percurso é uma ilha. O mar, o barco e as ilhas são geometria low-poly gerada em código, sem modelos nem texturas para descarregar, e a qualidade adapta-se sozinha ao aparelho para manter a fluidez. Tem piloto automático, modo noite, português e inglês, e uma versão 2D que nem chega a carregar o 3D.',
      en: 'An interactive portfolio where each chapter of my journey is an island. The sea, the boat and the islands are low-poly geometry generated in code, with no models or textures to download, and the quality adapts to the device on its own to stay fluid. It has an autopilot, night mode, Portuguese and English, and a 2D version that never even loads the 3D.'
    },
    tags: {
      pt: ['Three.js', 'WebGL', 'JavaScript', 'Vite', 'Desempenho'],
      en: ['Three.js', 'WebGL', 'JavaScript', 'Vite', 'Performance']
    },
    links: [
      { label: 'GitHub', url: 'https://github.com/Bicho26/My_Portfolio' }
    ]
  }
];
