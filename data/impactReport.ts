/**
 * First-Year Impact Report 2025–2026 (website edition), shown as a flip-through
 * book at /impact-report.
 *
 * The page images in public/impact-report/ are rendered from the PDF
 * (1400 px wide WebP, plus 240 px thumbnails). If the PDF changes, re-render
 * them all and update PAGE_TITLES so the page count still matches.
 */
export const REPORT_DIR = '/impact-report';
export const REPORT_PDF = `${REPORT_DIR}/Aarias-Blue-Elephant-Impact-Report-2025-2026.pdf`;
export const REPORT_PDF_MB = 8;
/** page width / height (US Letter) */
export const REPORT_RATIO = 612 / 792;

/** [English, Spanish] title of each page, in order. The report itself is in English. */
export const PAGE_TITLES: [string, string][] = [
  ['Cover: Every Star Shines', 'Portada: Every Star Shines'],
  ['Thank you for growing with us', 'Gracias por crecer con nosotros'],
  ['One year. One herd.', 'Un año. Una manada.'],
  ['Different, not less. Together, we thrive.', 'Diferentes, no menos. Juntos, prosperamos.'],
  ['From a living room to a movement', 'De una sala de estar a un movimiento'],
  ['Our first softball season', 'Nuestra primera temporada de sóftbol'],
  ['Students leading with empathy', 'Estudiantes que lideran con empatía'],
  ['Inclusion Festival & Special Needs Resource Fair', 'Festival de Inclusión y Feria de Recursos para Necesidades Especiales'],
  ['Crafts, celebrations and community', 'Manualidades, celebraciones y comunidad'],
  ['14 free learning games', '14 juegos educativos gratis'],
  ['What families and leaders say', 'Lo que dicen las familias y los líderes'],
  ["Recognized by our community's leaders", 'Reconocidos por los líderes de nuestra comunidad'],
  ['Small budget, big heart', 'Presupuesto pequeño, gran corazón'],
  ['Our goals for 2027', 'Nuestras metas para 2027'],
  ['Help every star shine in 2027', 'Ayuda a que cada estrella brille en 2027'],
];

export const PAGE_COUNT = PAGE_TITLES.length;
const two = (n: number) => String(n).padStart(2, '0');
/** i is 0-based */
export const pageSrc = (i: number) => `${REPORT_DIR}/page-${two(i + 1)}.webp`;
export const thumbSrc = (i: number) => `${REPORT_DIR}/thumb-${two(i + 1)}.webp`;
