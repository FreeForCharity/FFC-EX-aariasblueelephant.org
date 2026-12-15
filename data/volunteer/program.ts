/**
 * Volunteer program — the parts that are not individual opportunities:
 * formats, the 15-minute welcome, how work is shared, the rules, team
 * packages, "adopt a program" for companies, and students & families.
 * Bilingual: every string is [English, Español].
 *
 * Careful with matching: employer volunteer-matching rules differ and ABE has
 * NOT confirmed Microsoft's (or anyone's) rules in writing yet. Never promise
 * that hours will be matched, that the welcome counts, or that students'
 * hours are matched. Each person logs only their own time.
 */
import type { L, Format, Track, Where } from './types';

export const FORMATS: { key: Format; emoji: string; label: L; length: L; blurb: L }[] = [
  {
    key: 'sprint', emoji: '🥪', label: ['Lunch sprint', 'Hora del almuerzo'], length: ['1 hour', '1 hora'],
    blurb: ['About 45 minutes of work in your browser on your own. As a team, add a live welcome and closing with ABE (about 70 minutes in all). No installs, no code. Perfect for a lunch break.',
            'Unos 45 minutos de trabajo en tu navegador por tu cuenta. En equipo, se suman la bienvenida y el cierre en vivo con ABE (unos 70 minutos en total). Sin instalar nada ni programar. Ideal para la hora del almuerzo.'],
  },
  {
    key: 'half', emoji: '🌤️', label: ['Half day', 'Medio día'], length: ['4 hours', '4 horas'],
    blurb: ['A focused block for research, design or a small code fix. Finish one complete piece we can use right away.',
            'Un bloque enfocado para investigación, diseño o un pequeño arreglo de código. Termina una pieza completa que podamos usar de inmediato.'],
  },
  {
    key: 'full', emoji: '☀️', label: ['Full day', 'Día completo'], length: ['8 hours', '8 horas'],
    blurb: ['A team build day: a grant draft, an illustration set or a game feature, from start to finish.',
            'Un día de trabajo en equipo: un borrador de subvención, un set de ilustraciones o una función de un juego, de principio a fin.'],
  },
  {
    key: 'ongoing', emoji: '🔁', label: ['Ongoing', 'Continuo'], length: ['A few hours a month', 'Unas horas al mes'],
    blurb: ['A regular role: lead a parent seminar, host our online events or advise our board.',
            'Un rol regular: dar un seminario para padres, organizar nuestros eventos en línea o asesorar a nuestra junta.'],
  },
];

export const TRACKS: { key: Track; emoji: string; label: L; blurb: L }[] = [
  { key: 'sports', emoji: '🏀', label: ['Special Olympics games', 'Juegos de Olimpiadas Especiales'],
    blurb: ['Help build learning games for our 2027 Special Olympics sports: basketball, track & field and soccer, modelled on our Softball Stars game.',
            'Ayuda a crear juegos para nuestros deportes de Olimpiadas Especiales 2027: básquetbol, atletismo y fútbol, siguiendo el modelo de nuestro juego Softball Stars.'] },
  { key: 'training', emoji: '🏅', label: ['Special Olympics training', 'Entrenamiento de Olimpiadas Especiales'],
    blurb: ['Plan practices, make station signs and welcome packets, and help on practice days for our 2027 junior athletes.',
            'Planea prácticas, haz letreros de estaciones y paquetes de bienvenida, y ayuda en los días de práctica de nuestros atletas juveniles 2027.'] },
  { key: 'events', emoji: '🎪', label: ['Community events', 'Eventos comunitarios'],
    blurb: ['Plan our egg hunt, bike rodeo, Halloween, Christmas and Inclusion Festival, make the signs, and help on the day.',
            'Planea nuestra búsqueda de huevos, rodeo de bicicletas, Halloween, Navidad y Festival de Inclusión, haz los letreros y ayuda el día del evento.'] },
  { key: 'outings', emoji: '🏕️', label: ['Trips & outdoor days', 'Paseos y días al aire libre'],
    blurb: ['Scout trails and beaches, plan our camping trip and picnic, and make trip previews so every family can come along.',
            'Explora senderos y playas, planea nuestro campamento y picnic, y crea avances del paseo para que todas las familias puedan venir.'] },
  { key: 'games', emoji: '🎮', label: ['Learning games & tools', 'Juegos y herramientas'],
    blurb: ['Play, review, design and build free learning games and tools for neurodivergent kids.',
            'Juega, revisa, diseña y crea juegos y herramientas gratuitas para niños neurodivergentes.'] },
  { key: 'fundraising', emoji: '💛', label: ['Grants & fundraising', 'Subvenciones y recaudación'],
    blurb: ['Research funders, draft grant sections and design sponsor materials. We send everything ourselves.',
            'Investiga financiadores, redacta secciones de subvenciones y diseña materiales para patrocinadores. Nosotros enviamos todo.'] },
  { key: 'admin', emoji: '📊', label: ['Admin & spreadsheets', 'Administración y hojas de cálculo'],
    blurb: ['Excel and Sheets projects, research and planning that keep a volunteer-run nonprofit running.',
            'Proyectos en Excel y Sheets, investigación y planificación que mantienen funcionando a una organización de voluntarios.'] },
  { key: 'comms', emoji: '📣', label: ['Design & communications', 'Diseño y comunicación'],
    blurb: ['Flyers, captions, newsletters and visual schedules, always in English and Spanish.',
            'Volantes, subtítulos, boletines y horarios visuales, siempre en inglés y español.'] },
  { key: 'family', emoji: '🎓', label: ['Share your expertise', 'Comparte tu experiencia'],
    blurb: ['Lead a parent seminar, host an online event or advise our board.',
            'Da un seminario para padres, organiza un evento en línea o asesora a nuestra junta.'] },
  { key: 'hands', emoji: '📦', label: ['Hands-on from home', 'Manos a la obra desde casa'],
    blurb: ['Pack sensory kits, write cheer cards for our athletes and prepare picture cards.',
            'Arma kits sensoriales, escribe tarjetas de ánimo para nuestros atletas y prepara tarjetas con imágenes.'] },
];

/** Team sessions open with a live 15-minute welcome; people volunteering on
 *  their own skip it and read the one-minute BEFORE_YOU_START checklist. */
