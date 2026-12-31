import React, { useMemo, useRef, useState } from 'react';
import { Linkedin, Copy, Download, Check, Award } from 'lucide-react';
import { Link } from 'react-router-dom';
import { tr, isEs } from '../lib/lang';
import { BADGES, type Opportunity } from '../data/volunteer';

/**
 * Share kit for volunteers: a pre-written LinkedIn post (copy, or open LinkedIn
 * with it filled in) and a downloadable "I volunteered" image (1200×627, the
 * LinkedIn link-image size). Name and team are optional and never stored.
 */

const SITE = 'https://aariasblueelephant.org';
const GRAD: Record<string, [string, string]> = {
  games: ['#8b5cf6', '#d946ef'], sports: ['#f97316', '#fbbf24'], training: ['#10b981', '#2dd4bf'], events: ['#ec4899', '#fb7185'],
  outings: ['#84cc16', '#22c55e'], fundraising: ['#f59e0b', '#facc15'], admin: ['#0ea5e9', '#22d3ee'], comms: ['#6366f1', '#3b82f6'],
  family: ['#a855f7', '#8b5cf6'], hands: ['#14b8a6', '#06b6d4'],
};

const VolunteerShareKit: React.FC<{ o: Opportunity; hours?: number }> = ({ o, hours }) => {
  const [name, setName] = useState('');
  const [team, setTeam] = useState('');
  const [copied, setCopied] = useState(false);
  const [badge, setBadge] = useState(BADGES[0].key);
  const B = BADGES.find(x => x.key === badge) || BADGES[0];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const h = hours ?? o.hours;
  const url = `${SITE}/volunteer/opportunities/${o.id}`;

  const text = useMemo(() => {
    const who = team.trim() ? `Our team at ${team.trim()}` : 'I';
    const time = h === 1 ? tr('an hour', 'una hora') : tr(`${h} hours`, `${h} horas`);
    return tr(
      `${who} just spent ${time} volunteering with Aaria's Blue Elephant 💙, a volunteer-run nonprofit building free, inclusive programs for neurodivergent kids and their families.\n\nOur project: ${o.emoji} ${o.title[0]}\n\nThey have ready-made projects you can do on a lunch break, most of them remote. Every one is a complete plan. Have an hour? 👉 ${url}\n\n#Volunteering #Inclusion #Autism #Neurodiversity #GiveBack`,
      `${team.trim() ? `Nuestro equipo de ${team.trim()} acaba de pasar ${time} como voluntarios` : `Acabo de pasar ${time} como voluntario/a`} con Aaria's Blue Elephant 💙, una organización sin fines de lucro dirigida por voluntarios que crea programas gratuitos e inclusivos para niños neurodivergentes y sus familias.\n\nNuestro proyecto: ${o.emoji} ${o.title[1]}\n\nTienen proyectos listos para hacer en la hora del almuerzo, la mayoría a distancia. Cada uno es un plan completo. ¿Tienes una hora? 👉 ${url}\n\n#Voluntariado #Inclusión #Autismo #Neurodiversidad`
    );
  }, [team, h, o, url]);

  const copy = () => navigator.clipboard?.writeText(text).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 2000); }).catch(() => {});
  const linkedin = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(text)}`;

  const download = async () => {
    const c = canvasRef.current; if (!c) return;
    const logo = await new Promise<HTMLImageElement | null>(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = '/abe-logo-badge.png'; });
    const W = 1200, H = 627; c.width = W; c.height = H;
    const g = c.getContext('2d'); if (!g) return;
    const [a, b] = GRAD[o.track] || ['#0C4A6E', '#00AEEF'];
    const grad = g.createLinearGradient(0, 0, W, H); grad.addColorStop(0, '#0C4A6E'); grad.addColorStop(0.55, a); grad.addColorStop(1, b);
    g.fillStyle = grad; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,0.10)';
    for (let x = 12; x < W; x += 26) for (let y = 12; y < H; y += 26) { g.beginPath(); g.arc(x, y, 1.6, 0, Math.PI * 2); g.fill(); }
    g.globalAlpha = 0.18; g.font = '360px system-ui, Apple Color Emoji, Segoe UI Emoji'; g.fillText(o.emoji, W - 400, H + 30); g.globalAlpha = 1;
    if (logo) { const s = 210; g.save(); g.shadowColor = 'rgba(0,0,0,0.25)'; g.shadowBlur = 24; g.drawImage(logo, W - s - 60, 50, s, s * (logo.height / logo.width)); g.restore(); }
    g.fillStyle = '#F5C542'; g.font = '800 30px system-ui, -apple-system, Segoe UI, sans-serif';
    g.fillText(isEs() ? B.kicker[1] : B.kicker[0], 70, 110);
    g.fillStyle = '#fff'; g.font = `900 ${B.key === 'inclusive' ? 64 : 72}px system-ui, -apple-system, Segoe UI, sans-serif`;
    g.fillText(`${isEs() ? B.line[1] : B.line[0]} 💙`, 70, 195);
    // wrap the project title
    g.font = '800 44px system-ui, -apple-system, Segoe UI, sans-serif';
    const words = `${o.emoji} ${isEs() ? o.title[1] : o.title[0]}`.split(' ');
    let line = '', y = 290;
    for (const w of words) { const test = line ? line + ' ' + w : w; if (g.measureText(test).width > 760 && line) { g.fillText(line, 70, y); line = w; y += 56; } else line = test; }
    g.fillText(line, 70, y);
    g.font = '600 30px system-ui, -apple-system, Segoe UI, sans-serif'; g.fillStyle = 'rgba(255,255,255,0.92)';
    const who = [name.trim(), team.trim()].filter(Boolean).join(' · ');
    const date = new Date().toLocaleDateString(isEs() ? 'es-US' : 'en-US', { month: 'long', year: 'numeric' });
    g.fillText([who, `${h} ${isEs() ? (h === 1 ? 'hora' : 'horas') : (h === 1 ? 'hour' : 'hours')}`, date].filter(Boolean).join('  ·  '), 70, H - 120);
    g.fillStyle = '#F5C542'; g.font = '800 30px system-ui, -apple-system, Segoe UI, sans-serif';
    g.fillText(B.key === 'inclusive' ? "with Aaria's Blue Elephant · aariasblueelephant.org/opportunities" : 'aariasblueelephant.org/opportunities', 70, H - 66);
    const link = document.createElement('a'); link.download = `abe-volunteer-${o.id}.png`; link.href = c.toDataURL('image/png'); link.click();
  };

  const field = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-slate-600 dark:bg-slate-800 dark:text-white';

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-5 sm:p-6">
      <h2 className="flex items-center gap-2 text-lg font-black text-slate-900 dark:text-white"><Linkedin className="h-5 w-5 text-[#0A66C2]" /> {tr('Share that you volunteered', 'Comparte que fuiste voluntario')}</h2>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{tr('A ready-made post and image for LinkedIn. Sharing is the easiest way to bring your colleagues next time.', 'Un mensaje y una imagen listos para LinkedIn. Compartir es la forma más fácil de traer a tus colegas la próxima vez.')}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-xs font-bold text-slate-600 dark:text-slate-300">{tr('Your name (optional, for the image)', 'Tu nombre (opcional, para la imagen)')}<input value={name} onChange={e => setName(e.target.value)} maxLength={40} className={field + ' mt-1'} /></label>
        <label className="text-xs font-bold text-slate-600 dark:text-slate-300">{tr('Team or company (optional)', 'Equipo o empresa (opcional)')}<input value={team} onChange={e => setTeam(e.target.value)} maxLength={40} className={field + ' mt-1'} /></label>
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label={tr('Badge', 'Insignia')}>
        {BADGES.map(x => (
          <button key={x.key} type="button" role="radio" aria-checked={badge === x.key} onClick={() => setBadge(x.key)}
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs transition ${badge === x.key ? 'border-sky-500 bg-sky-50 dark:bg-sky-500/10' : 'border-slate-300 dark:border-slate-700'}`}>
            <img src="/abe-logo-badge.png" alt="" className="h-7 w-7 rounded-full bg-white" />
            <span><span className="block font-bold uppercase tracking-wide text-[10px] text-slate-500">{tr(x.kicker[0], x.kicker[1])}</span><span className="block font-semibold text-slate-900 dark:text-white">{tr(x.line[0], x.line[1])}</span></span>
          </button>
        ))}
      </div>
      <textarea readOnly value={text} rows={7} className={field + ' mt-3 font-[inherit] text-xs leading-relaxed'} aria-label={tr('Post text', 'Texto del mensaje')} />
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 dark:bg-white px-4 py-2 text-sm font-bold text-white dark:text-slate-900">{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? tr('Copied', 'Copiado') : tr('Copy post', 'Copiar mensaje')}</button>
        <a href={linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#0A66C2] px-4 py-2 text-sm font-bold text-white hover:bg-[#004182]"><Linkedin className="h-4 w-4" /> {tr('Post on LinkedIn', 'Publicar en LinkedIn')}</a>
        <button type="button" onClick={download} className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 dark:border-slate-600 px-4 py-2 text-sm font-bold text-slate-800 dark:text-slate-100 hover:border-sky-400"><Download className="h-4 w-4" /> {tr('Download image', 'Descargar imagen')}</button>
        <Link to={`/volunteer/certificate?opp=${o.id}`} state={{ name, team, hours: h }} className="inline-flex items-center gap-1.5 rounded-full bg-[#F5C542] px-4 py-2 text-sm font-bold text-[#0C4A6E] hover:bg-amber-300"><Award className="h-4 w-4" /> {tr('Get your certificate', 'Obtén tu certificado')}</Link>
      </div>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{tr('Tip: attach the image to your post. Please don’t share photos of children.', 'Consejo: adjunta la imagen a tu publicación. Por favor no compartas fotos de niños.')}</p>
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
    </div>
  );
};

export default VolunteerShareKit;
