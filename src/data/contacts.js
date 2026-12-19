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
  {
    id: 'cv',
    icon: 'CV',
    label: { pt: 'Currículo', en: 'CV' },
    value: { pt: 'Descarregar em PDF', en: 'Download as PDF' },
    url: '' // e.g. `${import.meta.env.BASE_URL}cv.pdf` after adding public/cv.pdf
  }
];
