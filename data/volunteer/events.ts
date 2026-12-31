/**
 * Community events — each event gets the same three-part pattern:
 *   1. remote planning (half day)   2. remote materials (lunch sprint)
 *   3. in-person day-of helper (adults, background check)
 * plus a set-up & clean-up crew for any event. Dates are on the events page;
 * volunteers never contact the City, venues or vendors — ABE does.
 */
import type { Opportunity, L } from './types';

/** next: set when this year's event is over, so its day-of helper shows "Coming soon" until the next one. */
interface Ev { n: number; key: string; emoji: string; name: L; when: L; about: L; stations: L; extra?: L; next?: L }

const EVENTS: Ev[] = [
  { n: 1, key: 'egg', emoji: '🐣', name: ['Sensory-friendly egg hunt', 'Búsqueda de huevos amigable con lo sensorial'], when: ['spring', 'primavera'],
    about: ['an egg hunt where every child can join at their own pace', 'una búsqueda de huevos donde cada niño participa a su ritmo'],
    stations: ['hunt zones by age and pace, a quiet tent, a "no-rush" zone, check-in and a goodbye table', 'zonas de búsqueda por edad y ritmo, una carpa de calma, una zona "sin prisa", registro y una mesa de despedida'] },
  { n: 2, key: 'rodeo', emoji: '🚲', name: ['Bike rodeo with the City', 'Rodeo de bicicletas con la Ciudad'], when: ['May', 'mayo'],
    about: ['a bike-safety day with the City of Mountain House Parks and Recreation, including an Inclusion Hour', 'un día de seguridad en bicicleta con Parques y Recreación de la Ciudad de Mountain House, con una Hora de Inclusión'],
    stations: ['helmet check, a slow-ride lane, a signals station, a quiet area and the Inclusion Hour check-in', 'revisión de cascos, un carril para andar despacio, una estación de señales, un área de calma y el registro de la Hora de Inclusión'] },
  { n: 3, key: 'halloween', emoji: '🎃', name: ['Halloween celebration', 'Celebración de Halloween'], when: ['October', 'octubre'],
    next: ['Next one: October 2027. Sign-up opens closer to the date.', 'Próximo: octubre de 2027. Las inscripciones abren cerca de la fecha.'],
    about: ['a calm Halloween with costumes, treats and no scary surprises', 'un Halloween tranquilo con disfraces, dulces y sin sustos'],
    stations: ['a costume parade with no judging, treat tables (with allergy-friendly options), crafts and a quiet room', 'un desfile de disfraces sin concurso, mesas de dulces (con opciones para alergias), manualidades y un cuarto de calma'] },
  { n: 4, key: 'christmas', emoji: '🎄', name: ['Christmas celebration', 'Celebración de Navidad'], when: ['December', 'diciembre'],
    about: ['a gentle holiday party with crafts, music at a low volume and gifts', 'una fiesta navideña tranquila con manualidades, música a bajo volumen y regalos'],
    stations: ['a craft table, a photo corner (only with parents’ OK), a gift table, a snack table and a quiet room', 'una mesa de manualidades, un rincón de fotos (solo con permiso de los padres), una mesa de regalos, una de refrigerios y un cuarto de calma'] },
  { n: 5, key: 'festival', emoji: '🎪', name: ['Inclusion Festival & resource fair', 'Festival de Inclusión y feria de recursos'], when: ['November', 'noviembre'],
    next: ['Next one: November 2027. Sign-up opens closer to the date.', 'Próximo: noviembre de 2027. Las inscripciones abren cerca de la fecha.'],
    about: ['our biggest day: a festival and resource fair with local vendors and service providers (in 2026: 150+ families, 200+ people)', 'nuestro día más grande: un festival y feria de recursos con negocios y proveedores de servicios locales (en 2026: más de 150 familias y 200 personas)'],
    stations: ['vendor and service-provider booths, activity stations, a sensory room, a food area, check-in and an information booth', 'puestos de negocios y proveedores de servicios, estaciones de actividades, un cuarto sensorial, área de comida, registro y un puesto de información'],
    extra: ['Include a booth map and a vendor checklist (what each booth brings, set-up time).', 'Incluye un mapa de puestos y una lista para negocios (qué lleva cada puesto, hora de montaje).'] },
];

