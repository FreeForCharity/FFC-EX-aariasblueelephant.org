import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock, MapPin, Users, Wrench, CheckCircle2, BookOpen, Gift, Package, Target, Mail, Eye, Sparkles, RotateCcw, Hourglass, ShieldCheck, Award } from 'lucide-react';
import { SkillsBody, HoursCountBody, UnfinishedBody } from '../components/VolunteerExtras';
import { tr } from '../lib/lang';
import { countVolunteer } from '../lib/volunteerCount';
import { usePageTitle } from '../lib/usePageTitle';
import { byId, FORMATS, TRACKS, RULES, STATUS_LABEL, WHERE_LABEL, AUDIENCE_LABEL, BENEVITY, TEMPLATES, BEFORE_YOU_START, isSelfServe, workHours, hoursLabel, type L } from '../data/volunteer';
import { Badge, StatusBadge, Spots, Progress, TRACK_ICON, TRACK_TINT } from './VolunteerOpportunities';
import { useVolunteerLive, liveStatus, canStartNow } from '../lib/volunteerLive';

/**
 * /volunteer/opportunities/:id — one self-contained mini project plan.
 */

const t = (l: L) => tr(l[0], l[1]);
const REPO = 'https://github.com/FreeForCharity/FFC-EX-aariasblueelephant.org/blob/main/';
const hrefOf = (url: string) => (/^https?:\/\//.test(url) || url.startsWith('/') ? url : REPO + url);

const Section: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
  <section className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-5 sm:p-6">
    <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">{icon} {title}</h2>
    <div className="mt-3 text-slate-700 dark:text-slate-300">{children}</div>
  </section>
);

