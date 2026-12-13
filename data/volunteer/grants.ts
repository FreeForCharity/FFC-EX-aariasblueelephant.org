/**
 * Grant finding + grant writing for ABE's next big steps: a sensory wellness
 * center, the Blue Elephant Code for first responders, and adaptive sports in
 * more California towns. Research volunteers use public sources only and cite
 * every fact; writers use only the ABE facts we hand them (never invented
 * numbers or outcomes). ABE decides what gets submitted.
 */
import type { Opportunity, L } from './types';

const GROW: L = ['Funding our next big steps', 'Financiar nuestros próximos grandes pasos'];

const SHEET: L = ['A Google Sheet: funder, what they fund, typical grant size, deadline, eligibility, how to apply, official link, and your fit score (1–5) with one line why.',
                  'Una hoja de Google: financiador, qué financia, monto típico, fecha límite, requisitos, cómo solicitar, enlace oficial y tu puntuación de compatibilidad (1 a 5) con una línea de por qué.'];

const researchSteps = (focus: L) => [
  { min: 30, text: focus },
  { min: 120, text: ['Search foundation, corporate, government and team-foundation sources; check each one on the funder’s own website.', 'Busca fuentes de fundaciones, empresas, gobierno y fundaciones de equipos deportivos; verifica cada una en el sitio del propio financiador.'] as L },
  { min: 60, text: ['Fill in the sheet and score each funder’s fit.', 'Llena la hoja y califica la compatibilidad de cada financiador.'] as L },
  { min: 30, text: ['Pick your top 5 and write why, then share the sheet.', 'Elige tus 5 mejores y escribe por qué; luego comparte la hoja.'] as L },
];

const researchDone: L[] = [
  ['15 or more funders, each with its official link', '15 o más financiadores, cada uno con su enlace oficial'],
  ['Deadlines and eligibility checked on the funder’s own site', 'Fechas límite y requisitos verificados en el sitio del financiador'],
  ['Top 5 picked with a reason for each', '5 mejores elegidos con una razón para cada uno'],
];

