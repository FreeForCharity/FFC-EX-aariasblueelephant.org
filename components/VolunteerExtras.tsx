import React from 'react';
import { Check } from 'lucide-react';
import { tr } from '../lib/lang';
import { BASICS, HOURS_COUNT, UNFINISHED, type L, type Opportunity } from '../data/volunteer';

/**
 * Shared bodies for the project page and the drawer (each wraps them in its own
 * Section / Block): skills needed, what counts as hours, and what to do with
 * unfinished work. All copy lives in data/volunteer/program.ts (EN/ES).
 */
const t = (l: L) => tr(l[0], l[1]);

const chip = 'inline-flex items-center rounded-full bg-sky-50 px-3 py-1 text-sm font-semibold text-sky-800 ring-1 ring-inset ring-sky-200 dark:bg-sky-500/15 dark:text-sky-200 dark:ring-sky-500/30';

export const SkillsBody: React.FC<{ o: Opportunity }> = ({ o }) => {
  // skip a basic the project's own prereqs already cover (e.g. "18+", "background check")
  const own = (o.prereq ?? []).map(x => x[0].toLowerCase()).join(' ');
  const covered = (l: L) => (/18/.test(l[0]) && /18/.test(own)) || (/background/i.test(l[0]) && /background/.test(own));
  const also = [...BASICS[o.where].filter(l => !covered(l)), ...(o.prereq ?? [])];
  return (
    <div className="space-y-3 text-sm">
      {o.noSkills && (
        <p className="font-semibold text-emerald-700 dark:text-emerald-300">
          {tr('No experience needed. We explain everything.', 'No se necesita experiencia. Te explicamos todo.')}
        </p>
      )}
      <div>
        <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
          {o.noSkills ? tr('Helpful', 'Útil') : tr('Skills you’ll use', 'Habilidades que usarás')}
        </p>
        <ul className="flex flex-wrap gap-2">{o.skills.map((s, i) => <li key={i} className={chip}>{t(s)}</li>)}</ul>
      </div>
      <div>
        <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">{tr('You’ll also need', 'También necesitarás')}</p>
        <ul className="space-y-1">{also.map((s, i) => <li key={i} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" aria-hidden="true" />{t(s)}</li>)}</ul>
      </div>
    </div>
  );
};

export const HoursCountBody: React.FC = () => (
  <div className="space-y-3 text-sm">
    <p>{t(HOURS_COUNT.intro)}</p>
    <ul className="space-y-1">{HOURS_COUNT.counts.map((s, i) => <li key={i} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />{t(s)}</li>)}</ul>
    <ul className="space-y-1 text-xs text-slate-500 dark:text-slate-400">{HOURS_COUNT.tips.map((s, i) => <li key={i}>• {t(s)}</li>)}</ul>
  </div>
);

export const UnfinishedBody: React.FC = () => (
  <div className="space-y-3 text-sm">
    <p>{t(UNFINISHED.intro)}</p>
    <ol className="space-y-1.5">{UNFINISHED.points.map((s, i) => <li key={i} className="flex gap-2"><span className="w-4 shrink-0 font-bold text-sky-700 dark:text-sky-400">{i + 1}.</span><span>{t(s)}</span></li>)}</ol>
  </div>
);
