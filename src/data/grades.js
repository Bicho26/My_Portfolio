// My grades, shown at the top of the 2D reading and on the Técnico island.
// Portugal grades from 0 to 20, which few people abroad can read, so each
// one is drawn on its scale and, where there is an official figure, compared
// with the whole country.
//
// The comparisons come from the official distributions (`sources` below),
// counting everyone from the whole number under each grade upwards:
// - Matemática A (635), 2026, first round: 2,521 of 36,812 exams (6.8%)
//   scored 18 or more; national average 11.4.
// - Geometria Descritiva A (708), 2025, first round: 472 of 8,128 exams
//   (5.8%) scored 19 or more; national average 8.9.
//
// `short` is the label for the narrow 3D card.
export const grades = {
  max: 20,
  items: [
    { value: 18.2, label: { pt: 'Média de entrada no Técnico', en: 'Admission average to Técnico' }, short: { pt: 'Média de entrada', en: 'Admission average' } },
    {
      value: 18.9,
      label: { pt: 'Exame Nacional de Matemática A', en: 'National Maths exam' },
      short: { pt: 'Exame de Matemática A', en: 'Maths exam' },
      note: { pt: 'Top 7% do país', en: 'Top 7% in the country' }
    },
    {
      value: 19.7,
      label: { pt: 'Exame Nacional de Geometria Descritiva A', en: 'National Descriptive Geometry exam' },
      short: { pt: 'Exame de Geometria Descritiva A', en: 'Descriptive Geometry exam' },
      note: { pt: 'Top 6% do país', en: 'Top 6% in the country' }
    }
  ],
  scale: {
    pt: 'Escala portuguesa de 0 a 20, com positiva a partir de 10. Médias nacionais: 11,4 a Matemática A (2026) e 8,9 a Geometria Descritiva A (2025).',
    en: 'Portuguese grades run from 0 to 20, and 10 is a pass. National averages: 11.4 in Maths (2026) and 8.9 in Descriptive Geometry (2025).'
  },
  sources: [
    {
      label: { pt: 'Fonte 2026', en: 'Source 2026' },
      url: 'https://eduqa.pt/wp-content/uploads/2026/07/enes_hmlg2026_F1_distrib.pdf'
    },
    {
      label: { pt: 'Fonte 2025', en: 'Source 2025' },
      url: 'https://portugal.gov.pt/api/media/edge/Project/Portal-do-Governo/Portal-do-Governo/gc25/Files/Noticias/exames-nacionais-do-ensino-secundario-2025-resultados-da-1-fase/exames_nacionais_do_ensino_secundario_2025_-_distribuicoes_de_classificacoes_das_provas_escritas.pdf'
    }
  ]
};
