import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, X, ArrowRight, Clock, MapPin, Users, Target, Wrench, Package, CheckCircle2, BookOpen, Gift, ExternalLink, Copy, Check, Mail, Eye, ShieldCheck, ChevronDown, Sparkles, RotateCcw, Hourglass } from 'lucide-react';
import { SkillsBody, HoursCountBody, UnfinishedBody } from './VolunteerExtras';
import { tr } from '../lib/lang';
import { countVolunteer } from '../lib/volunteerCount';
import { byId, FORMATS, TRACKS, RULES, WHERE_LABEL, BENEVITY, TEMPLATES, BEFORE_YOU_START, isSelfServe, workHours, hoursLabel, type L } from '../data/volunteer';
import { liveStatus, type VolunteerLive } from '../lib/volunteerLive';
import { StatusBadge, Spots, Progress, TRACK_ICON, TRACK_TINT } from '../pages/VolunteerOpportunities';

/**
 * Slide-over panel with a project's full plan, opened from a card on
 * /volunteer/opportunities (URL keeps ?p=ID so it can be shared).
 * Esc, the X or the backdrop closes it; focus moves in and back out;
 * the page behind doesn't scroll; motion respects reduced-motion.
 */

const t = (l: L) => tr(l[0], l[1]);
const REPO = 'https://github.com/FreeForCharity/FFC-EX-aariasblueelephant.org/blob/main/';
const hrefOf = (url: string) => (/^https?:\/\//.test(url) || url.startsWith('/') ? url : REPO + url);

const Block: React.FC<{ icon: React.ReactNode; title: string; i: number; children: React.ReactNode }> = ({ icon, title, i, children }) => (
  <section className="motion-safe:animate-[drIn_.45s_ease-out_both]" style={{ animationDelay: `${120 + i * 60}ms` }}>
    <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{icon} {title}</h3>
    <div className="mt-2 text-[15px] leading-7 text-slate-700 dark:text-slate-300">{children}</div>
  </section>
);

const OpportunityDrawer: React.FC<{ id: string | null; live: VolunteerLive; onClose: () => void }> = ({ id, live, onClose }) => {
  const o = id ? byId(id) : undefined;
  const [shown, setShown] = useState(false);       // drives the enter/exit transition
  const [current, setCurrent] = useState(o);         // keep content during the exit animation
  const [copied, setCopied] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    if (o) {
      opener.current = document.activeElement;
      setCurrent(o);
      requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      window.setTimeout(() => closeRef.current?.focus(), 60);
      return () => { document.body.style.overflow = prev; };
    }
    setShown(false);
    const tm = window.setTimeout(() => setCurrent(undefined), 320);
    (opener.current as HTMLElement | null)?.focus?.();
    return () => window.clearTimeout(tm);
  }, [o?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!o) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key !== 'Tab') return;
      const panel = closeRef.current?.closest('aside'); if (!panel) return;
      const f = Array.from(panel.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"]),summary')).filter(el => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [o, onClose]);

  if (!current) return null;
  const c = current;
  const slot = live.slots[c.id];
  const st = liveStatus(c.status, slot);
  const f = FORMATS.find(x => x.key === c.format)!;
  const track = TRACKS.find(x => x.key === c.track)!;
  const Icon = TRACK_ICON[c.track];
  const work = c.steps.reduce((n, s) => n + s.min, 0);
  const logLine = `Aaria's Blue Elephant (EIN 39-4799956) · ${c.id} ${c.title[0]}`;
  const copy = () => navigator.clipboard?.writeText(logLine).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1800); }).catch(() => {});
  const doneBy = live.feed.filter(x => x.opp_id === c.id);
  // open remote projects with no spot limit: start right away, no sign-in
  const startNow = st === 'open' && isSelfServe(c) && !slot?.people_needed && !slot?.min_people;
  const before = BEFORE_YOU_START.filter((_, i) => i !== 1 || !!TEMPLATES[c.id]);

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
      {/* backdrop */}
      <div onClick={onClose} className={`absolute inset-0 bg-slate-950/50 backdrop-blur-[2px] transition-opacity duration-300 ${shown ? 'opacity-100' : 'opacity-0'}`} />
      {/* panel */}
      <aside className={`absolute right-0 top-0 flex h-full w-full max-w-[640px] flex-col bg-white shadow-2xl transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none dark:bg-slate-950 ${shown ? 'translate-x-0' : 'translate-x-full'}`}>
        <style>{'@keyframes drIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}'}</style>

        {/* header */}
        <div className="relative shrink-0 overflow-hidden bg-[#0C4A6E] px-6 pb-6 pt-5 text-white sm:px-8">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(0,174,239,0.35),transparent_60%)]" aria-hidden="true" />
          <div className="relative flex items-center justify-between gap-3">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${TRACK_TINT[c.track].split(' dark:')[0]}`}><Icon className="h-3.5 w-3.5" aria-hidden="true" /> {t(track.label)}</span>
            <button ref={closeRef} type="button" onClick={onClose} aria-label={tr('Close', 'Cerrar')}
              className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-white ring-1 ring-inset ring-white/25 hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
              <X className="h-5 w-5" />
            </button>
          </div>
          <h2 id="drawer-title" className="relative mt-4 text-2xl font-extrabold leading-tight tracking-tight sm:text-[28px] motion-safe:animate-[drIn_.45s_ease-out_both]">{t(c.title)}</h2>
          <p className="relative mt-2 text-[15px] leading-6 text-sky-100 motion-safe:animate-[drIn_.45s_ease-out_both]" style={{ animationDelay: '60ms' }}>{t(c.summary)}</p>
          <p className="relative mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-sky-100">
            <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" aria-hidden="true" />{t(hoursLabel(c))}</span>
            <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" aria-hidden="true" />{t(WHERE_LABEL[c.where])}</span>
            <span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4" aria-hidden="true" />{t(c.team)}</span>
            {st !== 'open' && <StatusBadge s={st} />}
          </p>
          {slot?.goal_units ? <div className="relative mt-4"><Progress o={c} slot={slot} big /></div> : null}
          {(slot?.people_needed || slot?.min_people || live.signups[c.id]) && !slot?.goal_units ? <div className="relative mt-4"><Spots needed={slot?.people_needed} taken={live.signups[c.id]} min={slot?.min_people} onDark /></div> : null}
        </div>

        {/* body */}
        <div ref={bodyRef} className="flex-1 space-y-7 overflow-y-auto px-6 py-7 sm:px-8">
          {(c.kidFacing || c.where === 'inperson') && (
            <div className="flex flex-wrap gap-2">
              {c.where === 'inperson' && <span className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"><ShieldCheck className="h-4 w-4" aria-hidden="true" />{tr('In person · adults 18+ · background check', 'En persona · adultos 18+ · verificación de antecedentes')}</span>}
              {c.kidFacing && <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"><Eye className="h-4 w-4" aria-hidden="true" />{tr('Kids will see this: our team reviews it', 'Lo verán niños: nuestro equipo lo revisa')}</span>}
            </div>
          )}
          {TEMPLATES[c.id] && (
            <div className="flex flex-wrap gap-2 motion-safe:animate-[drIn_.45s_ease-out_both]">
              {TEMPLATES[c.id].map(x => (
                <a key={x.url} href={x.url} target="_blank" rel="noopener" download={x.url.endsWith('.xlsx') ? '' : undefined}
                  className="inline-flex items-center gap-2 rounded-lg bg-sky-50 px-3 py-2 text-sm font-semibold text-sky-800 ring-1 ring-inset ring-sky-200 hover:bg-sky-100 dark:bg-sky-500/15 dark:text-sky-200 dark:ring-sky-500/30">
                  <Download className="h-4 w-4" aria-hidden="true" /> {t(x.label)}
                </a>
              ))}
            </div>
          )}
          <Block i={0} icon={<Target className="h-4 w-4" />} title={tr('Why it matters', 'Por qué importa')}><p>{t(c.why)}</p></Block>
          <Block i={1} icon={<Wrench className="h-4 w-4" />} title={tr('What you’ll make', 'Qué vas a hacer')}><p>{t(c.build)}</p></Block>
          <Block i={1} icon={<Sparkles className="h-4 w-4" />} title={tr('Skills needed', 'Habilidades necesarias')}><SkillsBody o={c} /></Block>
          <Block i={2} icon={<Clock className="h-4 w-4" />} title={tr('Step by step', 'Paso a paso')}>
            <ol className="relative space-y-3 border-l border-slate-200 pl-5 dark:border-slate-800">
              <li className="relative"><span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full bg-[#F5C542] ring-4 ring-white dark:ring-slate-950" /><span className="mr-2 text-xs font-semibold text-amber-700 dark:text-amber-300">{tr('Start', 'Inicio')}</span>{tr('Teams: a live 15-minute welcome from ABE. On your own: read "Before you start" below (1 minute).', 'Equipos: una bienvenida en vivo de 15 minutos con ABE. Por tu cuenta: lee "Antes de empezar" abajo (1 minuto).')}</li>
              {c.steps.map((s, i) => (
                <li key={i} className="relative"><span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full bg-sky-500 ring-4 ring-white dark:ring-slate-950" /><span className="mr-2 text-xs font-semibold text-sky-700 dark:text-sky-300">{s.min} min</span>{t(s.text)}</li>
              ))}
            </ol>
            <p className="mt-2 text-xs text-slate-500">{tr(`Work time about ${work} min. Team sessions add a 15-minute welcome and a short closing with ABE.`, `Tiempo de trabajo unos ${work} min. Las sesiones en equipo suman una bienvenida de 15 minutos y un breve cierre con ABE.`)}</p>
          </Block>
          <Block i={3} icon={<Package className="h-4 w-4" />} title={tr('What you hand back', 'Qué entregas')}><p>{t(c.deliverable)}</p></Block>
          <Block i={4} icon={<CheckCircle2 className="h-4 w-4" />} title={tr('Done means', 'Terminado significa')}>
            <ul className="space-y-1.5">{c.done.map((d, i) => <li key={i} className="flex gap-2"><Check className="mt-1 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />{t(d)}</li>)}</ul>
          </Block>
          <Block i={4} icon={<RotateCcw className="h-4 w-4" />} title={tr('Didn’t finish? That’s OK', '¿No terminaste? No pasa nada')}><UnfinishedBody /></Block>
          <Block i={5} icon={<Gift className="h-4 w-4" />} title={tr('We give you', 'Te damos')}>
            <ul className="space-y-1.5">{c.provided.map((p, i) => <li key={i} className="flex gap-2"><Check className="mt-1 h-4 w-4 shrink-0 text-sky-600" aria-hidden="true" />{t(p)}</li>)}</ul>
          </Block>
          {c.reference.length > 0 && (
            <Block i={6} icon={<BookOpen className="h-4 w-4" />} title={tr('Read or copy first', 'Lee o copia primero')}>
              <ul className="space-y-1.5 text-sm">{c.reference.map((r, i) => <li key={i}>{r.url ? <a href={hrefOf(r.url)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:underline dark:text-sky-300">{t(r.label)} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /></a> : t(r.label)}</li>)}</ul>
            </Block>
          )}
          <div id="dr-start" className="scroll-mt-4" />
          <Block i={7} icon={<ShieldCheck className="h-4 w-4" />} title={tr('Before you start (on your own)', 'Antes de empezar (por tu cuenta)')}>
            <ul className="space-y-1.5 text-sm">{before.map((x, i) => <li key={i} className="flex gap-2"><Check className="mt-1 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />{t(x)}</li>)}</ul>
          </Block>
          <Block i={8} icon={<Hourglass className="h-4 w-4" />} title={tr('What counts as hours', 'Qué cuenta como horas')}><HoursCountBody /></Block>
          <Block i={8} icon={<Clock className="h-4 w-4" />} title={tr('Log your hours', 'Registra tus horas')}>
            <p className="text-sm">{t(BENEVITY.steps[2].body)} {tr(`Log all the real time you spent, prep included. The work itself is about ${workHours(c)} h.`, `Registra todo el tiempo real que dedicaste, con la preparación. El trabajo en sí son unas ${workHours(c)} h.`)}</p>
            <div className="mt-2 flex items-center gap-2">
              <code className="min-w-0 flex-1 break-words rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-800 dark:bg-slate-900 dark:text-slate-200">{logLine}</code>
              <button type="button" onClick={copy} className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-sky-400 dark:border-slate-700 dark:text-slate-200">{copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}{copied ? tr('Copied', 'Copiado') : tr('Copy', 'Copiar')}</button>
            </div>
          </Block>
          {doneBy.length > 0 && (
            <Block i={8} icon={<Users className="h-4 w-4" />} title={tr('Thank you to', 'Gracias a')}>
              <p className="text-sm">{doneBy.slice(0, 6).map(x => x.team_name).join(' · ')}</p>
            </Block>
          )}
          <details className="group rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white"><ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />{tr('The rules (please read)', 'Las reglas (por favor léelas)')}<ChevronDown className="ml-auto h-4 w-4 text-slate-400 transition group-open:rotate-180" aria-hidden="true" /></summary>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">{RULES.map((r, i) => <li key={i}>• {t(r)}</li>)}</ul>
          </details>
        </div>

        {/* sticky actions */}
        <div className="shrink-0 border-t border-slate-200 bg-white/95 px-6 py-4 backdrop-blur sm:px-8 dark:border-slate-800 dark:bg-slate-950/95">
          {startNow && (
            <p className="mb-2 text-xs text-slate-500 dark:text-slate-400">
              {tr(`No account needed to start. Done? Email your work to info@aariasblueelephant.org with "${c.id}" in the subject; that\u2019s what we check your logged hours against.`, `No necesitas cuenta para empezar. ¿Terminaste? Envía tu trabajo a info@aariasblueelephant.org con "${c.id}" en el asunto; con eso verificamos las horas que registres.`)}{' '}
              <Link to={`/volunteer/feedback?opp=${c.id}`} className="font-semibold text-sky-700 hover:underline dark:text-sky-300">{tr('Tell us how it went', 'Cuéntanos cómo te fue')}</Link>
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            {startNow ? (
              <button type="button" onClick={() => { countVolunteer('vol-start'); const el = bodyRef.current?.querySelector('#dr-start') as HTMLElement | null; if (el && bodyRef.current) bodyRef.current.scrollTo({ top: el.offsetTop - 16, behavior: 'smooth' }); }}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#0C4A6E] px-5 text-sm font-semibold text-white hover:bg-sky-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500">
                {tr('How to start', 'Cómo empezar')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : st === 'core' || st === 'closed'
              ? <p className="flex-1 text-sm text-slate-600 dark:text-slate-300">{st === 'closed' ? tr('Closed for now.', 'Cerrada por ahora.') : tr('Our core team leads this one.', 'Nuestro equipo central lo dirige.')}</p>
              : <Link to={`/volunteer?opp=${c.id}`} className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#0C4A6E] px-5 text-sm font-semibold text-white hover:bg-sky-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500">
                  {st === 'open' ? tr('Volunteer for this', 'Quiero hacer esto') : st === 'full' ? tr('Join the waitlist', 'Lista de espera') : tr('Tell me when it opens', 'Avísame cuando abra')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>}
            {startNow && <Link to={`/volunteer?opp=${c.id}`} className="inline-flex h-11 items-center px-2 text-sm font-semibold text-slate-600 hover:underline dark:text-slate-300">{tr('Reserve a spot', 'Reservar lugar')}</Link>}
            <a onClick={() => countVolunteer('vol-team-mail')} href={'mailto:info@aariasblueelephant.org?subject=' + encodeURIComponent(`Team session: ${c.id} ${c.title[0]}`)} className="inline-flex h-11 items-center gap-2 rounded-full border border-slate-300 px-4 text-sm font-semibold text-slate-800 hover:border-sky-400 dark:border-slate-700 dark:text-slate-100"><Mail className="h-4 w-4" aria-hidden="true" />{tr('Bring a team', 'Trae un equipo')}</a>
            <Link to={`/volunteer/opportunities/${c.id}`} className="inline-flex h-11 items-center gap-1 px-2 text-sm font-semibold text-sky-700 hover:underline dark:text-sky-300">{tr('Full page', 'Página completa')} <ExternalLink className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
        </div>
      </aside>
    </div>
  );
};

export default OpportunityDrawer;
