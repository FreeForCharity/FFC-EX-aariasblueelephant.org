import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Users, Clock, Sparkles } from 'lucide-react';
import { tr } from '../lib/lang';
import { TEAM_MAIL_BODY } from '../data/volunteer/program';

/**
 * Home page: announces Bug Hunt Bingo (volunteer project G16) as a team-building
 * activity. Framed as "make our kids' games even better" (families read this
 * page too), never "our site is buggy". Links to the project page (solo, no
 * sign-in) and to a team booking email.
 */

// 5×5 card: true = ticked. Middle row is the winning "bingo" line; centre is the free square.
const TICKS = [
  [1, 0, 0, 1, 0],
  [0, 1, 0, 0, 1],
  [1, 1, 1, 1, 1],
  [0, 0, 1, 0, 0],
  [1, 0, 0, 1, 0],
];

const MiniBingo: React.FC = () => (
  <div className="relative w-40 shrink-0 rotate-[-3deg] rounded-2xl bg-white p-2.5 shadow-xl ring-1 ring-slate-200 sm:w-44" aria-hidden="true">
    <p className="mb-1.5 text-center text-[10px] font-black uppercase tracking-[0.2em] text-[#0C4A6E]">Bingo</p>
    <div className="grid grid-cols-5 gap-1">
      {TICKS.flatMap((row, r) => row.map((on, c) => {
        const center = r === 2 && c === 2;
        const win = r === 2;
        return (
          <span key={`${r}${c}`}
            className={`grid aspect-square place-items-center rounded-[5px] text-[11px] font-bold
              ${center ? 'bg-sky-500 text-white' : win ? 'bg-[#F5C542] text-[#0C4A6E] motion-safe:animate-[bbPop_2.4s_ease-in-out_infinite]' : on ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-transparent'}`}
            style={win && !center ? { animationDelay: `${c * 0.12}s` } : undefined}>
            {center ? '💙' : on ? '✓' : '·'}
          </span>
        );
      }))}
    </div>
    <style>{'@keyframes bbPop{0%,70%,100%{transform:scale(1)}80%{transform:scale(1.15)}}'}</style>
  </div>
);

const BugBingoCard: React.FC = () => {
  const mail = 'mailto:info@aariasblueelephant.org?subject=' + encodeURIComponent(tr('Team Bug Hunt Bingo (G16)', 'Bingo de cazar errores en equipo (G16)')) + '&body=' + encodeURIComponent(tr(TEAM_MAIL_BODY[0], TEAM_MAIL_BODY[1]));
  return (
    <section className="pb-20 bg-white dark:bg-slate-900 transition-colors" aria-labelledby="bb-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-[#0C4A6E] p-8 text-white shadow-lg sm:p-10">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-sky-400/20 blur-3xl" />
          <div className="relative flex flex-col items-center gap-8 md:flex-row md:items-center">
            <MiniBingo />
            <div className="flex-1 text-center md:text-left">
              <p className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#F5C542]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> {tr('New · Team challenge', 'Nuevo · Reto en equipo')}
              </p>
              <h3 id="bb-title" className="mt-3 text-2xl font-black sm:text-3xl">
                {tr('Bug Hunt Bingo: make our kids’ games even better', 'Bingo de cazar errores: haz nuestros juegos aún mejores')}
              </h3>
              <p className="mt-2 max-w-2xl text-sky-100">
                {tr('A lunch-hour team-building game for your company. Play our free learning games with a bingo card of things to try, like sound off, Spanish, tiny screens and tapping fast. Five in a row wins, and every square you check helps make the games better for every child.',
                    'Un juego de integración para tu equipo a la hora del almuerzo. Juega nuestros juegos educativos gratuitos con una tarjeta de bingo de cosas por probar, como apagar el sonido, cambiar a español, pantallas pequeñas y tocar rápido. Cinco en línea gana, y cada casilla que revisas ayuda a mejorar los juegos para cada niño.')}
              </p>
              <ul className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm text-sky-100 md:justify-start">
                <li className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-[#F5C542]" aria-hidden="true" />{tr('1 hour', '1 hora')}</li>
                <li className="flex items-center gap-1.5"><Users className="h-4 w-4 text-[#F5C542]" aria-hidden="true" />{tr('Solo or teams of up to 12', 'Solo o equipos de hasta 12')}</li>
                <li>✓ {tr('No experience needed', 'Sin experiencia')}</li>
                <li>✓ {tr('Can count as volunteer hours', 'Puede contar como horas de voluntariado')}</li>
              </ul>
              <div className="mt-5 flex flex-wrap justify-center gap-3 md:justify-start">
                <a href={mail} className="inline-flex items-center gap-2 rounded-full bg-[#F5C542] px-6 py-3 font-bold text-[#0C4A6E] shadow hover:bg-amber-300">
                  <Users className="h-4 w-4" aria-hidden="true" /> {tr('Book a team session', 'Reserva una sesión en equipo')}
                </a>
                <Link to="/volunteer/opportunities/G16" className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3 font-bold text-white hover:bg-white/10">
                  {tr('Try it now', 'Pruébalo ahora')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
              <p className="mt-3 text-sm text-sky-200">
                <Link to="/volunteer/opportunities" className="font-semibold underline decoration-sky-300/50 underline-offset-2 hover:text-white">
                  {tr('See all volunteer projects', 'Ver todos los proyectos de voluntariado')}
                </Link>
              </p>
              <p className="mt-1 text-xs text-sky-200">{tr('To book, you can also write to ', 'Para reservar, también puedes escribir a ')}<span className="select-all font-semibold text-white">info@aariasblueelephant.org</span></p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BugBingoCard;
