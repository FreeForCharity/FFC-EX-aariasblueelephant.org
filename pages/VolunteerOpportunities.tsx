import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search, Clock, MapPin, Users, ShieldCheck, HeartHandshake, GraduationCap, ArrowRight, Mail, Gift, Check, ChevronDown,
  Gamepad2, Trophy, Medal, PartyPopper, Tent, HandCoins, Table2, Megaphone, Package, FlaskConical, Sandwich, SunMedium, Sun, Repeat,
  Laptop, Sparkles, BadgeCheck, X, ArrowLeft, Building2, Heart, Shirt, Apple, Palette, Bus, Settings, FileDown, Award, type LucideIcon,
} from 'lucide-react';
import { tr } from '../lib/lang';
import { countVolunteer } from '../lib/volunteerCount';
import { usePageTitle } from '../lib/usePageTitle';
import { useVolunteerLive, liveStatus, type VolunteerLive, type Slot } from '../lib/volunteerLive';
import VolunteerThanksStrip from '../components/VolunteerThanksStrip';
import OpportunityDrawer from '../components/OpportunityDrawer';
import {
  OPPORTUNITIES, START_HERE, LAB_IDS, AREA_PICKS, HERO_PICKS, byId, FORMATS, TRACKS, WELCOME, TEAM_SESSION, TEAM_SESSION_NOTE, HOW, RULES, PACKAGES, ADOPT, STUDENTS,
  MATCHING_NOTE, STATUS_LABEL, WHERE_LABEL, PRIVACY, FOR_HR, BENEVITY_CAUSE_URL, TEAM_MAIL_BODY, hoursLabel, AUDIENCE_LABEL, BENEVITY, FUNDS, FUNDS_NOTE, WHY, HOURS_FLOW, HOURS_FLOW_NOTE, GAME_PROMISES, PAYS_FOR, ALL_VOLUNTEER,
  type L, type Format, type Track, type Opportunity, type Audience, type Where,
} from '../data/volunteer';

/**
 * /volunteer/opportunities — public catalog of volunteer projects.
 *
 * Design system (after three independent design reviews): navy #0C4A6E for the
 * hero and featured panels, sky for links/focus, yellow #F5C542 for the one
 * primary action; area colours appear only as soft icon tints; one card
 * component; lucide icons for UI. Order: thank-you strip → hero (with
 * clickable "jump to an area") → where your time goes → Game Testing Lab →
 * find a project (length, search, area tabs) → teams & adopt → how it works
 * → safety → voices + final call. Bilingual via tr(); content in data/volunteer/.
 */

const t = (l: L) => tr(l[0], l[1]);
const TEAM_MAIL = (subject: string) => 'mailto:info@aariasblueelephant.org?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(tr(TEAM_MAIL_BODY[0], TEAM_MAIL_BODY[1]));

export const TRACK_ICON: Record<Track, LucideIcon> = {
  games: Gamepad2, sports: Trophy, training: Medal, events: PartyPopper, outings: Tent,
  fundraising: HandCoins, admin: Table2, comms: Megaphone, family: GraduationCap, hands: Package,
};
/** Area colour as a soft tint only (never white text on it). */
export const TRACK_TINT: Record<Track, string> = {
  games: 'bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
  sports: 'bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300',
  training: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  events: 'bg-pink-50 text-pink-700 dark:bg-pink-500/15 dark:text-pink-300',
  outings: 'bg-green-50 text-green-700 dark:bg-green-500/15 dark:text-green-300',
  fundraising: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  admin: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
  comms: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
  family: 'bg-purple-50 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300',
  hands: 'bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300',
};
/** Light-only tint (for tiles that always sit on white, e.g. inside the navy hero). */
const TINT_LIGHT = (k: Track) => TRACK_TINT[k].split(' dark:')[0];
const FORMAT_ICON: Record<Format, LucideIcon> = { sprint: Sandwich, half: SunMedium, full: Sun, ongoing: Repeat };
const trackOf = (k: Track) => TRACKS.find(x => x.key === k)!;
const fmtOf = (k: Format) => FORMATS.find(f => f.key === k)!;

/* ── shared bits (also used by the detail page) ───────────────────────── */

export const Badge: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = '', children }) => (
  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${className}`}>{children}</span>
);

export const StatusBadge: React.FC<{ s: keyof typeof STATUS_LABEL }> = ({ s }) => (
  <Badge className={s === 'open' ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30'
    : s === 'soon' || s === 'full' ? 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30'
    : 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700'}>{t(STATUS_LABEL[s])}</Badge>
);

/** Sign-ups vs. people needed, plus the minimum for a session to go ahead. One bar, one line. */
export const Spots: React.FC<{ needed?: number | null; taken?: number; min?: number | null; onDark?: boolean }> = ({ needed, taken = 0, min, onDark }) => {
  const minLine = min && min > 0
    ? (taken >= min
      ? <span className={`inline-flex items-center gap-1.5 ${onDark ? 'text-emerald-300' : 'text-emerald-700 dark:text-emerald-400'}`}><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{tr('Going ahead', 'Confirmado')}</span>
      : <span className={`inline-flex items-center gap-1.5 ${onDark ? 'text-amber-200' : 'text-amber-700 dark:text-amber-300'}`}><span className="h-1.5 w-1.5 rounded-full bg-amber-500" />{tr(`Needs ${min - taken} more to run`, `Faltan ${min - taken} para empezar`)}</span>)
    : null;
  if (!needed && !taken && !minLine) return null;
  const pct = needed ? Math.min(100, Math.round((taken / needed) * 100)) : 0;
  return (
    <div className="space-y-1.5 text-xs">
      {needed ? (
        <div className={`h-1.5 rounded-full overflow-hidden ${onDark ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-800'}`} role="progressbar" aria-valuemin={0} aria-valuemax={needed} aria-valuenow={Math.min(taken, needed)} aria-label={tr('People signed up', 'Personas inscritas')}>
          <div className="h-full rounded-full bg-sky-500" style={{ width: `${pct}%` }} />
        </div>
      ) : null}
      <p className={`flex flex-wrap items-center gap-x-3 gap-y-1 ${onDark ? 'text-slate-300' : 'text-slate-600 dark:text-slate-400'}`}>
        {(needed || taken > 0) ? <span>{needed ? tr(`${Math.min(taken, needed)} of ${needed} signed up`, `${Math.min(taken, needed)} de ${needed} inscritos`) : tr(`${taken} signed up`, `${taken} inscritos`)}</span> : null}
        {minLine}
      </p>
    </div>
  );
};

/** Progress on a repeatable project: "6 of 14 games reviewed · about 8 h to go", with rounds. */
export const Progress: React.FC<{ o: Opportunity; slot?: Slot; big?: boolean }> = ({ o, slot, big }) => {
  if (!slot?.goal_units) return null;
  const goal = slot.goal_units, done = Math.min(slot.done_units || 0, goal);
  const pct = Math.round((done / goal) * 100);
  const left = Math.max(0, Math.round((goal - done) * (slot.hours_per_unit || o.hours)));
  const unit = tr(slot.unit_label || 'done', slot.unit_label_es || slot.unit_label || 'listos');
  const round = slot.round || 1;
  const complete = done >= goal;
  return (
    <div className={big ? 'rounded-xl bg-white/10 ring-1 ring-inset ring-white/20 p-4' : ''}>
      <div className={`${big ? 'h-2.5 bg-white/20' : 'h-1.5 bg-slate-100 dark:bg-slate-800'} rounded-full overflow-hidden`} role="progressbar" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={done} aria-label={tr('Progress', 'Progreso')}>
        <div className={`h-full rounded-full ${complete ? 'bg-emerald-500' : big ? 'bg-[#F5C542]' : 'bg-sky-500'}`} style={{ width: `${pct}%` }} />
      </div>
      <p className={`mt-1.5 ${big ? 'text-sm text-white/90' : 'text-xs text-slate-600 dark:text-slate-400'}`}>
        {round > 1 && <span className="font-semibold">{tr(`Round ${round} · `, `Ronda ${round} · `)}</span>}
        {complete
          ? tr(`Round ${round} complete. Next round coming soon.`, `Ronda ${round} completa. La próxima viene pronto.`)
          : tr(`${done} of ${goal} ${unit} · about ${left} h to go`, `${done} de ${goal} ${unit} · faltan unas ${left} h`)}
      </p>
    </div>
  );
};

