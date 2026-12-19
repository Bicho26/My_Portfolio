// Professional networks and contacts shown on the "Contactos" page.
// Replace the EXAMPLE values with your own. Leave `url` empty ('') to hide
// an entry. `copy` adds a "Copiar" button (handy for the email).
// Text fields can be { pt, en } or a plain string.
export const contacts = [
  {
    id: 'email',
    icon: '@',
    label: 'Email',
    value: 'o.teu.email@exemplo.com', // exemplo, CONFIRMAR
    url: 'mailto:o.teu.email@exemplo.com', // exemplo, CONFIRMAR
    copy: 'o.teu.email@exemplo.com' // exemplo, CONFIRMAR
  },
  {
    id: 'linkedin',
    icon: 'in',
    label: 'LinkedIn',
    value: 'linkedin.com/in/o-teu-perfil', // exemplo, CONFIRMAR
    url: 'https://www.linkedin.com/in/o-teu-perfil' // exemplo, CONFIRMAR
  },
  {
    id: 'github',
    icon: 'GH',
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