export const WELCOME: { title: L; body: L; points: L[] } = {
  title: ['Team sessions open and close live with ABE', 'Las sesiones en equipo abren y cierran en vivo con ABE'],
  body: ['When you volunteer as a team, someone from ABE joins live (online or in person) for a 15-minute welcome: who we are, the families we serve, how your work will be used and the few safety rules. We come back for a short closing to see what you made and say thank you. On your own? No intro needed: read the one-minute "Before you start" list on the project and begin.',
         'Cuando haces voluntariado en equipo, alguien de ABE se conecta en vivo (en línea o en persona) para una bienvenida de 15 minutos: quiénes somos, a qué familias servimos, cómo se usará su trabajo y las pocas reglas de seguridad. Volvemos para un breve cierre para ver lo que hicieron y darles las gracias. ¿Lo haces por tu cuenta? No necesitas introducción: lee la lista de un minuto "Antes de empezar" del proyecto y comienza.'],
  points: [
    ['Who we are and why we do this', 'Quiénes somos y por qué lo hacemos'],
    ['How your piece will be used', 'Cómo se usará tu trabajo'],
    ['Where to put your work and who reviews it', 'Dónde dejar tu trabajo y quién lo revisa'],
    ['The safety and privacy rules', 'Las reglas de seguridad y privacidad'],
  ],
};

/** How work flows. */
export const HOW: { emoji: string; title: L; body: L }[] = [
  { emoji: '1️⃣', title: ['Pick an opportunity', 'Elige una oportunidad'],
    body: ['Each open project is a complete mini plan: what to make, what to read first, step-by-step to-dos with times, and what "done" looks like.',
           'Cada tarjeta es un mini proyecto completo: qué hacer, qué leer primero, pasos con tiempos y cómo se ve "terminado".'] },
  { emoji: '2️⃣', title: ['Start, or reserve a spot', 'Empieza o reserva un lugar'],
    body: ['Open projects with a template need no account: download it and begin. Sign in with Google only to reserve a limited spot or join in person.',
           'Los proyectos abiertos con plantilla no necesitan cuenta: descárgala y empieza. Inicia sesión con Google solo para reservar un lugar limitado o participar en persona.'] },
  { emoji: '3️⃣', title: ['Do the work', 'Haz el trabajo'],
    body: ['Lunch sprints happen in your browser: Google Sheets, Docs, Slides, Canva or Figma. Code work goes through GitHub (fork + pull request).',
           'Los sprints de almuerzo se hacen en tu navegador: Google Sheets, Docs, Slides, Canva o Figma. El código va por GitHub (fork + pull request).'] },
  { emoji: '4️⃣', title: ['We review and use it', 'Lo revisamos y lo usamos'],
    body: ['We review within about a week and tell you where your work ended up. Anything a child will see is checked by our team first.',
           'Revisamos en aproximadamente una semana y te contamos dónde quedó tu trabajo. Todo lo que verá un niño lo revisa primero nuestro equipo.'] },
  { emoji: '5️⃣', title: ['Log your hours', 'Registra tus horas'],
    body: ['Log your own time in Benevity (or your company’s platform) and we aim to confirm it within about a week.',
           'Registra tu propio tiempo en Benevity (o la plataforma de tu empresa) y buscamos confirmarlo en aproximadamente una semana.'] },
];

/** Rules every volunteer agrees to. */
export const RULES: L[] = [
  ['You never get family, donor or registration data, our Dashboard, our database or any passwords. You won’t need them.',
   'Nunca recibirás datos de familias, donantes ni inscripciones, ni acceso a nuestro panel, base de datos o contraseñas. No los necesitarás.'],
  ['No real children’s photos or names, and no AI-generated images of children.',
   'Nada de fotos ni nombres reales de niños, ni imágenes de niños generadas con IA.'],
  ['Anything a child or family will see is in English and Spanish, and our team reviews it before it is used.',
   'Todo lo que verá un niño o una familia está en inglés y español, y nuestro equipo lo revisa antes de usarlo.'],
  ['You draft, we send: please don’t contact families, venues, funders or media on ABE’s behalf.',
   'Tú preparas, nosotros enviamos: por favor no contactes a familias, lugares, financiadores ni medios en nombre de ABE.'],
  ['Follow your employer\u2019s volunteering policy. For code or creative work, use personal accounts unless your company approved the project, and only original or properly licensed assets.',
   'Sigue la política de voluntariado de tu empleador. Para código o trabajo creativo, usa cuentas personales salvo que tu empresa haya aprobado el proyecto, y solo recursos originales o con la licencia correcta.'],
  ['Remote volunteers never contact children directly. In-person work with kids requires a background check.',
   'Los voluntarios a distancia nunca contactan directamente a niños. Trabajar en persona con niños requiere verificación de antecedentes.'],
];

/** What a team session looks like (shown for the lunch session: 45 minutes of work plus
 *  the live welcome and closing, about 70 minutes). ABE is live for the
 *  welcome and the closing (AJ, Dec 14 2026). */
export const TEAM_SESSION: { time: L; title: L; body: L; live?: boolean }[] = [
  { time: ['0:00–0:15', '0:00–0:15'], title: ['Welcome, live with ABE', 'Bienvenida en vivo con ABE'], live: true,
    body: ['Who we are, the families we serve, how your work will be used, and the few safety and privacy rules.',
           'Quiénes somos, a qué familias servimos, cómo se usará su trabajo y las pocas reglas de seguridad y privacidad.'] },
  { time: ['0:15–1:00', '0:15–1:00'], title: ['The work', 'El trabajo'],
    body: ['Split into pairs or small groups. Each group takes a task from the package and follows its step-by-step plan.',
           'Se dividen en parejas o grupos pequeños. Cada grupo toma una tarea del paquete y sigue su plan paso a paso.'] },
  { time: ['1:00–1:10', '1:00–1:10'], title: ['Closing, live with ABE', 'Cierre en vivo con ABE'], live: true,
    body: ['Each group shares one thing it made, the team sends its work to ABE, and we say thank you. Everyone gets the team certificate link and how to log their hours.',
           'Cada grupo comparte algo que hizo, el equipo nos envía su trabajo y les damos las gracias. Todos reciben el enlace al certificado de equipo y cómo registrar sus horas.'] },
  { time: ['Within about a week', 'En aproximadamente una semana'], title: ['Where your work went', 'Dónde quedó su trabajo'],
    body: ['We review everything, tell your team where it is being used, and confirm logged hours.',
           'Revisamos todo, le contamos a tu equipo dónde se está usando y confirmamos las horas registradas.'] },
];
export const TEAM_SESSION_NOTE: L = [
  'Half and full days follow the same shape, with the welcome and closing on top of the work time: a 15-minute welcome, two work blocks with a break, and a 15-minute closing.',
  'El medio día y el día completo siguen la misma forma, con la bienvenida y el cierre además del tiempo de trabajo: una bienvenida de 15 minutos, dos bloques de trabajo con un descanso y un cierre de 15 minutos.',
];

