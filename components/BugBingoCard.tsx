import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Users, Clock, Sparkles } from 'lucide-react';
import { tr } from '../lib/lang';
import { TEAM_MAIL_BODY } from '../data/volunteer/program';
import { OPPORTUNITIES } from '../data/volunteer';

const OPEN = OPPORTUNITIES.filter(o => o.status === 'open').length;

/**
 * Home page: the volunteer program card. Leads to /volunteer/opportunities, with
 * Bug Hunt Bingo (G16) as the team-favorite button, plus a team booking email.
 * Never promise that hours will be matched: "may" / "many employers".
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
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> {tr('Volunteer · Lunch hour or team day', 'Voluntariado · Hora del almuerzo o día en equipo')}
              </p>
              <h3 id="bb-title" className="mt-3 text-2xl font-black sm:text-3xl">
                {tr('Give an hour. Your company may turn it into a donation.', 'Regala una hora. Tu empresa puede convertirla en una donación.')}
              </h3>
              <p className="mt-2 max-w-2xl text-sky-100">
                {tr(`${OPEN} ready-made projects you can start today, most of them remote. No sign-up for 1-hour projects. Log your time on Benevity or your company\u2019s giving platform, and many employers donate for the hours their people volunteer.`,
                    `${OPEN} proyectos listos para empezar hoy, la mayoría a distancia. Sin inscripción para los proyectos de 1 hora. Registra tu tiempo en Benevity o en la plataforma de donaciones de tu empresa; muchas empresas donan por las horas de voluntariado de su gente.`)}
              </p>
              <ul className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm text-sky-100 md:justify-start">
                <li className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-[#F5C542]" aria-hidden="true" />{tr('From 1 hour', 'Desde 1 hora')}</li>
                <li className="flex items-center gap-1.5"><Users className="h-4 w-4 text-[#F5C542]" aria-hidden="true" />{tr('Solo or as a team', 'Solo o en equipo')}</li>
                <li>✓ {tr('Approved on Benevity', 'Aprobada en Benevity')}</li>
                <li>✓ {tr('Certificate for you and HR', 'Certificado para ti y RR. HH.')}</li>
              </ul>
              <div className="mt-5 flex flex-wrap justify-center gap-3 md:justify-start">
                <Link to="/volunteer/opportunities" className="inline-flex items-center gap-2 rounded-full bg-[#F5C542] px-6 py-3 font-bold text-[#0C4A6E] shadow hover:bg-amber-300">
                  {tr('See volunteer projects', 'Ver proyectos de voluntariado')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link to="/volunteer/opportunities/G16" className="inline-flex items-center gap-2 rounded-full border border-white/50 bg-white/10 px-6 py-3 font-bold text-white hover:bg-white/20">
                  🎯 {tr('Team favorite: Bug Hunt Bingo', 'El favorito de los equipos: Bingo de cazar errores')}
                </Link>
              </div>
              <p className="mt-3 text-xs text-sky-200">
                <a href={mail} className="font-semibold underline decoration-sky-300/50 underline-offset-2 hover:text-white">{tr('Book a team session', 'Reserva una sesión en equipo')}</a>
                {tr(' or write to ', ' o escribe a ')}<span className="select-all font-semibold text-white">info@aariasblueelephant.org</span>{tr(' · we reply within 24 hours', ' · respondemos en 24 horas')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BugBingoCard;
