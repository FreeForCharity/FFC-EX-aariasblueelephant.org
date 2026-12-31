import type { Opportunity } from './types';

/** Hands-on track: tasks done at home or at an office. No contact with children. */
export const HANDS: Opportunity[] = [
  {
    id: 'H01',
    track: 'hands',
    emoji: '🎒',
    title: ['Pack sensory safety kits', 'Arma kits sensoriales de seguridad'],
    summary: [
      'Pack sensory safety kits at home or as an office team from a packing list, check them and return them.',
      'Arma kits sensoriales de seguridad en casa o en equipo en la oficina con una lista de empaque, revísalos y devuélvelos.',
    ],
    format: 'half',
    hours: 4,
    team: ['1–12 people', '1–12 personas'],
    skills: [],
    noSkills: true,
    where: 'remote',
    audience: ['corporate', 'student', 'family', 'adopt'],
    status: 'open',
    why: [
      'Sensory safety kits help families and first responders support autistic and sensory-sensitive children in loud or stressful moments. Volunteer packing gets more kits out the door.',
      'Los kits sensoriales de seguridad ayudan a las familias y a los socorristas a apoyar a niños autistas y sensibles a los estímulos en momentos ruidosos o estresantes. El empaque voluntario permite entregar más kits.',
    ],
    build: [
      'Packed and checked sensory safety kits: each volunteer packs 10 kits from the packing list, a second person checks each one, and you return the finished kits to ABE.',
      'Kits sensoriales de seguridad empacados y revisados: cada voluntario empaca 10 kits con la lista de empaque, otra persona revisa cada uno y devuelves los kits terminados a ABE.',
    ],
    reference: [
      { label: ['ABE 2027 plan: Sensory Safety Kits', 'Plan 2027 de ABE: kits sensoriales de seguridad'], url: 'https://aariasblueelephant.org/events/2027/' },
    ],
    provided: [
      ['The supplies, shipped or dropped off by ABE', 'Los materiales, enviados o entregados por ABE'],
      ['A packing list with a photo of one finished kit (no children in the photo)', 'Una lista de empaque con la foto de un kit terminado (sin niños en la foto)'],
      ['A tally sheet and a quality-check list', 'Una hoja de conteo y una lista de control de calidad'],
      ['Instructions for how and where to return the finished kits', 'Instrucciones sobre cómo y dónde devolver los kits terminados'],
    ],
    steps: [
      { min: 15, text: ['Read the packing list and look at the finished-kit photo. Check that your supplies match the list.', 'Lee la lista de empaque y mira la foto del kit terminado. Verifica que tus materiales coincidan con la lista.'] },
      { min: 25, text: ['Set up a clean table, wash your hands and lay out the supplies in packing order. Count what you received on the tally sheet.', 'Prepara una mesa limpia, lávate las manos y acomoda los materiales en el orden de empaque. Cuenta lo que recibiste en la hoja de conteo.'] },
      { min: 110, text: ['Pack the kits one at a time, following the list exactly. Close each kit and put a check on the tally sheet. Write no names on any kit.', 'Empaca los kits de uno en uno, siguiendo la lista exactamente. Cierra cada kit y marca la hoja de conteo. No escribas nombres en ningún kit.'] },
      { min: 40, text: ['Have a second person check each kit against the quality-check list: all items present, nothing damaged, clean and sealed. Fix any problem.', 'Pide a una segunda persona que revise cada kit con la lista de control de calidad: todos los artículos presentes, nada dañado, limpio y sellado. Corrige cualquier problema.'] },
      { min: 25, text: ['Count the finished kits and unused supplies. Fill in the tally sheet and note anything missing or damaged.', 'Cuenta los kits terminados y los materiales sobrantes. Llena la hoja de conteo y anota lo que falte o esté dañado.'] },
      { min: 10, text: ['Pack the kits for return and follow ABE’s return instructions.', 'Prepara los kits para devolverlos y sigue las instrucciones de devolución de ABE.'] },
    ],
    deliverable: [
      'The finished, checked kits returned to ABE as instructed, plus the completed tally sheet.',
      'Los kits terminados y revisados, devueltos a ABE según las instrucciones, más la hoja de conteo completa.',
    ],
    done: [
      ['Every kit matches the packing list.', 'Cada kit coincide con la lista de empaque.'],
      ['A second person checked every kit.', 'Una segunda persona revisó cada kit.'],
      ['The tally sheet is complete, including damaged or missing items.', 'La hoja de conteo está completa, incluidos los artículos dañados o faltantes.'],
      ['No names, photos or personal details are on or inside any kit.', 'No hay nombres, fotos ni datos personales en ningún kit ni dentro de él.'],
      ['Kits were returned to ABE as instructed. You had no contact with children or families.', 'Los kits se devolvieron a ABE según las instrucciones. No tuviste contacto con niños ni familias.'],
    ],
    next: ['H02', 'H03'],
  },
  {
    id: 'H02',
    track: 'hands',
    emoji: '💌',
    title: ['Encouragement cards for our athletes', 'Tarjetas de ánimo para nuestros atletas'],
    summary: [
      'Write and decorate 10 cheer cards for our Special Olympics athletes. ABE hands them out.',
      'Escribe y decora 10 tarjetas de ánimo para nuestros atletas de Olimpiadas Especiales. ABE las entrega.',
    ],
    format: 'sprint',
    hours: 1,
    team: ['1–12 people', '1–12 personas'],
    skills: [['Paper and markers', 'Papel y marcadores']],
    noSkills: true,
    where: 'remote',
    audience: ['corporate', 'student', 'family', 'adopt'],
    status: 'open',
    kidFacing: true,
    why: [
      'A kind card can make an athlete feel seen and proud before practice or a game. Kindness from the community means a lot to our young athletes.',
      'Una tarjeta amable puede hacer que un atleta se sienta visto y orgulloso antes de un entrenamiento o un juego. La amabilidad de la comunidad significa mucho para nuestros jóvenes atletas.',
    ],
    build: [
      'Ten handmade cards for the athletes of ABE’s Special Olympics Northern California junior program. Each card has one short, warm message in English and in Spanish and a simple drawing.',
      'Diez tarjetas hechas a mano para los atletas del programa juvenil de Olimpiadas Especiales del Norte de California de ABE. Cada tarjeta lleva un mensaje corto y cálido en inglés y en español y un dibujo sencillo.',
    ],
    reference: [
      { label: ['ABE 2027 plan: Special Olympics junior athlete program', 'Plan 2027 de ABE: programa juvenil de atletas de Olimpiadas Especiales'], url: 'https://aariasblueelephant.org/events/2027/' },
    ],
    provided: [
      ['Message ideas and the card rules, in the steps on this page', 'Ideas de mensajes y las reglas de las tarjetas, en los pasos de esta página'],
      ['Use any card stock or paper, pens and markers you have', 'Usa cualquier cartulina o papel, plumas y marcadores que tengas'],
      ['When your cards are ready, email info@aariasblueelephant.org with "H02" in the subject and we\u2019ll reply with where to mail or drop them off', 'Cuando tus tarjetas estén listas, escribe a info@aariasblueelephant.org con "H02" en el asunto y te responderemos con dónde enviarlas o dejarlas'],
    ],
    steps: [
      { min: 5, text: ['Read the guide: kind and short, say what you like about trying, never compare or mention scores, no names needed.', 'Lee la guía: mensajes amables y cortos, di lo que admiras de intentarlo, nunca compares ni menciones puntajes, no hacen falta nombres.'] },
      { min: 10, text: ['Choose 10 different messages, for example “You are brave!” or “Have fun today!”, and write each in English and Spanish.', 'Elige 10 mensajes distintos, por ejemplo “You are brave!” o “¡Diviértete hoy!”, y escribe cada uno en inglés y español.'] },
      { min: 25, text: ['Write and decorate the 10 cards with bright colors and simple drawings. Use no photos of children.', 'Escribe y decora las 10 tarjetas con colores vivos y dibujos sencillos. No uses fotos de niños.'] },
      { min: 5, text: ['Check each card: friendly words, both languages, no athlete names, and no phone, email or address. Then email us for where to send them.', 'Revisa cada tarjeta: palabras amables, los dos idiomas, sin nombres de atletas y sin teléfono, correo ni dirección. Luego escríbenos para saber a dónde enviarlas.'] },
    ],
    deliverable: [
      'Ten finished cards, mailed or dropped off where we tell you by email. ABE hands them to athletes.',
      'Diez tarjetas terminadas, enviadas o entregadas donde te indiquemos por correo. ABE se las entrega a los atletas.',
    ],
    done: [
      ['10 cards are finished.', 'Las 10 tarjetas están terminadas.'],
      ['Each card has one message in English and in Spanish.', 'Cada tarjeta tiene un mensaje en inglés y en español.'],
      ['The messages are kind, short and say what TO do or feel. None mention winning, losing or scores.', 'Los mensajes son amables, cortos y dicen qué hacer o sentir. Ninguno menciona ganar, perder ni puntajes.'],
      ['No athlete names, photos, or your contact details are on the cards.', 'Las tarjetas no tienen nombres de atletas, fotos ni tus datos de contacto.'],
      ['ABE has the cards and will hand them out. You had no contact with athletes or families.', 'ABE tiene las tarjetas y las entregará. No tuviste contacto con atletas ni familias.'],
    ],
    next: ['H01', 'H03'],
  },
  {
    id: 'H03',
    track: 'hands',
    emoji: '🖨️',
    title: ['Print & laminate picture cards', 'Imprime y plastifica tarjetas ilustradas'],
    summary: [
      'Print, cut and laminate the visual picture cards ABE sends you as PDFs.',
      'Imprime, recorta y plastifica las tarjetas ilustradas que ABE te envía en PDF.',
    ],
    format: 'sprint',
    hours: 1,
    team: ['1–12 people', '1–12 personas'],
    skills: [],
    noSkills: true,
    where: 'remote',
    audience: ['corporate', 'student', 'family', 'adopt'],
    status: 'open',
    kidFacing: true,
    why: [
      'Visual cards help many autistic children know what comes next. Durable, laminated cards can be used again at many events.',
      'Las tarjetas visuales ayudan a muchos niños autistas a saber qué sigue. Las tarjetas plastificadas duran y se pueden usar de nuevo en muchos eventos.',
    ],
    build: [
      'A set of printed, cut and laminated picture cards made from the PDFs ABE sends, in English and in Spanish, sorted and packed for return.',
      'Un juego de tarjetas ilustradas impresas, recortadas y plastificadas a partir de los PDF que envía ABE, en inglés y en español, ordenadas y empacadas para devolverlas.',
    ],
    reference: [
      { label: ['ABE 2027 plan: sensory-friendly events that use these cards', 'Plan 2027 de ABE: eventos sensoriales donde se usan estas tarjetas'], url: 'https://aariasblueelephant.org/events/2027/' },
    ],
    provided: [
      ['The card PDFs (English and Spanish) and print settings', 'Los PDF de las tarjetas (inglés y español) y los ajustes de impresión'],
      ['A one-page guide to cutting and laminating', 'Una guía de una página para recortar y plastificar'],
      ['Instructions for how and where to return the finished cards', 'Instrucciones sobre cómo y dónde devolver las tarjetas terminadas'],
    ],
    steps: [
      { min: 5, text: ['Read the guide and open the PDFs. Check the page count against the list ABE sent.', 'Lee la guía y abre los PDF. Compara el número de páginas con la lista que envió ABE.'] },
      { min: 10, text: ['Print one test page at 100% size (not “fit to page”). Check the cut lines and that the pictures are clear. Then print the full set.', 'Imprime una página de prueba al 100 % (no “ajustar a página”). Revisa las líneas de corte y que las imágenes se vean claras. Luego imprime el juego completo.'] },
      { min: 20, text: ['Cut along the lines, then laminate the cards and trim the edges so they are smooth and a little rounded.', 'Recorta por las líneas, luego plastifica las tarjetas y recorta los bordes para que queden lisos y un poco redondeados.'] },
      { min: 5, text: ['Count and sort the cards by language, in the order ABE lists. Note any card that is damaged.', 'Cuenta y ordena las tarjetas por idioma, en el orden que indica ABE. Anota cualquier tarjeta dañada.'] },
      { min: 5, text: ['Pack the sets and follow ABE’s return instructions.', 'Empaca los juegos y sigue las instrucciones de devolución de ABE.'] },
    ],
    deliverable: [
      'The laminated card sets, counted and packed, returned to ABE as instructed.',
      'Los juegos de tarjetas plastificadas, contados y empacados, devueltos a ABE según las instrucciones.',
    ],
    done: [
      ['The number of cards matches ABE’s list, in both languages.', 'El número de tarjetas coincide con la lista de ABE, en los dos idiomas.'],
      ['Cards are cut cleanly and laminated with no bubbles or sharp corners.', 'Las tarjetas están bien recortadas y plastificadas, sin burbujas ni esquinas filosas.'],
      ['The cards were printed at 100% size with nothing changed.', 'Las tarjetas se imprimieron al 100 % sin cambiar nada.'],
      ['Sets are sorted and packed for return.', 'Los juegos están ordenados y empacados para devolverlos.'],
    ],
    prereq: [
      ['A printer and a laminator (or laminating pouches and a machine you can use)', 'Una impresora y una plastificadora (o bolsas de plastificar y una máquina que puedas usar)'],
    ],
    next: ['C07', 'H02'],
  },
];
