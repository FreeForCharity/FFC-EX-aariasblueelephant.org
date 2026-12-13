import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, ArrowRight } from 'lucide-react';
import { tr } from '../lib/lang';
import { byId } from '../data/volunteer';
import type { Completion } from '../lib/volunteerLive';

/**
 * Compact scrolling "thank you" strip (logo marquee) for the volunteer pages.
 * - Company logo only when staff ticked logo_ok (written OK from the company);
 *   otherwise a 2-letter initials tile. Logos sit on white so they work in dark mode.
 * - Pauses on hover/focus and with a visible pause button (WCAG 2.2.2).
 * - Under 5 items or with reduced motion: a static, scrollable row instead.
 * - Empty: one line inviting the first team.
 */

const TINTS = ['bg-sky-100 text-sky-800', 'bg-violet-100 text-violet-800', 'bg-emerald-100 text-emerald-800', 'bg-amber-100 text-amber-800', 'bg-rose-100 text-rose-800'];
const initials = (n: string) => n.replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/).slice(0, 2).map(w => w[0]?.toUpperCase() || '').join('') || '★';
const tintOf = (n: string) => TINTS[[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];

const Logo: React.FC<{ c: Completion }> = ({ c }) => {
  const [bad, setBad] = useState(false);
  if (c.logo_url && c.logo_ok && !bad) {
    return (
      <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-white ring-1 ring-slate-200">
        <img src={c.logo_url} alt={c.team_name} loading="lazy" referrerPolicy="no-referrer" onError={() => setBad(true)} className="h-full w-full object-contain p-1" />
      </span>
    );
  }
  return <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg text-sm font-bold ${tintOf(c.team_name)}`} aria-hidden="true">{initials(c.team_name)}</span>;
};

const Item: React.FC<{ c: Completion; hidden?: boolean }> = ({ c, hidden }) => {
  const o = byId(c.opp_id);
  const what = o ? tr(o.title[0], o.title[1]) : c.opp_id;
  const line = c.kind === 'joined'
    ? tr(`Joined · ${what}`, `Se unió · ${what}`)
    : tr(`Completed · ${what} · ${c.hours} h`, `Completó · ${what} · ${c.hours} h`);
  return (
    <li className="shrink-0">
      <Link to={o ? `/volunteer/opportunities/${o.id}` : '/volunteer/opportunities'} tabIndex={hidden ? -1 : undefined}
        className="flex items-center gap-3 rounded-lg px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500">
        <Logo c={c} />
        <span className="min-w-0 max-w-[16rem]">
          <span className="block truncate text-sm font-semibold text-slate-900 dark:text-white">{c.team_name}</span>
          <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{line}</span>
        </span>
      </Link>
    </li>
  );
};

const VolunteerThanksStrip: React.FC<{ feed: Completion[]; hours: number; onBringTeam: () => void }> = ({ feed, hours, onBringTeam }) => {
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const m = window.matchMedia('(prefers-reduced-motion: reduce)');
    const f = () => setReduced(m.matches); f(); m.addEventListener?.('change', f);
    return () => m.removeEventListener?.('change', f);
  }, []);
  const items = feed.slice(0, 20);
  const animate = items.length >= 5 && !reduced;
  const duration = Math.max(30, items.length * 6);
  // An empty wall reads as "nobody has done this yet", so show nothing until the first approved thank-you.
  if (items.length === 0) return null;

  return (
    <section aria-label={tr('Thank you to our volunteers', 'Gracias a nuestros voluntarios')}
      className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto flex h-[72px] max-w-[1400px] items-center">
        <div className="hidden w-56 shrink-0 border-r border-slate-200 px-5 dark:border-slate-800 md:block">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">💙 {tr('Thank you, volunteers', 'Gracias, voluntarios')}</p>
          {hours >= 25 && <p className="text-xs text-slate-500 dark:text-slate-400">{tr(`${hours} hours given`, `${hours} horas donadas`)}</p>}
        </div>

        {items.length === 0 ? (
          <p className="flex flex-1 items-center justify-center gap-2 px-4 text-sm text-slate-600 dark:text-slate-300">
            {tr('Be the first team on this wall.', 'Sé el primer equipo en este muro.')}
            <button type="button" onClick={onBringTeam} className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:underline dark:text-sky-300">
              {tr('Bring your team', 'Trae a tu equipo')} <ArrowRight className="h-4 w-4" />
            </button>
          </p>
        ) : animate ? (
          <div className="group relative flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_48px,black_calc(100%-48px),transparent)]"
            onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
            <div className="flex w-max" style={{ animation: `voMarquee ${duration}s linear infinite`, animationPlayState: paused ? 'paused' : 'running' }}>
              <ul className="flex items-center gap-2 pr-2" aria-label={tr('Teams and volunteers we thank', 'Equipos y voluntarios a quienes agradecemos')}>
                {items.map(c => <Item key={c.id} c={c} />)}
              </ul>
              <ul className="flex items-center gap-2 pr-2" aria-hidden="true">
                {items.map(c => <Item key={`dup-${c.id}`} c={c} hidden />)}
              </ul>
            </div>
          </div>
        ) : (
          <ul className={`flex flex-1 items-center gap-2 overflow-x-auto px-2 ${items.length < 5 ? 'md:justify-center' : ''}`} aria-label={tr('Teams and volunteers we thank', 'Equipos y voluntarios a quienes agradecemos')}>
            {items.map(c => <Item key={c.id} c={c} />)}
          </ul>
        )}

        {animate && (
          <button type="button" onClick={() => setPaused(p => !p)} aria-label={paused ? tr('Play', 'Reproducir') : tr('Pause', 'Pausar')}
            className="mx-3 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-slate-300 text-slate-600 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
        )}
      </div>
      <style>{'@keyframes voMarquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}'}</style>
    </section>
  );
};

export default VolunteerThanksStrip;
