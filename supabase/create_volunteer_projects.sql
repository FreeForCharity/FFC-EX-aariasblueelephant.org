-- ============================================================================
-- Volunteer projects: live sign-up counts, spots needed, and a public
-- "thank you" wall of completed sessions. Safe to re-run.
--
-- The catalog itself (titles, steps, hours) is static in data/volunteer/.
-- These tables only hold what changes:
--   volunteer_slots        per opportunity: people needed, status override,
--                          next session date, short public note
--   volunteer_completions  sessions staff mark as done: team/name shown
--                          publicly, people, hours, date, a thank-you line
--   volunteer_signup_counts()  COUNTS ONLY of volunteer applications per
--                          opportunity (never names or emails)
--
-- Public can read slots and completions. Only staff (abe_is_staff() = an
-- @aariasblueelephant.org account) can write, from Dashboard → Volunteer
-- projects. Team names are typed by staff with the team's OK; individuals are
-- shown as first name + last initial.
-- ============================================================================

create table if not exists volunteer_slots (
  opp_id          text primary key check (opp_id ~ '^[A-Z][0-9]{2}$'),
  people_needed   int  check (people_needed is null or people_needed between 0 and 500),
  min_people      int  check (min_people is null or min_people between 1 and 500),
  status_override text check (status_override is null or status_override in ('open', 'full', 'closed', 'soon')),
  next_session    date,
  note            text check (note is null or length(note) <= 140),
  -- progress for repeatable projects, e.g. 6 of 14 "games reviewed", round 2
  goal_units      int  check (goal_units is null or goal_units between 1 and 10000),
  done_units      int  not null default 0 check (done_units >= 0),
  unit_label      text check (unit_label is null or length(unit_label) <= 40),
  unit_label_es   text check (unit_label_es is null or length(unit_label_es) <= 40),
  round           int  not null default 1 check (round between 1 and 999),
  hours_per_unit  numeric(6,2) check (hours_per_unit is null or hours_per_unit > 0),
  updated_at      timestamptz not null default now()
);

create table if not exists volunteer_completions (
  id            bigint generated always as identity primary key,
  opp_id        text not null check (opp_id ~ '^[A-Z][0-9]{2}$'),
  team_name     text not null check (length(trim(team_name)) between 1 and 60),
  people        int  not null default 1 check (people between 1 and 500),
  hours         numeric(7,1) not null check (hours > 0 and hours <= 5000),
  completed_on  date not null default current_date,
  thanks        text check (thanks is null or length(thanks) <= 160),
  -- 'joined' = a team signed up / started (thank-you for participating);
  -- 'completed' = finished a session (counts toward hours on the wall)
  kind          text not null default 'completed' check (kind in ('joined', 'completed')),
  -- optional company/team logo (https image URL), only with the company's OK
  logo_url      text check (logo_url is null or (logo_url ~ '^https://' and length(logo_url) <= 400)),
  -- the logo shows ONLY when staff tick this: written OK from the company's brand/comms team
  logo_ok       boolean not null default false,
  created_at    timestamptz not null default now()
);

alter table volunteer_slots enable row level security;
alter table volunteer_completions enable row level security;

drop policy if exists volunteer_slots_public_read on volunteer_slots;
create policy volunteer_slots_public_read on volunteer_slots for select to anon, authenticated using (true);
drop policy if exists volunteer_slots_staff_write on volunteer_slots;
create policy volunteer_slots_staff_write on volunteer_slots for all to authenticated
  using (abe_is_staff()) with check (abe_is_staff());

drop policy if exists volunteer_completions_public_read on volunteer_completions;
create policy volunteer_completions_public_read on volunteer_completions for select to anon, authenticated using (true);
drop policy if exists volunteer_completions_staff_write on volunteer_completions;
create policy volunteer_completions_staff_write on volunteer_completions for all to authenticated
  using (abe_is_staff()) with check (abe_is_staff());

revoke all on volunteer_slots, volunteer_completions from anon;
grant select on volunteer_slots, volunteer_completions to anon;
grant select, insert, update, delete on volunteer_slots, volunteer_completions to authenticated;

-- Counts of applications per opportunity. The sign-up form stores
-- interest = 'Opportunity G01: <title>'. Returns counts only.
create or replace function volunteer_signup_counts()
returns table (opp_id text, signups int)
language sql
security definer
set search_path = public
stable
as $$
  select substring(interest from '^Opportunity ([A-Z][0-9]{2}):') as opp_id,
         count(distinct lower(email))::int as signups
  from volunteer_applications
  where interest ~ '^Opportunity [A-Z][0-9]{2}:'
    and coalesce(status, 'Pending') not in ('Rejected', 'Declined', 'Withdrawn')
  group by 1
