import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { tr } from '../lib/lang';
import { byId } from '../data/volunteer';
import type { Completion } from '../lib/volunteerLive';

/**
 * Rotating thank-you pop-up for the volunteer pages:
 *   🙌 Thank you, <team>, for joining "<project>"!
 *   🎉 Thank you, <team>, for completing "<project>"!
 * Uses only names staff typed (with the team's OK). Pauses on hover, can be
 * closed for the session, and doesn't slide when reduced motion is on.
 */

const KEY = 'abe.volThanksHidden';

export const thankLine = (c: Completion) => {
  const o = byId(c.opp_id);
  const title = o ? tr(o.title[0], o.title[1]) : c.opp_id;
  return c.kind === 'joined'
    ? { emoji: '🙌', text: tr(`Thank you, ${c.team_name}, for joining “${title}”!`, `¡Gracias, ${c.team_name}, por unirse a “${title}”!`) }
    : { emoji: '🎉', text: tr(`Thank you, ${c.team_name}, for completing “${title}”!`, `¡Gracias, ${c.team_name}, por completar “${title}”!`) };
};

const VolunteerThanks: React.FC<{ feed: Completion[] }> = ({ feed }) => {
  const items = feed.slice(0, 6);
  const [i, setI] = useState(0);
  const [show, setShow] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(() => { try { return sessionStorage.getItem(KEY) === '1'; } catch { return false; } });

  useEffect(() => {
    if (hidden || items.length === 0) return;
    const first = window.setTimeout(() => setShow(true), 1500);
    return () => window.clearTimeout(first);
  }, [hidden, items.length]);

  useEffect(() => {
    if (hidden || !show || paused || items.length < 2) return;
    const id = window.setInterval(() => setI(n => (n + 1) % items.length), 6000);
    return () => window.clearInterval(id);
  }, [hidden, show, paused, items.length]);

  if (hidden || items.length === 0) return null;
  const c = items[i % items.length];
  const line = thankLine(c);
  const o = byId(c.opp_id);

  return (
    <div aria-live="polite" className="fixed bottom-4 left-4 right-4 sm:right-auto z-40 sm:max-w-sm">
      {show && (
        <div key={c.id} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
          className="relative flex gap-3 rounded-2xl border border-emerald-200 bg-white/95 p-4 pr-10 shadow-2xl backdrop-blur dark:border-emerald-800 dark:bg-slate-800/95 motion-safe:animate-[volToast_.45s_ease-out]">
          <span className="text-3xl leading-none" aria-hidden="true">{line.emoji}</span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900 dark:text-white">{line.text}</p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {c.kind === 'completed'
                ? tr(`${c.people} ${c.people === 1 ? 'person' : 'people'} · ${c.hours} volunteer hours`, `${c.people} ${c.people === 1 ? 'persona' : 'personas'} · ${c.hours} horas de voluntariado`)
                : tr(`${c.people} ${c.people === 1 ? 'person' : 'people'} signed up`, `${c.people} ${c.people === 1 ? 'persona inscrita' : 'personas inscritas'}`)}
              {o && <> · <Link to={`/volunteer/opportunities/${o.id}`} className="font-bold text-sky-700 hover:underline dark:text-sky-400">{tr('Join them', 'Únete')}</Link></>}
            </p>
            {c.thanks && <p className="mt-1 text-xs italic text-slate-600 dark:text-slate-300">“{c.thanks}”</p>}
          </div>
          <button type="button" onClick={() => { setHidden(true); try { sessionStorage.setItem(KEY, '1'); } catch { /* ignore */ } }}
            aria-label={tr('Close', 'Cerrar')} className="absolute right-2 top-2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-700">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      <style>{'@keyframes volToast{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}'}</style>
    </div>
  );
};

export default VolunteerThanks;
