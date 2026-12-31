import React, { useEffect, useState } from 'react';
import { tr } from '../lib/lang';

/**
 * Home-page strip to /givingtuesday for the whole giving season.
 * The PayPal match ended on Dec 1, 2026, but gifts stay open through Dec 31,
 * so the strip counts down to midnight on Jan 1 in the visitor's own time zone
 * (same rule as the countdown on /givingtuesday): "N days left" each day,
 * then a live hh:mm:ss clock on Dec 31. It hides itself once 2027 starts.
 * Never mention matching here.
 */
const CLOSE = new Date(2027, 0, 1).getTime();
const DAY = 86400000;

const pad = (n: number) => String(n).padStart(2, '0');

const GivingTuesdayBanner: React.FC = () => {
  const [now, setNow] = useState(() => Date.now());

  // Tick every second on the last day (for the clock), otherwise once a minute.
  const lastDay = CLOSE - now <= DAY;
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), lastDay ? 1000 : 60000);
    return () => window.clearInterval(id);
  }, [lastDay]);

  if (now >= CLOSE) return null;

  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  // Full days left after today: Dec 1 → 30, Dec 30 → 1, Dec 31 → 0 (live clock).
  const left = Math.round((CLOSE - today.getTime()) / DAY) - 1;

  let count: string;
  if (left > 1) {
    count = tr(`⏳ ${left} days left to give`, `⏳ Quedan ${left} días para donar`);
  } else if (left === 1) {
    count = tr('⏳ 1 day left to give', '⏳ Queda 1 día para donar');
  } else {
    const s = Math.max(0, Math.floor((CLOSE - now) / 1000));
    const clock = `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
    count = tr(`⏳ Last day! ${clock} left to give`, `⏳ ¡Último día! Quedan ${clock} para donar`);
  }

  return (
    <a
      href="/givingtuesday/"
      className="group block bg-gradient-to-r from-amber-200 via-amber-300 to-yellow-200 px-4 py-3 text-center text-slate-900 shadow-sm hover:from-amber-300 hover:to-yellow-300"
    >
      <span className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm font-bold sm:text-base">
        <span>💙 {tr('There is still time to give: help keep every program free in 2027', 'Aún hay tiempo para donar: ayúdanos a que cada programa siga siendo gratis en 2027')}</span>
        <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-black tabular-nums text-amber-300 group-hover:bg-slate-800 sm:text-sm">
          {count} →
        </span>
      </span>
    </a>
  );
};

export default GivingTuesdayBanner;
