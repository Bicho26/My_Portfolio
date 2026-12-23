// Professional networks and contacts shown on the "Contactos" page.
// Leave `url` empty ('') to hide
// an entry. `copy` adds a "Copiar" button (handy for the email).
// Text fields can be { pt, en } or a plain string.
export const contacts = [
  {
    id: 'email',
    icon: '@',
    image: 'icons/outlook.webp',
    label: 'Email',
    value: 'g_bicho@outlook.com',
    url: 'mailto:g_bicho@outlook.com',
    copy: 'g_bicho@outlook.com'
  },
  // My one-page CV, one PDF per language (sources in cv/, see the README).
  // Also offered on the welcome screen. Setting `url` to '' hides the card.
  {
    id: 'cv',
    icon: 'CV',
    // A sheet with "CV" on it and a person in front, drawn in white lines.
    svg:
      '<svg viewBox="5 2.5 24 27" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M19 27H8.5A1.5 1.5 0 0 1 7 25.5v-20A1.5 1.5 0 0 1 8.5 4h12A1.5 1.5 0 0 1 22 5.5V15"/>' +
      '<path d="M13 7.6a2 2 0 1 0 0 3.8M14.6 7.6l1.4 3.8 1.4-3.8M10 14h9M10 17h9M10 20.5h4M10 23h4"/>' +
      '<circle cx="23" cy="20.5" r="2.6"/><path d="M18.4 28a4.6 4.6 0 0 1 9.2 0"/>' +
      '</svg>',
    label: { pt: 'Currículo · 1 página', en: 'CV · one page' },
    value: { pt: 'Descarregar em PDF', en: 'Download as PDF' },
    url: { pt: 'cv.pdf', en: 'cv-en.pdf' },
    download: { pt: 'Goncalo-Bicho-CV.pdf', en: 'Goncalo-Bicho-CV-EN.pdf' }
  },
  {
    id: 'linkedin',
    icon: 'in',
    image: 'icons/linkedin.webp',
    label: 'LinkedIn',
    value: 'linkedin.com/in/gonçalo-bicho',
    url: 'https://www.linkedin.com/in/gon%C3%A7alo-bicho/'
  },
  {
    id: 'github',
    icon: 'GH',
    image: 'icons/github.webp',
    label: 'GitHub',
    value: 'github.com/Bicho26',
    url: 'https://github.com/Bicho26'
  },
];

// A wide picture at the top of the contacts page (16:9, WebP at 800 and
// 1440 px). `focus` is the point that must stay in view when a narrow
// screen crops it (here, me on the right). Downloaded only when the page
// opens. Leave `small` empty to hide it.
export const contactsBanner = {
  small: 'photos/contacts-banner-800.webp',
  large: 'photos/contacts-banner-1440.webp',
  focus: '68% 25%',
  alt: {
    pt: 'Gonçalo junto às arribas do Algarve, à beira-mar.',
    en: 'Gonçalo by the cliffs of the Algarve, at the water\'s edge.'
  }
};
