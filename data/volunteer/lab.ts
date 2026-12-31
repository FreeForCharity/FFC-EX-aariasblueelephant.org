/**
 * Game Testing Lab — fun, no-skills, 1-hour missions for our 14 learning
 * games. Every mission: play on the live site, follow a playful brief, and
 * hand back findings in the review sheet ABE shares. No coding, no installs,
 * no real children: "persona" testing uses made-up profile cards.
 */
import type { Opportunity, L, Step } from './types';

const LAB: L = ['Game Testing Lab', 'Laboratorio de pruebas de juegos'];
const GAMES_URL = '/games?from=volunteer';

const mission = (o: {
  id: string; emoji: string; title: L; summary: L; why: L; build: L; steps: Step[]; done: L[];
  team?: L; next?: string[]; extraRef?: { label: L; url?: string }[];
}): Opportunity => ({
  id: o.id, track: 'games', emoji: o.emoji, title: o.title, summary: o.summary,
  format: 'sprint', hours: 1, team: o.team ?? ['1–12 people', '1–12 personas'],
  skills: [['Curiosity', 'Curiosidad']], noSkills: true,
  where: 'remote', audience: ['corporate', 'student', 'family', 'adopt'], status: 'open', bundle: LAB,
  why: o.why, build: o.build,
  reference: [{ label: ['All 14 games', 'Los 14 juegos'], url: GAMES_URL }, ...(o.extraRef ?? [])],
  provided: [['The review sheet and your mission card', 'La hoja de revisión y tu tarjeta de misión'], ['A list of our games: pick any one. Teams split the list so nobody doubles up.', 'Una lista de nuestros juegos: elige cualquiera. Los equipos se reparten la lista para no repetir.']],
  steps: o.steps,
  deliverable: ['Your findings in the review sheet ABE shares: what you tried, what happened, screenshots with no children, and your top 3 fixes.', 'Tus hallazgos en la hoja de revisión que comparte ABE: qué probaste, qué pasó, capturas sin niños y tus 3 arreglos principales.'],
  done: o.done,
  next: o.next ?? ['G01'],
});