const id = (n: number) => 'E' + String(n).padStart(2, '0');
const tag = (e: Ev): L => [e.name[0], e.name[1]];
const ref = [{ label: ['Our events page (dates and sign-ups)', 'Nuestra página de eventos (fechas e inscripciones)'] as L, url: 'https://aariasblueelephant.org/events' },
             { label: ['Our 2027 plan', 'Nuestro plan 2027'] as L, url: 'https://aariasblueelephant.org/events/2027/' }];

const plan = (e: Ev): Opportunity => ({
  id: id(e.n * 3 - 2), track: 'events', emoji: e.emoji,
  title: [`Plan: ${e.name[0]}`, `Planea: ${e.name[1]}`],
  summary: [`Draft the run-of-show, calm layout, stations and volunteer roles for this event: ${e.name[0]} (${e.when[0]}).`,
            `Prepara el guion, el diseño tranquilo, las estaciones y los roles de voluntarios para este evento: ${e.name[1]} (${e.when[1]}).`],
  format: 'half', hours: 4, team: ['1–4 people', '1–4 personas'],
  skills: [['Event planning', 'Planificación de eventos'], ['Google Docs or Sheets', 'Google Docs o Sheets']],
  where: 'remote', audience: ['corporate', 'adopt'], status: 'open', bundle: tag(e),
  why: [`A clear, calm plan is what makes ${e.about[0]} possible, and lets new volunteers walk in and help right away.`,
        `Un plan claro y tranquilo es lo que hace posible ${e.about[1]}, y permite que los voluntarios nuevos lleguen y ayuden de inmediato.`],
  build: [`An event plan: run-of-show, a simple layout with ${e.stations[0]}, a volunteer role list with how many people each needs, a supplies list and a rain or overflow plan. ${e.extra ? e.extra[0] : ''}`.trim(),
          `Un plan del evento: guion, un diseño sencillo con ${e.stations[1]}, una lista de roles de voluntarios con cuántas personas necesita cada uno, una lista de materiales y un plan para lluvia o exceso de gente. ${e.extra ? e.extra[1] : ''}`.trim()],
  reference: ref,
  provided: [['An event-plan template and last year’s notes (if any)', 'Una plantilla de plan de evento y las notas del año pasado (si hay)'],
             ['The date, place and expected number of families from ABE', 'La fecha, el lugar y el número esperado de familias, de parte de ABE']],
  steps: [
    { min: 30, text: ['Read the template and notes; list what the event needs.', 'Lee la plantilla y las notas; enumera lo que necesita el evento.'] },
    { min: 60, text: ['Write the run-of-show from set-up to clean-up, with calm breaks.', 'Escribe el guion desde el montaje hasta la limpieza, con pausas tranquilas.'] },
    { min: 45, text: ['Sketch the layout: stations, the quiet area, entry and exit.', 'Bosqueja el diseño: estaciones, el área de calma, entrada y salida.'] },
    { min: 45, text: ['List volunteer roles (how many people, when) and supplies.', 'Enumera los roles de voluntarios (cuántas personas, cuándo) y los materiales.'] },
    { min: 45, text: ['Add a rain or overflow plan and a one-page summary for ABE.', 'Agrega un plan para lluvia o exceso de gente y un resumen de una página para ABE.'] },
  ],
  deliverable: ['The event plan (doc + layout sketch + roles sheet) in the shared folder.', 'El plan del evento (documento + bosquejo + hoja de roles) en la carpeta compartida.'],
  done: [
    ['Run-of-show from set-up to clean-up', 'Guion desde el montaje hasta la limpieza'],
    ['Layout includes a quiet area', 'El diseño incluye un área de calma'],
    ['Roles list says how many people and when', 'La lista de roles dice cuántas personas y cuándo'],
    ['No contact with the City, venues or vendors on ABE’s behalf', 'Sin contacto con la Ciudad, lugares o negocios en nombre de ABE'],
  ],
  next: [id(e.n * 3 - 1), id(e.n * 3)],
});

