import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Star, ArrowRight, Heart, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { tr } from '../lib/lang';
import { OPPORTUNITIES, byId, workHours, type L } from '../data/volunteer';
import VolunteerShareKit from '../components/VolunteerShareKit';
import { GiveBox } from './VolunteerOpportunities';

/**
 * /volunteer/feedback?opp=G01 — "How did it go?" A short review a volunteer
 * fills in after a session. It is also the CONSENT step for being thanked
 * publicly: the name and quote appear on the site only if they tick the box
 * AND staff approve it in Dashboard → Volunteer projects. Requires sign-in
 * (verified Google accounts only). Stored in public.volunteer_feedback.
 */

const t = (l: L) => tr(l[0], l[1]);
const field = 'w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:ring-2 focus:ring-sky-500 dark:border-slate-600 dark:bg-slate-800 dark:text-white';
const label = 'block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5';

const VolunteerFeedback: React.FC = () => {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const pre = byId(params.get('opp') || '');
  const [opp, setOpp] = useState(pre?.id || 'G01');
  const o = byId(opp)!;
  const [displayName, setDisplayName] = useState('');
  const [company, setCompany] = useState('');
  const [people, setPeople] = useState(1);
  const [hours, setHours] = useState<number>(pre ? workHours(pre) : 1);
  const [handedIn, setHandedIn] = useState('');
  const [adult, setAdult] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState('');
  const [improve, setImprove] = useState('');
  const [cPublic, setCPublic] = useState(false);
  const [cCompany, setCCompany] = useState(false);
  const [cOwn, setCOwn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [sent, setSent] = useState(false);
  // local preview only: ?demo=1 on the dev server shows the form without signing in and saves nothing
  const demo = !!(import.meta as any).env?.DEV && params.has('demo');

  if (!user && !demo) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center max-w-xl mx-auto">
        <p className="text-5xl" aria-hidden="true">💙</p>
        <h1 className="mt-4 text-3xl font-black text-slate-900 dark:text-white">{tr('How did it go?', '¿Cómo te fue?')}</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-300">{tr('Sign in to tell us about your volunteer session. It takes two minutes, and it’s how we thank you on our site. It’s optional: to have your hours confirmed, emailing us your work is enough.', 'Inicia sesión para contarnos sobre tu sesión de voluntariado. Toma dos minutos y es como te agradecemos en nuestro sitio. Es opcional: para confirmar tus horas basta con enviarnos tu trabajo por correo.')}</p>
        <p className="mt-3 flex items-start gap-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 px-4 py-3 text-left text-sm text-slate-600 dark:text-slate-300"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />{tr('We’ll ask which project you did, the date, your hours, what you handed in, a rating and how you’d like to be named. Comments are optional. Nothing is shown publicly unless you say yes and our team approves it.', 'Te preguntaremos qué proyecto hiciste, la fecha, tus horas, qué entregaste, una calificación y cómo quieres aparecer. Los comentarios son opcionales. Nada se muestra públicamente a menos que digas que sí y nuestro equipo lo apruebe.')}</p>
        {pre && <p className="mt-4 rounded-xl bg-sky-50 dark:bg-sky-900/20 px-4 py-2 text-sm text-sky-900 dark:text-sky-200">{pre.emoji} {t(pre.title)}</p>}
        <Link to="/login" state={{ returnTo: `/volunteer/feedback${pre ? `?opp=${pre.id}` : ''}` }} className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0C4A6E] px-6 py-3 font-bold text-white shadow-lg hover:bg-sky-900">
          {tr('Sign in to continue', 'Inicia sesión para continuar')} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    if (!displayName.trim()) { setErr(tr('Please add how you’d like to be named, e.g. "Priya S." or your team name.', 'Indica cómo quieres aparecer, p. ej. "Priya S." o el nombre de tu equipo.')); return; }
    if (!adult) { setErr(tr('Volunteers under 18 take part with a parent or guardian, who fills in this form.', 'Los voluntarios menores de 18 participan con un padre, madre o tutor, quien llena este formulario.')); return; }
    if (!handedIn.trim()) { setErr(tr('Please tell us what you handed in, so we can confirm your hours.', 'Indica qué entregaste para que podamos confirmar tus horas.')); return; }
    if (!cOwn) { setErr(tr('Please confirm these are your own hours.', 'Confirma que son tus propias horas.')); return; }
    if (demo) { setSent(true); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    setBusy(true);
    const { error } = await supabase.from('volunteer_feedback').insert({
      opp_id: opp, display_name: displayName.trim().slice(0, 60), company: company.trim() ? company.trim().slice(0, 60) : null,
      people: Math.max(1, Number(people) || 1), hours: Math.max(0.5, Number(hours) || 1), session_date: date, rating,
      quote: quote.trim() ? quote.trim().slice(0, 280) : null, improve: improve.trim() ? improve.trim().slice(0, 1000) : null,
      handed_in: handedIn.trim().slice(0, 300),
      consent_public: cPublic, consent_company: cCompany && !!company.trim(), hours_own: cOwn,
    });
    setBusy(false);
    if (error) { setErr(tr('Sorry, that didn\u2019t save. Please try again, or email info@aariasblueelephant.org.', 'Lo sentimos, no se guardó. Inténtalo de nuevo o escribe a info@aariasblueelephant.org.')); return; }
    setSent(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (sent) {
    return (
      <div className="py-16 px-4 max-w-3xl mx-auto space-y-6">
        <div className="text-center">
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-4xl shadow-lg" aria-hidden="true">🎉</div>
          <h1 className="mt-5 text-3xl md:text-4xl font-black text-slate-900 dark:text-white">{tr('Thank you for volunteering!', '¡Gracias por tu voluntariado!')}</h1>
          <p className="mt-3 text-slate-600 dark:text-slate-300">{cPublic
            ? tr('We’ll add your thank-you to our site once our team has reviewed it.', 'Agregaremos tu agradecimiento a nuestro sitio en cuanto nuestro equipo lo revise.')
            : tr('Got it. We won’t show your name or words publicly.', 'Entendido. No mostraremos tu nombre ni tus palabras públicamente.')}</p>
        </div>
        <VolunteerShareKit o={o} hours={hours} />
        <GiveBox />
        <p className="text-center"><Link to="/volunteer/opportunities" className="font-bold text-sky-700 dark:text-sky-400 hover:underline">{tr('Pick your next project →', 'Elige tu próximo proyecto →')}</Link></p>
      </div>
    );
  }

  return (
    <div className="py-14 px-4 max-w-2xl mx-auto">
      <div className="text-center">
        <p className="text-5xl" aria-hidden="true">💙</p>
        <h1 className="mt-3 text-3xl md:text-4xl font-black text-slate-900 dark:text-white">{tr('How did it go?', '¿Cómo te fue?')}</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-300">{tr('Two minutes. It helps us improve, and it’s how we thank you on our site.', 'Dos minutos. Nos ayuda a mejorar y es como te agradecemos en nuestro sitio.')}</p>
      </div>
      <form onSubmit={submit} className="mt-8 space-y-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xl">
        <div>
          <label htmlFor="fb-opp" className={label}>{tr('Which project?', '¿Qué proyecto?')}</label>
          <select id="fb-opp" value={opp} onChange={e => { setOpp(e.target.value); const x = byId(e.target.value); if (x) setHours(workHours(x)); }} className={field}>
            {OPPORTUNITIES.map(x => <option key={x.id} value={x.id}>{x.emoji} {x.id} · {t(x.title)}</option>)}
          </select>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div><label htmlFor="fb-date" className={label}>{tr('Date', 'Fecha')}</label><input id="fb-date" type="date" value={date} onChange={e => setDate(e.target.value)} className={field} /></div>
          <div><label htmlFor="fb-hours" className={label}>{tr('Real hours you spent (prep included)', 'Horas reales que dedicaste (con preparación)')}</label><input id="fb-hours" type="number" min={0.25} step={0.25} value={hours} onChange={e => setHours(Number(e.target.value))} className={field} /></div>
          <div><label htmlFor="fb-people" className={label}>{tr('People in your group', 'Personas en tu grupo')}</label><input id="fb-people" type="number" min={1} value={people} onChange={e => setPeople(Number(e.target.value))} className={field} /></div>
        </div>
        <fieldset>
          <legend className={label}>{tr('How was it?', '¿Qué tal estuvo?')}</legend>
          <div className="flex gap-1" role="radiogroup">
            {[1, 2, 3, 4, 5].map(n => (
              <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={tr(`${n} of 5`, `${n} de 5`)} onClick={() => setRating(n)} className="p-1">
                <Star className={`h-8 w-8 ${n <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'}`} />
              </button>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="fb-quote" className={label}>{tr('What did you enjoy, or what did you make? (may be shown on our site)', '¿Qué disfrutaste o qué hiciste? (puede aparecer en nuestro sitio)')}</label>
          <textarea id="fb-quote" value={quote} onChange={e => setQuote(e.target.value)} maxLength={280} rows={3} className={field} placeholder={tr('e.g. Reviewed Softball Stars and found two bugs. Loved it!', 'p. ej. Revisé Softball Stars y encontré dos errores. ¡Me encantó!')} />
          <p className="mt-1 text-xs text-slate-400">{quote.length}/280</p>
        </div>
        <div>
          <label htmlFor="fb-handed" className={label}>{tr('What did you hand in? (a link, or the file name you emailed us; if unfinished, add PARTIAL and the step you stopped at)', '¿Qué entregaste? (un enlace o el nombre del archivo que nos enviaste; si no terminaste, agrega PARCIAL y el paso en que te quedaste)')}</label>
          <input id="fb-handed" value={handedIn} onChange={e => setHandedIn(e.target.value)} maxLength={300} required className={field} placeholder={tr('e.g. link to your review sheet', 'p. ej. enlace a tu hoja de revisión')} />
          <p className="mt-1 text-xs text-slate-500">{tr('We use this to match your logged hours to the work we received. Count all the real time: learning about ABE, reading, planning, the work and checking it. Unfinished work counts too.', 'Lo usamos para comparar tus horas registradas con el trabajo que recibimos. Cuenta todo el tiempo real: conocer ABE, leer, planificar, el trabajo y revisarlo. El trabajo sin terminar también cuenta.')}</p>
        </div>
        <div>
          <label htmlFor="fb-improve" className={label}>{tr('What could we do better? (private, only our team sees this)', '¿Qué podríamos mejorar? (privado, solo lo ve nuestro equipo)')}</label>
          <textarea id="fb-improve" value={improve} onChange={e => setImprove(e.target.value)} maxLength={1000} rows={2} className={field} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label htmlFor="fb-name" className={label}>{tr('Show me as', 'Mostrarme como')}</label><input id="fb-name" value={displayName} onChange={e => setDisplayName(e.target.value)} maxLength={60} className={field} placeholder={tr('Priya S. or a team name', 'Priya S. o nombre de equipo')} /></div>
          <div><label htmlFor="fb-company" className={label}>{tr('Company or team (optional)', 'Empresa o equipo (opcional)')}</label><input id="fb-company" value={company} onChange={e => setCompany(e.target.value)} maxLength={60} className={field} /></div>
        </div>
        <div className="space-y-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-4 text-sm text-slate-700 dark:text-slate-300">
          <p className="flex items-center gap-2 font-black text-slate-900 dark:text-white"><ShieldCheck className="h-4 w-4 text-emerald-600" /> {tr('Your choices', 'Tus opciones')}</p>
          <label className="flex items-start gap-3"><input type="checkbox" checked={cPublic} onChange={e => setCPublic(e.target.checked)} className="mt-1 h-4 w-4 rounded" /> <span>{tr('Yes, ABE may thank me publicly on its website with the name and words above.', 'Sí, ABE puede agradecerme públicamente en su sitio web con el nombre y las palabras de arriba.')}</span></label>
          <label className="flex items-start gap-3"><input type="checkbox" checked={cCompany} onChange={e => setCCompany(e.target.checked)} disabled={!company.trim()} className="mt-1 h-4 w-4 rounded" /> <span>{tr('Yes, include my company or team name. I confirm my company has agreed to this in writing; otherwise you\u2019ll show my first name and last initial only.', 'Sí, incluye el nombre de mi empresa o equipo. Confirmo que mi empresa lo aceptó por escrito; si no, solo se mostrará mi nombre e inicial del apellido.')}</span></label>
          <label className="flex items-start gap-3"><input type="checkbox" checked={adult} onChange={e => setAdult(e.target.checked)} required className="mt-1 h-4 w-4 rounded" /> <span>{tr('I am 18 or older (or I\u2019m a parent or guardian filling this in for my teen).', 'Tengo 18 años o más (o soy padre, madre o tutor y lleno esto por mi hijo o hija adolescente).')}</span></label>
          <label className="flex items-start gap-3"><input type="checkbox" checked={cOwn} onChange={e => setCOwn(e.target.checked)} required className="mt-1 h-4 w-4 rounded" /> <span>{tr('These are my own hours, and I’ll log only my own time with my employer.', 'Son mis propias horas y solo registraré mi propio tiempo con mi empleador.')}</span></label>
          <p className="text-xs text-slate-500 dark:text-slate-400">{tr('We never show your email. Our team reviews every entry before anything appears.', 'Nunca mostramos tu correo. Nuestro equipo revisa cada respuesta antes de que algo aparezca.')}</p>
        </div>
        {err && <p className="rounded-xl bg-rose-50 dark:bg-rose-900/20 p-3 text-sm font-semibold text-rose-800 dark:text-rose-300">{err}</p>}
        <button disabled={busy} className="w-full rounded-full bg-[#0C4A6E] py-3.5 font-black text-white hover:bg-sky-900 shadow-lg hover:opacity-95 disabled:opacity-50 inline-flex items-center justify-center gap-2">
          <Heart className="h-4 w-4" /> {busy ? tr('Sending…', 'Enviando…') : tr('Send', 'Enviar')}
        </button>
      </form>
    </div>
  );
};

export default VolunteerFeedback;