$$;

revoke all on function volunteer_signup_counts() from public;
grant execute on function volunteer_signup_counts() to anon, authenticated;


-- ----------------------------------------------------------------------------
-- Volunteer experiences: a short review a volunteer fills in after a session
-- (signed in with Google). It doubles as CONSENT: nothing is shown publicly
-- unless the volunteer ticked "show my name and quote" AND staff approved it.
-- Public can read only approved rows' display fields; the volunteer's account
-- id and private notes stay staff-only.
-- ----------------------------------------------------------------------------
create table if not exists volunteer_feedback (
  id             bigint generated always as identity primary key,
  user_id        uuid not null default auth.uid(),
  opp_id         text not null check (opp_id ~ '^[A-Z][0-9]{2}$'),
  display_name   text not null check (length(trim(display_name)) between 1 and 60),
  company        text check (company is null or length(company) <= 60),
  people         int  not null default 1 check (people between 1 and 500),
  hours          numeric(6,1) not null check (hours > 0 and hours <= 500),
  session_date   date not null default current_date,
  rating         int  check (rating is null or rating between 1 and 5),
  quote          text check (quote is null or length(quote) <= 280),
  improve        text check (improve is null or length(improve) <= 1000),  -- private, staff only
  consent_public boolean not null default false,   -- show display name + quote on the site
  consent_company boolean not null default false,  -- include the company/team name
  hours_own      boolean not null default false,   -- "these are my own hours"
  approved       boolean not null default false,   -- staff decision
  created_at     timestamptz not null default now()
);

alter table volunteer_feedback enable row level security;

drop policy if exists volunteer_feedback_insert_own on volunteer_feedback;
create policy volunteer_feedback_insert_own on volunteer_feedback for insert to authenticated
  with check (user_id = auth.uid() and approved = false and hours_own = true);
-- (re-created below once company_ok exists, so a volunteer can't approve their own company name)

drop policy if exists volunteer_feedback_read on volunteer_feedback;
create policy volunteer_feedback_read on volunteer_feedback for select to authenticated
  using (user_id = auth.uid() or abe_is_staff());

drop policy if exists volunteer_feedback_staff on volunteer_feedback;
create policy volunteer_feedback_staff on volunteer_feedback for update to authenticated
  using (abe_is_staff()) with check (abe_is_staff());
drop policy if exists volunteer_feedback_staff_delete on volunteer_feedback;
create policy volunteer_feedback_staff_delete on volunteer_feedback for delete to authenticated
  using (abe_is_staff());

revoke all on volunteer_feedback from anon;
grant select, insert, update, delete on volunteer_feedback to authenticated;

-- Public stories: ONLY approved rows the volunteer agreed to show, and only
-- the display fields (no account id, no private notes). Company name only if
-- they ticked that box.
-- (volunteer_stories() is defined at the end, after the v2 columns)

-- v2 (after adversarial review): proof of work for hour verification
alter table volunteer_feedback add column if not exists handed_in text check (handed_in is null or length(handed_in) <= 300);
-- a company name is shown only after STAFF confirm the company's written OK
-- (an employee ticking a box can't grant use of their employer's name)
alter table volunteer_feedback add column if not exists company_ok boolean not null default false;
-- one entry per person, project and day (stops duplicates and spam)
create unique index if not exists volunteer_feedback_one_per_day on volunteer_feedback (user_id, opp_id, session_date);
drop policy if exists volunteer_feedback_insert_own on volunteer_feedback;
create policy volunteer_feedback_insert_own on volunteer_feedback for insert to authenticated
  with check (user_id = auth.uid() and approved = false and hours_own = true and company_ok = false);

create or replace function volunteer_stories()
returns table (id bigint, opp_id text, display_name text, company text, people int, hours numeric, session_date date, rating int, quote text)
language sql
security definer
set search_path = public
stable
as $$
  select f.id, f.opp_id, f.display_name,
         case when f.consent_company and f.company_ok then f.company else null end,
         f.people, f.hours, f.session_date, f.rating, f.quote
  from volunteer_feedback f
  where f.approved and f.consent_public
  order by f.session_date desc, f.id desc
  limit 200
$$;
revoke all on function volunteer_stories() from public;
grant execute on function volunteer_stories() to anon, authenticated;

-- v3 (Dec 8 2026): the form takes hours in 15-minute steps (e.g. 1.25), so keep 2 decimals
alter table volunteer_feedback alter column hours type numeric(6,2);
alter table volunteer_completions alter column hours type numeric(7,2);

notify pgrst, 'reload schema';

select 'Volunteer projects ready' as result;
