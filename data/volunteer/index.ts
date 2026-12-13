/**
 * Volunteer opportunity catalog — everything in one list.
 * Pages: /volunteer/opportunities (catalog) and /volunteer/opportunities/:id.
 */
import type { Opportunity } from './types';
import { SPORTS } from './sports';
import { GAMES } from './games';
import { FUNDRAISING } from './fundraising';
import { ADMIN } from './admin';
import { COMMS } from './comms';
import { FAMILY } from './family';
import { HANDS } from './hands';
import { TRAINING } from './training';
import { OUTINGS } from './outings';
import { EVENTS_OPPS } from './events';
import { LAB_OPPS } from './lab';
import { APP_OPPS } from './app';
import { GRANT_OPPS } from './grants';
import { LUNCH_OPPS } from './lunch';

export * from './types';
export * from './program';

import { TEMPLATES, FORMATS } from './program';
import type { L } from './types';

const ALL: Opportunity[] = [
  ...GAMES, ...LAB_OPPS, ...APP_OPPS, ...SPORTS, ...TRAINING, ...EVENTS_OPPS, ...OUTINGS, ...FUNDRAISING, ...GRANT_OPPS, ...ADMIN, ...COMMS, ...LUNCH_OPPS, ...FAMILY, ...HANDS,
];

/** Remote projects that need no downloadable template to start today. */
const NO_TEMPLATE_NEEDED = new Set(['G09', 'G11', 'S12', 'H02', 'C08', 'C09', 'C10', 'F13', 'F14', 'A10', 'G30']);

/** "Open" must be honest: a project is open only if someone can actually start it today:
 *  it has a template in public/volunteer-kit, OR it's an in-person / expert role ABE
 *  coordinates directly, OR it needs no template. Everything else shows as "Coming soon"
 *  until its template exists (add it to TEMPLATES and it opens automatically). */
/** Can someone start this on their own right now, with no account? (template on the page, or none needed) */
export const isSelfServe = (o: Opportunity) => o.status === 'open' && o.where === 'remote' && (!!TEMPLATES[o.id] || NO_TEMPLATE_NEEDED.has(o.id));

export const isReady = (o: Opportunity) =>
  !!TEMPLATES[o.id] || o.where === 'inperson' || o.track === 'family' || NO_TEMPLATE_NEEDED.has(o.id);

export const OPPORTUNITIES: Opportunity[] = ALL.map(o => (o.status === 'open' && !isReady(o) ? { ...o, status: 'soon' } : o));

/** Shown first: open, no skills needed, short. */
export const START_HERE = ['G01', 'S11', 'S01', 'H02'];

/** The Game Testing Lab: fun 1-hour missions, shown as their own section. */
export const LAB_IDS = ['G01', 'G16', 'G17', 'G18', 'G19', 'G20', 'G21', 'G22', 'G23', 'G06', 'G07', 'S11'];

/** The 8 projects shown when a visitor picks Remote or In person in the hero. */
export const HERO_PICKS: Record<'remote' | 'inperson', string[]> = {
  remote: ['G01', 'G16', 'F13', 'C08', 'A10', 'S01', 'F01', 'H02'],
  inperson: ['T07', 'T09', 'E03', 'E06', 'E09', 'E12', 'E15', 'E16'],
};

/** Per area, the 3 best places to start (shown before "See all"). */
export const AREA_PICKS: Record<string, string[]> = {
  games: ['G04', 'G02', 'G13'],
  sports: ['S01', 'S06', 'S08'],
  training: ['T02', 'T01', 'T07'],
  events: ['E02', 'E01', 'E16'],
  outings: ['O06', 'O01', 'O03'],
  fundraising: ['F13', 'F01', 'F14'],
  admin: ['A10', 'A01', 'A03'],
  comms: ['C08', 'C09', 'C10'],
  family: ['P01', 'P02', 'P04'],
  hands: ['H02', 'H01', 'H03'],
};

/** How long, for cards and project pages: "1 h · Lunch sprint", "4 h/month", or "About 4 h on the day". */
export const hoursLabel = (o: Opportunity, withFormat = true): L =>
  o.oneDay ? [`About ${o.hours} h on the day`, `Unas ${o.hours} h el día`]
  : o.format === 'ongoing' ? [`${o.hours} h/month`, `${o.hours} h/mes`]
  : withFormat ? [`${o.hours} h · ${FORMATS.find(f => f.key === o.format)!.label[0]}`, `${o.hours} h · ${FORMATS.find(f => f.key === o.format)!.label[1]}`]
  : [`${o.hours} h`, `${o.hours} h`];

/** Hours of actual work (the steps), for someone volunteering on their own. */
export const workHours = (o: Opportunity) => Math.max(0.25, Math.round((o.steps.reduce((n, s) => n + s.min, 0) / 60) * 4) / 4);

export const byId = (id: string) => OPPORTUNITIES.find(o => o.id.toLowerCase() === id.toLowerCase());