/** Ready-made team packages built from catalog ids. */
export const PACKAGES: { key: string; emoji: string; title: L; format: Format; team: L; blurb: L; ids: string[] }[] = [
  { key: 'lunch-review', emoji: '🥪', title: ['Lunch-time game review', 'Revisión de juegos a la hora del almuerzo'], format: 'sprint', team: ['3–12 people', '3–12 personas'],
    blurb: ['Everyone plays one of our games against our review checklist and sends their top 3 recommendations. We apply them.',
            'Cada persona juega uno de nuestros juegos con nuestra lista de revisión y envía sus 3 mejores recomendaciones. Nosotros las aplicamos.'],
    ids: ['G01', 'G06', 'G07', 'S11'] },
  { key: 'lunch-helpers', emoji: '🥪', title: ['Lunch-hour helpers', 'Ayuda a la hora del almuerzo'], format: 'sprint', team: ['3–12 people', '3–12 personas'],
    blurb: ['Everyone picks one: alt text for our site, a plain-language rewrite, sensory-friendly places in their city, or which employers match volunteer hours.',
            'Cada persona elige uno: texto alternativo para nuestro sitio, una reescritura en lenguaje sencillo, lugares amigables con lo sensorial en su ciudad o qué empresas igualan horas de voluntariado.'],
    ids: ['C08', 'C09', 'A10', 'F13'] },
  { key: 'cue-cards', emoji: '🏀', title: ['Sports cue-card sprint', 'Sprint de tarjetas deportivas'], format: 'sprint', team: ['4–12 people', '4–12 personas'],
    blurb: ['Split into small groups and write the bilingual cue cards our Special Olympics games will read aloud.',
            'Tu equipo se divide en grupos pequeños y escribe las tarjetas bilingües que nuestros juegos de Olimpiadas Especiales leerán en voz alta.'],
    ids: ['S01', 'S02', 'S03', 'S06', 'S07', 'S08', 'S09'] },
  { key: 'grantathon', emoji: '💛', title: ['Grant-a-thon', 'Maratón de subvenciones'], format: 'half', team: ['3–8 people', '3–8 personas'],
    blurb: ['Research funders, build our grant calendar and draft sections of a live application.',
            'Tu equipo investiga financiadores, arma nuestro calendario de subvenciones y redacta secciones de una solicitud real.'],
    ids: ['F01', 'F03', 'F02'] },
  { key: 'access-day', emoji: '♿', title: ['Accessibility & Spanish day', 'Día de accesibilidad y español'], format: 'full', team: ['4–10 people', '4–10 personas'],
    blurb: ['Test every game for touch, keyboard and calm design, and review the Spanish across the site.',
            'Tu equipo prueba cada juego con pantalla táctil, teclado y diseño tranquilo, y revisa el español de todo el sitio.'],
    ids: ['G01', 'G06', 'G07', 'G11', 'C06'] },
  { key: 'build-day', emoji: '🛠️', title: ['Game build day', 'Día de construcción de juegos'], format: 'full', team: ['5–12 people', '5–12 personas'],
    blurb: ['Designers, artists, writers and developers take one game feature from plan to a finished, tested change in a day.',
            'Diseñadores, artistas, escritores y programadores llevan una función de un juego del plan a un cambio terminado y probado en un día.'],
    ids: ['G02', 'G03', 'S05', 'G09', 'S12'] },
  { key: 'trip-day', emoji: '🏕️', title: ['Trip planning day', 'Día de planeación de paseos'], format: 'half', team: ['4–10 people', '4–10 personas'],
    blurb: ['Scout trails and beaches, draft the camping and picnic plans, and make the picture previews families use to get ready.',
            'Tu equipo explora senderos y playas, prepara los planes del campamento y del picnic, y hace los avances con imágenes que usan las familias para prepararse.'],
    ids: ['O01', 'O02', 'O03', 'O05'] },
  { key: 'practice-plan', emoji: '🏅', title: ['Special Olympics season prep', 'Preparación de temporada de Olimpiadas Especiales'], format: 'half', team: ['3–8 people', '3–8 personas'],
    blurb: ['Build a sport’s practice plan, station signs, equipment list and family welcome packet, ready for the coaches.',
            'Tu equipo arma el plan de prácticas de un deporte, los letreros de estaciones, la lista de equipo y el paquete de bienvenida para familias, listos para los entrenadores.'],
    ids: ['T01', 'T02', 'T04', 'T05'] },
  { key: 'kit-day', emoji: '📦', title: ['Sensory kit packing', 'Armado de kits sensoriales'], format: 'half', team: ['6–20 people', '6–20 personas'],
    blurb: ['Pack HERO sensory kits for families and first responders at your office or at home, plus cheer cards for our athletes.',
            'Tu equipo arma kits sensoriales HERO para familias y personal de emergencias en la oficina o en casa, además de tarjetas de ánimo para nuestros atletas.'],
    ids: ['H01', 'H02'] },
];

/** "Adopt a program" for a company team, sponsored by a director/leader. */
export const ADOPT: { title: L; body: L; gets: L[]; gives: L[]; limits: L[]; examples: L[] } = {
  title: ['Adopt a program', 'Adopta un programa'],
  body: ['A director or team lead adopts one ABE program for a season. The team volunteers on it regularly, and we keep them close to the results.',
         'Un director o líder de equipo adopta un programa de ABE durante una temporada. El equipo colabora con él de forma regular y nosotros los mantenemos cerca de los resultados.'],
  examples: [
    ['Basketball Stars game squad (season starts in February)', 'Equipo del juego Basketball Stars (la temporada empieza en febrero)'],
    ['Track & field or soccer game squad', 'Equipo del juego de atletismo o de fútbol'],
    ['Grants team for the year', 'Equipo de subvenciones del año'],
    ['HERO sensory kit drive', 'Campaña de kits sensoriales HERO'],
  ],
  gives: [
    ['A leader who sponsors it and one contact person', 'Un líder que lo patrocina y una persona de contacto'],
    ['A monthly lunch sprint plus one half- or full-day session a quarter', 'Un sprint de almuerzo al mes y una sesión de medio día o día completo cada trimestre'],
    ['Optional: a team sponsorship of our Special Olympics jerseys', 'Opcional: un patrocinio de equipo para las camisetas de Olimpiadas Especiales'],
  ],
  gets: [
    ['A ready plan of tasks for the season, with a named ABE reviewer', 'Un plan de tareas listo para la temporada, con una persona de ABE asignada para revisar'],
    ['A short update each quarter on what your work made possible', 'Una breve actualización cada trimestre sobre lo que tu trabajo hizo posible'],
    ['Your team thanked on our volunteer page and thank-you strip (company names and logos only with your company’s written OK)', 'Agradecimiento a tu equipo en nuestra página de voluntarios y franja de agradecimientos (nombres y logos de empresas solo con permiso escrito de tu empresa)'],
  ],
  limits: [
    ['No logos or ads inside children’s gameplay, and ABE has the final say on anything children see.',
     'No hay logotipos ni anuncios dentro del juego de los niños, y ABE tiene la última palabra sobre todo lo que ven los niños.'],
    ['No access to family or donor data.', 'Sin acceso a datos de familias o donantes.'],
  ],
};