export const GRANT_OPPS: Opportunity[] = [
  {
    id: 'F08', track: 'fundraising', emoji: '🏡', bundle: GROW,
    title: ['Find funders for a sensory wellness center', 'Encuentra financiadores para un centro de bienestar sensorial'],
    summary: ['Research who funds sensory-friendly spaces, inclusive playgrounds and therapy centers for children in California.',
              'Investiga quién financia espacios sensoriales, parques infantiles inclusivos y centros de terapia para niños en California.'],
    format: 'half', hours: 4, team: ['1–4 people', '1–4 personas'],
    skills: [['Online research', 'Investigación en línea'], ['Spreadsheets', 'Hojas de cálculo']],
    where: 'remote', audience: ['corporate', 'student', 'adopt'], status: 'open',
    why: ['Our dream is a sensory wellness center with a sensory-friendly playground and therapy rooms, a place where every family feels welcome. Big projects like this need the right funders from day one.',
          'Nuestro sueño es un centro de bienestar sensorial con un parque infantil sensorial y salas de terapia, un lugar donde cada familia se sienta bienvenida. Proyectos grandes como este necesitan a los financiadores correctos desde el primer día.'],
    build: ['A list of 15–25 funders for building and running a children’s sensory and therapy space in California: capital grants, inclusive-playground programs, health foundations, corporate giving and public funding.',
            'Una lista de 15 a 25 financiadores para construir y operar un espacio sensorial y de terapia infantil en California: subvenciones para construcción, programas de parques inclusivos, fundaciones de salud, donaciones corporativas y fondos públicos.'],
    reference: [{ label: ['Our 2027 plan', 'Nuestro plan 2027'], url: '/events/2027' }],
    provided: [['A one-page summary of the center idea', 'Un resumen de una página de la idea del centro'], ['The funder sheet template', 'La plantilla de la hoja de financiadores']],
    steps: researchSteps(['Read the center summary and list the parts that need funding: land or building, playground, therapy rooms, staff.', 'Lee el resumen del centro y haz una lista de lo que necesita fondos: terreno o edificio, parque, salas de terapia, personal.']),
    deliverable: SHEET,
    done: researchDone,
    next: ['F11'],
  },
  {
    id: 'F09', track: 'fundraising', emoji: '🚓', bundle: GROW,
    title: ['Find funders for the Blue Elephant Code', 'Encuentra financiadores para el Código Elefante Azul'],
    summary: ['Research who funds training and sensory kits that help police, fire and EMS support neurodivergent children.',
              'Investiga quién financia capacitación y kits sensoriales que ayudan a policías, bomberos y paramédicos a apoyar a niños neurodivergentes.'],
    format: 'half', hours: 4, team: ['1–4 people', '1–4 personas'],
    skills: [['Online research', 'Investigación en línea'], ['Spreadsheets', 'Hojas de cálculo']],
    where: 'remote', audience: ['corporate', 'student', 'adopt'], status: 'open',
    why: ['An emergency is scary for any child, and harder for a child with sensory needs. The Blue Elephant Code helps first responders know how to help, and it needs funding to reach every department.',
          'Una emergencia asusta a cualquier niño, y es más difícil para un niño con necesidades sensoriales. El Código Elefante Azul ayuda a los primeros en responder a saber cómo ayudar, y necesita fondos para llegar a cada departamento.'],
    build: ['A list of 15–25 funders and partners for first-responder disability training and sensory kits in California: public-safety foundations, county and state programs, insurers and hospitals, and companies that donate products like headphones.',
            'Una lista de 15 a 25 financiadores y aliados para capacitación sobre discapacidad y kits sensoriales para primeros en responder en California: fundaciones de seguridad pública, programas del condado y del estado, aseguradoras y hospitales, y empresas que donan productos como audífonos.'],
    reference: [{ label: ['Example: how other programs train first responders', 'Ejemplo: cómo otros programas capacitan a primeros en responder'], url: 'https://www.kulturecity.org/' }],
    provided: [['A one-page summary of the Blue Elephant Code', 'Un resumen de una página del Código Elefante Azul'], ['The funder sheet template', 'La plantilla de la hoja de financiadores']],
    steps: researchSteps(['Read the summary and see how 2 similar programs elsewhere were funded.', 'Lee el resumen y mira cómo se financiaron 2 programas parecidos en otros lugares.']),
    deliverable: SHEET,
    done: researchDone,
    next: ['F11'],
  },
  {
    id: 'F10', track: 'fundraising', emoji: '🏅', bundle: GROW,
    title: ['Find funders to grow adaptive sports', 'Encuentra financiadores para ampliar los deportes adaptados'],
    summary: ['Research who funds adaptive and Special Olympics youth sports so we can bring free programs to more California towns.',
              'Investiga quién financia deportes juveniles adaptados y de Olimpiadas Especiales para llevar programas gratuitos a más ciudades de California.'],
    format: 'half', hours: 4, team: ['1–4 people', '1–4 personas'],
    skills: [['Online research', 'Investigación en línea'], ['Spreadsheets', 'Hojas de cálculo']],
    where: 'remote', audience: ['corporate', 'student', 'adopt'], status: 'open',
    why: ['Our junior athlete program starts in 2027, and families from other towns are already asking. Each new town needs gym time, equipment, uniforms and coach training.',
          'Nuestro programa de atletas juveniles empieza en 2027 y familias de otras ciudades ya están preguntando. Cada ciudad nueva necesita tiempo de gimnasio, equipo, uniformes y capacitación de entrenadores.'],
    build: ['A list of 15–25 funders for youth adaptive sports in California: pro and college team foundations, sports-goods companies, health foundations, community foundations and city recreation grants.',
            'Una lista de 15 a 25 financiadores de deportes juveniles adaptados en California: fundaciones de equipos profesionales y universitarios, empresas de artículos deportivos, fundaciones de salud, fundaciones comunitarias y subvenciones municipales de recreación.'],
    reference: [{ label: ['Our Special Olympics program', 'Nuestro programa de Olimpiadas Especiales'], url: '/events/2027' }],
    provided: [['What one season costs per town', 'Cuánto cuesta una temporada por ciudad'], ['The funder sheet template', 'La plantilla de la hoja de financiadores']],
    steps: researchSteps(['Read what one season needs and note which costs funders usually cover.', 'Lee lo que necesita una temporada y anota qué costos suelen cubrir los financiadores.']),
    deliverable: SHEET,
    done: researchDone,
    next: ['F12'],
  },
  {
    id: 'F11', track: 'fundraising', emoji: '📚', bundle: GROW,
    title: ['Build our grant answer library', 'Crea nuestra biblioteca de respuestas para subvenciones'],
    summary: ['Write the standard grant answers we reuse in every application: mission, need, programs, results and budget story.',
              'Escribe las respuestas estándar que reutilizamos en cada solicitud: misión, necesidad, programas, resultados y explicación del presupuesto.'],
    format: 'full', hours: 8, team: ['1–3 people', '1–3 personas'],
    skills: [['Grant or proposal writing', 'Redacción de subvenciones o propuestas'], ['Clear, persuasive writing', 'Escritura clara y convincente']],
    where: 'remote', audience: ['corporate', 'adopt'], status: 'open',
    why: ['Every grant asks the same questions in different words. A ready library turns a two-week application into two days, so our small team can apply to many more funders.',
          'Cada subvención hace las mismas preguntas con otras palabras. Una biblioteca lista convierte una solicitud de dos semanas en dos días, para que nuestro pequeño equipo pueda solicitar a muchos más financiadores.'],
    build: ['A Google Doc with answers in three lengths (50, 150 and 500 words) for: mission and history, the need (with cited public data), each program, who we serve, results so far, the sensory wellness center, the Blue Elephant Code, adaptive sports growth, and our budget story.',
            'Un documento de Google con respuestas en tres largos (50, 150 y 500 palabras) para: misión e historia, la necesidad (con datos públicos citados), cada programa, a quién servimos, resultados hasta ahora, el centro de bienestar sensorial, el Código Elefante Azul, el crecimiento de los deportes adaptados y la explicación de nuestro presupuesto.'],
    reference: [{ label: ['Our website (mission, programs, plan)', 'Nuestro sitio (misión, programas, plan)'], url: '/' }],
    provided: [['ABE’s fact sheet: numbers, dates, recognitions and program details', 'La hoja de datos de ABE: números, fechas, reconocimientos y detalles de programas'], ['A 30-minute call with our team', 'Una llamada de 30 minutos con nuestro equipo']],
    steps: [
      { min: 60, text: ['Read our website and fact sheet, and list the questions most grants ask.', 'Lee nuestro sitio y la hoja de datos, y haz una lista de las preguntas que hacen la mayoría de las subvenciones.'] },
      { min: 30, text: ['Join the call to fill gaps.', 'Únete a la llamada para completar lo que falte.'] },
      { min: 270, text: ['Write each answer in 50, 150 and 500 words, using only facts from our sheet or cited public data.', 'Escribe cada respuesta en 50, 150 y 500 palabras, usando solo datos de nuestra hoja o datos públicos citados.'] },
      { min: 45, text: ['Mark anything you weren’t sure of and share the doc for review.', 'Marca lo que no tengas claro y comparte el documento para revisión.'] },
    ],
    deliverable: ['A Google Doc grant library, with every number traced to our fact sheet or a cited source.', 'Un documento de Google con la biblioteca de subvenciones, con cada número respaldado por nuestra hoja de datos o una fuente citada.'],
    done: [['Every section in 3 lengths', 'Cada sección en 3 largos'], ['No invented numbers, outcomes or partners', 'Sin números, resultados ni aliados inventados'], ['Uncertain points marked for ABE', 'Puntos dudosos marcados para ABE']],
    prereq: [['Grant or proposal writing experience', 'Experiencia en redacción de subvenciones o propuestas']],
    next: ['F12'],
  },
  {
    id: 'F12', track: 'fundraising', emoji: '📝', bundle: GROW,
    title: ['Draft a letter of inquiry', 'Redacta una carta de consulta'],
    summary: ['Write a 2-page letter of inquiry to one funder from our research, for the sensory center, the Blue Elephant Code or adaptive sports.',
              'Escribe una carta de consulta de 2 páginas a un financiador de nuestra investigación, para el centro sensorial, el Código Elefante Azul o los deportes adaptados.'],
    format: 'half', hours: 4, team: ['1–2 people', '1–2 personas'],
    skills: [['Grant or proposal writing', 'Redacción de subvenciones o propuestas']],
    where: 'remote', audience: ['corporate', 'adopt'], status: 'open',
    why: ['Many funders want a short letter before a full application. A strong first letter opens the door.',
          'Muchos financiadores quieren una carta corta antes de una solicitud completa. Una buena primera carta abre la puerta.'],
    build: ['A letter of inquiry that follows the funder’s own instructions: who we are, the need, the project, what it will change, the amount asked and a simple budget, using our grant library and fact sheet.',
            'Una carta de consulta que sigue las instrucciones del propio financiador: quiénes somos, la necesidad, el proyecto, qué cambiará, el monto solicitado y un presupuesto sencillo, usando nuestra biblioteca de subvenciones y la hoja de datos.'],
    reference: [{ label: ['Our website', 'Nuestro sitio'], url: '/' }],
    provided: [['The funder to write to and their guidelines', 'El financiador al que escribir y sus instrucciones'], ['Our fact sheet and grant library', 'Nuestra hoja de datos y biblioteca de subvenciones']],
    steps: [
      { min: 30, text: ['Read the funder’s guidelines twice and list every question they ask.', 'Lee dos veces las instrucciones del financiador y haz una lista de cada pregunta.'] },
      { min: 150, text: ['Draft the letter, answering every question in their order.', 'Redacta la carta, respondiendo cada pregunta en su orden.'] },
      { min: 60, text: ['Check it against the guidelines and our facts, then share it for review.', 'Revísala contra las instrucciones y nuestros datos, y compártela para revisión.'] },
    ],
    deliverable: ['A Google Doc with the draft letter and a checklist showing each funder question is answered.', 'Un documento de Google con el borrador de la carta y una lista que muestra que cada pregunta del financiador tiene respuesta.'],
    done: [['Follows the funder’s length and format', 'Cumple el largo y formato del financiador'], ['Every question answered', 'Cada pregunta respondida'], ['Only facts from our sheet; ABE submits, not the volunteer', 'Solo datos de nuestra hoja; ABE la envía, no el voluntario']],
    prereq: [['Grant or proposal writing experience', 'Experiencia en redacción de subvenciones o propuestas']],
    next: ['F11'],
  },
];