export const LAB_OPPS: Opportunity[] = [
  mission({
    id: 'G16', emoji: '🎯', title: ['Bug hunt bingo', 'Bingo de cazar errores'],
    summary: ['Play a game with a bingo card of things to try. Five in a row and you’ve found our next fixes.', 'Juega con una tarjeta de bingo de cosas por probar. Cinco en línea y encontraste nuestros próximos arreglos.'],
    why: ['Bingo turns testing into a game, and makes sure we check the things kids actually do.', 'El bingo convierte las pruebas en un juego y asegura que revisemos lo que de verdad hacen los niños.'],
    build: ['Fill a 5×5 bingo card while you play: switch to Spanish, turn the sound off, rotate the phone, tap the same button 10 times, pause and come back, find the smallest text… For every square, note "fine" or what went wrong.',
            'Completa una tarjeta de bingo de 5×5 mientras juegas: cambia a español, apaga el sonido, gira el teléfono, toca el mismo botón 10 veces, pausa y regresa, encuentra el texto más pequeño… En cada casilla anota "bien" o qué salió mal.'],
    steps: [
      { min: 5, text: ['Get your bingo card and game.', 'Recibe tu tarjeta de bingo y tu juego.'] },
      { min: 30, text: ['Play and work through the squares, noting what happens.', 'Juega y avanza por las casillas, anotando qué pasa.'] },
      { min: 10, text: ['Pick your top 3 fixes and share the sheet. Shout "Bingo!" in the team chat.', 'Elige tus 3 arreglos principales y comparte la hoja. Grita "¡Bingo!" en el chat del equipo.'] },
    ],
    done: [['At least 10 squares tried', 'Al menos 10 casillas probadas'], ['Every problem has steps and a screenshot', 'Cada problema tiene pasos y una captura'], ['Top 3 fixes written', '3 arreglos principales escritos']],
    next: ['G17', 'G18'],
  }),
  mission({
    id: 'G17', emoji: '🧒', title: ['Play it like a 6-year-old', 'Juega como un niño de 6 años'],
    summary: ['Use three made-up "player cards" (can’t read yet, taps everything, needs sound off) and see if the game still works.', 'Usa tres "tarjetas de jugador" inventadas (aún no lee, toca todo, necesita el sonido apagado) y revisa si el juego sigue funcionando.'],
    why: ['Our players are kids with very different needs. Pretending to be them finds problems adults never notice.', 'Nuestros jugadores son niños con necesidades muy distintas. Ponerse en su lugar descubre problemas que los adultos no notan.'],
    build: ['Play the same game three times, once per player card, and note where each "player" would get stuck, confused or upset.', 'Juega el mismo juego tres veces, una por tarjeta, y anota dónde cada "jugador" se atoraría, se confundiría o se molestaría.'],
    steps: [
      { min: 5, text: ['Read the three player cards (made-up profiles, never real children).', 'Lee las tres tarjetas de jugador (perfiles inventados, nunca niños reales).'] },
      { min: 30, text: ['Play 10 minutes as each player.', 'Juega 10 minutos como cada jugador.'] },
      { min: 10, text: ['Write where each player got stuck and your top 3 fixes.', 'Escribe dónde se atoró cada jugador y tus 3 arreglos principales.'] },
    ],
    done: [['All three player cards played', 'Las tres tarjetas jugadas'], ['A "stuck point" noted for each', 'Un punto donde se atoró anotado para cada una'], ['Top 3 fixes written', '3 arreglos principales escritos']],
    next: ['G19'],
  }),
  mission({
    id: 'G18', emoji: '💥', title: ['Try to break it', 'Intenta romperlo'],
    summary: ['Tap fast, swipe wildly, switch apps mid-game, go offline. Find what breaks before a kid does.', 'Toca rápido, desliza sin control, cambia de app a mitad del juego, quédate sin internet. Encuentra qué se rompe antes que un niño.'],
    why: ['Kids are the best testers in the world, and they don’t file bug reports. We’d rather you find it first.', 'Los niños son los mejores probadores del mundo, y no reportan errores. Preferimos que lo encuentres tú primero.'],
    build: ['A "chaos" playthrough: rapid taps, double taps, holding buttons, rotating, switching apps, turning Wi-Fi off and on, using browser back. Log anything that freezes, glitches or loses progress.',
            'Una partida "caótica": toques rápidos, dobles toques, mantener botones presionados, girar, cambiar de app, apagar y prender el wifi, usar el botón atrás. Anota todo lo que se congele, falle o pierda el progreso.'],
    steps: [
      { min: 5, text: ['Pick your game and open the bug sheet.', 'Elige tu juego y abre la hoja de errores.'] },
      { min: 30, text: ['Go wild for 30 minutes and log every glitch with steps to repeat it.', 'Haz de todo durante 30 minutos y anota cada falla con los pasos para repetirla.'] },
      { min: 10, text: ['Rank the bugs from "a kid would hit this" to "unlikely".', 'Ordena los errores de "un niño lo encontraría" a "poco probable".'] },
    ],
    done: [['Each bug has steps to repeat it', 'Cada error tiene pasos para repetirlo'], ['Device and browser noted', 'Dispositivo y navegador anotados'], ['Bugs ranked by how likely a child hits them', 'Errores ordenados según qué tan probable es que un niño los encuentre']],
    next: ['G06'],
  }),
  mission({
    id: 'G19', emoji: '⌨️', title: ['Accessibility challenge', 'Reto de accesibilidad'],
    summary: ['Play with keyboard only, then one finger only, then with the screen reader on. How far can you get?', 'Juega solo con teclado, luego con un solo dedo, luego con el lector de pantalla. ¿Hasta dónde llegas?'],
    why: ['Some of our kids can’t use a mouse or a touchscreen easily. If you can finish without one, they can too.', 'Algunos de nuestros niños no pueden usar fácilmente un mouse o una pantalla táctil. Si tú puedes terminar sin ellos, ellos también.'],
    build: ['Three short runs of the same game: keyboard only (Tab, Enter, arrows), one finger on a phone, and with your device’s screen reader. Record where each run got blocked.',
            'Tres partidas cortas del mismo juego: solo teclado (Tab, Enter, flechas), un dedo en el teléfono y con el lector de pantalla del dispositivo. Anota dónde se bloqueó cada una.'],
    steps: [
      { min: 5, text: ['Learn the 3 screen-reader gestures on the mission card.', 'Aprende los 3 gestos del lector de pantalla de la tarjeta de misión.'] },
      { min: 30, text: ['10 minutes per run: keyboard, one finger, screen reader.', '10 minutos por partida: teclado, un dedo, lector de pantalla.'] },
      { min: 10, text: ['Note every blocker and your top 3 fixes.', 'Anota cada bloqueo y tus 3 arreglos principales.'] },
    ],
    done: [['All three runs tried', 'Las tres partidas probadas'], ['Each blocker has the exact screen and button', 'Cada bloqueo indica la pantalla y el botón exactos'], ['Top 3 fixes written', '3 arreglos principales escritos']],
    next: ['G11'],
  }),
  mission({
    id: 'G20', emoji: '🌮', title: ['Spanish-only playthrough', 'Partida solo en español'],
    summary: ['Switch to Spanish and play start to finish. Catch any English that sneaks through, or words that sound odd.', 'Cambia a español y juega de principio a fin. Atrapa el inglés que se cuele o palabras que suenen raras.'],
    why: ['Many of our families speak Spanish at home. Every leftover English word is a moment a child is left out.', 'Muchas de nuestras familias hablan español en casa. Cada palabra que queda en inglés es un momento en que un niño se queda fuera.'],
    build: ['Play one game fully in Spanish (ES button at the top), including menus, pop-ups and spoken lines. Log leftover English, awkward phrases and text that doesn’t fit.',
            'Juega un juego completo en español (botón ES arriba), incluidos menús, ventanas y frases habladas. Anota el inglés que quede, frases raras y textos que no caben.'],
    steps: [
      { min: 5, text: ['Switch the site to Spanish and open the sheet.', 'Cambia el sitio a español y abre la hoja.'] },
      { min: 30, text: ['Play the whole game and log every issue (screen, current text, suggestion).', 'Juega todo el juego y anota cada problema (pantalla, texto actual, sugerencia).'] },
      { min: 10, text: ['Mark your top 3 and share.', 'Marca tus 3 principales y comparte.'] },
    ],
    done: [['Played every screen in Spanish', 'Jugaste cada pantalla en español'], ['Each issue has the screen and a suggestion', 'Cada problema tiene la pantalla y una sugerencia'], ['Spanish speakers: natural Latin American wording', 'Hablantes de español: redacción natural latinoamericana']],
    next: ['G07'],
  }),
  mission({
    id: 'G21', emoji: '🎉', title: ['Game review party (team)', 'Fiesta de revisión de juegos (en equipo)'],
    summary: ['A team lunch: everyone takes a different game, plays for 30 minutes, then a quick show-and-tell of the best finds.', 'Un almuerzo en equipo: cada quien toma un juego distinto, juega 30 minutos y luego comparten rápido sus mejores hallazgos.'],
    team: ['4–14 people', '4–14 personas'],
    why: ['Fourteen people can review all fourteen games in one lunch, and the show-and-tell is the fun part.', 'Catorce personas pueden revisar los catorce juegos en un almuerzo, y compartir hallazgos es la parte divertida.'],
    build: ['Each teammate reviews one game with the review checklist, then shares their single best find in 1 minute. ABE gets a full round of reviews in one session.',
            'Cada integrante revisa un juego con la lista de revisión y luego comparte su mejor hallazgo en 1 minuto. ABE recibe una ronda completa de revisiones en una sola sesión.'],
    steps: [
      { min: 5, text: ['Each person picks a different game from the list.', 'Cada persona elige un juego distinto de la lista.'] },
      { min: 25, text: ['Play and fill in the review sheet (checklist + bugs).', 'Juega y completa la hoja de revisión (lista + errores).'] },
      { min: 15, text: ['Show-and-tell: one best find each, 1 minute per person. Vote for the "find of the day".', 'Comparte: un mejor hallazgo cada uno, 1 minuto por persona. Voten por el "hallazgo del día".'] },
    ],
    done: [['Every person reviewed a different game', 'Cada persona revisó un juego distinto'], ['Every sheet has a top-3 list', 'Cada hoja tiene una lista de 3 principales'], ['"Find of the day" noted for ABE', '"Hallazgo del día" anotado para ABE']],
    next: ['G16'],
  }),
  mission({
    id: 'G22', emoji: '📺', title: ['Old phone and big screen test', 'Prueba en teléfono viejo y pantalla grande'],
    summary: ['Play on the oldest phone or tablet you have, then on a TV or projector. Does it still run smoothly?', 'Juega en el teléfono o tableta más viejo que tengas y luego en una TV o proyector. ¿Sigue funcionando bien?'],
    why: ['Many families and classrooms use older devices or shared big screens. Our games need to work there too.', 'Muchas familias y salones usan dispositivos viejos o pantallas grandes compartidas. Nuestros juegos deben funcionar ahí también.'],
    build: ['Two runs of the same game: an old device (note model and year) and a large screen. Log slow loading, stutters, tiny or huge text, and anything off-screen.',
            'Dos partidas del mismo juego: un dispositivo viejo (anota modelo y año) y una pantalla grande. Anota cargas lentas, trabas, textos muy pequeños o enormes y lo que quede fuera de pantalla.'],
    steps: [
      { min: 5, text: ['Note your devices (model, year, browser).', 'Anota tus dispositivos (modelo, año, navegador).'] },
      { min: 30, text: ['Play 15 minutes on each and time how long it takes to load.', 'Juega 15 minutos en cada uno y mide cuánto tarda en cargar.'] },
      { min: 10, text: ['Write your top 3 fixes and share.', 'Escribe tus 3 arreglos principales y comparte.'] },
    ],
    done: [['Two devices tested', 'Dos dispositivos probados'], ['Load time noted for each', 'Tiempo de carga anotado para cada uno'], ['Top 3 fixes written', '3 arreglos principales escritos']],
    next: ['G06'],
  }),
  mission({
    id: 'G23', emoji: '🎥', title: ['First-five-minutes walkthrough', 'Recorrido de los primeros cinco minutos'],
    summary: ['Record your screen (no face or voice needed) while you play a game for the first time, and note where you hesitated.', 'Graba tu pantalla (sin cara ni voz) mientras juegas por primera vez y anota dónde dudaste.'],
    why: ['The first five minutes decide whether a child keeps playing. Watching a first-timer shows us exactly where they pause.', 'Los primeros cinco minutos deciden si un niño sigue jugando. Ver a alguien por primera vez nos muestra justo dónde se detiene.'],
    build: ['A 5-minute screen recording of your first play of one game, plus notes with timestamps: "0:40 didn’t know where to tap", "2:10 liked this".',
            'Una grabación de pantalla de 5 minutos de tu primera partida de un juego, con notas y tiempos: "0:40 no supe dónde tocar", "2:10 me gustó esto".'],
    steps: [
      { min: 5, text: ['Pick a game you have never played and start a screen recording.', 'Elige un juego que nunca hayas jugado y empieza a grabar la pantalla.'] },
      { min: 10, text: ['Play for 5 minutes without reading any instructions first.', 'Juega 5 minutos sin leer instrucciones antes.'] },
      { min: 25, text: ['Watch it back and write timestamped notes.', 'Mírala de nuevo y escribe notas con tiempos.'] },
      { min: 5, text: ['Upload the video to the shared folder with your notes.', 'Sube el video a la carpeta compartida con tus notas.'] },
    ],
    done: [['A 5-minute screen recording (no faces, no children)', 'Una grabación de 5 minutos (sin caras, sin niños)'], ['At least 5 timestamped notes', 'Al menos 5 notas con tiempos'], ['Top 3 fixes written', '3 arreglos principales escritos']],
    next: ['G21'],
  }),
];

export { LAB };