/** High-school students (coming later) and parent + teen pairs. */
export const STUDENTS: { title: L; badge: L; body: L; points: L[] } = {
  title: ['High-school students & families', 'Estudiantes de preparatoria y familias'],
  badge: ['Coming in 2027', 'Próximamente en 2027'],
  body: ['Students will be able to earn service hours on simple, safe tasks: game reviews, cue cards, cheer cards and kit packing. A parent can join and work on their own task alongside their teen.',
         'Los estudiantes podrán obtener horas de servicio comunitario con tareas sencillas y seguras: revisiones de juegos, tarjetas deportivas, tarjetas de ánimo y armado de kits. Un padre o madre puede unirse y trabajar en su propia tarea junto a su hijo o hija.'],
  points: [
    ['A parent or guardian signs up with the student and gives consent.', 'Un padre, madre o tutor se inscribe con el estudiante y da su consentimiento.'],
    ['We sign school service-hour forms for completed work.', 'Firmamos los formularios de horas de servicio de la escuela por el trabajo completado.'],
    ['Students never join adult group chats or get private messages from volunteers.', 'Los estudiantes nunca se unen a chats de adultos ni reciben mensajes privados de voluntarios.'],
    ['Each person logs only their own hours. Employer matching usually applies to employees only, so check your company’s rules.',
     'Cada persona registra solo sus propias horas. Las empresas suelen igualar solo las horas de sus empleados, así que revisa las reglas de tu empresa.'],
  ],
};

export const MATCHING_NOTE: L = [
  'Many employers, through Benevity and similar platforms, donate to the charity for the hours their employees volunteer. Rules differ by company (what counts, rates and yearly limits), so please check yours. We approve logged hours every week.',
  'Muchas empresas, a través de Benevity y plataformas similares, donan a la organización por las horas que sus empleados hacen de voluntariado. Las reglas cambian según la empresa (qué cuenta, montos y límites anuales), así que revisa las tuyas. Aprobamos las horas registradas cada semana.',
];

export const STATUS_LABEL: Record<'open' | 'soon' | 'core' | 'full' | 'closed', L> = {
  open: ['Open now', 'Abierta'],
  soon: ['Coming soon', 'Próximamente'],
  core: ['Core team', 'Equipo central'],
  full: ['Full: join the waitlist', 'Completo: lista de espera'],
  closed: ['Closed for now', 'Cerrada por ahora'],
};

export const WHERE_LABEL: Record<'remote' | 'inperson', L> = {
  remote: ['Remote', 'A distancia'],
  inperson: ['In person', 'En persona'],
};

export const AUDIENCE_LABEL: Record<'corporate' | 'student' | 'family' | 'adopt', L> = {
  corporate: ['Employees & teams', 'Empleados y equipos'],
  student: ['Students, from 2027 (with a guardian)', 'Estudiantes, desde 2027 (con un tutor)'],
  family: ['Parent + teen', 'Padre/madre + adolescente'],
  adopt: ['Adopt-a-program teams', 'Equipos que adoptan un programa'],
};

/**
 * Benevity / employer volunteer hours. Steps differ by company, so keep this
 * general and never promise a match. ABE is approved on Benevity
 * (EIN 39-4799956). Volunteers log ONLY their own time.
 */
export const BENEVITY: { title: L; intro: L; steps: { emoji: string; title: L; body: L }[]; logAs: L; fine: L } = {
  title: ['Log your volunteer hours', 'Registra tus horas de voluntariado'],
  intro: ['Many companies turn volunteer hours into a donation through Benevity or a similar giving platform. Here’s how to make sure your time counts.',
          'Muchas empresas convierten las horas de voluntariado en una donación a través de Benevity u otra plataforma similar. Así te aseguras de que tu tiempo cuente.'],
  steps: [
    { emoji: '🔎', title: ['Check your company’s rules', 'Revisa las reglas de tu empresa'],
      body: ['Look up your volunteer program: what counts (remote, skills-based, orientation), any rewards per hour and any yearly limit.',
             'Consulta tu programa de voluntariado: qué cuenta (a distancia, por habilidades, orientación), si hay recompensa por hora y si hay un límite anual.'] },
    { emoji: '🐘', title: ['Find us', 'Encuéntranos'],
      body: ['In your company’s giving portal, search for "Aaria’s Blue Elephant" or our EIN 39-4799956.',
             'En el portal de donaciones de tu empresa, busca "Aaria’s Blue Elephant" o nuestro EIN 39-4799956.'] },
    { emoji: '📝', title: ['Log your time after the session', 'Registra tu tiempo después de la sesión'],
      body: ['Add a volunteer-time entry for us with the date, your own hours and the project name and code (copy the line on each project page).',
             'Agrega un registro de tiempo de voluntariado para nosotros con la fecha, tus propias horas y el nombre y código del proyecto (copia la línea de cada página de proyecto).'] },
    { emoji: '✅', title: ['We verify it', 'Nosotros lo verificamos'],
      body: ['If your company asks us to confirm your hours, we confirm hours for work we’ve received and reviewed, usually within a week.',
             'Si tu empresa nos pide confirmar tus horas, confirmamos las horas del trabajo que recibimos y revisamos, normalmente en una semana.'] },
    { emoji: '💙', title: ['Direct any reward to us', 'Destina la recompensa a nosotros'],
      body: ['If your company gives a reward for your hours, you can choose Aaria’s Blue Elephant to receive it.',
             'Si tu empresa da una recompensa por tus horas, puedes elegir que la reciba Aaria’s Blue Elephant.'] },
  ],
  logAs: ['Copy this into your volunteer-time entry', 'Copia esto en tu registro de tiempo de voluntariado'],
  fine: ['Log only your own time. Students’ hours usually aren’t matched by employers, but we’re happy to sign school service-hour forms.',
         'Registra solo tu propio tiempo. Las empresas no suelen igualar las horas de estudiantes, pero con gusto firmamos los formularios de horas de servicio de la escuela.'],
};

