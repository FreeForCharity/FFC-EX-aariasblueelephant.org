-- ============================================================================
-- GivingTuesday Stars: first names (e.g. "Priya S.") of donors who ASKED to be
-- thanked publicly. Shown in a scrolling ribbon on /givingtuesday. Safe to re-run.
--
-- Public can read names only (no emails, no amounts, no who-added-it).
-- Only staff (abe_is_staff() = an @aariasblueelephant.org account) can add or
-- remove a name, from Dashboard → GivingTuesday Stars. Names are typed in by
-- staff after the donor opts in, so nothing appears without a person checking it.
-- ============================================================================

create table if not exists gt_stars (
  id          bigint generated always as identity primary key,
  name        text not null check (length(trim(name)) between 1 and 40),
  created_at  timestamptz not null default now()
);

alter table gt_stars enable row level security;

drop policy if exists gt_stars_public_read on gt_stars;
create policy gt_stars_public_read on gt_stars for select to anon, authenticated using (true);

drop policy if exists gt_stars_staff_write on gt_stars;
create policy gt_stars_staff_write on gt_stars for all to authenticated
  using (abe_is_staff()) with check (abe_is_staff());

revoke all on gt_stars from anon;
grant select (name, created_at) on gt_stars to anon;
grant select, insert, delete on gt_stars to authenticated;

select 'GivingTuesday Stars ready' as result;

-- v2 (Nov 29, 2026): the ribbon also carries short impact news typed by staff
-- (e.g. "🎽 1 athlete jersey funded — thank you!"). kind = 'star' | 'news'.
alter table gt_stars add column if not exists kind text not null default 'star';
alter table gt_stars drop constraint if exists gt_stars_kind_check;
alter table gt_stars add constraint gt_stars_kind_check check (kind in ('star', 'news'));
alter table gt_stars drop constraint if exists gt_stars_name_check;
alter table gt_stars add constraint gt_stars_name_check check (length(trim(name)) between 1 and 90);
grant select (name, kind, created_at) on gt_stars to anon;
notify pgrst, 'reload schema';
