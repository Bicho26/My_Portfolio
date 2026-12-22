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
  // My one-page CV, downloaded as a PDF. To turn it on, put the file in
  // public/cv.pdf and set `url` to 'cv.pdf'. Until then the card is hidden.
  {
    id: 'cv',
    icon: 'CV',
    label: { pt: 'Currículo · 1 página', en: 'CV · one page' },
    value: { pt: 'Descarregar em PDF', en: 'Download as PDF' },
    url: '',
    download: 'Goncalo-Bicho-CV.pdf'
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
