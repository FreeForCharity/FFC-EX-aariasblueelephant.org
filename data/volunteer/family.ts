import type { Opportunity } from './types';

/**
 * Family skills track: skills-based, remote. Volunteers present to groups of
 * parents (or teens with a parent present) and never work one-on-one with
 * children or message families privately.
 */
export const FAMILY: Opportunity[] = [
  {
    id: 'P01',
    track: 'family',
    emoji: '🎤',
    title: ['Lead a parent seminar', 'Dirige un seminario para padres'],
    summary: [
      'Give a 45-minute online seminar with Q&A for parents of autistic and special-needs children.',
      'Da un seminario en línea de 45 minutos con preguntas y respuestas para padres de niños autistas y con necesidades especiales.',
    ],
    format: 'ongoing',
    hours: 3,
    team: ['1–3 people', '1–3 personas'],
    skills: [
      ['Professional expertise (therapy, special education, IEPs, special-needs financial planning)', 'Experiencia profesional (terapia, educación especial, IEP, planificación financiera para necesidades especiales)'],
      ['Public speaking', 'Hablar en público'],
      ['Plain-language slides', 'Diapositivas en lenguaje sencillo'],
    ],
    where: 'remote',
    audience: ['corporate'],
    status: 'open',
    why: [
      'Parents often learn the most from other parents and from professionals who explain things simply. A good seminar saves a family months of searching.',
      'Muchas veces los padres aprenden más de otros padres y de profesionales que explican con sencillez. Un buen seminario le ahorra a una familia meses de búsqueda.',
    ],
    build: [
      'One 45-minute online seminar for a group of parents, with 12 or fewer plain-language slides, a one-page takeaway handout and live Q&A. Example topics: therapy basics, special-education advocacy, IEP know-how, and special-needs trusts or ABLE accounts.',
      'Un seminario en línea de 45 minutos para un grupo de padres, con 12 diapositivas o menos en lenguaje sencillo, un resumen de una página y preguntas y respuestas en vivo. Temas de ejemplo: nociones de terapia, defensa en educación especial, cómo funcionan los IEP y fideicomisos o cuentas ABLE para necesidades especiales.',
    ],
    reference: [
      { label: ['ABE 2027 plan: seminars and other family programs', 'Plan 2027 de ABE: seminarios y otros programas para familias'], url: 'https://aariasblueelephant.org/events/2027/' },
    ],
    provided: [
      ['A slide template and a one-page handout template, in English and Spanish', 'Una plantilla de diapositivas y una de resumen de una página, en inglés y español'],
      ['A host from ABE who runs the online room, the Q&A and translation or interpreting as needed', 'Una persona anfitriona de ABE que maneja la sala en línea, las preguntas y la traducción o interpretación según haga falta'],
      ['A short briefing on safeguarding and on what to say and not say (you give general information, not advice for one family)', 'Una breve orientación sobre protección infantil y sobre qué decir y qué no (das información general, no consejos para una familia)'],
    ],
    steps: [
      { min: 20, text: ['Pick a topic from the list ABE gives you and write a 6-line outline: what parents will know or be able to do afterwards.', 'Elige un tema de la lista que te da ABE y escribe un esquema de 6 líneas: qué sabrán o podrán hacer los padres después.'] },
      { min: 60, text: ['Build 12 slides or fewer in the template: one idea per slide, short sentences, no jargon (explain any term you must use), nothing a parent must read in small print.', 'Arma 12 diapositivas o menos en la plantilla: una idea por diapositiva, frases cortas, sin jerga (explica cualquier término necesario) y nada que los padres deban leer en letra pequeña.'] },
      { min: 25, text: ['Make a glossary of the terms you use, with a plain definition for each, so ABE’s translator or interpreter can prepare. Add speaker notes.', 'Haz un glosario de los términos que usas, con una definición sencilla de cada uno, para que la persona que traduce o interpreta en ABE se prepare. Agrega notas del orador.'] },
      { min: 20, text: ['Write a one-page takeaway: 5 key points and 3 questions a parent can ask next. Add a line that this is general information, not personal advice.', 'Escribe un resumen de una página: 5 puntos clave y 3 preguntas que un padre o madre puede hacer después. Agrega una línea que diga que es información general, no un consejo personal.'] },
      { min: 40, text: ['Do a dry run with ABE’s host: present for 45 minutes in a test room and practice 3 sample questions. Adjust the slides after.', 'Haz un ensayo con la persona anfitriona de ABE: presenta 45 minutos en una sala de prueba y practica 3 preguntas de ejemplo. Ajusta las diapositivas después.'] },
    ],
    deliverable: [
      'The slides, the glossary and the one-page handout, shared with ABE in the place ABE gives you, before the seminar date ABE sets with you.',
      'Las diapositivas, el glosario y el resumen de una página, compartidos con ABE en el lugar que ABE te indique, antes de la fecha del seminario que ABE acuerde contigo.',
    ],
    done: [
      ['Slides, glossary and handout are shared with ABE.', 'Las diapositivas, el glosario y el resumen están compartidos con ABE.'],
      ['12 slides or fewer, one idea each, in plain language.', '12 diapositivas o menos, una idea cada una, en lenguaje sencillo.'],
      ['The handout says it is general information, not personal advice.', 'El resumen dice que es información general, no un consejo personal.'],
      ['A dry run with ABE’s host is done and the talk fits in 45 minutes.', 'Se hizo un ensayo con la persona anfitriona de ABE y la charla cabe en 45 minutos.'],
      ['The seminar is for a group; there is no one-on-one contact with parents or children.', 'El seminario es para un grupo; no hay contacto individual con padres ni con niños.'],
    ],
    prereq: [
      ['A relevant profession or lived experience, and a safeguarding briefing from ABE', 'Una profesión o experiencia relevante y una orientación sobre protección infantil de ABE'],
    ],
    next: ['P02', 'P03'],
  },
  {
    id: 'P02',
    track: 'family',
    emoji: '💻',
    title: ['Virtual event host', 'Anfitrión de eventos virtuales'],
    summary: [
      'Run the online room for ABE seminars and the April speaker series: waiting room, captions, recording with consent.',
      'Maneja la sala en línea de los seminarios de ABE y de la serie de oradores de abril: sala de espera, subtítulos y grabación con consentimiento.',
    ],
    format: 'ongoing',
    hours: 2,
    team: ['1–2 people', '1–2 personas'],
    skills: [
      ['Teams or Zoom', 'Teams o Zoom'],
      ['Calm under pressure', 'Calma bajo presión'],
      ['Event tech', 'Tecnología para eventos'],
    ],
    where: 'remote',
    audience: ['corporate'],
    status: 'open',
    why: [
      'A smooth online room lets speakers focus on parents, and lets families join without stress. Captions and consent for recording help everyone take part.',
      'Una sala en línea que funciona bien deja que los oradores se centren en los padres y que las familias entren sin estrés. Los subtítulos y el consentimiento para grabar ayudan a que todos participen.',
    ],
    build: [
      'The tech side of an ABE online event on the Teams or Zoom account ABE uses: waiting room, captions on, speaker and Q&A order, and a recording only when ABE has consent. You also write a short checklist for the next host.',
      'La parte técnica de un evento en línea de ABE en la cuenta de Teams o Zoom que usa ABE: sala de espera, subtítulos activados, orden de oradores y preguntas, y grabación solo cuando ABE tiene consentimiento. También escribes una lista breve para la próxima persona anfitriona.',
    ],
    reference: [
      { label: ['ABE 2027 plan: April Autism Acceptance Month speaker series', 'Plan 2027 de ABE: serie de oradores del Mes de la Aceptación del Autismo en abril'], url: 'https://aariasblueelephant.org/events/2027/' },
    ],
    provided: [
      ['ABE’s host checklist and the schedule of the next event', 'La lista de verificación de anfitriones de ABE y el programa del próximo evento'],
      ['Host access to a test meeting on the platform ABE uses', 'Acceso como anfitrión a una reunión de prueba en la plataforma que usa ABE'],
      ['An ABE co-host who confirms who to admit; you do not get the registration list', 'Una persona coanfitriona de ABE que confirma a quién admitir; tú no recibes la lista de inscritos'],
    ],
    steps: [
      { min: 20, text: ['Read the host checklist and the event schedule. List who speaks when and when the Q&A starts.', 'Lee la lista de verificación y el programa del evento. Anota quién habla y cuándo, y cuándo empiezan las preguntas.'] },
      { min: 25, text: ['Join the test meeting as host. Turn on the waiting room, set who can share a screen, and mute attendees on entry.', 'Entra a la reunión de prueba como anfitrión. Activa la sala de espera, define quién puede compartir pantalla y silencia a los asistentes al entrar.'] },
      { min: 20, text: ['Practice admitting people when the ABE co-host says so, and removing someone who should not be there.', 'Practica admitir personas cuando la persona coanfitriona de ABE lo indique y sacar a alguien que no deba estar.'] },
      { min: 15, text: ['Turn on live captions and check them. Practice the recording notice: record only when ABE confirms consent, and say aloud when recording starts and stops.', 'Activa los subtítulos en vivo y revísalos. Practica el aviso de grabación: graba solo cuando ABE confirme el consentimiento y di en voz alta cuándo empieza y termina la grabación.'] },
      { min: 25, text: ['Write the next-host checklist: before, during and after the event. Share it with ABE.', 'Escribe la lista para la próxima persona anfitriona: antes, durante y después del evento. Compártela con ABE.'] },
    ],
    deliverable: [
      'A one-page host checklist for the next event, shared with ABE in the place ABE gives you. At the event, you run the room as agreed with ABE.',
      'Una lista de una página para la próxima persona anfitriona, compartida con ABE en el lugar que ABE te indique. En el evento manejas la sala como acordaste con ABE.',
    ],
    done: [
      ['You ran a test meeting with waiting room, captions and screen-share limits set.', 'Hiciste una reunión de prueba con sala de espera, subtítulos y límites para compartir pantalla.'],
      ['You practiced the consent notice for recording.', 'Practicaste el aviso de consentimiento para grabar.'],
      ['The next-host checklist is written and shared.', 'La lista para la próxima persona anfitriona está escrita y compartida.'],
      ['You have not received or saved any registrant information.', 'No recibiste ni guardaste información de las personas inscritas.'],
      ['You did not message families privately; you only run the shared room.', 'No escribiste en privado a las familias; solo manejas la sala compartida.'],
    ],
    next: ['P01', 'P03'],
  },
  {
    id: 'P03',
    track: 'family',
    emoji: '🧑‍💼',
    title: ['Group career talk for teens', 'Charla grupal de carreras para adolescentes'],
    summary: [
      'Prepare a short group talk about your career path for ABE teens, with parents present.',
      'Prepara una charla grupal corta sobre tu trayectoria profesional para adolescentes de ABE, con sus padres presentes.',
    ],
    format: 'sprint',
    hours: 1,
    team: ['1–3 people', '1–3 personas'],
    skills: [
      ['Storytelling', 'Contar historias'],
      ['Your own career experience', 'Tu propia experiencia profesional'],
    ],
    where: 'remote',
    audience: ['corporate'],
    status: 'soon',
    why: [
      'Teens learn what work can look like when they hear real stories. Hearing from someone who started somewhere ordinary can open doors.',
      'Los adolescentes descubren cómo puede ser el trabajo al escuchar historias reales. Oír a alguien que empezó en un lugar común puede abrir puertas.',
    ],
    build: [
      'A short talk, in a group online session with parents present, about your own path: what you do, how you got there and one thing you would tell your teenage self. You prepare 5 slides and 3 questions to ask the teens.',
      'Una charla corta, en una sesión grupal en línea con los padres presentes, sobre tu propio camino: qué haces, cómo llegaste allí y algo que le dirías a tu yo adolescente. Preparas 5 diapositivas y 3 preguntas para los adolescentes.',
    ],
    reference: [
      { label: ['ABE 2027 plan: programs for older children and teens', 'Plan 2027 de ABE: programas para niños mayores y adolescentes'], url: 'https://aariasblueelephant.org/events/2027/' },
    ],
    provided: [
      ['A slide template and a 1-page “how to talk with teens” guide', 'Una plantilla de diapositivas y una guía de una página sobre cómo hablar con adolescentes'],
      ['The group session date and online room, run by ABE', 'La fecha de la sesión grupal y la sala en línea, a cargo de ABE'],
      ['A safeguarding briefing, given before you present', 'Una orientación sobre protección infantil, antes de tu presentación'],
    ],
    steps: [
      { min: 5, text: ['Read the how-to guide and the safeguarding rules: group only, parents present, no private messages, no sharing contact details.', 'Lee la guía y las reglas de protección: solo en grupo, con los padres presentes, sin mensajes privados y sin compartir datos de contacto.'] },
      { min: 10, text: ['Pick 3 moments from your career: a first job or first step, a hard moment, and what you enjoy now.', 'Elige 3 momentos de tu carrera: un primer trabajo o primer paso, un momento difícil y lo que disfrutas ahora.'] },
      { min: 15, text: ['Build 5 slides in the template with short sentences and one picture or icon each. Use no pictures of children.', 'Arma 5 diapositivas en la plantilla con frases cortas y una imagen o ícono en cada una. No uses imágenes de niños.'] },
      { min: 10, text: ['Write 3 questions that any teen can answer (for example: what do you like doing?) and a plain-words line explaining your job.', 'Escribe 3 preguntas que cualquier adolescente pueda responder (por ejemplo: ¿qué te gusta hacer?) y una frase con palabras sencillas que explique tu trabajo.'] },
      { min: 5, text: ['Share the slides and questions with ABE for review.', 'Comparte las diapositivas y las preguntas con ABE para su revisión.'] },
    ],
    deliverable: [
      'Five slides and three questions, shared with ABE in the place ABE gives you before the group session.',
      'Cinco diapositivas y tres preguntas, compartidas con ABE en el lugar que ABE te indique antes de la sesión grupal.',
    ],
    done: [
      ['5 slides and 3 questions are shared with ABE.', '5 diapositivas y 3 preguntas están compartidas con ABE.'],
      ['The slides use plain words and no pictures of children.', 'Las diapositivas usan palabras sencillas y no tienen imágenes de niños.'],
      ['ABE has reviewed them.', 'ABE las revisó.'],
      ['You completed the safeguarding briefing.', 'Completaste la orientación sobre protección infantil.'],
      ['The session is a group with parents present; no one-on-one or private messages.', 'La sesión es en grupo con los padres presentes; no hay contacto individual ni mensajes privados.'],
    ],
    prereq: [
      ['The safeguarding briefing from ABE, and a group session date set by ABE', 'La orientación sobre protección infantil de ABE y una fecha de sesión grupal fijada por ABE'],
    ],
    next: ['P01', 'P02'],
  },
  {
    id: 'P04',
    track: 'family',
    emoji: '🧭',
    title: ['Nonprofit advisor', 'Asesor para una organización sin fines de lucro'],
    summary: [
      'Give ABE’s board one hour of advice each month on finance, fundraising, impact measurement or tech.',
      'Da a la junta de ABE una hora de asesoría al mes sobre finanzas, recaudación, medición de impacto o tecnología.',
    ],
    format: 'ongoing',
    hours: 1,
    team: ['1–2 people', '1–2 personas'],
    skills: [
      ['Finance, fundraising, impact measurement or technology', 'Finanzas, recaudación, medición de impacto o tecnología'],
      ['Clear communication', 'Comunicación clara'],
    ],
    where: 'remote',
    audience: ['corporate'],
    status: 'open',
    why: [
      'ABE is volunteer-run. An hour of experienced advice can save our board months of trial and error and help us serve families better.',
      'ABE funciona con voluntarios. Una hora de asesoría con experiencia puede ahorrarle a nuestra junta meses de ensayo y error y ayudarnos a servir mejor a las familias.',
    ],
    build: [
      'A monthly one-hour call with ABE’s board on one question they bring: finance, fundraising strategy, measuring impact or tech. After the first call you write a half-page note with your advice and 3 next steps.',
      'Una llamada mensual de una hora con la junta de ABE sobre una pregunta que ellos traen: finanzas, estrategia de recaudación, medición de impacto o tecnología. Después de la primera llamada escribes una nota de media página con tu consejo y 3 próximos pasos.',
    ],
    reference: [
      { label: ['ABE 2027 plan: what the board is working on', 'Plan 2027 de ABE: en qué trabaja la junta'], url: 'https://aariasblueelephant.org/events/2027/' },
    ],
    provided: [
      ['The board’s question for the call, written in general terms', 'La pregunta de la junta para la llamada, escrita en términos generales'],
      ['A short list of public facts about ABE', 'Una lista breve de datos públicos sobre ABE'],
      ['A half-page note template', 'Una plantilla de nota de media página'],
    ],
    steps: [
      { min: 10, text: ['Read the board’s question and the public ABE facts list.', 'Lee la pregunta de la junta y la lista de datos públicos de ABE.'] },
      { min: 10, text: ['Write 3 questions you want to ask the board before you advise.', 'Escribe 3 preguntas que quieras hacerle a la junta antes de aconsejar.'] },
      { min: 20, text: ['Join the one-hour call as the advisor: ask your questions, give your advice in plain words and note anything the board should try first.', 'Participa en la llamada de una hora como asesor: haz tus preguntas, da tu consejo con palabras sencillas y anota lo que la junta debería probar primero.'] },
      { min: 5, text: ['Write the half-page note: your advice and 3 next steps. Share it with ABE.', 'Escribe la nota de media página: tu consejo y 3 próximos pasos. Compártela con ABE.'] },
    ],
    deliverable: [
      'A half-page advice note with 3 next steps, shared with ABE in the place ABE gives you after each call.',
      'Una nota de media página con 3 próximos pasos, compartida con ABE en el lugar que ABE te indique después de cada llamada.',
    ],
    done: [
      ['You took part in the first one-hour call with the board.', 'Participaste en la primera llamada de una hora con la junta.'],
      ['The note has your advice and 3 next steps.', 'La nota tiene tu consejo y 3 próximos pasos.'],
      ['The note is shared with ABE.', 'La nota está compartida con ABE.'],
      ['You were not given donor, family or registration data, or access to any ABE system.', 'No se te dieron datos de donantes, familias ni inscritos, ni acceso a ningún sistema de ABE.'],
    ],
    next: ['P01', 'P02'],
  },
];
