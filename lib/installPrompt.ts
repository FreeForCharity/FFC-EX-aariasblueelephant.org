/**
 * "Add to Home Screen" support. Chrome/Edge fire `beforeinstallprompt` once,
 * early in the page load, so it's captured here (imported from index.tsx) and
 * offered later by the tip on the Games page. Safari has no such event: iPhone
 * and iPad users get short instructions instead.
 */
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };

let deferred: InstallEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(fn => fn());

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // we offer it on the Games page instead of the browser's banner
    deferred = e as InstallEvent;
    notify();
  });
  window.addEventListener('appinstalled', () => { deferred = null; notify(); });
}

export const canPromptInstall = () => !!deferred;

/** The page switched to another manifest: drop the old event and wait for the browser's fresh one. */
export function resetInstallPrompt() {
  if (!deferred) return;
  deferred = null;
  notify();
}

/** Shows the browser's install dialog. Resolves true if the person installed. */
export async function promptInstall(): Promise<boolean> {
  const e = deferred;
  if (!e) return false;
  deferred = null;
  notify();
  await e.prompt();
  return (await e.userChoice).outcome === 'accepted';
}

export function onInstallChange(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

/** Already opened from the home screen, or inside the Aaria's Games app. */
export const isInstalled = () => {
  try {
    return !!(window as any).Capacitor || window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone === true;
  } catch { return false; }
};

/** Facebook, Instagram, LinkedIn and similar in-app browsers on iPhone: no Add to Home Screen there. */
export const isInAppBrowser = () => /FBAN|FBAV|Instagram|LinkedInApp|Line\/|Twitter|Snapchat|Pinterest|musical_ly|TikTok/i.test(navigator.userAgent);

export const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1);
