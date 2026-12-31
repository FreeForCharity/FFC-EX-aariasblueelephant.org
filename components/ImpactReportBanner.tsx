import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { tr } from '../lib/lang';
import { thumbSrc } from '../data/impactReport';

/** Home page, top: our First-Year Impact Report, opened as a flip-through book at /impact-report. */
const ImpactReportBanner: React.FC = () => (
  <Link
    to="/impact-report"
    className="group relative block overflow-hidden px-4 py-3 text-white sm:py-4"
    style={{ background: 'radial-gradient(600px 200px at 10% 0%, #2563eb 0%, rgba(37,99,235,0) 70%), radial-gradient(500px 200px at 95% 100%, #db2777 0%, rgba(219,39,119,0) 70%), #0b1736' }}
  >
    <span className="mx-auto flex max-w-5xl items-center justify-center gap-3 sm:gap-5">
      <img
        src={thumbSrc(0)}
        alt=""
        width={44}
        height={57}
        className="h-[57px] w-[44px] shrink-0 -rotate-6 rounded-md shadow-lg ring-2 ring-white/70 transition-transform duration-300 group-hover:rotate-0 group-hover:scale-110 sm:h-[70px] sm:w-[54px]"
      />
      <span className="flex min-w-0 flex-col items-start text-left sm:flex-row sm:items-center sm:gap-4">
        <span>
          <span className="block text-[11px] font-black uppercase tracking-[0.2em] text-amber-300 sm:text-xs">
            ✨ {tr('New · First-Year Impact Report 2025–2026', 'Nuevo · Informe de impacto del primer año 2025–2026')}
          </span>
          <span className="block text-sm font-bold leading-snug sm:text-lg">
            {tr('See everything our herd built together in our first year', 'Mira todo lo que nuestra manada construyó junta en nuestro primer año')}
          </span>
        </span>
        <span className="mt-1.5 inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-300 px-3.5 py-1 text-xs font-black text-slate-900 shadow transition group-hover:bg-amber-200 sm:mt-0 sm:text-sm">
          <BookOpen className="h-4 w-4" /> {tr('Flip through it →', 'Hojéalo →')}
        </span>
      </span>
    </span>
  </Link>
);

export default ImpactReportBanner;
