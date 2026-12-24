// Projects: shown on the "Projetos" page (2D) and at the shipyard,
// up the Tagus in the 3D world.
//
// Each project:
// - `title`, `summary` (short, for the 3D card) and `description` (longer,
//   for the 2D page), as { pt, en };
// - `date`, `kind` (a short label such as "Web" or "Hackathon"), as { pt, en };
// - `tags`: a list in each language;
// - `links`: { label, url } (`url` can be { pt, en });
// - `image` (optional): a 16:10 picture in public/projects/, as WebP in two
//   widths, { small: 640 px, large: 1200 px }, with `imageAlt` describing
//   it. Pictures are loaded only when they come into view;
// - `result` (optional): one line with what it achieved, as { pt, en };
// - `gallery` (optional, 2D page only): captures of it working, in the same
//   format as `image`, each with a `caption`. The first one is shown wide.
//
// The most relevant one (cybersecurity) first.
export const projects = [
  {
    id: 'quantumtrace',
    date: { pt: 'Outubro 2026', en: 'October 2026' },
    kind: { pt: 'Hackathon · Cibersegurança', en: 'Hackathon · Cybersecurity' },
    title: { pt: 'QuantumTrace.', en: 'QuantumTrace.' },
    summary: {
      pt: 'Feito no JunctionX Lisbon 26 com a equipa mdm tagus: encontra criptografia vulnerável a computadores quânticos em tráfego de rede, código e configurações de cloud, e sugere alternativas seguras. Nos dados de exemplo encontrou 325 usos de criptografia, 123 deles de risco crítico. Fui eu quem o apresentou ao júri.',
      en: 'Built at JunctionX Lisbon 26 with team mdm tagus: it finds quantum-vulnerable cryptography in network traffic, source code and cloud configurations, and suggests safe alternatives. On the sample data it found 325 uses of cryptography, 123 of them critical. I presented it to the jury.'
    },
    description: {
      pt: 'Criado para o desafio QuantumTrace do JunctionX Lisbon 26, com a equipa mdm tagus. A ferramenta procura criptografia vulnerável a computadores quânticos em capturas de tráfego TLS, em código Python, Java e Go, e em exportações de configuração da AWS. Classifica cada algoritmo por risco, recomenda alternativas pós-quânticas segundo as normas NIST FIPS 203, 204 e 205, e junta tudo num relatório interativo em Streamlit, com exportação CBOM (CycloneDX). Fiquei responsável, com o Enzo, pela análise de código e de configurações, e fui eu quem apresentou o projeto ao júri.',
      en: 'Built for the QuantumTrace challenge at JunctionX Lisbon 26, with team mdm tagus. The tool looks for quantum-vulnerable cryptography in captured TLS traffic, in Python, Java and Go source code, and in AWS configuration exports. It rates each algorithm by risk, recommends post-quantum alternatives based on NIST FIPS 203, 204 and 205, and brings it all together in an interactive Streamlit report, with CBOM (CycloneDX) export. Together with Enzo, I was responsible for the code and configuration scanning, and I was the one who presented the project to the jury.'
    },
    result: {
      pt: 'Nos dados de exemplo encontrou 325 usos de criptografia: 123 de risco crítico, que um computador quântico potente quebraria, 160 de risco médio e 42 seguros.',
      en: 'On the sample data it found 325 uses of cryptography: 123 critical, which a powerful quantum computer would break, 160 medium risk and 42 safe.'
    },
    gallery: [
      {
        small: 'projects/quantumtrace-report-640.webp',
        large: 'projects/quantumtrace-report-1200.webp',
        caption: {
          pt: 'O relatório, com o índice de risco e o que foi encontrado nos dados de exemplo.',
          en: 'The report, with the risk score and what was found in the sample data.'
        }
      },
      {
        small: 'projects/quantumtrace-risk-640.webp',
        large: 'projects/quantumtrace-risk-1200.webp',
        caption: {
          pt: 'O risco por gravidade e por origem: código, rede e configurações.',
          en: 'Risk by severity and by source: code, network and configuration.'
        }
      },
      {
        small: 'projects/quantumtrace-cbom-640.webp',
        large: 'projects/quantumtrace-cbom-1200.webp',
        caption: {
          pt: 'O inventário exportado na norma CycloneDX 1.6, para auditorias.',
          en: 'The inventory exported in the CycloneDX 1.6 standard, for audits.'
        }
      }
    ],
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
      pt: 'Um mundo 3D onde se navega pela costa portuguesa, do Algarve a Lisboa, pelo meu percurso, com um resumo em texto sempre à mão. Feito para correr fluido em qualquer telemóvel.',
      en: 'A 3D world where you sail the Portuguese coast, from the Algarve to Lisbon, through my journey, with a written summary always at hand. Built to run smoothly on any phone.'
    },
    description: {
      pt: 'Um portfolio interativo em que o meu percurso é uma viagem de barco pela costa portuguesa, do Algarve, onde fiz o secundário, até Lisboa. O mar, o barco, as falésias e a cidade são geometria low-poly gerada em código, sem modelos nem texturas para descarregar, e a qualidade adapta-se sozinha ao aparelho para manter a fluidez. Navega-se livremente ou deixa-se o barco ir sozinho até à próxima paragem, do meio-dia no Algarve ao anoitecer em Lisboa. Há também um resumo, em português e inglês, que nem chega a carregar o 3D.',
      en: 'An interactive portfolio where my journey is a voyage along the Portuguese coast, from my school years in the Algarve to Lisbon. The sea, the boat, the cliffs and the city are low-poly geometry generated in code, with no models or textures to download, and the quality adapts to the device on its own to stay fluid. You can sail freely or let the boat find its own way to the next stop, from midday in the Algarve to dusk in Lisbon. There is also a written summary, in Portuguese and English, that never even loads the 3D.'
    },
    tags: {
      pt: ['Three.js', 'WebGL', 'JavaScript', 'Vite', 'Desempenho'],
      en: ['Three.js', 'WebGL', 'JavaScript', 'Vite', 'Performance']
    },
    image: { small: 'projects/portfolio-640.webp', large: 'projects/portfolio-1200.webp' },
    imageAlt: {
      pt: 'O mundo 3D do portfolio: o barco a subir o Tejo ao fim da tarde, em direção à ponte 25 de Abril, com Lisboa à esquerda.',
      en: 'The portfolio\'s 3D world: the boat going up the Tagus at sunset, towards the 25 de Abril bridge, with Lisbon on the left.'
    },
    links: [
      { label: 'GitHub', url: 'https://github.com/Bicho26/My_Portfolio' }
    ]
  }
];
