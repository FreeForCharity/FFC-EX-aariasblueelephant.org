import React, { useCallback, useEffect, useState } from 'react';
import { Star, Plus, Trash2, ExternalLink } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { tr, isEs } from '../lib/lang';

/**
 * Dashboard → GivingTuesday Stars (board only).
 *
 * Donors who ASKED to be thanked publicly (they email us after giving, or tick
 * "share my name"). Each name added here shows up within a few minutes in the
 * scrolling Stars ribbon on /givingtuesday. Rows live in public.gt_stars:
 * the public can read the name only; only @aariasblueelephant.org accounts can
 * add or remove. Use first name + last initial ("Priya S."), never amounts.
 * The same ribbon also carries short impact news ("🎽 1 athlete jersey funded!"),
 * kind = 'news'; only post what really happened.
 */

interface StarRow { id: number; name: string; kind: 'star' | 'news'; created_at: string }

const field = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500 dark:border-slate-600 dark:bg-slate-800 dark:text-white';

/** "priya sharma" -> "Priya S." ; leaves names that already look short alone */
const tidy = (raw: string) => {
  const parts = raw.trim().replace(/\s+/g, ' ').split(' ').filter(Boolean);
  if (parts.length === 0) return '';
  const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
  if (parts.length === 1) return cap(parts[0]);
  const last = parts[parts.length - 1];
  return `${cap(parts[0])} ${last.length <= 2 ? cap(last.replace('.', '')) + '.' : cap(last.charAt(0)) + '.'}`;
};

