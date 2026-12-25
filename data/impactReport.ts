/**
 * First-Year Impact Report 2025–2026 (kids edition), shown as a flip-through
 * book at /impact-report.
 *
 * The page images in public/impact-report/ are rendered from the PDF
 * (1400 px wide WebP, plus 240 px thumbnails). If the PDF changes, re-render
 * them all and update PAGE_TITLES so the page count still matches.
 */
export const REPORT_DIR = '/impact-report';
export const REPORT_PDF = `${REPORT_DIR}/Aarias-Blue-Elephant-Impact-Report-2025-2026.pdf`;
export const REPORT_PDF_MB = 10;
/** page width / height (US Letter) */
export const REPORT_RATIO = 612 / 792;

/** [English, Spanish] title of each page, in order. The report itself is in English. */
export const PAGE_TITLES: [string, string][] = [
  ['Cover: Every Star Shines', 'Portada: Every Star Shines'],
  ['Thank you for growing with us!', '¡Gracias por crecer con nosotros!'],
  ['One year. One herd.', 'Un año. Una manada.'],
  ['Different, not less. Together, we thrive.', 'Diferentes, no menos. Juntos, prosperamos.'],
  ['From a living room to a movement', 'De una sala de estar a un movimiento'],
  ['Our first softball season', 'Nuestra primera temporada de sóftbol'],
  ['Our softball season in pictures', 'Nuestra temporada de sóftbol en fotos'],
  ['Students leading with empathy', 'Estudiantes que lideran con empatía'],
  ['Inclusion Festival & Special Needs Resource Fair', 'Festival de Inclusión y Feria de Recursos para Necesidades Especiales'],
  ['Leaders who cheered us on', 'Líderes que nos animaron'],
  ['Crafts, celebrations & community', 'Manualidades, celebraciones y comunidad'],
  ['14 free games, built by Aaria and her friends', '14 juegos gratis, creados por Aaria y sus amigos'],
  ['What families & leaders say', 'Lo que dicen las familias y los líderes'],
  ["Recognized by our community's leaders", 'Reconocidos por los líderes de nuestra comunidad'],
  ['Small budget, big heart', 'Presupuesto pequeño, gran corazón'],
  ['Our goals for 2027', 'Nuestras metas para 2027'],
  ['Our 2027 plan: 17 free programs', 'Nuestro plan 2027: 17 programas gratis'],
  ['Thank you for being part of our herd', 'Gracias por ser parte de nuestra manada'],
  ['Color me in!', '¡Coloréame!'],
];

export const PAGE_COUNT = PAGE_TITLES.length;
const two = (n: number) => String(n).padStart(2, '0');
/** i is 0-based */
export const pageSrc = (i: number) => `${REPORT_DIR}/page-${two(i + 1)}.webp`;
export const thumbSrc = (i: number) => `${REPORT_DIR}/thumb-${two(i + 1)}.webp`;