/** What ABE staff do in Benevity (shown in Dashboard → Volunteer projects only). */
export const BENEVITY_ADMIN: L[] = [
  ['Keep ABE’s Benevity charity profile current: description, logo, website, contact email.', 'Mantén al día el perfil de ABE en Benevity: descripción, logo, sitio web, correo de contacto.'],
  ['Post open projects as volunteer opportunities in Benevity (title, code, link to the project page), so employees can find and join them there.', 'Publica los proyectos abiertos como oportunidades de voluntariado en Benevity (título, código, enlace a la página del proyecto) para que los empleados los encuentren y se unan ahí.'],
  ['Every week: open hour-verification requests in Benevity and approve only those that match a session recorded here (team, date, people, hours).', 'Cada semana: abre las solicitudes de verificación de horas en Benevity y aprueba solo las que coincidan con una sesión registrada aquí (equipo, fecha, personas, horas).'],
  ['After every session, record it here with "Mark a session complete" (it feeds the thank-you wall and the hour totals).', 'Después de cada sesión, regístrala aquí con "Marcar una sesión como completada" (alimenta el muro de agradecimientos y el total de horas).'],
  ['Keep proof for verification: the sign-in sheet for group sessions (first name, last initial, company, minutes), or the handed-in work for solo projects.', 'Guarda el respaldo para la verificación: la hoja de asistencia de sesiones grupales (nombre, inicial del apellido, empresa, minutos) o el trabajo entregado en proyectos individuales.'],
  ['When volunteer rewards arrive as donations, note them in the donation records with the company name.', 'Cuando lleguen recompensas de voluntariado como donaciones, anótalas en los registros de donaciones con el nombre de la empresa.'],
  ['Ask each company in writing what counts (remote, orientation, 1-hour sessions), the reward rate and yearly limits, and update the page if needed.', 'Pregunta por escrito a cada empresa qué cuenta (a distancia, orientación, sesiones de 1 hora), el monto de la recompensa y los límites anuales, y actualiza la página si hace falta.'],
];

/** What volunteering (and any employer match it brings) helps make possible. Everything is free for children and families. */
export const FUNDS: { emoji: string; title: L; body: L }[] = [
  { emoji: '🏅', title: ['Special Olympics practices', 'Prácticas de Olimpiadas Especiales'],
    body: ['Year-round junior athlete practices: basketball, track & field, softball and soccer, with jerseys, water and snacks.', 'Prácticas todo el año para atletas juveniles: básquetbol, atletismo, softbol y fútbol, con camisetas, agua y refrigerios.'] },
  { emoji: '🎪', title: ['Inclusive community events', 'Eventos comunitarios inclusivos'],
    body: ['Sensory-friendly egg hunt, bike rodeo, Halloween, Christmas and our Inclusion Festival.', 'Búsqueda de huevos amigable con lo sensorial, rodeo de bicicletas, Halloween, Navidad y nuestro Festival de Inclusión.'] },
  { emoji: '🏕️', title: ['Camping, hikes and beach days', 'Campamento, caminatas y días de playa'],
    body: ['Outdoor family experiences that many of our families would not otherwise get to enjoy.', 'Experiencias familiares al aire libre que muchas de nuestras familias no podrían disfrutar de otra forma.'] },
  { emoji: '🧸', title: ['HERO sensory kits', 'Kits sensoriales HERO'],
    body: ['Calming kits for families and first responders.', 'Kits para calmarse, para familias y personal de emergencias.'] },
  { emoji: '🎮', title: ['Free learning games', 'Juegos educativos gratuitos'],
    body: ['Bilingual games that help kids practise everyday skills, with no ads and no personal data.', 'Juegos bilingües que ayudan a practicar habilidades diarias, sin anuncios ni datos personales.'] },
];

export const FUNDS_NOTE: L = [
  'Everything we run is 100% free for children and families, and every one of us, including our executive team, is an unpaid volunteer. Your time builds it, and if your company matches volunteer hours, that donation pays for sensory kits, jerseys, food, supplies, trips and day-to-day costs.',
  'Todo lo que hacemos es 100% gratis para niños y familias, y todos nosotros, incluido nuestro equipo directivo, somos voluntarios sin sueldo. Tu tiempo lo construye y, si tu empresa iguala las horas de voluntariado, esa donación paga kits sensoriales, camisetas, comida, materiales, paseos y gastos diarios.',
];

/** Why volunteer with ABE — the three reasons shown near the top of the catalog. */
export const WHY: { key: string; title: L; body: L }[] = [
  { key: 'impact', title: ['Your hour becomes real help', 'Tu hora se convierte en ayuda real'],
    body: ['Everything you make helps our programs for neurodivergent kids: practices, events, trips, sensory kits and games. All of it is 100% free for families.',
           'Todo lo que haces ayuda a nuestros programas para niños neurodivergentes: prácticas, eventos, paseos, kits sensoriales y juegos. Todo es 100% gratis para las familias.'] },
  { key: 'fund', title: ['Your hours can become a donation', 'Tus horas pueden convertirse en una donación'],
    body: ['Many companies donate for the time their employees volunteer. Log your hours on Benevity or your company’s giving platform, and if your company offers volunteer grants, that donation can come to ABE.',
           'Muchas empresas donan por el tiempo que sus empleados dedican al voluntariado. Registra tus horas en Benevity o en la plataforma de tu empresa, y si tu empresa ofrece donaciones por voluntariado, esa donación puede llegar a ABE.'] },
  { key: 'community', title: ['Join an inclusive community', 'Únete a una comunidad inclusiva'],
    body: ['Meet neighbors and colleagues who care, see the difference at our events, and help build a California where every child belongs.',
           'Conoce a vecinos y colegas a quienes les importa, mira la diferencia en nuestros eventos y ayuda a construir una California donde cada niño pertenece.'] },
  { key: 'badge', title: ['Get thanked and share it', 'Recibe un agradecimiento y compártelo'],
    body: ['Finish a project and tell us how it went: you get an "I volunteered" badge and a ready-made LinkedIn post, and your team can appear in our thank-you strip.',
           'Termina un proyecto y cuéntanos cómo te fue: recibes una insignia de "Fui voluntario" y un mensaje listo para LinkedIn, y tu equipo puede aparecer en nuestra franja de agradecimientos.'] },
];

