import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Download, HandHelping, Heart } from 'lucide-react';
import FlipBook from '../components/FlipBook';
import { tr, isEs } from '../lib/lang';
import { REPORT_PDF, REPORT_PDF_MB } from '../data/impactReport';

/**
 * /impact-report: our First-Year Impact Report 2025–2026, as a flip-through
 * book with full screen, zoom and PDF download. The report itself is in English.
 */
const ImpactReport: React.FC = () => (
  <div className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-amber-50/60 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
    <section className="mx-auto max-w-6xl px-4 pb-6 pt-10 text-center sm:px-6 lg:pt-14">
      <span className="inline-block rounded-full bg-amber-300 px-4 py-1 text-[10px] font-black uppercase tracking-[0.12em] sm:text-xs sm:tracking-[0.2em] text-slate-900 shadow-sm">
        {tr('First-Year Impact Report · 2025–2026', 'Informe de impacto del primer año · 2025–2026')}
      </span>
      <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
        {tr('Every Star ', 'Cada estrella ')}
        <span className="bg-gradient-to-r from-sky-500 via-indigo-500 to-pink-500 bg-clip-text text-transparent">{tr('Shines', 'brilla')}</span> ✨
      </h1>
      <p className="mx-auto mt-4 max-w-2xl text-lg font-medium text-slate-600 dark:text-slate-300">
        {tr(
          'How a living-room playgroup grew into a community for neurodivergent children and their families. Flip through our first year, page by page.',
          'Cómo un grupo de juego en una sala de estar se convirtió en una comunidad para niños neurodivergentes y sus familias. Hojea nuestro primer año, página por página.',
        )}
      </p>
      {isEs() && (
        <p className="mx-auto mt-2 max-w-2xl text-sm font-semibold text-slate-500 dark:text-slate-400">El informe está en inglés.</p>
      )}
    </section>

    <section className="mx-auto max-w-[1400px] px-2 pb-10 sm:px-6">
      <FlipBook />
    </section>

    <section className="mx-auto max-w-5xl px-4 pb-20 sm:px-6">
      <div className="rounded-[2rem] border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-10">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">
          {tr('Help us keep every program free in 2027 💙', 'Ayúdanos a que cada programa siga siendo gratis en 2027 💙')}
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-slate-600 dark:text-slate-300">
          {tr(
            'Everything in this report was free for families, and run by volunteers. Join the herd and help write next year’s story.',
            'Todo lo que aparece en este informe fue gratis para las familias y lo hicieron voluntarios. Únete a la manada y ayúdanos a escribir la historia del próximo año.',
          )}
        </p>
        <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <Link to="/donate" className="inline-flex items-center justify-center gap-2 rounded-full bg-sky-600 px-6 py-3 font-black text-white shadow-lg shadow-sky-500/20 transition hover:-translate-y-0.5 hover:bg-sky-700">
            <Heart className="h-5 w-5" /> {tr('Donate', 'Donar')}
          </Link>
          <Link to="/volunteer" className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-sky-600 px-6 py-3 font-black text-sky-700 transition hover:-translate-y-0.5 hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-slate-800">
            <HandHelping className="h-5 w-5" /> {tr('Volunteer', 'Sé voluntario')}
          </Link>
          <Link to="/events/2027" className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-amber-400 px-6 py-3 font-black text-slate-800 transition hover:-translate-y-0.5 hover:bg-amber-50 dark:text-amber-200 dark:hover:bg-slate-800">
            <CalendarDays className="h-5 w-5" /> {tr('See our 2027 plan', 'Ver nuestro plan 2027')}
          </Link>
        </div>
        <a href={REPORT_PDF} download className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-slate-500 underline-offset-4 hover:text-sky-700 hover:underline dark:text-slate-400">
          <Download className="h-4 w-4" />
          {tr(`Download the full report (PDF, ${REPORT_PDF_MB} MB)`, `Descargar el informe completo (PDF, ${REPORT_PDF_MB} MB)`)}
        </a>
      </div>
    </section>
  </div>
);

export default ImpactReport;
