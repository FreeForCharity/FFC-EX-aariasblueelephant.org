import React, { useEffect, useState } from 'react';
import { Smartphone, X } from 'lucide-react';
import { tr } from '../lib/lang';
import { canPromptInstall, promptInstall, onInstallChange, isInstalled, isIOS, isInAppBrowser } from '../lib/installPrompt';

const KEY = 'abe.installTip.hidden';

/** Games page: offer to put "Aaria's Games" on the home screen. Hidden once installed or dismissed,
 *  inside the app, and in automated browsers (so the build's prerendered page doesn't include it). */
const InstallGamesTip: React.FC = () => {
  const [hidden, setHidden] = useState(() => { try { return isInstalled() || navigator.webdriver || localStorage.getItem(KEY) === '1'; } catch { return false; } });
  const [canPrompt, setCanPrompt] = useState(canPromptInstall());
  useEffect(() => {
    const off = onInstallChange(() => setCanPrompt(canPromptInstall()));
    setCanPrompt(canPromptInstall()); // in case the event arrived before we subscribed
    return off;
  }, []);

  const ios = isIOS();
  // laptops and desktops (incl. Chromebooks) get an app icon in the dock/shelf, not a home screen
  // (touchscreen laptops too: decided by platform, not by the pointer)
  const computer = !ios && (/CrOS/.test(navigator.userAgent) || !/Android|Mobi/i.test(navigator.userAgent));
  if (hidden || (!canPrompt && !ios)) return null;

  const hide = () => { setHidden(true); try { localStorage.setItem(KEY, '1'); } catch { /* ignore */ } };
  const install = async () => { if (await promptInstall()) setHidden(true); };

  return (
    <div className="mx-auto mb-6 flex max-w-2xl items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-left dark:border-sky-800 dark:bg-sky-950/40">
      <Smartphone className="mt-0.5 h-6 w-6 shrink-0 text-sky-600 dark:text-sky-300" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="font-bold text-slate-900 dark:text-white">{computer
          ? tr("Install Aaria's Games on this computer", "Instala Aaria's Games en esta computadora")
          : tr("Put Aaria's Games on your home screen", "Pon Aaria's Games en tu pantalla de inicio")}</p>
        {canPrompt ? (
          <>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">{computer
              ? tr('One click to play, in its own window like an app. Free, nothing to download from a store.', 'Un clic para jugar, en su propia ventana como una app. Gratis y sin descargar nada de una tienda.')
              : tr('One tap to play, like an app. Free, nothing to download from a store.', 'Un toque para jugar, como una app. Gratis y sin descargar nada de una tienda.')}</p>
            <button type="button" onClick={install} className="mt-2 rounded-full bg-sky-700 px-4 py-1.5 text-sm font-bold text-white hover:bg-sky-800">
              {computer ? tr('Install', 'Instalar') : tr('Add to Home Screen', 'Agregar a la pantalla de inicio')}
            </button>
          </>
        ) : isInAppBrowser() ? (
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
            {tr('First open this page in Safari (look for "Open in Safari" in this app\'s menu). Then tap Share', 'Primero abre esta página en Safari (busca "Abrir en Safari" en el menú de esta app). Luego toca Compartir')} <span aria-hidden="true">(⬆︎)</span>{tr(' and "Add to Home Screen".', ' y "Agregar a inicio".')}
          </p>
        ) : (
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
            {tr('Tap the Share button', 'Toca el botón Compartir')} <span aria-hidden="true">(⬆︎)</span>{tr(', then "Add to Home Screen". One tap to play, like an app.', ' y luego "Agregar a inicio". Un toque para jugar, como una app.')}
          </p>
        )}
      </div>
      <button type="button" onClick={hide} className="rounded-full p-1 text-slate-500 hover:bg-sky-100 dark:hover:bg-sky-900" aria-label={tr('Hide this tip', 'Ocultar este consejo')}>
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};

export default InstallGamesTip;
