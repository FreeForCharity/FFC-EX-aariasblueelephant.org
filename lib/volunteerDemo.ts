/* Sample data for the local ?demo=1 preview — clearly fake, never shipped
   (only imported from a dev-only branch in lib/volunteerLive.ts). */
import type { Slot, Completion, Story } from './volunteerLive';

/* Sample data for the local ?demo=1 preview — clearly fake, never shipped. */
export const DEMO = {
  slots: [
    { opp_id: 'G01', people_needed: 12, min_people: 4, status_override: null, next_session: '2027-01-05', note: 'Lunch sprint every first Tuesday, 12:00 PT', goal_units: 14, done_units: 6, unit_label: 'games reviewed', unit_label_es: 'juegos revisados', round: 1 },
  ] as Slot[],
  feed: [
    { id: 1, opp_id: 'G07', team_name: 'AariaSec', people: 4, hours: 4, completed_on: '2026-12-08', thanks: '3 games now read naturally in Spanish', kind: 'completed', logo_url: '/volunteer-kit/logos/aariasec.png', logo_ok: true },
  ] as Completion[],
  signups: { G01: 5 } as Record<string, number>,
  stories: [
    { id: 1, opp_id: 'G07', display_name: 'AariaSec team', company: 'AariaSec', people: 4, hours: 4, session_date: '2026-12-08', rating: 5, quote: 'A great lunch hour. We fixed the Spanish in three games and can\u2019t wait to do the next one.' },
  ] as Story[],
};

