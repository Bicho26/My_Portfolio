// My grades, shown at the top of the 2D reading and on the Técnico island.
// Portugal grades from 0 to 20, which few people abroad can read, so each
// one is drawn on its scale and, where there is an official figure, compared
// with the whole country.
//
// "Top 7%": 2,521 of the 36,812 Matemática A exams of the 2026 first round
// (6.8%) scored 18 or more, and the national average was 11.4. Source: the
// official distribution published by EduQA (`source` below).
// `short` is the label for the narrow 3D card.
export const grades = {
  max: 20,
  items: [
    { value: 18.2, label: { pt: 'Média de entrada no Técnico', en: 'Admission average to Técnico' }, short: { pt: 'Média de entrada', en: 'Admission average' } },
    {
      value: 18.9,
      label: { pt: 'Exame Nacional de Matemática', en: 'National Maths exam' },
      short: { pt: 'Exame de Matemática', en: 'Maths exam' },
      note: { pt: 'Top 7% do país', en: 'Top 7% in the country' }
    },
    { value: 19.7, label: { pt: 'Exame Nacional de Geometria Descritiva', en: 'National Descriptive Geometry exam' }, short: { pt: 'Exame de Geometria Descritiva', en: 'Descriptive Geometry exam' } }
  ],
  scale: {
    pt: 'Escala portuguesa de 0 a 20, com positiva a partir de 10. Média nacional do exame de Matemática em 2026: 11,4.',
    en: 'Portuguese grades run from 0 to 20, and 10 is a pass. National average in the 2026 Maths exam: 11.4.'
  },
  source: {
    label: { pt: 'Fonte oficial', en: 'Official source' },
    url: 'https://eduqa.pt/wp-content/uploads/2026/07/enes_hmlg2026_F1_distrib.pdf'
  }
};