const VolunteerOpportunity: React.FC = () => {
  const { id = '' } = useParams();
  const o = byId(id);
  const live = useVolunteerLive();
  const [copied, setCopied] = useState(false);
  usePageTitle(o ? `${tr(o.title[0], o.title[1])} | ${tr("Volunteer with Aaria's Blue Elephant", 'Voluntariado con Aaria\'s Blue Elephant')}` : undefined);
  // anonymous count for Dashboard → Volunteer projects (once per visit per project)
  useEffect(() => { if (o) countVolunteer(`vol-p-${o.id}`); }, [o?.id]);
  // #start links (e.g. from the sign-in screen) land on the "Before you start" checklist
  useEffect(() => {
    if (window.location.hash !== '#start') return;
    const tm = window.setTimeout(() => { const el = document.getElementById('start'); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 110, behavior: 'smooth' }); }, 300);
    return () => window.clearTimeout(tm);
  }, [id]);

  if (!o) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
        <p className="text-5xl" aria-hidden="true">🐘</p>
        <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">{tr('We couldn’t find that opportunity', 'No encontramos esa oportunidad')}</h1>
        <Link to="/volunteer/opportunities" className="mt-6 font-bold text-sky-700 dark:text-sky-400 hover:underline">{tr('See all opportunities', 'Ver todas las oportunidades')}</Link>
      </div>
    );
  }

  const slot = live.slots[o.id];
  const status = liveStatus(o.status, slot);
  const doneBy = live.feed.filter(c => c.opp_id === o.id);
  // open remote projects with no spot limit: start right away, no sign-in
  const startNow = canStartNow(o, slot);
  const before = BEFORE_YOU_START.filter((_, i) => i !== 1 || !!TEMPLATES[o.id]);
  const f = FORMATS.find(x => x.key === o.format)!;
  const track = TRACKS.find(x => x.key === o.track)!;
  const TrackIcon = TRACK_ICON[o.track];
  const work = o.steps.reduce((n, s) => n + s.min, 0);
  const signup = `/volunteer?opp=${encodeURIComponent(o.id)}`;
  const logLine = `Aaria's Blue Elephant (EIN 39-4799956) · ${o.id} ${o.title[0]}`;
  const copyLog = () => { navigator.clipboard?.writeText(logLine).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 2000); }).catch(() => {}); };
  const mail = 'mailto:info@aariasblueelephant.org?subject=' + encodeURIComponent(tr(`Volunteer: ${o.id} ${o.title[0]}`, `Voluntariado: ${o.id} ${o.title[1]}`));
  const fmtMin = (m: number) => (m >= 60 ? tr(`${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`, `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`) : `${m} min`);

  return (
    <div className="-mt-24 pb-24 bg-slate-50 dark:bg-slate-950">
      {import.meta.env.DEV && live.demo && <p className="fixed right-3 top-3 z-50 rounded-full bg-rose-600 px-3 py-1 text-xs font-semibold text-white shadow">DEMO DATA · local preview</p>}
      {/* navy header with the area as a soft chip */}
      <div className="relative overflow-hidden bg-[#0C4A6E] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(0,174,239,0.3),transparent_55%)]" aria-hidden="true" />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12">
          <Link to="/volunteer/opportunities" className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-100 hover:text-white">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {tr('All opportunities', 'Todas las oportunidades')}
          </Link>
          <header className="mt-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${TRACK_TINT[o.track].split(' dark:')[0]}`}><TrackIcon className="h-3.5 w-3.5" aria-hidden="true" /> {t(track.label)}</span>
              {status !== 'open' && <StatusBadge s={status} />}
              {o.where === 'inperson' && <Badge className="bg-rose-50 text-rose-700">{tr('In person · adults 18+ · background check', 'En persona · adultos 18+ · verificación de antecedentes')}</Badge>}
              {o.kidFacing && <Badge className="bg-white/10 text-sky-100 ring-1 ring-inset ring-white/25"><Eye className="h-3 w-3" aria-hidden="true" /> {tr('Kids will see this: our team reviews it', 'Lo verán niños: nuestro equipo lo revisa')}</Badge>}
            </div>
            <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight md:text-[44px] md:leading-[1.1]">{t(o.title)}</h1>
            <p className="mt-4 max-w-3xl text-lg leading-8 text-sky-100">{t(o.summary)}</p>
            {slot?.goal_units ? <div className="mt-6 max-w-xl"><Progress o={o} slot={slot} big /></div> : null}
          </header>
        </div>
      </div>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_300px]">
          <div className="space-y-5 min-w-0">
            <Section icon={<Target className="h-5 w-5 text-sky-600" />} title={tr('Why it matters', 'Por qué importa')}><p>{t(o.why)}</p></Section>
            <Section icon={<Wrench className="h-5 w-5 text-sky-600" />} title={tr('What you’ll make', 'Qué vas a hacer')}><p>{t(o.build)}</p></Section>
            <Section icon={<Sparkles className="h-5 w-5 text-sky-600" />} title={tr('Skills needed', 'Habilidades necesarias')}><SkillsBody o={o} /></Section>

            <Section icon={<Clock className="h-5 w-5 text-sky-600" />} title={tr('Step by step', 'Paso a paso')}>
              <ol className="space-y-2">
                <li className="flex gap-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 p-3">
                  <span className="shrink-0 w-14 text-xs font-bold text-amber-700 dark:text-amber-300 pt-0.5">{tr('Start', 'Inicio')}</span>
                  <span className="text-sm"><b>{tr('Teams', 'Equipos')}</b>: {tr('a live 15-minute welcome from ABE.', 'una bienvenida en vivo de 15 minutos con ABE.')} <b>{tr('On your own', 'Por tu cuenta')}</b>: {tr('read "Before you start" (1 minute).', 'lee "Antes de empezar" (1 minuto).')}</span>
                </li>
                {o.steps.map((s, i) => (
                  <li key={i} className="flex gap-3 rounded-xl bg-slate-50 dark:bg-slate-900/40 p-3">
                    <span className="shrink-0 w-14 text-xs font-bold text-sky-700 dark:text-sky-400 pt-0.5">{s.min} min</span>
                    <span className="text-sm"><b>{i + 1}.</b> {t(s.text)}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{tr(`Work time: about ${fmtMin(work)}. Team sessions add a 15-minute welcome and a short closing with ABE.`, `Tiempo de trabajo: unos ${fmtMin(work)}. Las sesiones en equipo suman una bienvenida de 15 minutos y un breve cierre con ABE.`)}</p>
            </Section>

            <span id="start" className="block scroll-mt-28" />
            <Section icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />} title={tr('Before you start (on your own)', 'Antes de empezar (por tu cuenta)')}>
              <ul className="space-y-1.5 text-sm">{before.map((x, i) => <li key={i} className="flex gap-2"><span aria-hidden="true">✓</span><span>{t(x)}</span></li>)}</ul>
            </Section>

            <Section icon={<Package className="h-5 w-5 text-sky-600" />} title={tr('What you hand back', 'Qué entregas')}><p>{t(o.deliverable)}</p></Section>

            <Section icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />} title={tr('Done means', 'Terminado significa')}>
              <ul className="space-y-1.5">{o.done.map((d, i) => <li key={i} className="flex gap-2 text-sm"><span aria-hidden="true">☐</span><span>{t(d)}</span></li>)}</ul>
            </Section>

            <Section icon={<RotateCcw className="h-5 w-5 text-sky-600" />} title={tr('Didn’t finish? That’s OK', '¿No terminaste? No pasa nada')}><UnfinishedBody /></Section>

            <Section icon={<BookOpen className="h-5 w-5 text-sky-600" />} title={tr('Read or copy first', 'Lee o copia primero')}>
              <ul className="space-y-1.5 text-sm">
                {o.reference.map((r, i) => (
                  <li key={i}>• {r.url
                    ? <a href={hrefOf(r.url)} target="_blank" rel="noopener noreferrer" className="font-bold text-sky-700 dark:text-sky-400 hover:underline">{t(r.label)} ↗</a>
                    : t(r.label)}</li>
                ))}
              </ul>
            </Section>

            <Section icon={<Gift className="h-5 w-5 text-sky-600" />} title={tr('We give you', 'Te damos')}>
              <ul className="space-y-1.5 text-sm">{o.provided.map((p, i) => <li key={i}>• {t(p)}</li>)}</ul>
              {TEMPLATES[o.id] && <p className="mt-3 flex flex-wrap gap-2">{TEMPLATES[o.id].map(x => <a key={x.url} href={x.url} target="_blank" rel="noopener" className="rounded-lg bg-sky-50 px-3 py-1.5 text-sm font-semibold text-sky-800 ring-1 ring-inset ring-sky-200 hover:bg-sky-100 dark:bg-sky-500/15 dark:text-sky-200 dark:ring-sky-500/30">⬇ {t(x.label)}</a>)}</p>}
            </Section>

            {live.stories.filter(x => x.opp_id === o.id).length > 0 && (
              <section className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-5 sm:p-6">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">💬 {tr('What volunteers say', 'Lo que dicen los voluntarios')}</h2>
                <ul className="mt-3 space-y-3">
                  {live.stories.filter(x => x.opp_id === o.id).slice(0, 4).map(x => (
                    <li key={x.id} className="rounded-xl bg-slate-50 dark:bg-slate-900/40 p-4">
                      {x.quote && <p className="mt-1 text-slate-800 dark:text-slate-100">“{x.quote}”</p>}
                      <p className="mt-1 text-xs font-bold text-slate-500">{x.display_name}{x.company ? ` · ${x.company}` : ''}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <Section icon={<Hourglass className="h-5 w-5 text-sky-600" />} title={tr('What counts as hours', 'Qué cuenta como horas')}><HoursCountBody /></Section>

            <section id="log-hours" className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-5 sm:p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">⏱️ {t(BENEVITY.title)}</h2>
              <ol className="mt-3 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                {BENEVITY.steps.map((st, i) => <li key={i}><b>{i + 1}. {t(st.title)}:</b> {t(st.body)}</li>)}
              </ol>
              <p className="mt-4 text-xs font-bold uppercase tracking-wider text-slate-500">{t(BENEVITY.logAs)}</p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <code className="flex-1 min-w-0 rounded-lg bg-slate-100 dark:bg-slate-900 px-3 py-2 text-xs text-slate-800 dark:text-slate-200 break-words">{logLine}</code>
                <button type="button" onClick={copyLog} className="rounded-full bg-[#0C4A6E] px-4 py-2 text-xs font-bold text-white hover:bg-sky-800">{copied ? tr('Copied ✓', 'Copiado ✓') : tr('Copy', 'Copiar')}</button>
              </div>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{tr(`Log all the real time you spent, prep included. The work itself is about ${workHours(o)} h. `, `Registra todo el tiempo real que dedicaste, con la preparación. El trabajo en sí son unas ${workHours(o)} h. `)}{t(BENEVITY.fine)}</p>
            </section>

            <details className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-5">
              <summary className="cursor-pointer font-bold text-slate-900 dark:text-white">{tr('The rules (please read)', 'Las reglas (por favor léelas)')}</summary>
              <ul className="mt-3 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">{RULES.map((r, i) => <li key={i}>• {t(r)}</li>)}</ul>
            </details>
          </div>

          {/* sidebar */}
          <aside className="space-y-4 lg:sticky lg:top-24 self-start">
            <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-5 shadow-sm">
              <dl className="space-y-3 text-sm">
                <div><dt className="text-xs font-bold uppercase tracking-wider text-slate-500">{tr('Length', 'Duración')}</dt>
                  <dd className="font-bold text-slate-900 dark:text-white">{f.emoji} {o.oneDay ? t(hoursLabel(o)) : `${t(f.label)} · ${o.hours} ${o.format === 'ongoing' ? tr('h/month', 'h/mes') : o.hours === 1 ? tr('hour', 'hora') : tr('hours', 'horas')}`}</dd></div>
                <div><dt className="text-xs font-bold uppercase tracking-wider text-slate-500">{tr('Where', 'Dónde')}</dt>
                  <dd className="font-bold text-slate-900 dark:text-white flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {t(WHERE_LABEL[o.where])}</dd></div>
                <div><dt className="text-xs font-bold uppercase tracking-wider text-slate-500">{tr('Team', 'Equipo')}</dt>
                  <dd className="font-bold text-slate-900 dark:text-white flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {t(o.team)}</dd></div>
                <div><dt className="text-xs font-bold uppercase tracking-wider text-slate-500">{tr('Skills', 'Habilidades')}</dt>
                  <dd className="text-slate-800 dark:text-slate-200">{o.noSkills ? tr('None needed', 'No se necesita experiencia') : o.skills.map(t).join(' · ')}</dd></div>
                {o.prereq && o.prereq.length > 0 && <div><dt className="text-xs font-bold uppercase tracking-wider text-slate-500">{tr('You’ll need', 'Necesitarás')}</dt>
                  <dd className="text-slate-800 dark:text-slate-200">{o.prereq.map(t).join(' · ')}</dd></div>}
                <div><dt className="text-xs font-bold uppercase tracking-wider text-slate-500">{tr('Good for', 'Ideal para')}</dt>
                  <dd className="text-slate-800 dark:text-slate-200">{o.audience.map(a => t(AUDIENCE_LABEL[a])).join(' · ')}</dd></div>
              </dl>
              {(slot?.people_needed || slot?.min_people || live.signups[o.id]) ? <div className="mt-4"><Spots needed={slot?.people_needed} taken={live.signups[o.id]} min={slot?.min_people} /></div> : null}
              {slot?.next_session && <p className="mt-3 text-sm font-bold text-slate-800 dark:text-slate-200">📅 {tr('Next session:', 'Próxima sesión:')} {new Date(slot.next_session + 'T12:00:00').toLocaleDateString(tr('en-US', 'es-US'), { weekday: 'short', month: 'short', day: 'numeric' })}</p>}
              {slot?.note && <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{slot.note}</p>}
              {startNow ? (
                <>
                  <a href="#start" onClick={() => countVolunteer('vol-start')} className="mt-4 flex items-center justify-center gap-2 rounded-full bg-[#0C4A6E] px-5 py-3 font-bold text-white shadow hover:bg-sky-900">{tr('How to start', 'Cómo empezar')} <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
                  <p className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">{tr('No sign-up, no account and no approval needed. Just start.', 'Sin inscripción, sin cuenta y sin aprobación. Solo empieza.')}</p>
                  <Link to={signup} className="mt-3 block text-center text-xs font-semibold text-slate-600 hover:underline dark:text-slate-300">{tr('Want to reserve a spot? Sign in', '¿Quieres reservar un lugar? Inicia sesión')}</Link>
                </>
              ) : status === 'core' || status === 'closed'
                ? <p className="mt-4 rounded-xl bg-slate-100 dark:bg-slate-700 p-3 text-sm text-slate-700 dark:text-slate-200">{status === 'closed' ? tr('This one is closed for now. Browse the other opportunities.', 'Esta está cerrada por ahora. Mira las otras oportunidades.') : tr('Our core team leads this one. Experienced developers can ask to pair with us.', 'Nuestro equipo central lo dirige. Programadores con experiencia pueden pedir trabajar con nosotros.')}</p>
                : <Link to={signup} className="mt-4 flex items-center justify-center gap-2 rounded-full bg-[#0C4A6E] px-5 py-3 font-bold text-white shadow hover:bg-sky-900">
                    {status === 'open' ? tr('Volunteer for this', 'Quiero hacer esto') : status === 'full' ? tr('Join the waitlist', 'Unirme a la lista de espera') : tr('Tell me when it opens', 'Avísame cuando abra')} <ArrowRight className="h-4 w-4" />
                  </Link>}
              <a href={mail} onClick={() => countVolunteer('vol-team-mail')} className="mt-2 flex items-center justify-center gap-2 rounded-full border border-slate-300 dark:border-slate-600 px-5 py-2.5 text-sm font-bold text-slate-700 dark:text-slate-200 hover:border-sky-400">
                <Mail className="h-4 w-4" /> {tr('Bring a team / ask a question', 'Trae un equipo / haz una pregunta')}
              </a>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{t(STATUS_LABEL[status])}</p>
              <p className="mt-3 flex gap-2 border-t border-slate-100 pt-3 text-xs leading-5 text-slate-600 dark:border-slate-700 dark:text-slate-300">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                <span>{tr('No project ever involves data about children or families.', 'Ningún proyecto usa datos de niños ni de familias.')} <Link to="/privacy-policy#volunteers" className="font-semibold text-sky-700 underline underline-offset-2 dark:text-sky-300">{tr('What we collect from volunteers', 'Lo que recopilamos de los voluntarios')}</Link></span>
              </p>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border border-emerald-200 dark:border-emerald-800 p-5">
              <p className="font-bold text-slate-900 dark:text-white">✅ {startNow ? tr('When you\u2019re done', 'Cuando termines') : tr('Done this one?', '¿Ya lo hiciste?')}</p>
              {startNow && (
                <ol className="mt-3 space-y-2.5 text-sm text-slate-700 dark:text-slate-200">
                  <li className="flex gap-2"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-600 text-[11px] font-bold text-white">1</span><span>{tr(`Email your work to info@aariasblueelephant.org with "${o.id}" in the subject. That\u2019s how we confirm your hours.`, `Envía tu trabajo a info@aariasblueelephant.org con "${o.id}" en el asunto. Así confirmamos tus horas.`)}</span></li>
                  <li className="flex gap-2"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-600 text-[11px] font-bold text-white">2</span><span>{tr('Log your hours on Benevity or your company\u2019s giving platform (use the copy line on this page). We approve them there, usually within a week.', 'Registra tus horas en Benevity o en la plataforma de tu empresa (usa la línea para copiar de esta página). Las aprobamos ahí, por lo general en una semana.')}</span></li>
                  <li className="flex gap-2"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-600 text-[11px] font-bold text-white">3</span><span><Link to={`/volunteer/certificate?opp=${o.id}`} className="font-semibold text-sky-700 underline underline-offset-2 dark:text-sky-300">{tr('Download your certificate', 'Descarga tu certificado')}</Link>{tr(', ready right away.', ', listo al instante.')}</span></li>
                </ol>
              )}
              {startNow && <div className="mt-4 border-t border-emerald-200 dark:border-emerald-800" />}
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{tr('Optional: tell us how it went (Google sign-in). We\u2019ll thank you on our site only with your OK, and give you a ready-made LinkedIn post.', 'Opcional: cuéntanos cómo te fue (con Google). Te agradeceremos en nuestro sitio solo con tu permiso y te daremos un mensaje listo para LinkedIn.')}</p>
              <Link to={`/volunteer/feedback?opp=${o.id}`} className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-500">{tr('Tell us how it went', 'Cuéntanos cómo te fue')} <ArrowRight className="h-4 w-4" /></Link>
            </div>
            {doneBy.length > 0 && (
              <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">{tr('Thank you to', 'Gracias a')}</p>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                  {doneBy.slice(0, 10).map(c => <li key={c.id}>{c.kind === 'joined' ? '🙌' : '🎉'} <b>{c.team_name}</b> · {c.kind === 'joined' ? tr('joined', 'se unió') : tr(`${c.people} ${c.people === 1 ? 'person' : 'people'}, ${c.hours} h`, `${c.people} ${c.people === 1 ? 'persona' : 'personas'}, ${c.hours} h`)}</li>)}
                </ul>
              </div>
            )}
            {o.next && o.next.length > 0 && (
              <div className="rounded-2xl bg-sky-50 dark:bg-sky-900/20 border border-sky-200 dark:border-sky-800 p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300">{tr('Next, try', 'Después, prueba')}</p>
                <ul className="mt-2 space-y-1.5">
                  {o.next.map(n => { const x = byId(n); return x ? <li key={n}><Link to={`/volunteer/opportunities/${x.id}`} className="text-sm font-bold text-sky-800 dark:text-sky-300 hover:underline">{x.emoji} {t(x.title)}</Link></li> : null; })}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

export default VolunteerOpportunity;
