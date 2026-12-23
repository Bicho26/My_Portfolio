// Projects: shown on the "Projetos" page (2D) and on the shipyard island,
// the big island in the south of the 3D world.
//
// Each project:
// - `title`, `summary` (short, for the 3D card) and `description` (longer,
//   for the 2D page), as { pt, en };
// - `date`, `kind` (a short label such as "Web" or "Hackathon"), as { pt, en };
// - `tags`: a list in each language;
// - `links`: { label, url } (`url` can be { pt, en });
// - `image` (optional): a 16:10 picture in public/projects/, as WebP in two
//   widths, { small: 640 px, large: 1200 px }, with `imageAlt` describing
//   it. Pictures are loaded only when they come into view.
//
// The most relevant one (cybersecurity) first.
export const projects = [
  {
    id: 'quantumtrace',
    date: { pt: 'Outubro 2026', en: 'October 2026' },
    kind: { pt: 'Hackathon · Cibersegurança', en: 'Hackathon · Cybersecurity' },
    title: { pt: 'QuantumTrace.', en: 'QuantumTrace.' },
    summary: {
      pt: 'Feito no JunctionX Lisbon 26 com a equipa mdm tagus: encontra criptografia vulnerável a computadores quânticos em tráfego de rede, código e configurações de cloud, e sugere alternativas seguras. Fui eu quem o apresentou ao júri.',
      en: 'Built at JunctionX Lisbon 26 with team mdm tagus: it finds quantum-vulnerable cryptography in network traffic, source code and cloud configurations, and suggests safe alternatives. I presented it to the jury.'
    },
    description: {
      pt: 'Criado para o desafio QuantumTrace do JunctionX Lisbon 26, com a equipa mdm tagus. A ferramenta procura criptografia vulnerável a computadores quânticos em capturas de tráfego TLS, em código Python, Java e Go, e em exportações de configuração da AWS. Classifica cada algoritmo por risco, recomenda alternativas pós-quânticas segundo as normas NIST FIPS 203, 204 e 205, e junta tudo num relatório interativo em Streamlit, com exportação CBOM (CycloneDX). Fiquei responsável, com o Enzo, pela análise de código e de configurações, e fui eu quem apresentou o projeto ao júri.',
      en: 'Built for the QuantumTrace challenge at JunctionX Lisbon 26, with team mdm tagus. The tool looks for quantum-vulnerable cryptography in captured TLS traffic, in Python, Java and Go source code, and in AWS configuration exports. It rates each algorithm by risk, recommends post-quantum alternatives based on NIST FIPS 203, 204 and 205, and brings it all together in an interactive Streamlit report, with CBOM (CycloneDX) export. Together with Enzo, I was responsible for the code and configuration scanning, and I was the one who presented the project to the jury.'
    },
    tags: {
      pt: ['Python', 'Criptografia pós-quântica', 'Streamlit', 'Docker', 'Análise de código'],
      en: ['Python', 'Post-quantum cryptography', 'Streamlit', 'Docker', 'Code scanning']
    },
    image: { small: 'projects/quantumtrace-640.webp', large: 'projects/quantumtrace-1200.webp' },
    imageAlt: {
      pt: 'A equipa mdm tagus no JunctionX Lisbon 26, comigo à direita a apresentar o QuantumTrace ao júri.',
      en: 'Team mdm tagus at JunctionX Lisbon 26, with me on the right presenting QuantumTrace to the jury.'
    },
    links: [{ label: 'GitHub', url: 'https://github.com/MDM-Tagus/MDM_Quantum_Trace' }]
  },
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
    image: { small: 'projects/portfolio-640.webp', large: 'projects/portfolio-1200.webp' },
    imageAlt: {
      pt: 'O mundo 3D do portfolio: o barco atracado no porto de partida, com o farol e o cartão "Sobre mim".',
      en: 'The portfolio\'s 3D world: the boat moored at the home port, with the lighthouse and the "About me" card.'
    },
    links: [
      { label: 'GitHub', url: 'https://github.com/Bicho26/My_Portfolio' }
    ]
  }
];
