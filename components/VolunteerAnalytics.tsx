import React, { useEffect, useMemo, useState } from 'react';
import { BarChart3, RefreshCw } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { tr } from '../lib/lang';
import { byId } from '../data/volunteer';

/**
 * Dashboard → Volunteer projects: anonymous counts for the volunteer pages
 * (public.game_play_counts rows named vol-* and cert-*). No names are stored.
 */

interface Row { game: string; day: string; plays: number }

const utcDay = (offset: number) => { const d = new Date(); d.setUTCDate(d.getUTCDate() - offset); return d.toISOString().slice(0, 10); };

const VolunteerAnalytics: React.FC = () => {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [range, setRange] = useState<'7' | '30' | 'all'>('30');

  const load = async () => {
    setErr(null);
    // the API returns at most 1,000 rows per request, so page through in a stable order
    const all: Row[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabase.from('game_play_counts').select('game, day, plays')
        .or('game.like.vol-%,game.like.cert-%').order('day', { ascending: true }).order('game', { ascending: true }).range(from, from + 999);
      if (error) { setErr(error.message); setRows(all); return; }
      for (const r of (data || []) as any[]) all.push({ game: String(r.game), day: String(r.day).slice(0, 10), plays: Number(r.plays) || 0 });
      if (!data || data.length < 1000) break;
    }
    setRows(all);
  };
  useEffect(() => { load(); }, []);

  const totals = useMemo(() => {
    const cutoff = range === '7' ? utcDay(6) : range === '30' ? utcDay(29) : '0000';
    const m: Record<string, number> = {};
    for (const r of rows || []) if (r.day >= cutoff) m[r.game] = (m[r.game] || 0) + r.plays;
    return m;
  }, [rows, range]);

  const n = (k: string) => totals[k] || 0;
  const projects = Object.entries(totals).filter(([k]) => k.startsWith('vol-p-')).map(([k, v]) => [k.slice(6), v] as [string, number]).sort((a, b) => b[1] - a[1]);
  const projectOpens = projects.reduce((s, [, v]) => s + v, 0);

  const stats: [string, number, string][] = [
    [tr('Visits to the volunteer page', 'Visitas a la página de voluntariado'), n('vol-page'), tr('people who opened /volunteer/opportunities', 'personas que abrieron /volunteer/opportunities')],
    [tr('Reached the project list', 'Llegaron a la lista de proyectos'), n('vol-list'), tr('scrolled down to "Find a project"', 'bajaron hasta "Encuentra un proyecto"')],
    [tr('Project pages opened', 'Proyectos abiertos'), projectOpens, tr('across all projects', 'en todos los proyectos')],
    [tr('"How to start" clicks', 'Clics en "Cómo empezar"'), n('vol-start'), tr('on a project page', 'en la página de un proyecto')],
    [tr('Team booking emails', 'Correos para reservar en equipo'), n('vol-team-mail'), tr('mail links clicked', 'enlaces de correo usados')],
    [tr('Certificates downloaded', 'Certificados descargados'), n('cert-volunteer') + n('cert-team'), tr(`${n('cert-volunteer')} personal · ${n('cert-team')} team (HR)`, `${n('cert-volunteer')} personales · ${n('cert-team')} de equipo (RR. HH.)`)],
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-lg font-black text-slate-900 dark:text-white"><BarChart3 className="h-5 w-5 text-sky-600" /> {tr('Volunteer page activity', 'Actividad de la página de voluntariado')}</h3>
        <div className="flex items-center gap-2">
          {(['7', '30', 'all'] as const).map(r => (
            <button key={r} type="button" onClick={() => setRange(r)} aria-pressed={range === r}
              className={`rounded-full px-3 py-1 text-xs font-bold ${range === r ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200'}`}>
              {r === '7' ? tr('7 days', '7 días') : r === '30' ? tr('30 days', '30 días') : tr('All time', 'Todo')}
            </button>
          ))}
          <button type="button" onClick={load} className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700" aria-label={tr('Refresh', 'Actualizar')}><RefreshCw className="h-4 w-4" /></button>
        </div>
      </div>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{tr('Anonymous daily counts, once per visit. No names or cookies. Started Dec 14, 2026.', 'Conteos diarios anónimos, una vez por visita. Sin nombres ni cookies. Desde el 14 de dic. de 2026.')}</p>
      {err && <p className="mt-3 text-sm text-rose-600">{err}</p>}
      {rows === null ? <p className="mt-4 text-sm text-slate-500">{tr('Loading…', 'Cargando…')}</p> : (
        <>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {stats.map(([label, value, hint]) => (
              <div key={label} className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900/60">
                <dt className="text-xs font-semibold text-slate-600 dark:text-slate-400">{label}</dt>
                <dd className="mt-1 text-2xl font-black text-slate-900 dark:text-white">{value}</dd>
                <dd className="text-[11px] text-slate-500 dark:text-slate-400">{hint}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-sm font-bold text-slate-800 dark:text-slate-200">{tr('Most opened projects', 'Proyectos más abiertos')}</p>
          {projects.length === 0 ? <p className="mt-1 text-sm text-slate-500">{tr('No project pages opened yet in this period.', 'Todavía no se abrieron proyectos en este periodo.')}</p> : (
            <ol className="mt-2 space-y-1.5">
              {projects.slice(0, 12).map(([id, v]) => { const o = byId(id); const pct = projects[0][1] ? Math.round((v / projects[0][1]) * 100) : 0; return (
                <li key={id} className="flex items-center gap-3 text-sm">
                  <span className="w-12 shrink-0 font-mono text-xs text-slate-500">{id}</span>
                  <span className="min-w-0 flex-1 truncate text-slate-800 dark:text-slate-200">{o ? `${o.emoji} ${tr(o.title[0], o.title[1])}` : id}</span>
                  <span className="hidden h-2 w-32 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700 sm:block"><span className="block h-full rounded-full bg-sky-500" style={{ width: `${pct}%` }} /></span>
                  <span className="w-10 shrink-0 text-right font-bold text-slate-900 dark:text-white">{v}</span>
                </li>
              ); })}
            </ol>
          )}
        </>
      )}
    </div>
  );
};

export default VolunteerAnalytics;
