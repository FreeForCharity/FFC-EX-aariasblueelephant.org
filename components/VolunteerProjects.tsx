import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { HandHelping, Trash2, ExternalLink, Save, PartyPopper, RotateCcw, ClipboardCheck, MessageSquareQuote, Check, EyeOff } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { tr } from '../lib/lang';
import { OPPORTUNITIES, byId, BENEVITY_ADMIN, type L } from '../data/volunteer';
import { useVolunteerLive, liveStatus, type Slot } from '../lib/volunteerLive';
import VolunteerAnalytics from './VolunteerAnalytics';

/**
 * Dashboard → Volunteer projects (board only).
 *
 *  1. Per opportunity: how many people we need, an optional status override
 *     (open / full / closed / soon), the next session date and a short public note.
 *     Sign-up COUNTS come from volunteer applications ("Volunteer for this").
 *  2. Mark a session complete: team or volunteer name (shown publicly — only
 *     with their OK; individuals as first name + last initial), people, hours,
 *     date and an optional thank-you line. These feed the "Thank you,
 *     volunteers!" wall and hour totals on /volunteer/opportunities.
 * Tables: volunteer_slots, volunteer_completions (supabase/create_volunteer_projects.sql).
 */

const t = (l: L) => tr(l[0], l[1]);
const field = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-slate-600 dark:bg-slate-800 dark:text-white';
const today = () => new Date().toISOString().slice(0, 10);

interface Feedback {
  id: number; opp_id: string; display_name: string; company: string | null; people: number; hours: number; session_date: string;
  rating: number | null; quote: string | null; improve: string | null; handed_in?: string | null; company_ok?: boolean; consent_public: boolean; consent_company: boolean; approved: boolean; created_at: string;
}