/** How a logged hour can turn into funding (shown as a 4-step flow; never a promise). */
export const HOURS_FLOW: { title: L; body: L }[] = [
  { title: ['You volunteer', 'Haces voluntariado'], body: ['A 1-hour lunch sprint, a half day or a team day.', 'Un sprint de 1 hora, medio día o un día en equipo.'] },
  { title: ['You log your hours', 'Registras tus horas'], body: ['On Benevity or your company’s giving platform. We approve them there, usually within a week, for work we received or a session we ran.', 'En Benevity o en la plataforma de tu empresa. Las aprobamos ahí, por lo general en una semana, por el trabajo que recibimos o una sesión que organizamos.'] },
  { title: ['Your company may donate', 'Tu empresa puede donar'], body: ['If it has a volunteer-grant program, it gives to ABE for your time.', 'Si tiene un programa de donaciones por voluntariado, dona a ABE por tu tiempo.'] },
  { title: ['Kids benefit, for free', 'Los niños se benefician, gratis'], body: ['Sensory kits, jerseys, food, event supplies, trips and day-to-day costs, never a fee for families.', 'Kits sensoriales, camisetas, comida, materiales, paseos y gastos diarios, sin costo para las familias.'] },
];
export const HOURS_FLOW_NOTE: L = [
  'Programs differ by company: some give a set amount per hour, some only after a minimum number of hours, and some don’t offer one. Check yours. Even without a match, your hour is what makes these programs possible.',
  'Los programas varían según la empresa: algunas dan un monto por hora, otras solo después de cierto número de horas y otras no ofrecen ninguno. Revisa el tuyo. Aun sin una donación, tu hora es lo que hace posibles estos programas.',
];

/** What makes our learning games different (checked against the games' code). */
export const GAME_PROMISES: { title: L; body: L }[] = [
  { title: ['For every child', 'Para todos los niños'], body: ['Made with neurodivergent kids in mind, and fun for any child. Free, in English and Spanish, on Chromebooks, tablets and phones.', 'Pensados para niños neurodivergentes y divertidos para cualquier niño. Gratis, en inglés y español, en Chromebooks, tabletas y teléfonos.'] },
  { title: ['Never competitive', 'Nunca competitivos'], body: ['No leaderboards and no playing against other kids. Any best score stays on the child’s own device.', 'Sin tablas de posiciones ni competir contra otros niños. Cualquier mejor puntaje se queda en el dispositivo del niño.'] },
  { title: ['No pressure', 'Sin presión'], body: ['No "game over" screens and no messages that a child did something wrong. Starts are predictable, and a child can stop anytime.', 'Sin pantallas de "perdiste" ni mensajes de que el niño hizo algo mal. Los inicios son predecibles y el niño puede parar cuando quiera.'] },
  { title: ['No personal data', 'Sin datos personales'], body: ['No ads and no accounts. Inside the games we only count plays anonymously (game name and minutes), and the mobile app sends nothing.', 'Sin anuncios, sin cuentas y sin datos personales. Solo contamos partidas de forma anónima (nombre del juego y minutos), y la app móvil no envía nada.'] },
];

/** Badge choices for the share image. */
export const BADGES: { key: string; kicker: L; line: L }[] = [
  { key: 'volunteered', kicker: ['I VOLUNTEERED WITH', 'FUI VOLUNTARIO/A DE'], line: ["Aaria's Blue Elephant", "Aaria's Blue Elephant"] },
  { key: 'inclusive', kicker: ['I HELP BUILD', 'AYUDO A CONSTRUIR'], line: ['an inclusive community', 'una comunidad inclusiva'] },
];

/** Downloadable starter templates in public/volunteer-kit/, by opportunity id. */
const T_REVIEW = { label: ['Game review sheet (Excel)', 'Hoja de revisión de juegos (Excel)'] as L, url: '/volunteer-kit/game-review-sheet.xlsx' };
const T_CUES = { label: ['Cue cards sheet (Excel)', 'Hoja de tarjetas deportivas (Excel)'] as L, url: '/volunteer-kit/cue-cards-sheet.xlsx' };
export const TEMPLATES: Record<string, { label: L; url: string }[]> = {
  G01: [T_REVIEW], G06: [T_REVIEW], G07: [T_REVIEW], S11: [T_REVIEW],
  G16: [{ label: ['Bug Hunt Bingo card (print)', 'Tarjeta de Bingo de errores (imprimir)'], url: '/volunteer-kit/bug-hunt-bingo.html' }, T_REVIEW],
  G17: [{ label: ['Player cards (print)', 'Tarjetas de jugador (imprimir)'], url: '/volunteer-kit/player-cards.html' }, T_REVIEW],
  G18: [T_REVIEW], G19: [T_REVIEW], G20: [T_REVIEW], G21: [T_REVIEW], G22: [T_REVIEW], G23: [T_REVIEW],
  S01: [T_CUES], S02: [T_CUES], S03: [T_CUES], S06: [T_CUES], S07: [T_CUES], S08: [T_CUES], S09: [T_CUES], S18: [T_CUES],
  A01: [{ label: ['Venue research sheet (Excel)', 'Hoja de investigación de lugares (Excel)'], url: '/volunteer-kit/venue-research.xlsx' }],
  A04: [{ label: ['Volunteer hours ledger (Excel)', 'Registro de horas de voluntariado (Excel)'], url: '/volunteer-kit/volunteer-hours-ledger.xlsx' }],
  F01: [{ label: ['Grant prospects sheet (Excel)', 'Hoja de posibles financiadores (Excel)'], url: '/volunteer-kit/grant-prospects.xlsx' }],
  O01: [{ label: ['Trail scouting sheet (Excel)', 'Hoja de exploración de senderos (Excel)'], url: '/volunteer-kit/trail-scouting.xlsx' }],
};

/** The tangible things support pays for. */
export const PAYS_FOR: { key: string; label: L }[] = [
  { key: 'kits', label: ['Sensory kits', 'Kits sensoriales'] },
  { key: 'jerseys', label: ['Jerseys', 'Camisetas'] },
  { key: 'food', label: ['Food & snacks', 'Comida y refrigerios'] },
  { key: 'supplies', label: ['Event & art supplies', 'Materiales para eventos y arte'] },
  { key: 'transport', label: ['Trip transport', 'Transporte para paseos'] },
  { key: 'ops', label: ['Day-to-day costs: insurance, background checks', 'Gastos diarios: seguro, verificación de antecedentes'] },
];

