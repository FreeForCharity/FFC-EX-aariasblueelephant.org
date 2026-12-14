import { supabase } from './supabase';

/**
 * Anonymous counts for the volunteer pages, shown in Dashboard → Volunteer projects.
 * Same counter the games use (public.record_game_play): a daily total per name,
 * no identifiers, no cookies. Slugs: vol-page, vol-list, vol-start, vol-team-mail,
 * vol-p-<ID> (a project opened). Each is counted once per browser session so a
 * reload doesn't inflate it.
 */
export function countVolunteer(slug: string, oncePerSession = true) {
  // skip automated browsers (the build's prerender step, crawlers, our own tests)
  try { if (navigator.webdriver) return; } catch { /* ignore */ }
  const k = `abe.vc.${slug}`;
  const unmark = () => { try { if (oncePerSession) sessionStorage.removeItem(k); } catch { /* ignore */ } };
  try {
    if (oncePerSession) {
      if (sessionStorage.getItem(k)) return; // already counted (or being sent) this visit
      sessionStorage.setItem(k, '1');        // mark first so a double render can't send twice
    }
  } catch { /* private mode: still count */ }
  // .then() is what actually sends the request; on failure, allow a later retry
  supabase.rpc('record_game_play', { g: slug }).then(({ error }) => { if (error) unmark(); }, unmark);
}
