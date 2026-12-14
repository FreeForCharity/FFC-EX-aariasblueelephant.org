import { supabase } from './supabase';

/**
 * Anonymous counts for the volunteer pages, shown in Dashboard → Volunteer projects.
 * Same counter the games use (public.record_game_play): a daily total per name,
 * no identifiers, no cookies. Slugs: vol-page, vol-list, vol-start, vol-team-mail,
 * vol-p-<ID> (a project opened). Each is counted once per browser session so a
 * reload doesn't inflate it.
 */
export function countVolunteer(slug: string, oncePerSession = true) {
  try {
    if (oncePerSession) {
      const k = `abe.vc.${slug}`;
      if (sessionStorage.getItem(k)) return;
      sessionStorage.setItem(k, '1');
    }
  } catch { /* private mode: still count */ }
  // .then() is what actually sends the request
  supabase.rpc('record_game_play', { g: slug }).then(() => {}, () => {});
}
