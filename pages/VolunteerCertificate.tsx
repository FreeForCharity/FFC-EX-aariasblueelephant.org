import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Award, Building2, Download, FileDown, ShieldCheck, User, ArrowLeft } from 'lucide-react';
import { tr, isEs } from '../lib/lang';
import { supabase } from '../lib/supabase';
import { usePageTitle } from '../lib/usePageTitle';
import { OPPORTUNITIES, byId } from '../data/volunteer';
import { drawCertificate, jpegToPdf, certText, loadImage, CERT_W, CERT_H, type CertData, type CertLang } from '../lib/certificate';

/**
 * /volunteer/certificate — a volunteer certificate ("For me") or a team
 * certificate for HR ("For my team"), drawn in the browser and downloaded
 * right away as PDF or PNG. Nothing typed here is stored or sent: the only
 * thing recorded is an anonymous daily count of downloads (record_game_play
 * 'cert-volunteer' / 'cert-team'), shown in the admin dashboard.
 */

type Mode = 'me' | 'team';
const SEVERAL = '__several';

const field = 'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/30 dark:border-slate-600 dark:bg-slate-800 dark:text-white';
const label = 'block text-xs font-bold text-slate-700 dark:text-slate-300';

const VolunteerCertificate: React.FC = () => {
  const [params] = useSearchParams();
  usePageTitle(tr("Volunteer certificate | Aaria's Blue Elephant", "Certificado de voluntariado | Aaria's Blue Elephant"));
  const loc = useLocation();
  const st = (loc.state || {}) as { name?: string; team?: string; hours?: number };
  const pre = byId(params.get('opp') || '');
  const [mode, setMode] = useState<Mode>(params.get('for') === 'team' ? 'team' : 'me');
  const [lang, setLang] = useState<CertLang>(isEs() ? 'es' : 'en');
  const [name, setName] = useState(st.name || '');
  const [company, setCompany] = useState(st.team || '');
  const [group, setGroup] = useState('');
  const [opp, setOpp] = useState(pre?.id || '');
  // start blank unless we came from a project, so the sentence never reads "1 hour on several projects" by default
  const [hours, setHours] = useState<string>(st.hours ? String(st.hours) : pre && params.get('for') !== 'team' ? String(pre.hours) : '');
  const [people, setPeople] = useState<string>('');
  // local calendar date (toISOString is UTC, which is already tomorrow on a California evening)
  const now = new Date();
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(today);
  const [namesText, setNamesText] = useState('');
  const [done, setDone] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [logo, setLogo] = useState<HTMLImageElement | null>(null);

  useEffect(() => { loadImage('/abe-logo-badge.png').then(setLogo); }, []);

  const opps = useMemo(() => OPPORTUNITIES.filter(o => o.status !== 'soon' || o.id === pre?.id).sort((a, b) => a.title[lang === 'es' ? 1 : 0].localeCompare(b.title[lang === 'es' ? 1 : 0])), [lang]);
  const projectTitle = !opp ? '' : opp === SEVERAL ? (lang === 'es' ? 'varios proyectos de voluntariado' : 'several volunteer projects') : (byId(opp)?.title[lang === 'es' ? 1 : 0] || '');

  const fmtDate = (iso: string) => new Date(iso + 'T12:00:00').toLocaleDateString(lang === 'es' ? 'es-US' : 'en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const dateText = mode === 'team' && from !== to
    ? `${fmtDate(from < to ? from : to)} – ${fmtDate(from < to ? to : from)}`
    : fmtDate(from);

  const nameCount = namesText.split('\n').filter(n => n.trim()).length;
  // short reference HR can match to logged hours (nothing is stored): project, date, initials
  const initials = (mode === 'me' ? name : company).trim().split(/\s+/).filter(Boolean).slice(0, 3).map(w => w[0]).join('').toUpperCase().replace(/[^A-Z0-9]/g, '') || 'X';
  const certRef = `ABE-${opp && opp !== SEVERAL ? opp : 'MULTI'}-${from.replace(/-/g, '')}-${initials}`;
  const data: CertData = {
    mode, lang,
    name: mode === 'me' ? name : company,
    team: mode === 'me' ? company : group,
    project: projectTitle,
    several: opp === SEVERAL,
    hours: Number(hours) || 0,
    people: Math.max(Math.min(5000, Number(people) || 0), mode === 'team' ? nameCount : 0),
    ref: certRef,
    date: dateText,
    names: mode === 'team' ? namesText.split('\n') : [],
  };

  useEffect(() => { if (canvasRef.current) drawCertificate(canvasRef.current, data, logo); });

  const maxH = mode === 'me' ? 500 : 20000;
  const hoursOk = Number.isFinite(Number(hours)) && Number(hours) >= 0.25 && Number(hours) <= maxH && Math.abs(Number(hours) * 4 - Math.round(Number(hours) * 4)) < 1e-9; // quarter hours only
  const peopleOk = mode === 'me' || (Number.isInteger(Number(people)) && Number(people) >= 1 && Number(people) <= 5000);
  const namesOk = mode === 'me' || namesText.split('\n').every(n => n.trim().length <= 60);
  const ready = (mode === 'me' ? name : company).trim().length > 0 && !!opp && hoursOk && peopleOk && namesOk;
  const namesMismatch = mode === 'team' && nameCount > 0 && Number(people) > nameCount;
  const fileBase = `ABE-${mode === 'me' ? 'volunteer' : 'team'}-certificate`;

  const count = () => { supabase.rpc('record_game_play', { g: mode === 'me' ? 'cert-volunteer' : 'cert-team' }).then(() => {}, () => {}); }; // .then() is what sends it

  const save = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const downloadPdf = () => {
    const c = canvasRef.current; if (!c || !ready) return;
    save(jpegToPdf(c.toDataURL('image/jpeg', 0.92), CERT_W, CERT_H, { ...certText(data), lang }), `${fileBase}.pdf`);
    count(); setDone('pdf');
  };
  const downloadPng = () => {
    const c = canvasRef.current; if (!c || !ready) return;
    c.toBlob(b => { if (b) { save(b, `${fileBase}.png`); count(); setDone('png'); } }, 'image/png');
  };

  const tabBtn = (m: Mode, Icon: typeof User, text: string) => (
    <button type="button" role="tab" aria-selected={mode === m} onClick={() => { setMode(m); setDone(null); }}
      className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${mode === m ? 'bg-[#0C4A6E] text-white shadow' : 'text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800'}`}>
      <Icon className="h-4 w-4" aria-hidden="true" /> {text}
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-50 pb-20 pt-10 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link to="/volunteer/opportunities" className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:underline dark:text-sky-300"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> {tr('Volunteer projects', 'Proyectos de voluntariado')}</Link>
        <div className="mt-4 flex items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#0C4A6E] text-[#F5C542]"><Award className="h-6 w-6" aria-hidden="true" /></span>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">{tr('Volunteer certificates', 'Certificados de voluntariado')}</h1>
            <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-300">{tr('Thank you for giving your time. Download a certificate to keep, share or display, or a team certificate for HR. It’s ready right away.', 'Gracias por dar tu tiempo. Descarga un certificado para guardar, compartir o exhibir, o un certificado de equipo para RR. HH. Está listo al instante.')}</p>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[380px_1fr]">
          {/* form */}
          <div className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <div role="tablist" className="flex gap-1 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800/60">
              {tabBtn('me', User, tr('For me', 'Para mí'))}
              {tabBtn('team', Building2, tr('For my team (HR)', 'Para mi equipo (RR. HH.)'))}
            </div>

            <div className="mt-5 space-y-4">
              {mode === 'me' ? (<>
                <label className={label}>{tr('Your name, as it should appear', 'Tu nombre, como debe aparecer')}<input value={name} onChange={e => setName(e.target.value)} maxLength={60} className={field} autoComplete="name" /></label>
                <label className={label}>{tr('Company or team (optional)', 'Empresa o equipo (opcional)')}<input value={company} onChange={e => setCompany(e.target.value)} maxLength={60} className={field} autoComplete="organization" /></label>
              </>) : (<>
                <label className={label}>{tr('Company name', 'Nombre de la empresa')}<input value={company} onChange={e => setCompany(e.target.value)} maxLength={60} className={field} autoComplete="organization" /></label>
                <label className={label}>{tr('Team or department (optional)', 'Equipo o departamento (opcional)')}<input value={group} onChange={e => setGroup(e.target.value)} maxLength={60} className={field} /></label>
              </>)}

              <label className={label}>{tr('Project', 'Proyecto')}
                <select value={opp} onChange={e => setOpp(e.target.value)} className={field}>
                  <option value="" disabled>{tr('Choose a project', 'Elige un proyecto')}</option>
                  <option value={SEVERAL}>{tr('Several projects', 'Varios proyectos')}</option>
                  {opps.map(o => <option key={o.id} value={o.id}>{o.id} · {o.title[lang === 'es' ? 1 : 0]}</option>)}
                </select>
              </label>

              <div className={`grid gap-3 ${mode === 'team' ? 'grid-cols-2' : 'grid-cols-1'}`}>
                {mode === 'team' && <label className={label}>{tr('Employees', 'Empleados')}<input type="number" min={1} max={5000} value={people} placeholder="10" onChange={e => setPeople(e.target.value)} className={field} /></label>}
                <label className={label}>{mode === 'team' ? tr('Total hours', 'Horas totales') : tr('Hours', 'Horas')}<input type="number" min={0.25} step={0.25} max={maxH} value={hours} placeholder={mode === 'team' ? '20' : '1'} aria-invalid={!!hours && !hoursOk} onChange={e => setHours(e.target.value)} className={field} /></label>
              </div>

              <div className={`grid gap-3 ${mode === 'team' ? 'grid-cols-2' : 'grid-cols-1'}`}>
                <label className={label}>{mode === 'team' ? tr('From', 'Desde') : tr('Date', 'Fecha')}<input type="date" value={from} onChange={e => setFrom(e.target.value || today)} className={field} /></label>
                {mode === 'team' && <label className={label}>{tr('To', 'Hasta')}<input type="date" value={to} onChange={e => setTo(e.target.value || today)} className={field} /></label>}
              </div>

              {mode === 'team' && (
                <label className={label}>{tr('Volunteer names (optional, one per line, up to 24)', 'Nombres de voluntarios (opcional, uno por línea, hasta 24)')}
                  <textarea value={namesText} onChange={e => setNamesText(e.target.value)} maxLength={2000} rows={5} className={field + ' font-[inherit]'} />
                </label>
              )}

              <fieldset>
                <legend className={label}>{tr('Certificate language', 'Idioma del certificado')}</legend>
                <div className="mt-1 flex gap-2">
                  {(['en', 'es'] as CertLang[]).map(l => (
                    <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}
                      className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${lang === l ? 'border-sky-500 bg-sky-50 text-sky-800 dark:bg-sky-500/15 dark:text-sky-200' : 'border-slate-300 text-slate-700 dark:border-slate-600 dark:text-slate-200'}`}>
                      {l === 'en' ? 'English' : 'Español'}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <button type="button" onClick={downloadPdf} disabled={!ready} className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#0C4A6E] px-5 py-3 text-sm font-bold text-white shadow hover:bg-[#0a3d5b] disabled:cursor-not-allowed disabled:opacity-50">
                <FileDown className="h-4 w-4" aria-hidden="true" /> {tr('Download PDF', 'Descargar PDF')}
              </button>
              <button type="button" onClick={downloadPng} disabled={!ready} className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 hover:border-sky-400 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-white">
                <Download className="h-4 w-4" aria-hidden="true" /> {tr('Image (PNG)', 'Imagen (PNG)')}
              </button>
            </div>
            {hours !== '' && !hoursOk && <p className="mt-2 text-xs font-semibold text-rose-700 dark:text-rose-400" role="alert">{tr(`Use quarter hours (like 0.25, 1.5 or 2.75), between 0.25 and ${maxH.toLocaleString('en-US')}.`, `Usa cuartos de hora (como 0,25, 1,5 o 2,75), entre 0,25 y ${maxH.toLocaleString('es-US')}.`)}</p>}
            {!namesOk && <p className="mt-2 text-xs font-semibold text-rose-700 dark:text-rose-400" role="alert">{tr('Each name can be up to 60 characters. Please shorten the longer ones.', 'Cada nombre puede tener hasta 60 caracteres. Acorta los más largos.')}</p>}
            {people !== '' && !peopleOk && <p className="mt-2 text-xs font-semibold text-rose-700 dark:text-rose-400" role="alert">{tr('Employees must be a whole number from 1 to 5,000.', 'Los empleados deben ser un número entero de 1 a 5.000.')}</p>}
            {!ready && (hours === '' || hoursOk) && (people === '' || peopleOk) && namesOk && <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{mode === 'me' ? tr('Add your name, the project and your hours to download.', 'Agrega tu nombre, el proyecto y tus horas para descargar.') : tr('Add the company name, the project, the number of employees and the total hours to download.', 'Agrega el nombre de la empresa, el proyecto, el número de empleados y las horas totales para descargar.')}</p>}
            {namesMismatch && <p className="mt-2 text-xs font-semibold text-amber-700 dark:text-amber-400" role="status">{tr(`You listed ${nameCount} ${nameCount === 1 ? 'name' : 'names'} for ${people} employees. That’s fine if some prefer not to be named.`, `Pusiste ${nameCount} ${nameCount === 1 ? 'nombre' : 'nombres'} para ${people} empleados. Está bien si algunos prefieren no aparecer.`)}</p>}
            {done && <p className="mt-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400" role="status">{tr('Downloaded. Thank you for volunteering! 💙', '¡Descargado! Gracias por ser voluntario/a. 💙')}</p>}

            <p className="mt-5 flex gap-2 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-600 dark:border-slate-800 dark:text-slate-400">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              {tr('Nothing you type here is saved or sent. We only count how many certificates are downloaded. Hours on the certificate are as you report them; your company confirms hours through Benevity or its own platform.', 'Nada de lo que escribes aquí se guarda ni se envía. Solo contamos cuántos certificados se descargan. Las horas del certificado son las que tú informas; tu empresa confirma las horas en Benevity o en su propia plataforma.')}
            </p>
          </div>

          {/* preview */}
          <div>
            <p className="mb-3 text-sm font-semibold text-slate-600 dark:text-slate-300">{tr('Preview', 'Vista previa')}</p>
            <canvas ref={canvasRef} className="h-auto w-full rounded-xl bg-white shadow-xl ring-1 ring-slate-200 dark:ring-slate-800" role="img"
              aria-label={mode === 'me' ? tr('Preview of your volunteer certificate', 'Vista previa de tu certificado de voluntariado') : tr('Preview of the team certificate', 'Vista previa del certificado de equipo')} />
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{tr('Letter size, landscape. The PDF prints well and the image is ready for LinkedIn.', 'Tamaño carta, horizontal. El PDF se imprime bien y la imagen está lista para LinkedIn.')}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VolunteerCertificate;