export const ALL_VOLUNTEER: L = [
  '100% volunteer-run, including our executive team: no salaries, ever. Every program and event is free for families.',
  'Dirigida al 100% por voluntarios, incluido nuestro equipo directivo: sin salarios. Cada programa y evento es gratis para las familias.',
];

/** One-minute checklist for anyone volunteering on their own (no intro session). */
export const BEFORE_YOU_START: L[] = [
  ['You\u2019re helping neurodivergent kids, and every program is free for their families.', 'Estás ayudando a niños neurodivergentes, y cada programa es gratis para sus familias.'],
  ['Use the template on this page. When you\u2019re done, email it to info@aariasblueelephant.org with the project code in the subject; we aim to reply within about a week.', 'Usa la plantilla de esta página. Cuando termines, envíala a info@aariasblueelephant.org con el código del proyecto en el asunto; buscamos responder en aproximadamente una semana.'],
  ['By sending us your work, you agree ABE may use and adapt it.', 'Al enviarnos tu trabajo, aceptas que ABE pueda usarlo y adaptarlo.'],
  ['No family or donor data, no real children\u2019s photos or names, and no AI images of children.', 'Sin datos de familias o donantes, sin fotos ni nombres reales de niños y sin imágenes de niños hechas con IA.'],
  ['You draft, we send: please don\u2019t contact families, venues, funders or media for ABE.', 'Tú preparas, nosotros enviamos: por favor no contactes a familias, lugares, financiadores ni medios por ABE.'],
  ['Log all the real time you spent, prep included (see "What counts as hours"), on Benevity or your company\u2019s platform (copy the line below).', 'Registra todo el tiempo real que dedicaste, incluida la preparación (mira "Qué cuenta como horas"), en Benevity o en la plataforma de tu empresa (copia la línea de abajo).'],
];

/** Baseline needs on top of each project's own skills list. */
export const BASICS: Record<Where, L[]> = {
  remote: [['A computer with a web browser and email', 'Una computadora con navegador web y correo electrónico']],
  inperson: [['Age 18 or older', 'Tener 18 años o más'], ['A background check arranged by ABE before your first session', 'Una verificación de antecedentes gestionada por ABE antes de tu primera sesión']],
};

/** What counts as volunteer hours: all the real time, not just the "doing". */
export const HOURS_COUNT: { title: L; intro: L; counts: L[]; tips: L[] } = {
  title: ['What counts as hours', 'Qué cuenta como horas'],
  intro: ['All the real time you spend on the project counts, not just the making.', 'Cuenta todo el tiempo real que dedicas al proyecto, no solo el de hacerlo.'],
  counts: [
    ['Learning about ABE: our mission, the website, the games and who we serve', 'Conocer ABE: nuestra misión, el sitio web, los juegos y a quién servimos'],
    ['Reading this project page, the rules and the template', 'Leer esta página del proyecto, las reglas y la plantilla'],
    ['Thinking it through, research and planning', 'Pensarlo, investigar y planificar'],
    ['The work itself', 'El trabajo en sí'],
    ['Checking your work, writing your handoff note and sending it', 'Revisar tu trabajo, escribir tu nota de traspaso y enviarla'],
    ['The 15-minute team welcome, and any check-in with ABE', 'La bienvenida de 15 minutos del equipo y cualquier reunión con ABE'],
  ],
  tips: [
    ['Log your true time, rounded to the nearest 15 minutes. It\u2019s fine if it\u2019s more or less than our estimate.', 'Registra tu tiempo real, redondeado a los 15 minutos más cercanos. Está bien si es más o menos que nuestro cálculo.'],
    ['Keep it in proportion: on a 1-hour project, getting started and wrapping up usually take about 15 minutes in total.', 'Mantén la proporción: en un proyecto de 1 hora, empezar y cerrar suele tomar unos 15 minutos en total.'],
    ['Your employer\u2019s policy decides what it matches (some exclude travel time). Check it if you\u2019re not sure.', 'La política de tu empleador decide qué iguala (algunas no incluyen el tiempo de traslado). Revísala si tienes dudas.'],
  ],
};

/** What to do with unfinished work: every project is built to be picked up again. */
export const UNFINISHED: { title: L; intro: L; points: L[] } = {
  title: ['Didn\u2019t finish? That\u2019s OK', '¿No terminaste? No pasa nada'],
  intro: ['Every project is built so the next person can pick up where you stopped. Half-done work still helps.', 'Cada proyecto está pensado para que la siguiente persona continúe donde te quedaste. El trabajo a medias también ayuda.'],
  points: [
    ['Send what you have. Put PARTIAL and the project code in the email subject.', 'Envía lo que tengas. Pon PARCIAL y el código del proyecto en el asunto del correo.'],
    ['Add a short handoff note at the top: what\u2019s done, the step you stopped at, what\u2019s left, and anything tricky.', 'Agrega una nota de traspaso breve al inicio: qué está hecho, en qué paso te quedaste, qué falta y cualquier dificultad.'],
    ['Keep the template\u2019s layout and name the file with the project code and date, so it\u2019s easy to continue.', 'Mantén el formato de la plantilla y nombra el archivo con el código del proyecto y la fecha, para que sea fácil continuar.'],
    ['Log the real time you spent. It counts, finished or not.', 'Registra el tiempo real que dedicaste. Cuenta, lo hayas terminado o no.'],
    ['Want to finish it later? Say so in your note. Otherwise the next volunteer or team continues from your note.', '¿Quieres terminarlo después? Dilo en tu nota. Si no, el siguiente voluntario o equipo continúa a partir de tu nota.'],
    ['Teams: before the session ends, one person gathers everyone\u2019s pieces into one file and writes the note.', 'Equipos: antes de que termine la sesión, una persona junta las partes de todos en un solo archivo y escribe la nota.'],
  ],
};

/** What we collect from volunteers, and what we never collect. Keep in sync with
 *  pages/PrivacyPolicy.tsx (Volunteers section) and the real forms. */