const GivingTuesdayStars: React.FC = () => {
  const es = isEs();
  const [rows, setRows] = useState<StarRow[] | null>(null);
  const [loadError, setLoadError] = useState('');
  const [name, setName] = useState('');
  const [kind, setKind] = useState<'star' | 'news'>('star');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('gt_stars').select('id, name, kind, created_at').order('created_at', { ascending: false });
    if (error) { setLoadError(error.message); setRows([]); return; }
    setLoadError('');
    setRows((data || []) as StarRow[]);
  }, []);
  useEffect(() => { load(); }, [load]);

  const preview = kind === 'star' ? tidy(name) : name.trim().replace(/\s+/g, ' ');

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!preview || preview.length > (kind === 'star' ? 40 : 90)) {
      setMsg({ ok: false, text: kind === 'star'
        ? tr('Type a first name (and last name or initial).', 'Escribe un nombre (y apellido o inicial).')
        : tr('Type a short news line (up to 90 characters).', 'Escribe una noticia corta (hasta 90 caracteres).') });
      return;
    }
    setBusy(true); setMsg(null);
    const { error } = await supabase.from('gt_stars').insert({ name: preview, kind });
    setBusy(false);
    if (error) { setMsg({ ok: false, text: error.message }); return; }
    setMsg({ ok: true, text: tr(`${kind === 'star' ? '⭐ ' : ''}${preview} added. It’ll appear in the ribbon within a few minutes.`, `${kind === 'star' ? '⭐ ' : ''}${preview} agregado. Aparecerá en la cinta en unos minutos.`) });
    setName('');
    load();
  };

  const remove = async (r: StarRow) => {
    if (!window.confirm(tr(`Remove ${r.name} from the GivingTuesday Stars ribbon?`, `¿Quitar a ${r.name} de la cinta de Estrellas de GivingTuesday?`))) return;
    const { error } = await supabase.from('gt_stars').delete().eq('id', r.id);
    if (error) { setMsg({ ok: false, text: error.message }); return; }
    setMsg({ ok: true, text: tr(`${r.name} removed.`, `${r.name} eliminado.`) });
    load();
  };

  const when = (iso: string) => new Date(iso).toLocaleString(es ? 'es-US' : 'en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="flex items-center gap-2 text-2xl font-bold text-slate-900 dark:text-white">
          <Star className="h-6 w-6 fill-amber-400 text-amber-500" /> {tr('GivingTuesday Stars', 'Estrellas de GivingTuesday')}
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
          {tr(
            'Donors who asked to be thanked publicly, plus short impact news. Anything added here appears in the scrolling ribbon at the top of the GivingTuesday page within a few minutes. Only add people who asked, never amounts, and only news that really happened.',
            'Donantes que pidieron que les agradezcamos públicamente, y noticias cortas de impacto. Lo que agregues aquí aparece en la cinta de la parte superior de la página de GivingTuesday en unos minutos. Agrega solo a quienes lo pidieron, nunca montos, y solo noticias reales.'
          )}
        </p>
        <a href="/givingtuesday/" target="_blank" rel="noopener" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-sky-700 hover:underline dark:text-sky-400">
          {tr('Open the GivingTuesday page', 'Abrir la página de GivingTuesday')} <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      <form onSubmit={add} className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 dark:border-amber-900/50 dark:bg-brand-card">
        <div className="mb-3 inline-flex rounded-lg border border-amber-300 bg-white p-0.5 text-sm font-semibold dark:border-amber-800 dark:bg-slate-800" role="group">
          {(['star', 'news'] as const).map(k => (
            <button key={k} type="button" onClick={() => setKind(k)} aria-pressed={kind === k}
              className={`rounded-md px-3 py-1.5 ${kind === k ? 'bg-amber-400 text-slate-900' : 'text-slate-600 dark:text-slate-300'}`}>
              {k === 'star' ? tr('⭐ Star (donor name)', '⭐ Estrella (nombre)') : tr('📣 News line', '📣 Noticia')}
            </button>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">{kind === 'star' ? tr('Name', 'Nombre') : tr('News line', 'Noticia')}</span>
            <input value={name} onChange={e => setName(e.target.value)} maxLength={kind === 'star' ? 60 : 90} className={field}
              placeholder={kind === 'star' ? tr('e.g. Priya Sharma', 'p. ej., Priya Sharma') : tr('e.g. 🎽 1 athlete jersey funded — thank you!', 'p. ej., 🎽 ¡1 camiseta de atleta cubierta, gracias!')}
              aria-label={kind === 'star' ? tr('Donor name', 'Nombre del donante') : tr('News line', 'Noticia')} />
          </label>
          <button type="submit" disabled={busy || !preview}
            className="flex items-center justify-center gap-1.5 self-end rounded-lg bg-amber-500 px-4 py-2 text-sm font-bold text-slate-900 hover:bg-amber-400 disabled:opacity-60">
            <Plus className="h-4 w-4" /> {busy ? tr('Adding…', 'Agregando…') : kind === 'star' ? tr('Add Star', 'Agregar Estrella') : tr('Post news', 'Publicar noticia')}
          </button>
        </div>
        {preview && (
          <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
            {tr('Will show as', 'Se mostrará como')}: <b>{kind === 'star' ? '⭐ ' : ''}{preview}</b>
          </p>
        )}
        {msg && (
          <p role="status" className={`mt-3 text-sm font-medium ${msg.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>{msg.text}</p>
        )}
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-brand-card">
        <div className="border-b border-slate-200 p-4 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200">
          {rows === null ? tr('Loading…', 'Cargando…') : tr(`${rows.filter(r => r.kind === 'star').length} Stars · ${rows.filter(r => r.kind === 'news').length} news lines on the page`, `${rows.filter(r => r.kind === 'star').length} Estrellas · ${rows.filter(r => r.kind === 'news').length} noticias en la página`)}
        </div>
        {loadError ? (
          <p className="p-4 text-sm text-rose-700 dark:text-rose-400">{tr('Couldn’t load the list: ', 'No se pudo cargar la lista: ')}{loadError}</p>
        ) : rows && rows.length === 0 ? (
          <p className="p-4 text-sm italic text-slate-500">{tr('No Stars yet. The page says “Be our first GivingTuesday Star!”', 'Aún no hay Estrellas. La página dice “¡Sé nuestra primera Estrella de GivingTuesday!”')}</p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {(rows || []).map(r => (
              <li key={r.id} className="flex items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{r.kind === 'news' ? '📣 ' : '⭐ '}{r.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{tr('Added', 'Agregado')} {when(r.created_at)}</p>
                </div>
                <button onClick={() => remove(r)} title={tr('Remove', 'Quitar')} aria-label={tr(`Remove ${r.name}`, `Quitar a ${r.name}`)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/20">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default GivingTuesdayStars;