const VolunteerProjects: React.FC = () => {
  const live = useVolunteerLive();
  const [fb, setFb] = useState<Feedback[]>([]);
  const loadFb = useCallback(async () => {
    const { data, error } = await supabase.from('volunteer_feedback').select('*').order('created_at', { ascending: false }).limit(200);
    if (!error) setFb(((data || []) as any[]).map(r => ({ ...r, hours: Number(r.hours) || 0 })));
  }, []);
  useEffect(() => { loadFb(); }, [loadFb]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState('');

  // completion form
  const [cOpp, setCOpp] = useState('G01');
  const [team, setTeam] = useState('');
  const [people, setPeople] = useState(1);
  const [hours, setHours] = useState(1);
  const [date, setDate] = useState(today());
  const [thanks, setThanks] = useState('');
  const [kind, setKind] = useState<'completed' | 'joined'>('completed');
  const [logo, setLogo] = useState('');
  const [logoOk, setLogoOk] = useState(false);
  const [bumpUnits, setBumpUnits] = useState(0);

  // slot editor drafts
  const [drafts, setDrafts] = useState<Record<string, Partial<Slot>>>({});
  const draft = (id: string): Partial<Slot> => ({ ...(live.slots[id] || {}), ...(drafts[id] || {}) });
  const setDraft = (id: string, patch: Partial<Slot>) => setDrafts(d => ({ ...d, [id]: { ...(d[id] || {}), ...patch } }));

  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    return OPPORTUNITIES.filter(o => !n || (o.id + ' ' + o.title[0] + ' ' + o.title[1]).toLowerCase().includes(n));
  }, [q]);

  const oppForHours = byId(cOpp);

  const saveSlot = async (id: string) => {
    const d = draft(id);
    setBusy(true); setMsg(null);
    const { error } = await supabase.from('volunteer_slots').upsert({
      opp_id: id,
      people_needed: d.people_needed ? Number(d.people_needed) : null,
      min_people: d.min_people ? Number(d.min_people) : null,
      status_override: d.status_override || null,
      next_session: d.next_session || null,
      note: d.note?.trim() ? d.note.trim().slice(0, 140) : null,
      goal_units: d.goal_units ? Number(d.goal_units) : null,
      done_units: Math.max(0, Number(d.done_units) || 0),
      unit_label: d.unit_label?.trim() ? d.unit_label.trim().slice(0, 40) : null,
      unit_label_es: d.unit_label_es?.trim() ? d.unit_label_es.trim().slice(0, 40) : null,
      round: Math.max(1, Number(d.round) || 1),
      hours_per_unit: d.hours_per_unit ? Number(d.hours_per_unit) : null,
      updated_at: new Date().toISOString(),
    });
    setBusy(false);
    if (error) { setMsg({ ok: false, text: error.message }); return; }
    setDrafts(x => { const y = { ...x }; delete y[id]; return y; });
    setMsg({ ok: true, text: tr(`Saved ${id}.`, `${id} guardado.`) });
    live.reload();
  };

  const addCompletion = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = team.trim().replace(/\s+/g, ' ');
    if (!name || name.length > 60) { setMsg({ ok: false, text: tr('Type a team or volunteer name (up to 60 characters).', 'Escribe un nombre de equipo o voluntario (hasta 60 caracteres).') }); return; }
    setBusy(true); setMsg(null);
    const { error } = await supabase.from('volunteer_completions').insert({
      opp_id: cOpp, team_name: name, people: Math.max(1, Number(people) || 1), hours: Math.max(0.5, Number(hours) || 1),
      completed_on: date || today(), thanks: thanks.trim() ? thanks.trim().slice(0, 160) : null, kind,
      logo_url: /^https:\/\//.test(logo.trim()) ? logo.trim().slice(0, 400) : null,
      logo_ok: logoOk && /^https:\/\//.test(logo.trim()),
    });
    if (!error && kind === 'completed' && bumpUnits > 0 && live.slots[cOpp]?.goal_units) {
      const cur = live.slots[cOpp];
      await supabase.from('volunteer_slots').update({ done_units: (cur.done_units || 0) + bumpUnits, updated_at: new Date().toISOString() }).eq('opp_id', cOpp);
    }
    setBusy(false);
    if (error) { setMsg({ ok: false, text: error.message }); return; }
    setTeam(''); setThanks(''); setPeople(1); setBumpUnits(0); setLogo(''); setLogoOk(false);
    setMsg({ ok: true, text: kind === 'joined'
      ? tr('Saved. The "thank you for joining" message now shows on the volunteer pages.', 'Guardado. El mensaje "gracias por unirse" ya aparece en las páginas de voluntariado.')
      : tr('Marked complete. It now shows on the thank-you wall.', 'Marcado como completado. Ya aparece en el muro de agradecimientos.') });
    live.reload();
  };

  const newRound = async (id: string) => {
    const cur = live.slots[id];
    if (!cur?.goal_units) return;
    if (!window.confirm(tr(`Start round ${(cur.round || 1) + 1} for ${id}? Progress resets to 0.`, `¿Empezar la ronda ${(cur.round || 1) + 1} de ${id}? El progreso vuelve a 0.`))) return;
    const { error } = await supabase.from('volunteer_slots').update({ round: (cur.round || 1) + 1, done_units: 0, status_override: null, updated_at: new Date().toISOString() }).eq('opp_id', id);
    if (error) { setMsg({ ok: false, text: error.message }); return; }
    setMsg({ ok: true, text: tr(`Round ${(cur.round || 1) + 1} started for ${id}.`, `Ronda ${(cur.round || 1) + 1} iniciada para ${id}.`) });
    live.reload();
  };

  const setApproved = async (f: Feedback, approved: boolean) => {
    const { error } = await supabase.from('volunteer_feedback').update({ approved }).eq('id', f.id);
    if (error) { setMsg({ ok: false, text: error.message }); return; }
    loadFb(); live.reload();
  };
  /** Turn a volunteer's story into a thank-you on the wall (uses only what they agreed to show). */
  const thankFromStory = async (f: Feedback) => {
    const name = f.consent_company && f.company_ok && f.company ? `${f.display_name} (${f.company})` : f.display_name;
    const { error } = await supabase.from('volunteer_completions').insert({
      opp_id: f.opp_id, team_name: name.slice(0, 60), people: f.people, hours: f.hours, completed_on: f.session_date,
      thanks: f.consent_public && f.quote ? f.quote.slice(0, 160) : null, kind: 'completed',
    });
    if (error) { setMsg({ ok: false, text: error.message }); return; }
    setMsg({ ok: true, text: tr(`Thanked ${name} on the wall.`, `Agradecimiento a ${name} publicado en el muro.`) });
    live.reload();
  };

  const removeCompletion = async (id: number, name: string) => {
    if (!window.confirm(tr(`Remove "${name}" from the thank-you wall?`, `¿Quitar "${name}" del muro de agradecimientos?`))) return;
    const { error } = await supabase.from('volunteer_completions').delete().eq('id', id);
    if (error) { setMsg({ ok: false, text: error.message }); return; }
    live.reload();
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="flex items-center gap-2 text-2xl font-black text-slate-900 dark:text-white"><HandHelping className="h-6 w-6 text-sky-600" /> {tr('Volunteer projects', 'Proyectos de voluntariado')}</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {tr('Set how many people each project needs, mark sessions complete, and thank teams publicly. Sign-up counts come from "Volunteer for this" applications (see Review Volunteers for names).',
              'Indica cuántas personas necesita cada proyecto, marca sesiones como completadas y agradece a los equipos públicamente. Las inscripciones vienen de "Quiero hacer esto" (los nombres están en Revisar voluntarios).')}
        </p>
        <Link to="/volunteer/opportunities" target="_blank" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-sky-700 hover:underline dark:text-sky-400">
          {tr('Open the public catalog', 'Abrir el catálogo público')} <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      <VolunteerAnalytics />

      {live.ready && Object.keys(live.slots).length === 0 && live.completions.length === 0 && (
        <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-200">
          {tr('Nothing saved yet. If saving fails with "relation does not exist", run supabase/create_volunteer_projects.sql once.',
              'Aún no hay nada guardado. Si al guardar aparece "relation does not exist", ejecuta una vez supabase/create_volunteer_projects.sql.')}
        </p>
      )}
      {msg && <p className={`rounded-xl p-3 text-sm font-semibold ${msg.ok ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-300' : 'bg-rose-50 text-rose-800 dark:bg-rose-900/20 dark:text-rose-300'}`}>{msg.text}</p>}

      {/* totals */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[[live.totals.hours, tr('hours given', 'horas donadas')], [live.totals.people, tr('volunteer spots filled', 'lugares cubiertos')], [live.totals.sessions, tr('sessions done', 'sesiones')], [Object.values(live.signups).reduce((a, b) => a + b, 0), tr('sign-ups', 'inscripciones')]].map(([n, l]) => (
          <div key={String(l)} className="rounded-2xl border border-slate-200 bg-white p-4 text-center dark:border-slate-700 dark:bg-slate-800">
            <p className="text-2xl font-black text-[#0C4A6E] dark:text-sky-300">{n}</p><p className="text-xs font-bold text-slate-500">{l}</p>
          </div>
        ))}
      </div>

      {/* mark complete */}
      <form onSubmit={addCompletion} className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 dark:border-emerald-800 dark:bg-emerald-900/10">
        <h3 className="flex items-center gap-2 font-black text-slate-900 dark:text-white"><PartyPopper className="h-5 w-5 text-emerald-600" /> {tr('Thank a team: joined or completed', 'Agradece a un equipo: se unió o completó')}</h3>
        <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label={tr('Type', 'Tipo')}>
          {(['joined', 'completed'] as const).map(k => (
            <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)}
              className={`rounded-full px-4 py-1.5 text-sm font-bold border ${kind === k ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200'}`}>
              {k === 'joined' ? tr('🙌 Joined / signed up', '🙌 Se unió / inscribió') : tr('🎉 Completed a session', '🎉 Completó una sesión')}
            </button>
          ))}
        </div>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{tr('The name shows publicly: use a team name the team agreed to (e.g. "Microsoft lunch team") or first name + last initial.', 'El nombre se muestra públicamente: usa un nombre de equipo que el equipo aprobó (p. ej. "Equipo de almuerzo de Microsoft") o nombre + inicial del apellido.')}</p>
        <div className="mt-3 grid gap-3 md:grid-cols-6">
          <label className="md:col-span-2 text-xs font-bold text-slate-600 dark:text-slate-300">{tr('Opportunity', 'Oportunidad')}
            <select value={cOpp} onChange={e => { setCOpp(e.target.value); const o = byId(e.target.value); if (o) setHours(o.hours); }} className={field + ' mt-1'}>
              {OPPORTUNITIES.map(o => <option key={o.id} value={o.id}>{o.id} · {t(o.title)}</option>)}
            </select></label>
          <label className="md:col-span-2 text-xs font-bold text-slate-600 dark:text-slate-300">{tr('Team or volunteer (public)', 'Equipo o voluntario (público)')}
            <input value={team} onChange={e => setTeam(e.target.value)} maxLength={60} className={field + ' mt-1'} placeholder={tr('e.g. Microsoft lunch team', 'p. ej. Equipo de almuerzo')} /></label>
          <label className="text-xs font-bold text-slate-600 dark:text-slate-300">{tr('People', 'Personas')}
            <input type="number" min={1} value={people} onChange={e => setPeople(Number(e.target.value))} className={field + ' mt-1'} /></label>
          <label className="text-xs font-bold text-slate-600 dark:text-slate-300">{tr('Total hours', 'Horas totales')}
            <input type="number" min={0.5} step={0.5} value={hours} onChange={e => setHours(Number(e.target.value))} className={field + ' mt-1'} /></label>
          <label className="md:col-span-2 text-xs font-bold text-slate-600 dark:text-slate-300">{tr('Date', 'Fecha')}
            <input type="date" value={date} onChange={e => setDate(e.target.value)} className={field + ' mt-1'} /></label>
          <label className="md:col-span-6 text-xs font-bold text-slate-600 dark:text-slate-300">{tr('Company logo link (optional, https; only with the company\u2019s OK)', 'Enlace del logo de la empresa (opcional, https; solo con permiso de la empresa)')}
            <input value={logo} onChange={e => setLogo(e.target.value)} maxLength={400} className={field + ' mt-1'} placeholder="https://…/logo.png" />
            <span className="mt-1 flex items-start gap-2 font-normal"><input type="checkbox" checked={logoOk} onChange={e => setLogoOk(e.target.checked)} className="mt-0.5 h-4 w-4 rounded" /> {tr('The company\u2019s brand or comms team gave written OK to show its logo (otherwise we show initials). Upload logos to our own storage; don\u2019t link to company sites.', 'El equipo de marca o comunicaciones de la empresa dio permiso por escrito para mostrar su logo (si no, mostramos iniciales). Sube los logos a nuestro almacenamiento; no enlaces a sitios de empresas.')}</span></label>
          <label className="md:col-span-4 text-xs font-bold text-slate-600 dark:text-slate-300">{tr('Thank-you line (optional, public)', 'Agradecimiento (opcional, público)')}
            <input value={thanks} onChange={e => setThanks(e.target.value)} maxLength={160} className={field + ' mt-1'} placeholder={tr('e.g. 14 game reviews that made Softball Stars calmer', 'p. ej. 14 revisiones que hicieron más tranquilo Softball Stars')} /></label>
        </div>
        {kind === 'completed' && live.slots[cOpp]?.goal_units ? (
          <label className="mt-3 block text-xs font-bold text-slate-600 dark:text-slate-300">{tr(`Add to progress (${live.slots[cOpp]?.unit_label || 'units'})`, `Sumar al progreso (${live.slots[cOpp]?.unit_label_es || live.slots[cOpp]?.unit_label || 'unidades'})`)}
            <input type="number" min={0} value={bumpUnits} onChange={e => setBumpUnits(Number(e.target.value))} className={field + ' mt-1 w-28'} /></label>
        ) : null}
        <p className="mt-2 text-xs text-slate-500">{oppForHours && tr(`Tip: total hours = people × hours each (this one is ${oppForHours.hours} h per person).`, `Consejo: horas totales = personas × horas cada una (esta es de ${oppForHours.hours} h por persona).`)}</p>
        <button disabled={busy} className="mt-3 rounded-full bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-500 disabled:opacity-50">{kind === 'joined' ? tr('Post thank-you', 'Publicar agradecimiento') : tr('Mark complete', 'Marcar completado')}</button>
      </form>

      {/* completed list */}
      {live.feed.length > 0 && (
        <div>
          <h3 className="font-black text-slate-900 dark:text-white">{tr('Thank-you wall', 'Muro de agradecimientos')}</h3>
          <ul className="mt-2 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-800">
            {live.feed.map(c => (
              <li key={c.id} className="flex items-center justify-between gap-3 px-4 py-2 text-sm">
                <span className="text-slate-700 dark:text-slate-300">{c.kind === 'joined' ? '🙌' : '🎉'} <b>{c.team_name}</b> · {c.opp_id} · {c.people} × · {c.hours} h · {c.completed_on}{c.thanks ? ` · “${c.thanks}”` : ''}</span>
                <button onClick={() => removeCompletion(c.id, c.team_name)} aria-label={tr('Remove', 'Quitar')} className="rounded p-1 text-slate-400 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* volunteer stories to review */}
      <div>
        <h3 className="flex items-center gap-2 font-black text-slate-900 dark:text-white"><MessageSquareQuote className="h-5 w-5 text-violet-600" /> {tr('Volunteer stories', 'Historias de voluntarios')} <span className="rounded-full bg-violet-100 px-2 text-xs text-violet-800">{fb.filter(f => !f.approved).length} {tr('to review', 'por revisar')}</span></h3>
        <p className="mt-1 text-xs text-slate-500">{tr('From the "How did it go?" form. Approve to show it publicly (only if they ticked consent). "Thank on wall" also posts a completed thank-you with their hours.', 'Del formulario "¿Cómo te fue?". Aprueba para mostrarlo (solo si dieron su consentimiento). "Agradecer en el muro" también publica un agradecimiento con sus horas.')}</p>
        {fb.length === 0 ? <p className="mt-2 text-sm italic text-slate-500">{tr('No stories yet.', 'Aún no hay historias.')}</p> : (
          <ul className="mt-3 space-y-2">
            {fb.map(f => { const o = byId(f.opp_id); return (
              <li key={f.id} className={`rounded-2xl border p-4 text-sm ${f.approved ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-900/10' : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800'}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-black text-slate-900 dark:text-white">{f.display_name}{f.company ? ` · ${f.company}` : ''} <span className="text-amber-500">{'★'.repeat(f.rating || 0)}</span></p>
                    <p className="text-xs text-slate-500">{o ? `${o.emoji} ${o.id} ${t(o.title)}` : f.opp_id} · {f.session_date} · {f.people} × · {f.hours} h</p>
                    {f.quote && <p className="mt-1 text-slate-800 dark:text-slate-200">“{f.quote}”</p>}
                    {f.handed_in && <p className="mt-1 text-xs text-slate-600 dark:text-slate-400"><b>{tr('Handed in:', 'Entregó:')}</b> {f.handed_in}</p>}
                    {f.improve && <p className="mt-1 text-xs text-slate-600 dark:text-slate-400"><b>{tr('Private:', 'Privado:')}</b> {f.improve}</p>}
                    <p className="mt-1 text-[11px] text-slate-500">{f.consent_public ? tr('✓ OK to show publicly', '✓ Se puede mostrar') : tr('✗ Do NOT show publicly', '✗ NO mostrar')} · {f.consent_company ? tr('✓ company name OK', '✓ nombre de empresa OK') : tr('no company name', 'sin nombre de empresa')}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {f.consent_public && (f.approved
                      ? <button onClick={() => setApproved(f, false)} className="inline-flex items-center gap-1 rounded-full border border-slate-300 px-3 py-1 text-xs font-bold text-slate-700 dark:text-slate-200"><EyeOff className="h-3.5 w-3.5" /> {tr('Hide', 'Ocultar')}</button>
                      : <button onClick={() => setApproved(f, true)} className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white"><Check className="h-3.5 w-3.5" /> {tr('Approve', 'Aprobar')}</button>)}
                    {f.consent_company && f.company && (
                      <button onClick={async () => { const { error } = await supabase.from('volunteer_feedback').update({ company_ok: !f.company_ok }).eq('id', f.id); if (error) setMsg({ ok: false, text: error.message }); else loadFb(); }}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${f.company_ok ? 'bg-emerald-100 text-emerald-800' : 'border border-amber-400 text-amber-700'}`}>
                        {f.company_ok ? tr('✓ Company OK in writing', '✓ Empresa aprobó por escrito') : tr('Company OK in writing?', '¿Empresa aprobó por escrito?')}
                      </button>
                    )}
                    <button onClick={() => thankFromStory(f)} className="inline-flex items-center gap-1 rounded-full bg-sky-600 px-3 py-1 text-xs font-bold text-white"><PartyPopper className="h-3.5 w-3.5" /> {tr('Thank on wall', 'Agradecer en el muro')}</button>
                  </div>
                </div>
              </li>
            ); })}
          </ul>
        )}
        <p className="mt-2 text-xs text-slate-500">{tr('Share this link after each session:', 'Comparte este enlace después de cada sesión:')} <code className="rounded bg-slate-100 px-1.5 dark:bg-slate-800">aariasblueelephant.org/volunteer/feedback?opp=G01</code></p>
      </div>

      {/* per-opportunity settings */}
      <div>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h3 className="font-black text-slate-900 dark:text-white">{tr('People needed and status', 'Personas necesarias y estado')}</h3>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder={tr('Filter: G01, basketball…', 'Filtrar: G01, básquetbol…')} className={field + ' max-w-xs'} />
        </div>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-black uppercase tracking-wider text-slate-500 dark:bg-slate-800">
              <tr><th className="px-3 py-2">{tr('Project', 'Proyecto')}</th><th className="px-3 py-2">{tr('Signed up', 'Inscritos')}</th><th className="px-3 py-2">{tr('Needed', 'Necesarios')}</th><th className="px-3 py-2">{tr('Min to run', 'Mínimo')}</th><th className="px-3 py-2">{tr('Status', 'Estado')}</th><th className="px-3 py-2">{tr('Next session', 'Próxima sesión')}</th><th className="px-3 py-2">{tr('Public note', 'Nota pública')}</th><th className="px-3 py-2">{tr('Progress (goal · done · unit EN / ES · hours each · round)', 'Progreso (meta · hechos · unidad EN / ES · horas c/u · ronda)')}</th><th /></tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-700 dark:bg-slate-900">
              {list.map(o => { const d = draft(o.id); const dirty = !!drafts[o.id]; return (
                <tr key={o.id}>
                  <td className="px-3 py-2"><Link to={`/volunteer/opportunities/${o.id}`} target="_blank" className="font-bold text-slate-900 hover:underline dark:text-white">{o.emoji} {o.id}</Link><span className="block text-xs text-slate-500 max-w-[16rem] truncate">{t(o.title)}</span></td>
                  <td className="px-3 py-2 font-bold">{live.signups[o.id] || 0}</td>
                  <td className="px-3 py-2"><input type="number" min={0} value={d.people_needed ?? ''} onChange={e => setDraft(o.id, { people_needed: e.target.value === '' ? null : Number(e.target.value) })} className={field + ' w-20'} /></td>
                  <td className="px-3 py-2"><input type="number" min={1} value={d.min_people ?? ''} onChange={e => setDraft(o.id, { min_people: e.target.value === '' ? null : Number(e.target.value) })} className={field + ' w-20'} /></td>
                  <td className="px-3 py-2">
                    <select value={d.status_override ?? ''} onChange={e => setDraft(o.id, { status_override: (e.target.value || null) as Slot['status_override'] })} className={field + ' w-36'}>
                      <option value="">{tr(`Default (${o.status})`, `Predeterminado (${o.status})`)}</option>
                      <option value="open">{tr('Open', 'Abierta')}</option>
                      <option value="full">{tr('Full / waitlist', 'Completa / espera')}</option>
                      <option value="closed">{tr('Closed', 'Cerrada')}</option>
                      <option value="soon">{tr('Coming soon', 'Próximamente')}</option>
                    </select>
                    <span className="block text-[11px] text-slate-400">{tr('Now:', 'Ahora:')} {liveStatus(o.status, live.slots[o.id])}</span>
                  </td>
                  <td className="px-3 py-2"><input type="date" value={d.next_session ?? ''} onChange={e => setDraft(o.id, { next_session: e.target.value || null })} className={field + ' w-40'} /></td>
                  <td className="px-3 py-2"><input value={d.note ?? ''} maxLength={140} onChange={e => setDraft(o.id, { note: e.target.value })} className={field + ' w-56'} placeholder={tr('e.g. Lunch sprint every first Tuesday', 'p. ej. Sprint el primer martes')} /></td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-1">
                      <input type="number" min={1} title={tr('Goal', 'Meta')} placeholder={tr('goal', 'meta')} value={d.goal_units ?? ''} onChange={e => setDraft(o.id, { goal_units: e.target.value === '' ? null : Number(e.target.value) })} className={field + ' w-16'} />
                      <input type="number" min={0} title={tr('Done', 'Hechos')} placeholder={tr('done', 'hechos')} value={d.done_units ?? ''} onChange={e => setDraft(o.id, { done_units: Number(e.target.value) })} className={field + ' w-16'} />
                      <input title="Unit (English)" placeholder="games reviewed" value={d.unit_label ?? ''} maxLength={40} onChange={e => setDraft(o.id, { unit_label: e.target.value })} className={field + ' w-32'} />
                      <input title="Unidad (español)" placeholder="juegos revisados" value={d.unit_label_es ?? ''} maxLength={40} onChange={e => setDraft(o.id, { unit_label_es: e.target.value })} className={field + ' w-32'} />
                      <input type="number" min={0.1} step={0.1} title={tr('Hours per unit', 'Horas por unidad')} placeholder={tr('h each', 'h c/u')} value={d.hours_per_unit ?? ''} onChange={e => setDraft(o.id, { hours_per_unit: e.target.value === '' ? null : Number(e.target.value) })} className={field + ' w-16'} />
                      <span className="self-center text-xs font-bold text-slate-500">R{d.round || 1}</span>
                      {live.slots[o.id]?.goal_units ? <button type="button" onClick={() => newRound(o.id)} title={tr('Start a new round', 'Empezar nueva ronda')} className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100 hover:text-sky-700 dark:hover:bg-slate-700"><RotateCcw className="h-4 w-4" /></button> : null}
                    </div>
                  </td>
                  <td className="px-3 py-2"><button disabled={!dirty || busy} onClick={() => saveSlot(o.id)} aria-label={tr('Save', 'Guardar')} className="rounded-full bg-sky-600 p-2 text-white hover:bg-sky-500 disabled:opacity-30"><Save className="h-4 w-4" /></button></td>
                </tr>
              ); })}
            </tbody>
          </table>
        </div>
      </div>
      {/* Benevity checklist */}
      <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-5 dark:border-sky-800 dark:bg-sky-900/10">
        <h3 className="flex items-center gap-2 font-black text-slate-900 dark:text-white"><ClipboardCheck className="h-5 w-5 text-sky-600" /> {tr('Benevity: what ABE needs to do', 'Benevity: lo que ABE debe hacer')}</h3>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-300">{BENEVITY_ADMIN.map((x, i) => <li key={i}>{t(x)}</li>)}</ol>
      </div>
    </div>
  );
};

export default VolunteerProjects;