const materials = (e: Ev): Opportunity => ({
  id: id(e.n * 3 - 1), track: 'events', emoji: '🪧',
  title: [`Signs and preview story: ${e.name[0]}`, `Letreros e historia previa: ${e.name[1]}`],
  summary: [`Make the bilingual station signs and a short picture story so families know what to expect.`,
            `Haz los letreros bilingües de las estaciones y una historia corta con imágenes para que las familias sepan qué esperar.`],
  format: 'sprint', hours: 1, team: ['1–8 people', '1–8 personas'],
  skills: [['Canva', 'Canva']], noSkills: true,
  where: 'remote', audience: ['corporate', 'student', 'family', 'adopt'], status: 'open', kidFacing: true, bundle: tag(e),
  why: ['Signs with a picture and a few words, plus a story read at home beforehand, help kids feel ready instead of surprised.',
        'Letreros con una imagen y pocas palabras, y una historia leída en casa antes, ayudan a que los niños se sientan listos en vez de sorprendidos.'],
  build: [`6–8 station signs (big icon, 3–5 words, English and Spanish) and a 6-page picture story of the event (${e.name[0]}), using the Canva templates.`,
          `6–8 letreros de estaciones (ícono grande, 3–5 palabras, inglés y español) y una historia de 6 páginas con imágenes sobre el evento (${e.name[1]}), usando las plantillas de Canva.`],
  reference: [{ label: ['Writing rules for kids (top of the file)', 'Reglas de escritura para niños (al inicio del archivo)'], url: 'public/softball/content.js' }, ref[0]],
  provided: [['Canva sign and story templates with icons', 'Plantillas de letreros e historia en Canva con íconos'], ['The station list from the event plan', 'La lista de estaciones del plan del evento']],
  steps: [
    { min: 5, text: ['Read the station list and writing rules.', 'Lee la lista de estaciones y las reglas de escritura.'] },
    { min: 20, text: ['Make the station signs: icon, short action, English and Spanish.', 'Haz los letreros: ícono, acción corta, inglés y español.'] },
    { min: 15, text: ['Make the 6-page story: arrive, check in, activities, quiet place, snack, goodbye.', 'Haz la historia de 6 páginas: llegar, registrarse, actividades, lugar tranquilo, refrigerio, despedida.'] },
    { min: 5, text: ['Export PDFs and share them.', 'Exporta los PDF y compártelos.'] },
  ],
  deliverable: ['Print-ready PDFs of the signs and the story, plus the editable Canva links.', 'PDF listos para imprimir de los letreros y la historia, y los enlaces editables de Canva.'],
  done: [
    ['6–8 signs and a 6-page story', '6–8 letreros y una historia de 6 páginas'],
    ['English and Spanish everywhere', 'Inglés y español en todo'],
    ['No real children’s photos; no AI images of children', 'Sin fotos de niños reales; sin imágenes de niños hechas con IA'],
    ['Literal words that say what to do', 'Palabras literales que dicen qué hacer'],
  ],
  next: [id(e.n * 3)],
});