/** "Want to give too?" — one quiet line. Goes to /donate, which carries the matching note. */
export const GiveBox: React.FC<{ compact?: boolean }> = () => {
  const gt = Date.now() < new Date(2027, 0, 1).getTime();
  return (
    <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm text-slate-600 dark:text-slate-300">
      <Gift className="h-4 w-4 text-amber-600" aria-hidden="true" />
      {gt ? tr('Want to give too? There’s still time to give in 2026.', '¿Quieres donar también? Aún hay tiempo para donar en 2026.') : tr('Want to give too?', '¿Quieres donar también?')}
      <a href="/donate" className="inline-flex items-center gap-1 font-semibold text-sky-700 underline decoration-sky-300 underline-offset-4 hover:decoration-sky-700 dark:text-sky-300">
        {gt ? tr('Give before Dec 31', 'Dona antes del 31 de dic.') : tr('Give', 'Donar')} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    </p>
  );
};

/** The one card used everywhere. */
const Card: React.FC<{ o: Opportunity; live?: VolunteerLive; hideNoSkills?: boolean; onOpen?: (id: string) => void }> = ({ o, live, hideNoSkills, onOpen }) => {
  const slot = live?.slots[o.id];
  const st = liveStatus(o.status, slot);
  const Icon = TRACK_ICON[o.track];
  const f = fmtOf(o.format);
  // at most ONE badge, by priority; "Open now" is the default and is not shown
  const badge = st !== 'open' ? <StatusBadge s={st} />
    : o.where === 'inperson' ? <Badge className="bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30">{tr('In person · 18+', 'En persona · 18+')}</Badge>
    : o.noSkills && !hideNoSkills ? <Badge className="bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30">{tr('No skills needed', 'Sin experiencia')}</Badge>
    : null;
  const hasLive = !!(slot?.goal_units || slot?.people_needed || slot?.min_people || live?.signups[o.id]);
  return (
    <article className="group relative flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 transition hover:border-sky-300 hover:shadow-md motion-safe:hover:-translate-y-0.5 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-700">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${TRACK_TINT[o.track]}`}><Icon className="h-5 w-5" aria-hidden="true" /></span>
          <span className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">{t(trackOf(o.track).label)}</span>
        </div>
        {badge}
      </div>
      <h3 className="mt-4 text-[17px] font-semibold leading-6 text-slate-900 line-clamp-2 dark:text-white">
        <Link to={`/volunteer/opportunities/${o.id}`}
          onClick={e => { if (onOpen && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) { e.preventDefault(); onOpen(o.id); } }}
          className="after:absolute after:inset-0 after:rounded-xl focus:outline-none focus-visible:after:ring-2 focus-visible:after:ring-sky-500">
          {t(o.title)}
        </Link>
      </h3>
      <p className="mt-1.5 min-h-[60px] text-sm leading-5 text-slate-600 line-clamp-3 dark:text-slate-300">{t(o.summary)}</p>
      <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden="true" />{t(hoursLabel(o))}</span>
        <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" aria-hidden="true" />{t(WHERE_LABEL[o.where])}</span>
        <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" aria-hidden="true" />{t(o.team)}</span>
      </p>
      {hasLive && (
        <div className="mt-auto space-y-2 pt-4">
          {slot?.goal_units ? <Progress o={o} slot={slot} /> : <Spots needed={slot?.people_needed} taken={live?.signups[o.id]} min={slot?.min_people} />}
          {slot?.goal_units && slot?.min_people ? <Spots taken={live?.signups[o.id]} min={slot?.min_people} /> : null}
        </div>
      )}
      <div className={`${hasLive ? 'mt-4' : 'mt-auto pt-4'} border-t border-slate-100 pt-3 dark:border-slate-800`}>
        <span className="inline-flex items-center gap-1 text-sm font-semibold text-sky-700 dark:text-sky-300">{tr('See the plan', 'Ver el plan')} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></span>
      </div>
    </article>
  );
};

const H2: React.FC<{ id: string; kicker?: string; title: string; sub?: string }> = ({ id, kicker, title, sub }) => (
  <div className="max-w-2xl">
    {kicker && <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-300">{kicker}</p>}
    <h2 id={id} className="mt-2 text-[28px] font-bold leading-9 tracking-tight text-slate-900 sm:text-3xl dark:text-white">{title}</h2>
    {sub && <p className="mt-3 text-base leading-7 text-slate-600 dark:text-slate-300">{sub}</p>}
  </div>
);

export const btnPrimary = 'inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#F5C542] px-6 text-base font-semibold text-[#0C4A6E] shadow-sm hover:bg-amber-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C4A6E]';
export const btnSecondaryDark = 'inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white/10 px-6 text-base font-semibold text-white ring-1 ring-inset ring-white/60 hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white';
export const btnSecondary = 'inline-flex h-11 items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 hover:border-sky-400 hover:text-sky-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:text-sky-300';

type Tab = 'start' | Track;

const VolunteerOpportunities: React.FC = () => {
  const live = useVolunteerLive();
  const [params, setParams] = useSearchParams();
  const openId = params.get('p');
  const openP = (id: string) => { const n = new URLSearchParams(params); n.set('p', id); setParams(n, { replace: true }); };
  const closeP = () => { const n = new URLSearchParams(params); n.delete('p'); setParams(n, { replace: true }); };
  const [tab, setTab] = useState<Tab>('start');
  const [fmt, setFmt] = useState<Format | 'all'>('all');
  const [where, setWhere] = useState<Where | 'all'>('all');
  const [aud, setAud] = useState<Audience | 'all'>('all');
  const [q, setQ] = useState('');
  const [limit, setLimit] = useState(9);
  const [allLab, setAllLab] = useState(false);
  const [showSoon, setShowSoon] = useState(false);   // "Coming soon" projects stay hidden until asked for
  const [heroMode, setHeroMode] = useState<Where | null>(null);
  const [started, setStarted] = useState(false);   // the hero's "Start here" reveal
  const findRef = useRef<HTMLElement>(null);
  // anonymous counts for Dashboard → Volunteer projects: a visit, reaching the project list, opening a project
  usePageTitle(tr("Volunteer from anywhere | Aaria's Blue Elephant", "Voluntariado desde cualquier lugar | Aaria's Blue Elephant"));
  useEffect(() => { countVolunteer('vol-page'); }, []);
  // links like /volunteer/opportunities#hr or #teams (to share with HR or a team lead) land on that section
  useEffect(() => {
    let h = '';
    try { h = decodeURIComponent(window.location.hash.slice(1)); } catch { return; } // malformed link: just don't scroll
    if (!h) return;
    const id = document.getElementById(h) ? h : `vo-${h}`;
    const tm = window.setTimeout(() => {
      const el = document.getElementById(id);
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 100, behavior: 'auto' });
    }, 500);
    return () => window.clearTimeout(tm);
  }, []);
  useEffect(() => {
    const el = findRef.current; if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { countVolunteer('vol-list'); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(el); return () => io.disconnect();
  }, []);
  useEffect(() => { const o = openId ? byId(openId) : undefined; if (o) countVolunteer(`vol-p-${o.id}`); }, [openId]);

  const isOpen = (o: Opportunity) => liveStatus(o.status, live.slots[o.id]) === 'open';
  const filtering = fmt !== 'all' || where !== 'all' || aud !== 'all' || q.trim() !== '';
  const openCount = OPPORTUNITIES.filter(isOpen).length;

  const matches = (o: Opportunity) => {
    const needle = q.trim().toLowerCase();
    return (fmt === 'all' || o.format === fmt) && (where === 'all' || o.where === where) && (aud === 'all' || o.audience.includes(aud)) &&
      (!needle || [o.title, o.summary, ...o.skills, o.bundle ?? ['', '']].some(l => (l[0] + ' ' + l[1]).toLowerCase().includes(needle)));
  };
  // open projects per area, honouring the current filters (so a tab shows 0 before you click it)
  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const o of OPPORTUNITIES) if (isOpen(o) && matches(o)) m[o.track] = (m[o.track] || 0) + 1;
    return m;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live.slots, fmt, where, aud, q]);
  const fmtCount = (k: Format) => OPPORTUNITIES.filter(o => o.format === k && isOpen(o)).length;

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const base = tab === 'start' && !filtering ? (START_HERE.map(byId).filter(Boolean) as Opportunity[])
      : OPPORTUNITIES.filter(o => tab === 'start' || o.track === tab);
    const list = base.filter(o =>
      (fmt === 'all' || o.format === fmt) && (where === 'all' || o.where === where) && (aud === 'all' || o.audience.includes(aud)) &&
      (!needle || [o.title, o.summary, ...o.skills, o.bundle ?? ['', '']].some(l => (l[0] + ' ' + l[1]).toLowerCase().includes(needle))));
    const picks = tab !== 'start' ? (AREA_PICKS[tab] || []) : [];
    const rank = (o: Opportunity) => (picks.includes(o.id) ? picks.indexOf(o.id) : 50) + (isOpen(o) ? 0 : 100);
    return list.sort((a, b) => rank(a) - rank(b));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, fmt, where, aud, q, filtering, live.slots]);

  /** Scroll the WINDOW to an element (scrollIntoView would also scroll clipped containers like the hero). */
  const scrollToEl = (el: Element | null | undefined, mode: 'start' | 'center' = 'start') => {
    if (!el) return;
    const r = el.getBoundingClientRect();
    const top = mode === 'center' ? r.top + window.scrollY - Math.max(96, (window.innerHeight - r.height) / 2) : r.top + window.scrollY - 110;
    window.scrollTo({ top: Math.max(0, top), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const scrollTo = (id: string) => scrollToEl(document.getElementById(id));
  const goArea = (k: Tab, w?: Where) => {
    if (w) setWhere(w);
    setTab(k); setLimit(k !== 'start' && !filtering && !w ? 3 : 9);
    window.setTimeout(() => scrollToEl(findRef.current), 30);
  };
  const clear = () => { setFmt('all'); setWhere('all'); setAud('all'); setQ(''); setLimit(tab === 'start' ? 9 : 3); };

  const lab = LAB_IDS.map(byId).filter(Boolean) as Opportunity[];
  const openResults = results.filter(isOpen);
  const visible = showSoon || openResults.length === 0 ? results : openResults;
  const soonHidden = results.length - visible.length;
  const shown = visible.slice(0, limit);
  const field = 'h-12 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white';
  const voices = live.stories.filter(s => s.quote).slice(0, 3);
  const areaView = tab !== 'start' && !filtering;

  return (
    <div className="-mt-24 bg-slate-50 pb-24 dark:bg-slate-950 lg:pb-0">
      <style>{'@keyframes voIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}@keyframes voCard{from{opacity:0;transform:translateY(24px) scale(.96)}to{opacity:1;transform:none}}@keyframes voSticker{from{opacity:0;transform:rotate(-30deg) scale(.3)}to{opacity:1;transform:rotate(12deg) scale(1)}}@keyframes voDrift{0%,100%{transform:translate(0,0)}50%{transform:translate(40px,30px)}}@keyframes voDash{to{stroke-dashoffset:-20}}@keyframes voNudge{0%,100%{transform:rotate(90deg) translateX(0)}50%{transform:rotate(90deg) translateX(4px)}}@keyframes voTap{0%,100%{transform:translate(0,0) scale(1)}40%{transform:translate(2px,2px) scale(.85)}60%{transform:translate(2px,2px) scale(.85)}}'}</style>
      {/* ── thank-you strip (top) ───────────────────────────── */}
      {import.meta.env.DEV && live.demo && <p className="fixed right-3 top-3 z-50 rounded-full bg-rose-600 px-3 py-1 text-xs font-semibold text-white shadow">DEMO DATA · local preview</p>}

      {/* ── hero ────────────────────────────────────────────── */}
      <section className="relative overflow-clip bg-[#06263a] text-white">
        {/* photo mosaic from our events: adults lightly frosted, children's faces heavily frosted (baked into the files) */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <picture>
            <source media="(max-width: 1023px)" srcSet="/volunteer-kit/hero-photos-3-m.webp" />
            <img src="/volunteer-kit/hero-photos-3.webp" alt="" className="h-full w-full object-cover" />
          </picture>
          <div className="absolute inset-0 bg-[#06263a]/[0.7] lg:bg-transparent lg:[background:linear-gradient(90deg,rgba(6,38,58,0.84)_0%,rgba(6,38,58,0.66)_42%,rgba(6,38,58,0.3)_100%)]" />
        </div>
        {/* slow-drifting colour mesh + fine grid */}
        <div className="pointer-events-none absolute inset-0 opacity-30" aria-hidden="true">
          <div className="absolute -left-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-[#00AEEF]/30 blur-3xl motion-safe:animate-[voDrift_18s_ease-in-out_infinite]" />
          <div className="absolute -right-32 top-10 h-[30rem] w-[30rem] rounded-full bg-violet-600/30 blur-3xl motion-safe:animate-[voDrift_22s_ease-in-out_infinite_reverse]" />
          <div className="absolute bottom-[-12rem] left-1/3 h-[28rem] w-[28rem] rounded-full bg-[#F5C542]/15 blur-3xl motion-safe:animate-[voDrift_26s_ease-in-out_infinite]" />
          <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)', backgroundSize: '56px 56px', maskImage: 'radial-gradient(ellipse at 30% 40%, black, transparent 75%)' }} />
        </div>

        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-16 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:px-8 lg:pb-20 lg:pt-20">
          <div className="motion-safe:animate-[voIn_.6s_ease-out_both]">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-semibold text-sky-100 ring-1 ring-inset ring-white/20 backdrop-blur">
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:hidden" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" /></span>
              {tr(`${openCount} volunteer projects ready to start today · ${OPPORTUNITIES.length - openCount} more coming soon`, `${openCount} proyectos de voluntariado listos para empezar hoy · ${OPPORTUNITIES.length - openCount} más próximamente`)}
            </p>
            <h1 className="mt-6 text-[44px] font-extrabold leading-[1.02] tracking-tight sm:text-6xl lg:text-[56px]">
              {tr('Give an hour.', 'Regala una hora.')}<br />
              <span className="bg-gradient-to-r from-[#F5C542] via-amber-300 to-[#F5C542] bg-clip-text text-transparent lg:whitespace-nowrap">{tr('Change a childhood.', 'Cambia una infancia.')}</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-sky-100/90">
              {tr('Ready-made volunteer projects that help every child belong, designed with neurodivergent kids in mind. Do one in a lunch hour or a day, and your logged hours can turn into a donation that keeps every program free.',
                  'Proyectos de voluntariado listos que ayudan a que cada niño pertenezca, pensados para niños neurodivergentes. Hazlo en una hora de almuerzo o un día, y tus horas registradas pueden convertirse en una donación que mantiene gratis cada programa.')}
            </p>
            <div className="mt-9">
              <p className="text-sm font-semibold text-sky-100">{tr('How would you like to help?', '¿Cómo te gustaría ayudar?')}</p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                {([
                  ['remote', Laptop, tr('Remote', 'A distancia')],
                  ['inperson', MapPin, tr('In person', 'En persona')],
                ] as [Where, LucideIcon, string][]).map(([k, Ico, label], i) => {
                  const n = OPPORTUNITIES.filter(o => o.where === k && isOpen(o)).length;
                  return (
                    <button key={k} type="button" aria-controls="vo-choose" aria-expanded={started && heroMode === k}
                      onClick={() => { setStarted(true); setHeroMode(k); window.setTimeout(() => scrollToEl(document.getElementById('vo-choose'), 'center'), 140); }}
                      className={`${i === 0 ? btnPrimary + ' shadow-lg shadow-amber-500/25' : btnSecondaryDark} h-14 px-6 text-[17px] ${started && heroMode === k ? 'ring-4 ring-white/50' : ''}`}>
                      <Ico className="h-5 w-5" aria-hidden="true" />{label}
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${i === 0 ? 'bg-[#0C4A6E]/10' : 'bg-white/15'}`}>{tr(`${n} open`, `${n} abiertos`)}</span>
                    </button>
                  );
                })}
              </div>
              <button type="button" onClick={() => scrollTo('vo-teams')} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">
                <HeartHandshake className="h-4 w-4" aria-hidden="true" />{tr('Or bring your whole team', 'O trae a todo tu equipo')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-5">
              <a href="https://app.candid.org/profile/16447686/aarias-blue-elephant-39-4799956/" target="_blank" rel="noopener noreferrer" className="shrink-0 rounded-xl bg-white p-1.5 shadow-lg transition hover:scale-105" aria-label={tr('Candid Platinum Seal of Transparency 2026', 'Sello Platino de Transparencia de Candid 2026')}>
                <img src="https://widgets.guidestar.org/prod/v1/pdp/transparency-seal/16447686/svg" alt={tr('Candid Platinum Seal of Transparency 2026', 'Sello Platino de Transparencia de Candid 2026')} className="h-14 w-auto" />
              </a>
              <div className="space-y-1 text-[13px] text-sky-100/90">
                <p className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 shrink-0 text-[#F5C542]" aria-hidden="true" />{tr('501(c)(3) nonprofit · EIN 39-4799956', 'Organización 501(c)(3) · EIN 39-4799956')}</p>
                <p className="flex items-center gap-2"><Building2 className="h-4 w-4 shrink-0 text-[#F5C542]" aria-hidden="true" /><span><a href={BENEVITY_CAUSE_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-white underline decoration-sky-300/60 underline-offset-2 hover:decoration-white">{tr('Approved on Benevity', 'Aprobada en Benevity')}</a>{tr(' · on another platform? Search our EIN', ' · ¿otra plataforma? Busca nuestro EIN')}</span></p>
                <p className="flex items-center gap-2"><Users className="h-4 w-4 shrink-0 text-[#F5C542]" aria-hidden="true" />{tr('100% volunteer-run · $0 executive salaries', '100% voluntarios · $0 en salarios directivos')}</p>
              </div>
            </div>
          </div>

          {/* impact visual: 4 steps stacked, joined by an animated dotted thread */}
          <div className="relative mx-auto w-full max-w-[470px] select-none pt-8">
            <button type="button" onClick={() => { setStarted(true); setHeroMode(m => m ?? 'remote'); window.setTimeout(() => scrollToEl(document.getElementById('vo-choose'), 'center'), 140); }}
              className="absolute -left-1 top-0 z-20 inline-flex items-center gap-1.5 rounded-full bg-[#F5C542] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0C4A6E] shadow-lg hover:bg-amber-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:-left-5">
              {tr('Start here', 'Empieza aquí')} <ArrowRight className="h-3.5 w-3.5 rotate-90 motion-safe:animate-[voNudge_1.6s_ease-in-out_infinite]" aria-hidden="true" />
            </button>

            {(() => {
              const Thread: React.FC<{ from: number; to: number; delay: string }> = ({ from, to, delay }) => (
                <svg className="block h-9 w-full motion-safe:animate-[voIn_.5s_ease-out_both]" style={{ animationDelay: delay }} viewBox="0 0 100 36" preserveAspectRatio="none" fill="none" aria-hidden="true">
                  <path d={`M${from} 0 C ${from} 20, ${to} 16, ${to} 36`} stroke="url(#voThread)" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 6" vectorEffect="non-scaling-stroke" className="motion-safe:animate-[voDash_1.6s_linear_infinite]" />
                  <defs><linearGradient id="voThread" x1="0" y1="0" x2="0" y2="36" gradientUnits="userSpaceOnUse"><stop stopColor="#7dd3fc" /><stop offset="1" stopColor="#F5C542" /></linearGradient></defs>
                </svg>
              );
              return (
                <>
                <ol className="sr-only">
                  <li>{tr('Step 1: give an hour, remote or in person.', 'Paso 1: regala una hora, a distancia o en persona.')}</li>
                  <li>{tr('Step 2: log it on Benevity; your company may turn it into a donation.', 'Paso 2: regístrala en Benevity; tu empresa puede convertirla en donación.')}</li>
                  <li>{tr('Step 3: it helps keep every program free: sensory kits, jerseys, food, supplies and trips.', 'Paso 3: ayuda a mantener gratis cada programa: kits sensoriales, camisetas, comida, materiales y paseos.')}</li>
                  <li>{tr('Step 4: we thank your team on our website and you get an "I volunteered" badge.', 'Paso 4: agradecemos a tu equipo en nuestro sitio y recibes una insignia "Fui voluntario".')}</li>
                </ol>
                <div aria-hidden="true">
                  <div className="w-[74%] rounded-2xl bg-white p-3.5 text-slate-900 shadow-2xl shadow-black/30 ring-2 ring-[#F5C542]/70 motion-safe:animate-[voCard_.6s_.1s_ease-out_both]">
                    <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-sky-50 text-sky-700"><Clock className="h-5 w-5" /></span>
                      <div><p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{tr('Step 1', 'Paso 1')}</p><p className="font-bold leading-tight">{tr('Give an hour', 'Regala una hora')}</p></div></div>
                    <p className="mt-2.5 rounded-lg bg-slate-50 px-3 py-1.5 text-sm text-slate-700">{tr('Remote or in person, e.g. review a learning game', 'A distancia o en persona, p. ej. revisar un juego')}</p>
                  </div>
                  <Thread from={28} to={70} delay=".35s" />
                  <div className="ml-auto w-[70%] rounded-2xl bg-white p-3.5 text-slate-900 shadow-2xl shadow-black/30 motion-safe:animate-[voCard_.6s_.45s_ease-out_both]">
                    <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-50 text-violet-700"><Building2 className="h-5 w-5" /></span>
                      <div><p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{tr('Step 2', 'Paso 2')}</p><p className="font-bold leading-tight">{tr('Log it on Benevity', 'Regístrala en Benevity')}</p></div></div>
                    <p className="mt-2.5 flex items-center gap-2 text-sm text-slate-700"><Check className="h-4 w-4 shrink-0 text-emerald-600" />{tr('Your company may turn it into a donation', 'Tu empresa puede convertirla en donación')}</p>
                  </div>
                  <Thread from={70} to={30} delay=".7s" />
                  <div className="w-[76%] rounded-2xl bg-gradient-to-br from-[#F5C542] to-amber-400 p-3.5 text-[#0C4A6E] shadow-2xl shadow-amber-500/30 motion-safe:animate-[voCard_.6s_.8s_ease-out_both]">
                    <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-white/70"><Heart className="h-5 w-5" /></span>
                      <div><p className="text-[11px] font-semibold uppercase tracking-wider text-[#0C4A6E]/70">{tr('Step 3', 'Paso 3')}</p><p className="font-bold leading-tight">{tr('Free for every child', 'Gratis para cada niño')}</p></div></div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {PAYS_FOR.slice(0, 5).map(x => <span key={x.key} className="rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-semibold">{t(x.label)}</span>)}
                    </div>
                  </div>
                  <Thread from={30} to={70} delay="1.05s" />
                  <div className="ml-auto w-[72%] rounded-2xl bg-white p-3.5 text-slate-900 shadow-2xl shadow-black/30 motion-safe:animate-[voCard_.6s_1.15s_ease-out_both]">
                    <div className="flex items-center gap-3">
                      <img src="/abe-logo-badge.png" alt="" className="h-11 w-11 shrink-0 rounded-full bg-white ring-2 ring-[#F5C542]" />
                      <div><p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{tr('Step 4', 'Paso 4')}</p><p className="font-bold leading-tight">{tr('Thanked on our website', 'Te agradecemos en nuestro sitio')}</p></div></div>
                    <p className="mt-2.5 text-sm text-slate-700">{tr('Your team in our thank-you strip (company name and logo with your company\u2019s written OK), plus an "I volunteered" badge to share.', 'Tu equipo en nuestra franja de agradecimientos (nombre y logo de la empresa con su permiso escrito), y una insignia "Fui voluntario" para compartir.')}</p>
                  </div>
                </div>
                </>
              );
            })()}
          </div>
        </div>

        {/* ── how would you like to help? (expands in place) ── */}
        <div id="vo-choose" className={`relative mx-auto max-w-6xl scroll-mt-28 px-4 sm:px-6 lg:px-8 ${started ? '-mt-10 pb-28 lg:-mt-16 lg:pb-32' : 'pb-24 lg:pb-28'}`}>
          <div className={`grid transition-[grid-template-rows,opacity] duration-700 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${started ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
          <div className="overflow-hidden">
          <div className="rounded-3xl bg-white/[0.07] p-4 ring-1 ring-inset ring-white/15 backdrop-blur-md sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
              <p className="flex items-center gap-2 text-base font-semibold text-white">
                {heroMode === 'inperson' ? <MapPin className="h-5 w-5 text-[#F5C542]" aria-hidden="true" /> : <Laptop className="h-5 w-5 text-[#F5C542]" aria-hidden="true" />}
                {heroMode === 'inperson' ? tr('In person: pick a project and explore it', 'En persona: elige un proyecto y explóralo') : tr('Remote: pick a project and explore it', 'A distancia: elige un proyecto y explóralo')}
              </p>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setHeroMode(heroMode === 'inperson' ? 'remote' : 'inperson')} className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold text-white ring-1 ring-inset ring-white/25 hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C542]">
                  {heroMode === 'inperson' ? tr('Switch to remote', 'Cambiar a distancia') : tr('Switch to in person', 'Cambiar a en persona')}
                </button>
                <button type="button" onClick={() => { setStarted(false); setHeroMode(null); }} aria-label={tr('Close', 'Cerrar')} className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-white ring-1 ring-inset ring-white/25 hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C542]"><X className="h-4 w-4" aria-hidden="true" /></button>
              </div>
            </div>

            {/* expanding panel: smooth height via grid-rows */}
            <div id="vo-choose-panel" className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${heroMode ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
              <div className="overflow-hidden">
                {heroMode && (
                  <div key={heroMode} className="pt-5">
                    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      {(HERO_PICKS[heroMode].map(byId).filter(Boolean) as Opportunity[]).map((o, i) => { const I = TRACK_ICON[o.track]; const f = fmtOf(o.format); return (
                        <li key={o.id} style={{ animationDelay: `${80 + i * 55}ms` }} className="motion-safe:animate-[voCard_.5s_ease-out_both]">
                          <Link to={`/volunteer/opportunities/${o.id}`} className="group/c flex h-full flex-col rounded-2xl bg-white p-4 text-slate-900 shadow-lg transition hover:-translate-y-1 hover:shadow-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C542]">
                            <span className="flex items-center gap-2">
                              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${TINT_LIGHT(o.track)}`}><I className="h-4 w-4" aria-hidden="true" /></span>
                              <span className="truncate text-xs font-medium text-slate-500">{t(trackOf(o.track).label)}</span>
                            </span>
                            <span className="mt-3 block text-[15px] font-semibold leading-snug line-clamp-2">{t(o.title)}</span>
                            <span className="mt-1.5 block text-xs text-slate-500">{t(hoursLabel(o))}</span>
                            <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-semibold text-sky-700">{tr('Explore', 'Explorar')} <ArrowRight className="h-4 w-4 transition-transform group-hover/c:translate-x-1" aria-hidden="true" /></span>
                          </Link>
                        </li>
                      ); })}
                    </ul>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1">
                      <p className="text-sm text-sky-100/80">{heroMode === 'remote' ? tr('Most of our projects are remote. Every one is a complete plan.', 'La mayoría de los proyectos son a distancia. Cada uno es un plan completo.') : tr('In-person roles are for adults 18+, after a background check arranged by ABE.', 'Los roles en persona son para adultos 18+, tras una verificación de antecedentes gestionada por ABE.')}</p>
                      <button type="button" onClick={() => goArea('start', heroMode)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">
                        {tr(`See all ${OPPORTUNITIES.filter(o => o.where === heroMode && isOpen(o)).length} ${heroMode === 'remote' ? 'remote' : 'in-person'} projects`, `Ver los ${OPPORTUNITIES.filter(o => o.where === heroMode && isOpen(o)).length} proyectos ${heroMode === 'remote' ? 'a distancia' : 'en persona'}`)} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          </div>
          </div>
        </div>
      </section>

      {/* ── impact numbers band (overlaps the hero) ───────────── */}
      <div className="relative z-10 mx-auto -mt-20 max-w-6xl px-4 sm:px-6 lg:-mt-24 lg:px-8">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-slate-200 shadow-2xl shadow-slate-900/10 ring-1 ring-slate-200 sm:grid-cols-3 lg:grid-cols-6 dark:bg-slate-800 dark:ring-slate-800">
          {([
            ['100%', tr('volunteer-run: every event and program', 'a cargo de voluntarios: cada evento y programa')],
            ['$0', tr('in salaries: every executive role is unpaid', 'en salarios: ningún cargo directivo es pagado')],
            ['$0', tr('cost to families, for every program and event', 'costo para las familias, en cada programa y evento')],
            ['150+', tr('families at our 2026 Inclusion Festival', 'familias en nuestro Festival de Inclusión 2026')],
            ['14', tr('free learning games for every child, no ads, no accounts', 'juegos gratuitos para todos los niños, sin anuncios ni cuentas')],
            [tr('4th', '4.º'), tr('at Special Olympics Regionals in our first season', 'lugar en los Regionales de Olimpiadas Especiales en nuestra primera temporada')],
          ] as [string, string][]).map(([n, l], i) => (
            <div key={i} className="flex flex-col-reverse justify-end bg-white p-5 dark:bg-slate-900">
              <dt className="mt-1.5 text-sm leading-5 text-slate-600 dark:text-slate-300">{l}</dt>
              <dd className="bg-gradient-to-br from-[#0C4A6E] to-sky-600 bg-clip-text text-[34px] font-extrabold tracking-tight text-transparent dark:from-sky-300 dark:to-[#F5C542]">{n}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* ── thank-you strip (just below the numbers, so the headline owns the first screen) ── */}
      <div className="mx-auto mt-10 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl ring-1 ring-slate-200 dark:ring-slate-800">
          <VolunteerThanksStrip feed={live.feed} hours={live.totals.hours} onBringTeam={() => scrollTo('vo-teams')} />
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-20 px-4 pt-16 sm:px-6 lg:space-y-24 lg:px-8 lg:pt-20">
        {/* ── why volunteer ──────────────────────────────── */}
        <section aria-labelledby="vo-why">
          <H2 id="vo-why" kicker={tr('What you get', 'Lo que recibes')} title={tr('One hour from you. Real impact for a child.', 'Una hora tuya. Un impacto real para un niño.')} />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map((w, i) => { const Icon = [HeartHandshake, HandCoins, Users, BadgeCheck][i]; return (
              <div key={w.key} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#0C4A6E] text-[#F5C542]"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">{t(w.title)}</h3>
                <p className="mt-2 text-[15px] leading-7 text-slate-600 dark:text-slate-300">{t(w.body)}</p>
                {w.key === 'badge' && (
                  <div className="mt-5 flex items-center gap-3 rounded-xl bg-gradient-to-br from-[#0C4A6E] to-sky-700 p-3 text-white" aria-hidden="true">
                    <img src="/abe-logo-badge.png" alt="" className="h-11 w-11 rounded-full bg-white p-0.5" />
                    <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-wider text-[#F5C542]">{tr('I help build', 'Ayudo a construir')}</p><p className="text-sm font-bold leading-tight">{tr('an inclusive community', 'una comunidad inclusiva')}</p></div>
                  </div>
                )}
              </div>
            ); })}
          </div>

          {/* how a logged hour can turn into funding */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{tr('How your logged hours can fund our programs', 'Cómo tus horas registradas pueden financiar nuestros programas')}</p>
            <ol className="mt-5 grid gap-6 md:grid-cols-4">
              {HOURS_FLOW.map((st, i) => (
                <li key={i} className="relative">
                  {i < HOURS_FLOW.length - 1 && <ArrowRight className="absolute -right-4 top-2 hidden h-5 w-5 text-slate-300 md:block dark:text-slate-600" aria-hidden="true" />}
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-sky-50 text-sm font-bold text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">{i + 1}</span>
                  <p className="mt-3 font-semibold text-slate-900 dark:text-white">{t(st.title)}</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">{t(st.body)}</p>
                </li>
              ))}
            </ol>
            <p className="mt-6 border-t border-slate-100 pt-4 text-sm leading-6 text-slate-500 dark:border-slate-800 dark:text-slate-400">{t(HOURS_FLOW_NOTE)}</p>
          </div>

          {/* can't volunteer right now? give, and ask your employer to match */}
          <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-6 dark:border-amber-500/30 dark:bg-amber-500/10 sm:flex-row sm:items-center sm:p-8">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-amber-600 dark:bg-slate-900"><Gift className="h-5 w-5" aria-hidden="true" /></span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-slate-900 dark:text-white">{tr('No time to volunteer right now? Give, and ask your company to match it.', '¿No tienes tiempo para ser voluntario ahora? Dona y pide a tu empresa que iguale tu donación.')}</p>
              <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{tr('Many employers also match their employees\u2019 donations. Give through your company\u2019s giving portal (search our EIN 39-4799956), or give on our site and then request the match in your portal. Rules differ by company.', 'Muchas empresas también igualan las donaciones de sus empleados. Dona desde el portal de donaciones de tu empresa (busca nuestro EIN 39-4799956), o dona en nuestro sitio y luego pide la igualación en tu portal. Las reglas cambian según la empresa.')}</p>
            </div>
            <a href="/donate" className={btnSecondary + ' shrink-0'}>{tr('Give', 'Donar')} <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
          </div>
        </section>

        {/* ── where your time goes ───────────────────────── */}
        <section aria-labelledby="vo-funds">
          <H2 id="vo-funds" kicker={tr('Where your time goes', 'A dónde va tu tiempo')} title={tr('Everything you help build is free for children', 'Todo lo que ayudas a construir es gratis para los niños')} sub={t(FUNDS_NOTE)} />
          <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
            {FUNDS.map((x, i) => { const Icon = [Trophy, PartyPopper, Tent, Package, Gamepad2][i] || Gift; return (
              <li key={i}>
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                <p className="mt-3 font-semibold text-slate-900 dark:text-white">{t(x.title)}</p>
                <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">{t(x.body)}</p>
              </li>
            ); })}
          </ul>
        </section>

        {/* ── game testing lab ───────────────────────────── */}
        <section id="vo-lab" aria-labelledby="vo-lab-h" className="scroll-mt-28">
          <div className="flex flex-wrap items-end justify-between gap-6 rounded-2xl bg-[#0C4A6E] p-8 text-white shadow-sm sm:p-10">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F5C542]"><FlaskConical className="h-4 w-4" aria-hidden="true" /> {tr('Game Testing Lab', 'Laboratorio de pruebas de juegos')}</p>
              <h2 id="vo-lab-h" className="mt-2 text-3xl font-bold tracking-tight">{tr('Play our games. Make them better.', 'Juega nuestros juegos. Hazlos mejores.')}</h2>
              <p className="mt-3 text-sky-100">{tr('One-hour missions, no skills needed. Play one of our 14 free learning games with a checklist and send your findings. We review every one and apply what we can.', 'Misiones de una hora, sin experiencia. Juega uno de nuestros 14 juegos gratuitos con una lista y envía tus hallazgos. Revisamos cada uno y aplicamos lo que podemos.')}</p>
            </div>
            <a href="/games?from=volunteer" className="inline-flex items-center gap-1 text-sm font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">{tr('See all 14 games', 'Ver los 14 juegos')} <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
            <ul className="grid w-full gap-4 border-t border-white/15 pt-6 sm:grid-cols-2 lg:grid-cols-4">
              {GAME_PROMISES.map((g, i) => (
                <li key={i}>
                  <p className="flex items-center gap-2 font-semibold"><Check className="h-4 w-4 shrink-0 text-[#F5C542]" aria-hidden="true" />{t(g.title)}</p>
                  <p className="mt-1 text-sm leading-6 text-sky-100">{t(g.body)}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(allLab ? lab : lab.slice(0, 4)).map(o => <Card key={o.id} o={o} live={live} hideNoSkills onOpen={openP} />)}
          </div>
          {!allLab && lab.length > 4 && (
            <div className="mt-6 text-center"><button type="button" onClick={() => setAllLab(true)} className={btnSecondary}>{tr(`See all ${lab.length} missions`, `Ver las ${lab.length} misiones`)} <ChevronDown className="h-4 w-4" aria-hidden="true" /></button></div>
          )}
        </section>

        {/* ── find a project ─────────────────────────────── */}
        <section id="vo-find" ref={findRef} aria-labelledby="vo-find-h" className="scroll-mt-28">
          <H2 id="vo-find-h" kicker={tr('Find a project', 'Encuentra un proyecto')} title={tr('Pick your time and your area', 'Elige tu tiempo y tu área')} />

          <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4" role="group" aria-label={tr('How much time do you have?', '¿Cuánto tiempo tienes?')}>
            {FORMATS.map(f => { const Icon = FORMAT_ICON[f.key]; const on = fmt === f.key; const none = fmtCount(f.key) === 0 && !on; const toTeams = none && f.key === 'full'; return (
              <button key={f.key} type="button" aria-pressed={on} disabled={none && !toTeams} onClick={() => { if (toTeams) { scrollTo('vo-teams'); return; } setFmt(on ? 'all' : f.key); setLimit(9); }}
                className={`flex items-center gap-3 rounded-xl border p-4 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 disabled:cursor-not-allowed disabled:opacity-50 ${on ? 'border-sky-500 bg-sky-50 dark:bg-sky-500/10' : 'border-slate-200 bg-white hover:border-sky-300 dark:border-slate-800 dark:bg-slate-900'}`}>
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${on ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}><Icon className="h-5 w-5" aria-hidden="true" /></span>
                <span className="min-w-0">
                  <span className="block font-semibold text-slate-900 dark:text-white">{t(f.label)}</span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">{t(f.length)} · {toTeams ? tr('team days by request', 'días en equipo a pedido') : none ? tr('coming soon', 'próximamente') : tr(`${fmtCount(f.key)} open`, `${fmtCount(f.key)} abiertas`)}</span>
                </span>
                {on && <Check className="ml-auto h-5 w-5 shrink-0 text-sky-600" aria-hidden="true" />}
              </button>
            ); })}
          </div>

          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <label className={`${field} flex flex-1 items-center gap-2 focus-within:ring-2 focus-within:ring-sky-500`}>
              <Search className="h-4 w-4 text-slate-400" aria-hidden="true" />
              <span className="sr-only">{tr('Search', 'Buscar')}</span>
              <input value={q} onChange={e => { setQ(e.target.value); setLimit(9); }} placeholder={tr('Search: Spanish, Excel, basketball, Canva…', 'Buscar: español, Excel, básquetbol, Canva…')} className="w-full bg-transparent placeholder-slate-400 focus:outline-none" />
            </label>
            <label className="sr-only" htmlFor="vo-where">{tr('Where', 'Dónde')}</label>
            <select id="vo-where" value={where} onChange={e => { setWhere(e.target.value as Where | 'all'); setLimit(9); }} className={field}>
              <option value="all">{tr('Anywhere', 'Cualquier lugar')}</option>
              {(Object.keys(WHERE_LABEL) as Where[]).map(w => <option key={w} value={w}>{t(WHERE_LABEL[w])}</option>)}
            </select>
            <label className="sr-only" htmlFor="vo-who">{tr('Who', 'Quién')}</label>
            <select id="vo-who" value={aud} onChange={e => { setAud(e.target.value as Audience | 'all'); setLimit(9); }} className={field}>
              <option value="all">{tr('Anyone', 'Cualquiera')}</option>
              {(Object.keys(AUDIENCE_LABEL) as Audience[]).map(a => <option key={a} value={a}>{t(AUDIENCE_LABEL[a])}</option>)}
            </select>
          </div>

          <div className="-mx-4 mt-6 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <div className="flex w-max gap-1 border-b border-slate-200 sm:w-auto sm:flex-wrap dark:border-slate-800" role="group" aria-label={tr('Areas', 'Áreas')}>
              {(['start', ...TRACKS.map(x => x.key)] as Tab[]).map(k => {
                const on = tab === k; const x = k === 'start' ? null : trackOf(k); const Icon = x ? TRACK_ICON[x.key] : Sparkles;
                return (
                  <button key={k} type="button" aria-pressed={on} onClick={() => { setTab(k); setShowSoon(false); setLimit(k === 'start' || filtering ? 9 : 3); }}
                    className={`-mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${on ? 'border-sky-600 text-sky-700 dark:border-sky-400 dark:text-sky-300' : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'}`}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {x ? t(x.label) : tr('Start here', 'Empieza aquí')}
                    {x && <span className={`rounded-full px-1.5 text-xs font-medium ${(counts[x.key] || 0) === 0 ? 'bg-transparent text-slate-400 dark:text-slate-500' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}`}>{(counts[x.key] || 0) === 0 ? (filtering ? '0' : tr('soon', 'pronto')) : counts[x.key]}</span>}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600 dark:text-slate-400" aria-live="polite">
              {tab === 'start' && !filtering ? tr('One hour, no setup, no special skills:', 'Una hora, sin preparación, sin experiencia:')
                : areaView ? t(trackOf(tab as Track).blurb)
                : tr(`${visible.length} ${visible.length === 1 ? "match" : "matches"}`, `${visible.length} ${visible.length === 1 ? "resultado" : "resultados"}`)}
              {openResults.length === 0 && results.length > 0 && (tab !== 'start' || filtering) && <span className="mt-1 block font-semibold text-amber-700 dark:text-amber-300">{tr('Nothing here is open yet. These are coming soon:', 'Aquí todavía no hay nada abierto. Estos vienen pronto:')}</span>}
            </p>
            {filtering && <button type="button" onClick={clear} className="text-sm font-semibold text-sky-700 hover:underline dark:text-sky-300">{tr('Clear filters', 'Quitar filtros')}</button>}
          </div>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{shown.map((o, i) => <div key={`${tab}-${o.id}`} className="motion-safe:animate-[voIn_.4s_ease-out_both]" style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}><Card o={o} live={live} onOpen={openP} /></div>)}</div>
          {results.length === 0 && (
            <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
              <p className="font-semibold text-slate-900 dark:text-white">{tr('No projects match these filters in this area.', 'Ningún proyecto de esta área coincide con estos filtros.')}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button type="button" onClick={clear} className={btnSecondary}>{tr('Clear filters', 'Quitar filtros')}</button>
                {tab !== 'start' && <button type="button" onClick={() => setTab('start')} className={btnSecondary}>{tr('Search all areas', 'Buscar en todas las áreas')}</button>}
              </div>
            </div>
          )}
          {(visible.length > shown.length || soonHidden > 0) && (
            <div className="mt-8 flex flex-wrap justify-center gap-3 text-center">
              {visible.length > shown.length && (
                <button type="button" onClick={() => setLimit(l => (areaView && l === 3 ? visible.length : l + 9))} className={btnSecondary}>
                  {areaView && limit === 3 ? tr(`See all ${visible.length} in this area`, `Ver las ${visible.length} de esta área`) : tr('Show more', 'Mostrar más')} <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              {soonHidden > 0 && (
                <button type="button" onClick={() => { setShowSoon(true); setLimit(l => Math.max(l, visible.length + soonHidden)); }} className="text-sm font-semibold text-slate-600 underline decoration-slate-300 underline-offset-4 hover:text-sky-700 dark:text-slate-300">
                  {tr(`Also show ${soonHidden} coming soon`, `Mostrar también ${soonHidden} próximamente`)}
                </button>
              )}
            </div>
          )}
        </section>

        {/* ── teams + adopt ──────────────────────────────── */}
        <section id="vo-teams" aria-labelledby="vo-teams-h" className="scroll-mt-28">
          <H2 id="vo-teams-h" kicker={tr('For companies and groups', 'Para empresas y grupos')} title={tr('Volunteer as a team', 'Voluntariado en equipo')} sub={tr('Ready-made sessions for a lunch break, a half day or a full day. We open and close the session live, bring the materials and send everyone a plan.', 'Sesiones listas para la hora del almuerzo, medio día o un día completo. Abrimos y cerramos la sesión en vivo, llevamos los materiales y enviamos un plan a todos.')} />
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-lg font-bold text-slate-900 dark:text-white"><Clock className="h-5 w-5 text-sky-700 dark:text-sky-300" aria-hidden="true" /> {tr('What a team session looks like', 'Cómo es una sesión en equipo')} <span className="basis-full pl-7 text-sm font-medium text-slate-500 sm:basis-auto sm:pl-0 dark:text-slate-400">{tr('(lunch session, about 70 minutes)', '(sesión en el almuerzo, unos 70 minutos)')}</span></h3>
            <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TEAM_SESSION.map((s, i) => (
                <li key={i} className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                  <p className="text-xs font-semibold text-sky-800 dark:text-sky-300">{t(s.time)}</p>
                  <p className="mt-1 font-semibold text-slate-900 dark:text-white">{t(s.title)}</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{t(s.body)}</p>
                  {s.live && <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-semibold text-sky-800 dark:bg-sky-900/60 dark:text-sky-200"><Users className="h-3 w-3" aria-hidden="true" /> {tr('ABE joins live', 'ABE se conecta en vivo')}</p>}
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">{t(TEAM_SESSION_NOTE)}</p>
          </div>
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_400px]">
            <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              {PACKAGES.map(p => { const f = fmtOf(p.format); const Icon = FORMAT_ICON[p.format]; return (
                <li key={p.key} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-900 dark:text-white">{t(p.title)}</p>
                    <p className="text-[13px] text-slate-500 dark:text-slate-400">{p.format === 'sprint' ? tr('About 70 minutes with the welcome and closing', 'Unos 70 minutos con la bienvenida y el cierre') : t(f.length)} · {t(p.team)}</p>
                    <p className="mt-1 text-sm text-slate-600 line-clamp-2 dark:text-slate-300">{t(p.blurb)}</p>
                  </div>
                  <a onClick={() => countVolunteer('vol-team-mail')} href={TEAM_MAIL(tr(`Team session: ${p.title[0]}`, `Sesión en equipo: ${p.title[1]}`))} className={btnSecondary + ' shrink-0'}>{tr('Plan this session', 'Planear esta sesión')}</a>
                </li>
              ); })}
              <li className="p-5 text-sm text-slate-600 dark:text-slate-300">
                {tr('Mail link not opening on your work laptop? Write to ', '¿El enlace de correo no se abre en tu computadora del trabajo? Escribe a ')}
                <span className="select-all font-semibold text-slate-900 dark:text-white">info@aariasblueelephant.org</span>
                {tr(' with your company, team size, remote or in person, 2 or 3 dates, and the package. Liji Chalatil, our Founder and Director, replies within 24 hours.', ' con tu empresa, el tamaño del equipo, si es a distancia o en persona, 2 o 3 fechas y el paquete. Liji Chalatil, nuestra Fundadora y Directora, responde en 24 horas.')}
              </li>
            </ul>
            <div className="h-fit rounded-2xl bg-[#0C4A6E] p-8 text-white">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F5C542]"><HeartHandshake className="h-4 w-4" aria-hidden="true" /> {tr('For a leader and their team', 'Para un líder y su equipo')}</p>
              <h3 className="mt-2 text-2xl font-bold">{t(ADOPT.title)}</h3>
              <p className="mt-2 text-sm leading-6 text-sky-100">{t(ADOPT.body)}</p>
              <p className="mt-5 text-sm font-semibold">{tr('Programs to adopt', 'Programas para adoptar')}</p>
              <ul className="mt-2 space-y-1.5 text-sm text-sky-100">{ADOPT.examples.map((x, i) => <li key={i} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F5C542]" aria-hidden="true" />{t(x)}</li>)}</ul>
              <p className="mt-5 text-sm font-semibold">{tr('What you get', 'Lo que recibes')}</p>
              <ul className="mt-2 space-y-1.5 text-sm text-sky-100">{ADOPT.gets.map((x, i) => <li key={i} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F5C542]" aria-hidden="true" />{t(x)}</li>)}</ul>
              <a onClick={() => countVolunteer('vol-team-mail')} href={TEAM_MAIL(tr('Adopt a program', 'Adoptar un programa'))} className={btnPrimary + ' mt-7 w-full'}><Mail className="h-5 w-5" aria-hidden="true" /> {tr('Talk to us about your team', 'Hablemos de tu equipo')}</a>
              <p className="mt-3 text-center text-xs text-sky-100">{tr('Or write to ', 'O escribe a ')}<span className="select-all font-semibold text-white">info@aariasblueelephant.org</span>{tr(' · we reply within 24 hours', ' · respondemos en 24 horas')}</p>
              <p className="mt-4 text-xs leading-5 text-sky-200">{ADOPT.limits.map(t).join(' ')}</p>
            </div>
          </div>
          <details className="group mt-6 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <summary className="flex cursor-pointer list-none items-center gap-3">
              <GraduationCap className="h-5 w-5 text-violet-600" aria-hidden="true" />
              <span className="font-semibold text-slate-900 dark:text-white">{t(STUDENTS.title)}</span>
              <Badge className="bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:ring-violet-500/30">{t(STUDENTS.badge)}</Badge>
              <ChevronDown className="ml-auto h-4 w-4 text-slate-400 transition group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{t(STUDENTS.body)}</p>
            <ul className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2 dark:text-slate-300">{STUDENTS.points.map((p, i) => <li key={i} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />{t(p)}</li>)}</ul>
          </details>
        </section>

        {/* ── for HR / employee giving ─────────────────────── */}
        <section id="vo-hr" aria-labelledby="vo-hr-h" className="scroll-mt-28">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-300"><Building2 className="h-4 w-4" aria-hidden="true" /> {tr('For companies', 'Para empresas')}</p>
            <h2 id="vo-hr-h" className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{t(FOR_HR.title)}</h2>
            <p className="mt-1 text-slate-600 dark:text-slate-300">{t(FOR_HR.sub)}</p>
            <dl className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {FOR_HR.facts.map((f, i) => (
                <div key={i}>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t(f.label)}</dt>
                  <dd className="mt-1 text-sm font-medium text-slate-900 dark:text-white">
                    {f.href ? <a href={f.href} {...(f.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="text-sky-700 underline decoration-sky-300 underline-offset-4 hover:decoration-sky-700 dark:text-sky-300">{t(f.value)}</a> : t(f.value)}
                  {f.note && <span className="mt-1 block text-xs font-normal text-slate-500 dark:text-slate-400">{t(f.note)}</span>}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 flex gap-3 border-t border-slate-100 pt-4 text-sm leading-6 text-slate-600 dark:border-slate-800 dark:text-slate-300"><BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />{t(FOR_HR.verify)}</p>
            <a href={tr('/volunteer-kit/ABE_HR_OnePager_EN.pdf', '/volunteer-kit/ABE_HR_OnePager_ES.pdf')} target="_blank" rel="noopener noreferrer" className={btnSecondary + ' mt-5'}>
              <FileDown className="h-4 w-4" aria-hidden="true" /> {tr('Download the one-page summary (PDF)', 'Descarga el resumen de una página (PDF)')}
            </a>
            <Link to="/volunteer/certificate?for=team" className={btnSecondary + ' mt-5 sm:ml-3'}>
              <Award className="h-4 w-4" aria-hidden="true" /> {tr('Team volunteer certificate', 'Certificado de voluntariado en equipo')}
            </Link>
          </div>
        </section>

        {/* ── how it works ───────────────────────────────── */}
        <section aria-labelledby="vo-how">
          <H2 id="vo-how" kicker={tr('How it works', 'Cómo funciona')} title={tr('From sign-up to thank-you', 'De la inscripción al agradecimiento')} />
          <ol className="relative mt-10 grid gap-8 lg:grid-cols-5 lg:gap-6">
            <span className="absolute left-5 right-5 top-5 hidden h-px bg-slate-200 lg:block dark:bg-slate-800" aria-hidden="true" />
            {HOW.map((h, i) => (
              <li key={i} className="relative">
                <span className="relative grid h-10 w-10 place-items-center rounded-full bg-[#0C4A6E] text-sm font-bold text-white ring-4 ring-slate-50 dark:ring-slate-950">{i + 1}</span>
                <p className="mt-3 font-semibold text-slate-900 dark:text-white">{t(h.title)}</p>
                <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">{t(h.body)}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-sm leading-6 text-slate-600 dark:text-slate-400"><b className="text-slate-900 dark:text-white">{t(WELCOME.title)}.</b> {t(WELCOME.body)}</p>
          <details id="vo-hours" className="group mt-6 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <summary className="flex cursor-pointer list-none items-center gap-3">
              <Clock className="h-5 w-5 text-sky-700 dark:text-sky-300" aria-hidden="true" />
              <span className="font-semibold text-slate-900 dark:text-white">{tr('How to log your hours on Benevity or your company’s platform', 'Cómo registrar tus horas en Benevity o en la plataforma de tu empresa')}</span>
              <ChevronDown className="ml-auto h-4 w-4 text-slate-400 transition group-open:rotate-180" aria-hidden="true" />
            </summary>
            <ol className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {BENEVITY.steps.map((st, i) => (
                <li key={i} className="text-sm"><p className="font-semibold text-slate-900 dark:text-white">{i + 1}. {t(st.title)}</p><p className="mt-1 leading-6 text-slate-600 dark:text-slate-400">{t(st.body)}</p></li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">{t(BENEVITY.fine)} {t(MATCHING_NOTE)}</p>
          </details>
        </section>

        {/* ── safety ─────────────────────────────────────── */}
        <section id="vo-rules" aria-labelledby="vo-rules-h" className="scroll-mt-28">
          <H2 id="vo-rules-h" kicker={tr('Safety first', 'La seguridad primero')} title={tr('The few rules that keep everyone safe', 'Las pocas reglas que cuidan a todos')} />
          <ul className="mt-8 grid gap-x-10 gap-y-4 md:grid-cols-2">
            {RULES.map((r, i) => <li key={i} className="flex gap-3 text-[15px] leading-6 text-slate-700 dark:text-slate-300"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />{t(r)}</li>)}
          </ul>
          <div id="vo-privacy" className="mt-10 scroll-mt-28 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 dark:border-emerald-500/30 dark:bg-emerald-500/10 sm:p-8">
            <h3 className="flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white"><ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" /> {t(PRIVACY.title)}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">{t(PRIVACY.intro)}</p>
            <ul className="mt-4 space-y-2">
              {PRIVACY.never.map((x, i) => <li key={i} className="flex gap-2 text-sm font-medium text-slate-900 dark:text-white"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />{t(x)}</li>)}
            </ul>
            <dl className="mt-6 grid gap-x-8 gap-y-4 md:grid-cols-2">
              {PRIVACY.collect.map((c, i) => (
                <div key={i}>
                  <dt className="text-sm font-semibold text-slate-900 dark:text-white">{t(c.what)}</dt>
                  <dd className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{t(c.why)}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 border-t border-emerald-200 pt-4 text-xs leading-5 text-slate-600 dark:border-emerald-500/30 dark:text-slate-400">
              {t(PRIVACY.note)} <Link to="/privacy-policy#volunteers" className="font-semibold text-sky-700 underline underline-offset-2 dark:text-sky-300">{tr('Privacy policy', 'Política de privacidad')}</Link>
            </p>
          </div>
        </section>

        {/* ── voices + final call ────────────────────────── */}
        <section aria-labelledby="vo-final" className="pb-20">
          {voices.length > 0 && (
            <ul className="mb-16 grid gap-6 md:grid-cols-3">
              {voices.map(v => (
                <li key={v.id} className="border-l-2 border-sky-500 pl-5">
                  <p className="text-[15px] leading-7 text-slate-800 line-clamp-3 dark:text-slate-100">“{v.quote}”</p>
                  <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">{v.display_name}{v.company && <span className="font-normal text-slate-500"> · {v.company}</span>}</p>
                </li>
              ))}
            </ul>
          )}
          <div className="rounded-2xl bg-[#0C4A6E] px-6 py-12 text-center text-white sm:px-12">
            <h2 id="vo-final" className="text-3xl font-bold tracking-tight">{tr('Ready to give an hour?', '¿Listo para regalar una hora?')}</h2>
            <p className="mx-auto mt-3 max-w-xl text-sky-100">{tr('Sign up for a project, or tell us about your team and we’ll plan a session together.', 'Inscríbete en un proyecto o cuéntanos sobre tu equipo y planearemos juntos una sesión.')}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => { setStarted(true); setHeroMode(m => m ?? 'remote'); window.setTimeout(() => scrollToEl(document.getElementById('vo-choose'), 'center'), 140); }} className={btnPrimary}>{tr('Pick a project', 'Elige un proyecto')} <ArrowRight className="h-5 w-5" aria-hidden="true" /></button>
              <button type="button" onClick={() => scrollTo('vo-teams')} className={btnSecondaryDark}><HeartHandshake className="h-5 w-5" aria-hidden="true" /> {tr('Bring your team', 'Trae a tu equipo')}</button>
            </div>
          </div>
          <div className="mt-8"><GiveBox /></div>
        </section>
      </div>

      <style>{'@keyframes voIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}'}</style>
      <OpportunityDrawer id={openId} live={live} onClose={closeP} />

      {/* mobile: sticky sign-up bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 p-3 backdrop-blur lg:hidden dark:border-slate-800 dark:bg-slate-900/95">
        <div className="flex gap-2">
          <button type="button" onClick={() => { setStarted(true); setHeroMode(m => m ?? 'remote'); window.setTimeout(() => scrollToEl(document.getElementById('vo-choose'), 'center'), 140); }} className="flex-1 rounded-full bg-[#F5C542] py-3 text-center text-sm font-bold text-[#0C4A6E]">{tr('Pick a project', 'Elige un proyecto')}</button>
          <button type="button" onClick={() => scrollTo('vo-teams')} className="rounded-full border border-slate-300 px-4 text-sm font-semibold text-slate-800 dark:border-slate-700 dark:text-slate-100">{tr('Teams', 'Equipos')}</button>
        </div>
      </div>
    </div>
  );
};

export default VolunteerOpportunities;