export const PRIVACY: { title: L; intro: L; never: L[]; collect: { what: L; why: L }[]; note: L } = {
  title: ['Your privacy, and the privacy of the families we serve', 'Tu privacidad y la de las familias a las que servimos'],
  intro: ['Volunteer projects never involve data about children or families. Here is exactly what we ask from you, and when.',
          'Los proyectos de voluntariado nunca usan datos de niños ni de familias. Esto es exactamente lo que te pedimos y cuándo.'],
  never: [
    ['You never see or collect information about children or families, and no project asks you to.', 'Nunca ves ni recopilas información de niños o familias, y ningún proyecto te lo pide.'],
    ['Browsing projects and starting a self-serve project need no account and no form.', 'Ver proyectos y empezar uno por tu cuenta no requiere cuenta ni formulario.'],
    ['We never sell or share your details, and we never send your employer anything beyond confirming the hours you logged.', 'Nunca vendemos ni compartimos tus datos, y nunca enviamos a tu empleador nada más que la confirmación de las horas que registraste.'],
  ],
  collect: [
    { what: ['If you email us your work', 'Si nos envías tu trabajo por correo'],
      why: ['We see your email address and the file. We use them only to review your work and to check the hours you log.', 'Vemos tu correo y el archivo. Solo los usamos para revisar tu trabajo y verificar las horas que registras.'] },
    { what: ['If you log hours on Benevity or a similar platform', 'Si registras horas en Benevity u otra plataforma similar'],
      why: ['The platform shows us the entry you made (your name, the date and your hours) so we can approve it.', 'La plataforma nos muestra el registro que hiciste (tu nombre, la fecha y tus horas) para que podamos aprobarlo.'] },
    { what: ['If you fill in "How did it go?" (Google sign-in)', 'Si llenas "¿Cómo te fue?" (con Google)'],
      why: ['The project, date, hours, what you handed in, a rating, optional comments and how you would like to be named. Nothing appears on our site unless you tick the box and our team approves it.', 'El proyecto, la fecha, las horas, lo que entregaste, una calificación, comentarios opcionales y cómo quieres aparecer. Nada aparece en nuestro sitio a menos que marques la casilla y nuestro equipo lo apruebe.'] },
    { what: ['If you apply for an in-person role', 'Si solicitas un rol en persona'],
      why: ['Your name, email, an optional phone number and a short note, so we can plan the day. Roles with children also need a background check; we tell you who runs it before you start.', 'Tu nombre, correo, un teléfono opcional y una nota corta, para planear el día. Los roles con niños también requieren una verificación de antecedentes; te decimos quién la hace antes de empezar.'] },
  ],
  note: ['Like most websites, ours uses Google Analytics to count visits. It uses cookies and does not tell us who you are. It does not run inside the children\u2019s games.',
         'Como la mayoría de los sitios web, el nuestro usa Google Analytics para contar visitas. Usa cookies y no nos dice quién eres. No funciona dentro de los juegos infantiles.'],
};

/** For HR, employee-giving and CSR teams: the facts they check before approving a charity. */
/** Named contact for HR and teams (AJ, Dec 14 2026): Liji via info@, reply within 24 hours. */
export const CONTACT_LINE: L = ['Liji Chalatil, Founder and Director · info@aariasblueelephant.org · We reply within 24 hours.', 'Liji Chalatil, Fundadora y Directora · info@aariasblueelephant.org · Respondemos en 24 horas.'];

/** ABE's public cause page on Benevity (no sign-in needed). */
export const BENEVITY_CAUSE_URL = 'https://causes.benevity.org/causes/840-394799956';

export const FOR_HR: { title: L; sub: L; facts: { label: L; value: L; href?: string; note?: L }[]; verify: L } = {
  title: ['For HR and employee-giving teams', 'Para equipos de RR. HH. y donaciones de empleados'],
  sub: ['Everything you need to approve us for your volunteer or giving program.', 'Todo lo que necesitas para aprobarnos en tu programa de voluntariado o donaciones.'],
  facts: [
    { label: ['Legal status', 'Estatus legal'], value: ['501(c)(3) public charity · EIN 39-4799956', 'Organización benéfica 501(c)(3) · EIN 39-4799956'] },
    { label: ['Transparency', 'Transparencia'], value: ['Candid Platinum Seal of Transparency 2026', 'Sello Platino de Transparencia de Candid 2026'], href: 'https://app.candid.org/profile/16447686/aarias-blue-elephant-39-4799956/' },
    { label: ['Benevity', 'Benevity'], value: ['Our Benevity cause page (Cause ID 840-394799956)', 'Nuestra página de causa en Benevity (ID de causa 840-394799956)'], href: BENEVITY_CAUSE_URL,
      note: ['Employees give and log hours from their own company\u2019s Benevity site; this page is proof that we\u2019re listed.', 'Los empleados donan y registran horas desde el sitio de Benevity de su propia empresa; esta página es la prueba de que estamos registrados.'] },
    { label: ['Paperwork', 'Documentos'], value: ['W-9 and IRS determination letter on request', 'Formulario W-9 y carta de determinación del IRS a pedido'] },
    { label: ['Other giving portals', 'Otros portales de donaciones'], value: ['Search "Aaria\u2019s Blue Elephant" or EIN 39-4799956', 'Busca "Aaria\u2019s Blue Elephant" o el EIN 39-4799956'] },
    { label: ['Volunteer and giving contact', 'Contacto de voluntariado y donaciones'], value: ['Liji Chalatil, Founder and Director · info@aariasblueelephant.org', 'Liji Chalatil, Fundadora y Directora · info@aariasblueelephant.org'], href: 'mailto:info@aariasblueelephant.org?subject=Employee%20giving%20question',
      note: ['We reply within 24 hours.', 'Respondemos en 24 horas.'] },
  ],
  verify: ['How we verify hours: we approve an hours entry only for work we received or a session we ran, usually within a week. In-person roles with children require a background check, and remote volunteers never contact children.',
           'Cómo verificamos las horas: aprobamos un registro de horas solo por trabajo que recibimos o una sesión que organizamos, por lo general en una semana. Los roles en persona con niños requieren verificación de antecedentes, y los voluntarios a distancia nunca contactan a niños.'],
};

/** Body text for team-booking emails, so a request arrives with what we need. */
export const TEAM_MAIL_BODY: L = [
  'Hi ABE team,\n\nWe would like to plan a volunteer session.\n\nCompany or group:\nTeam size:\nRemote or in person:\nPreferred dates (2 or 3 options):\nProject or package:\nYour name and role:\n\nThank you!',
  'Hola, equipo de ABE:\n\nQueremos planear una sesión de voluntariado.\n\nEmpresa o grupo:\nTamaño del equipo:\nA distancia o en persona:\nFechas preferidas (2 o 3 opciones):\nProyecto o paquete:\nTu nombre y cargo:\n\n¡Gracias!',
];