const dayOf = (e: Ev): Opportunity => ({
  id: id(e.n * 3), track: 'events', emoji: '🙋',
  title: [`Event-day helper: ${e.name[0]}`, `Ayudante del día: ${e.name[1]}`],
  summary: [`Help on the day (${e.name[0]}, ${e.when[0]}): run a station, welcome families or help in the quiet area.`,
            `Ayuda el día del evento (${e.name[1]}, ${e.when[1]}): atiende una estación, da la bienvenida a las familias o ayuda en el área de calma.`],
  format: 'ongoing', oneDay: true, hours: e.key === 'festival' ? 6 : 4, team: e.key === 'festival' ? ['10–30 people', '10–30 personas'] : ['4–15 people', '4–15 personas'],
  skills: [['Patience and a calm voice', 'Paciencia y voz tranquila']],
  where: 'inperson', audience: ['corporate', 'adopt'], status: e.next ? 'soon' : 'open', bundle: tag(e),
  why: ['Calm, friendly adults at every station are what turn a busy event into a good day for a child who finds crowds hard.',
        'Adultos tranquilos y amables en cada estación convierten un evento concurrido en un buen día para un niño al que le cuestan las multitudes.'],
  build: [`One shift at the event (${e.name[0]}): ${e.stations[0]}. You’ll get your role and the location before the day. Welcome-table helpers greet families and point the way; an ABE lead keeps the sign-in list.`,
          `Un turno en el evento (${e.name[1]}): ${e.stations[1]}. Recibirás tu rol y la ubicación antes del día. Quienes ayudan en la bienvenida saludan a las familias y les indican el camino; una persona de ABE se encarga de la lista de registro.`],
  reference: ref,
  provided: [['A short briefing and safeguarding rules', 'Una charla breve y las reglas de protección'], ['Your role card and the event run-of-show', 'Tu tarjeta de rol y el guion del evento'], ['An ABE volunteer lead on the day', 'Un líder voluntario de ABE ese día']],
  steps: [
    { min: 30, text: ['Arrive for the briefing and pick up your role card.', 'Llega a la charla y recoge tu tarjeta de rol.'] },
    { min: 30, text: ['Help set up your station.', 'Ayuda a montar tu estación.'] },
    { min: e.key === 'festival' ? 240 : 150, text: ['Run your station or help where the lead needs you.', 'Atiende tu estación o ayuda donde te necesite el líder.'] },
    { min: 30, text: ['Help clean up and share one thing that went well.', 'Ayuda a limpiar y comparte algo que salió bien.'] },
  ],
  deliverable: ['Your shift, and one note for the volunteer lead on what went well.', 'Tu turno y una nota para el líder voluntario sobre lo que salió bien.'],
  done: [
    ['Background check completed before the event', 'Verificación de antecedentes completada antes del evento'],
    ['Stayed with the group; never alone with a child', 'Te mantuviste con el grupo; nunca a solas con un niño'],
    ['No photos of children on personal phones', 'Sin fotos de niños en teléfonos personales'],
    ['Followed the volunteer lead', 'Seguiste al líder voluntario'],
    ['Never handled the sign-in list or any family details', 'Nunca manejaste la lista de registro ni datos de familias'],
  ],
  prereq: [['Adults only (18+)', 'Solo adultos (18+)'], ['A background check arranged by ABE', 'Una verificación de antecedentes gestionada por ABE'], ...(e.next ? [e.next] : [])],
  next: ['E16'],
});

export const EVENTS_OPPS: Opportunity[] = [
  ...EVENTS.flatMap(e => [plan(e), materials(e), dayOf(e)]),
  {
    id: 'E16', track: 'events', emoji: '🧹',
    title: ['Set-up and clean-up crew', 'Equipo de montaje y limpieza'],
    summary: ['Strong arms and good spirits: help set up before families arrive and pack up after any ABE event.', 'Brazos fuertes y buen ánimo: ayuda a montar antes de que lleguen las familias y a recoger después de cualquier evento de ABE.'],
    format: 'ongoing', oneDay: true, hours: 3, team: ['4–12 people', '4–12 personas'],
    skills: [['Lifting and carrying', 'Cargar y mover cosas']], noSkills: true,
    where: 'inperson', audience: ['corporate', 'adopt'], status: 'open',
    why: ['Set-up and clean-up are the jobs that decide whether an event happens at all. A crew of six makes it fast and fun.', 'El montaje y la limpieza deciden si un evento se puede hacer. Un equipo de seis lo hace rápido y divertido.'],
    build: ['Before doors open: tables, tents, signs, the quiet area and stations. After: pack, load and leave the place spotless. You’re there before and after families, not during.',
            'Antes de abrir: mesas, carpas, letreros, el área de calma y las estaciones. Después: empacar, cargar y dejar el lugar impecable. Estás antes y después de las familias, no durante.'],
    reference: [ref[0]],
    provided: [['The layout and a packing list', 'El diseño y una lista de empaque'], ['An ABE crew lead', 'Un líder de equipo de ABE']],
    steps: [
      { min: 15, text: ['Meet the crew lead and get the layout.', 'Reúnete con el líder y recibe el diseño.'] },
      { min: 75, text: ['Set up before families arrive.', 'Monta todo antes de que lleguen las familias.'] },
      { min: 75, text: ['Come back at the end to pack, load and clean.', 'Regresa al final para empacar, cargar y limpiar.'] },
    ],
    deliverable: ['A set-up done on time and a clean venue at the end.', 'Un montaje a tiempo y el lugar limpio al final.'],
    done: [
      ['Everything on the layout is set up before doors open', 'Todo lo del diseño está montado antes de abrir'],
      ['Everything on the packing list is loaded', 'Todo lo de la lista está cargado'],
      ['The venue is left clean', 'El lugar queda limpio'],
      ['Adults only; you’re not with children during the event', 'Solo adultos; no estás con niños durante el evento'],
    ],
    prereq: [['Adults only (18+)', 'Solo adultos (18+)']],
    next: ['E15'],
  },
];
