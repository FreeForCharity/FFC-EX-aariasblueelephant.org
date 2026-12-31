/**
 * Volunteer opportunity catalog — shared types.
 *
 * Every opportunity is a self-contained mini project plan: a volunteer (or a
 * corporate team) can pick one, read it, and finish it without hand-holding.
 * Every user-facing string is an L tuple: [English, Español] (CLAUDE.md:
 * the whole site is bilingual — never add an English-only string).
 *
 * Rules every opportunity must respect (enforced by review, see CONTRIBUTING.md):
 *  - Volunteers never get family, donor or registration data, the Dashboard,
 *    the database or any keys.
 *  - No real children's photos or names; no AI-generated images of children.
 *  - Anything a child will read or hear is reviewed by ABE (kidFacing: true).
 *  - 1-hour sprints are browser-only: no Git, no installs.
 */
export type L = [string, string]; // [English, Español]

/** sprint = 1 hour (15 min welcome + 45 min work); half = 4 h; full = 8 h day;
 *  ongoing = a few hours a month; series = several sessions toward one result. */
export type Format = 'sprint' | 'half' | 'full' | 'ongoing';

export type Track = 'sports' | 'training' | 'events' | 'outings' | 'games' | 'fundraising' | 'admin' | 'comms' | 'family' | 'hands';

/** corporate = employees (incl. teams); student = high-school (later, with a
 *  guardian's consent); family = a parent and their teen doing separate tasks
 *  side by side; adopt = good for a team that adopts a program. */
export type Audience = 'corporate' | 'student' | 'family' | 'adopt';

/** remote = from anywhere (incl. at home or your office); inperson = at an ABE practice, event or trip (adults, background check). */
export type Where = 'remote' | 'inperson';

/** open = ready now (template + reviewer in place); soon = listed so people can
 *  plan, opens when its prerequisite is done; core = ABE's core team does it. */
export type Status = 'open' | 'soon' | 'core';

export interface Step {
  /** minutes for this step (the 15-minute welcome is NOT listed as a step) */
  min: number;
  text: L;
}

export interface Opportunity {
  /** stable id used in URLs: e.g. 'S01' → /volunteer/opportunities/S01 */
  id: string;
  track: Track;
  emoji: string;
  title: L;
  /** one line for the catalog card */
  summary: L;
  format: Format;
  /** total hours including the 15-minute welcome (sprint = 1, half = 4, full = 8) */
  hours: number;
  /** e.g. ['1–12', '1–12'] or ['2–4', '2–4'] */
  team: L;
  skills: L[];
  /** true when no special skills are needed */
  noSkills?: boolean;
  where: Where;
  audience: Audience[];
  status: Status;
  /** true if a child will read/hear the output → ABE reviews it before use */
  kidFacing?: boolean;
  /** Basketball / Track & field / Soccer / Softball — groups sport tasks */
  bundle?: L;
  /** WHY it matters, 1–2 sentences, plain language */
  why: L;
  /** WHAT exactly you'll make, concrete enough to start without asking */
  build: L;
  /** things to read or copy; url may be a repo path or a public https link */
  reference: { label: L; url?: string }[];
  /** what ABE hands you when you sign up */
  provided: L[];
  /** numbered to-do with minutes (work time only) */
  steps: Step[];
  /** the exact thing you hand back, where and in what format */
  deliverable: L;
  /** checkable definition of done */
  done: L[];
  /** what you need before starting (empty = nothing) */
  prereq?: L[];
  /** an in-person shift on one day (event or trip): hours are per day, not per month */
  oneDay?: boolean;
  /** suggested follow-on opportunity ids */
  next?: string[];
}
