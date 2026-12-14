import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import { isSelfServe, type Opportunity } from '../data/volunteer';

/**
 * Live volunteer data for the public catalog (see supabase/create_volunteer_projects.sql):
 * spots needed / status overrides, progress on repeatable projects ("6 of 14
 * games reviewed, round 2"), the thank-you feed (teams that joined or
 * completed a session) and sign-up COUNTS per opportunity. Everything here is
 * public by design: no applicant names or emails, only what staff typed.
 * If the tables aren't there yet, this quietly returns empty data.
 *
 * Local preview only: add ?demo=1 to the URL on the dev server to see sample
 * data (never in a production build).
 */

export interface Slot {
  opp_id: string;
  people_needed: number | null;
  /** minimum people for a session to go ahead */
  min_people?: number | null;
  status_override: 'open' | 'full' | 'closed' | 'soon' | null;
  next_session: string | null;
  note: string | null;
  goal_units?: number | null;
  done_units?: number | null;
  unit_label?: string | null;
  unit_label_es?: string | null;
  round?: number | null;
  /** volunteer hours one unit takes (e.g. 1 per game review, 0.4 per kit); defaults to the opportunity's hours */
  hours_per_unit?: number | null;
}
export interface Completion {
  id: number; opp_id: string; team_name: string; people: number; hours: number;
  completed_on: string; thanks: string | null; kind: 'joined' | 'completed';
  /** optional company/team logo (https), shown in the thank-you strip */
  logo_url?: string | null;
  /** true only when the company gave written OK to show its logo */
  logo_ok?: boolean;
}

/** An approved volunteer story (public fields only). */
export interface Story { id: number; opp_id: string; display_name: string; company: string | null; people: number; hours: number; session_date: string; rating: number | null; quote: string | null }

export interface VolunteerLive {
  ready: boolean;
  demo: boolean;
  slots: Record<string, Slot>;
  /** newest first; includes 'joined' and 'completed' */
  feed: Completion[];
  /** only kind = 'completed' (what counts toward hours) */
  completions: Completion[];
  signups: Record<string, number>;
  stories: Story[];
  totals: { hours: number; sessions: number; people: number; teams: number };
  reload: () => void;
}

const isDemo = () => {
  try { return new URLSearchParams(window.location.search).has('demo'); } catch { return false; }
};

const EMPTY = { hours: 0, sessions: 0, people: 0, teams: 0 };

const summarize = (slotsArr: Slot[], feed: Completion[], signups: Record<string, number>, demo: boolean, stories: Story[] = []) => {
  const slots: Record<string, Slot> = {};
  for (const r of slotsArr) slots[r.opp_id] = r;
  const completions = feed.filter(c => c.kind !== 'joined');
  const totals = {
    hours: Math.round(completions.reduce((a, x) => a + x.hours, 0)),
    sessions: completions.length,
    people: completions.reduce((a, x) => a + x.people, 0),
    teams: new Set(feed.map(x => x.team_name.trim().toLowerCase())).size,
  };
  return { ready: true, demo, slots, feed, completions, signups, stories, totals };
};

export function useVolunteerLive(): VolunteerLive {
  const [state, setState] = useState<Omit<VolunteerLive, 'reload'>>({ ready: false, demo: false, slots: {}, feed: [], completions: [], signups: {}, stories: [], totals: EMPTY });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    // local preview only: in a production build import.meta.env.DEV is false, so this branch
    // and the sample data module are removed from the bundle entirely
    if ((import.meta as any).env.DEV && isDemo()) {
      import('./volunteerDemo').then(({ DEMO }) => { if (alive) setState(summarize(DEMO.slots, DEMO.feed, DEMO.signups, true, DEMO.stories)); });
      return () => { alive = false; };
    }
    (async () => {
      const [s, c, n, st] = await Promise.all([
        supabase.from('volunteer_slots').select('*'),
        supabase.from('volunteer_completions').select('id, opp_id, team_name, people, hours, completed_on, thanks, kind, logo_url, logo_ok').order('completed_on', { ascending: false }).order('id', { ascending: false }).limit(500),
        supabase.rpc('volunteer_signup_counts'),
        supabase.rpc('volunteer_stories'),
      ]);
      if (!alive) return;
      const feed = ((c.error ? [] : c.data) || []).map((r: any) => ({ ...r, hours: Number(r.hours) || 0, kind: r.kind === 'joined' ? 'joined' : 'completed' })) as Completion[];
      const signups: Record<string, number> = {};
      for (const r of ((n.error ? [] : n.data) || []) as { opp_id: string; signups: number }[]) if (r.opp_id) signups[r.opp_id] = r.signups;
      const stories = ((st.error ? [] : st.data) || []).map((r: any) => ({ ...r, hours: Number(r.hours) || 0 })) as Story[];
      setState(summarize(((s.error ? [] : s.data) || []) as Slot[], feed, signups, false, stories));
    })();
    return () => { alive = false; };
  }, [tick]);

  return { ...state, reload: () => setTick(t => t + 1) };
}

/** Effective status after a staff override. */
export const liveStatus = (base: 'open' | 'soon' | 'core', slot?: Slot): 'open' | 'soon' | 'core' | 'full' | 'closed' =>
  slot?.status_override ?? base;

/** Can someone start this right now, with no sign-in? Open (after staff overrides), self-serve, and no spot limit. */
export const canStartNow = (o: Opportunity, slot?: Slot) =>
  liveStatus(o.status, slot) === 'open' && isSelfServe(o) && !slot?.people_needed && !slot?.min_people;
