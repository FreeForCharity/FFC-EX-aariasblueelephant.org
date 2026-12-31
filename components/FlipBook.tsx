import React, { useCallback, useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from 'framer-motion';
import { ChevronLeft, ChevronRight, Download, LayoutGrid, Maximize2, Minimize2, X, ZoomIn } from 'lucide-react';
import { tr } from '../lib/lang';
import { PAGE_COUNT as N, PAGE_TITLES, REPORT_PDF, REPORT_PDF_MB, REPORT_RATIO, pageSrc, thumbSrc } from '../data/impactReport';

/**
 * Flip-through book for the impact report: a 3D page turn over the spine.
 * Wide screens show two-page spreads (cover alone on the right, like a real
 * book); phones show one page that peels away to the left.
 * Turn pages by tapping either side, swiping, the arrow buttons or the arrow keys.
 * Full screen (with a fixed-overlay fallback where the browser has no
 * fullscreen API, e.g. iPhone Safari), zoom, thumbnails and PDF download.
 * With "reduce motion" on, pages change without the turn animation.
 * The URL keeps the page (#page=5) so a link can open the book at that page.
 */

const title = (i: number) => tr(PAGE_TITLES[i][0], PAGE_TITLES[i][1]);

// Spreads (0-based pages): spread 0 = the cover alone on the right;
// spread k = page 2k-1 on the left and page 2k on the right.
const spreadOf = (i: number) => Math.ceil(i / 2);
const leftOf = (s: number) => (s === 0 ? null : 2 * s - 1);
const rightOf = (s: number) => (2 * s < N ? 2 * s : null);
const LAST_SPREAD = spreadOf(N - 1);

const PAPER = '#fffbf2';

const initialPage = () => {
  const m = /page=(\d+)/.exec(window.location.hash);
  const p = m ? Number(m[1]) - 1 : 0;
  return Number.isFinite(p) ? Math.min(Math.max(p, 0), N - 1) : 0;
};

type Flip = { dir: 1 | -1; to: number };

const Face: React.FC<{ page: number | null; shade: MotionValue<number>; back?: boolean; edge: 'left' | 'right' }> = ({ page, shade, back, edge }) => (
  <div
    className="absolute inset-0 overflow-hidden"
    style={{
      backfaceVisibility: 'hidden',
      WebkitBackfaceVisibility: 'hidden',
      transform: back ? 'rotateY(180deg)' : undefined,
      background: PAPER,
      boxShadow: '0 12px 40px rgba(2,6,23,.35)',
    }}
  >
    {page !== null && <img src={pageSrc(page)} alt="" draggable={false} className="h-full w-full select-none" />}
    {/* the page darkens as it lifts off the spine */}
    <motion.div
      className="pointer-events-none absolute inset-0"
      style={{
        opacity: shade,
        background: `linear-gradient(to ${edge}, rgba(2,6,23,.55), rgba(2,6,23,.15) 60%, rgba(2,6,23,0))`,
      }}
    />
  </div>
);

/** a page lying flat in the book, with a soft fold near the spine */
const FlatPage: React.FC<{ page: number | null; side: 'left' | 'right' | 'single'; w: number; h: number; x: number; eager?: boolean }> = ({ page, side, w, h, x, eager }) => {
  if (page === null) return null;
  const spine = side === 'left' ? 'to left' : 'to right';
  return (
    <div className="absolute top-0 overflow-hidden" style={{ left: x, width: w, height: h, background: PAPER, boxShadow: '0 18px 50px rgba(2,6,23,.35)' }}>
      <img
        src={pageSrc(page)}
        alt={tr(`Page ${page + 1} of ${N}: ${PAGE_TITLES[page][0]}`, `Página ${page + 1} de ${N}: ${PAGE_TITLES[page][1]}`)}
        draggable={false}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="h-full w-full select-none"
      />
      {side !== 'single' && (
        <div
          className="pointer-events-none absolute inset-y-0"
          style={{
            [side === 'left' ? 'right' : 'left']: 0,
            width: '9%',
            background: `linear-gradient(${spine === 'to left' ? 'to left' : 'to right'}, rgba(2,6,23,.22), rgba(2,6,23,0))`,
          }}
        />
      )}
    </div>
  );
};

const ToolButton: React.FC<{ onClick: () => void; label: string; active?: boolean; children: React.ReactNode }> = ({ onClick, label, active, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    title={label}
    aria-pressed={active}
    className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-bold transition hover:-translate-y-0.5 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${
      active ? 'bg-white text-slate-900' : 'bg-white/10 text-white hover:bg-white/20'
    }`}
  >
    {children}
    <span className="hidden sm:inline">{label}</span>
  </button>
);

const FlipBook: React.FC = () => {
  const reduce = useReducedMotion();
  const shellRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const down = useRef<{ x: number; y: number } | null>(null);

  const [cur, setCur] = useState(initialPage);
  const [flip, setFlip] = useState<Flip | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [full, setFull] = useState(false);
  const [thumbs, setThumbs] = useState(true);
  const [zoom, setZoom] = useState(false);
  const [turned, setTurned] = useState(false);

  // ── size: fit the book to the stage width and the screen height ──
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const vh = window.innerHeight;
      const h = full ? vh - (thumbs ? 310 : 210) : Math.min(vh - 250, 860);
      setSize({ w: el.clientWidth, h: Math.max(240, h) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [full, thumbs]);

  const spread = size.w >= 760;
  const W = Math.max(0, Math.floor(Math.min(size.w / (spread ? 2 : 1), size.h * REPORT_RATIO)));
  const H = Math.round(W / REPORT_RATIO);

  const s = spreadOf(cur);
  const canPrev = spread ? s > 0 : cur > 0;
  const canNext = spread ? s < LAST_SPREAD : cur < N - 1;
  const atEnd = !canNext;

  const go = useCallback(
    (dir: 1 | -1) => {
      if (flip) return;
      let to: number;
      if (spread) {
        const t = spreadOf(cur) + dir;
        if (t < 0 || t > LAST_SPREAD) return;
        to = t === 0 ? 0 : 2 * t - 1;
      } else {
        to = cur + dir;
        if (to < 0 || to >= N) return;
      }
      setTurned(true);
      if (reduce) setCur(to);
      else setFlip({ dir, to });
    },
    [flip, spread, cur, reduce],
  );

  const jump = (i: number) => {
    if (flip) return;
    setTurned(true);
    setCur(i);
  };

  // ── the page turn ──
  const rot = useMotionValue(0);
  const frontShade = useTransform(rot, (r) => Math.min(1, Math.abs(r) / 90) * 0.6);
  const backShade = useTransform(rot, (r) => Math.min(1, Math.max(0, (180 - Math.abs(r)) / 90)) * 0.6);
  // on a phone the page fades as it leaves (it would otherwise lie beside the book)
  const singleFade = useTransform(rot, (r) => 1 - Math.min(1, Math.max(0, (Math.abs(r) - 110) / 70)));

  useEffect(() => {
    if (!flip) return;
    const from = spread ? 0 : flip.dir === 1 ? 0 : -180;
    const to = spread ? (flip.dir === 1 ? -180 : 180) : flip.dir === 1 ? -180 : 0;
    rot.set(from);
    const c = animate(rot, to, {
      duration: spread ? 0.85 : 0.7,
      ease: [0.4, 0.05, 0.2, 1],
      onComplete: () => {
        setCur(flip.to);
        setFlip(null);
      },
    });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flip]);

  // ── keyboard ──
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(1); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(-1); }
      else if (e.key === 'Escape') { if (zoom) setZoom(false); else if (full && !document.fullscreenElement) setFull(false); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, zoom, full]);

  // ── full screen ──
  useEffect(() => {
    const onChange = () => { if (!document.fullscreenElement) setFull(false); };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);
  useEffect(() => {
    if (!full) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [full]);
  const toggleFull = () => {
    if (full) {
      setFull(false);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      return;
    }
    setFull(true);
    const el = shellRef.current;
    if (el && el.requestFullscreen) el.requestFullscreen().catch(() => {}); // no API (iPhone): the fixed overlay is the full screen
  };

  // ── remember the page in the link, preload the next pages ──
  useEffect(() => {
    const url = window.location.pathname + window.location.search + (cur ? `#page=${cur + 1}` : '');
    window.history.replaceState(window.history.state, '', url);
    for (let i = cur - 2; i <= cur + 3; i++) if (i >= 0 && i < N) new Image().src = pageSrc(i);
  }, [cur]);

  // ── keep the current thumbnail in view (inside the strip only, never the page) ──
  useEffect(() => {
    const strip = thumbsRef.current;
    const el = strip?.querySelector<HTMLElement>(`[data-thumb="${cur}"]`);
    if (strip && el) strip.scrollTo({ left: el.offsetLeft - strip.clientWidth / 2 + el.clientWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
  }, [cur, thumbs, reduce]);

  // ── taps and swipes on the book ──
  const onPointerDown = (e: React.PointerEvent) => { down.current = { x: e.clientX, y: e.clientY }; };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = down.current;
    down.current = null;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { go(dx < 0 ? 1 : -1); return; }
    if (Math.abs(dx) < 12 && Math.abs(dy) < 12) {
      const r = bookRef.current?.getBoundingClientRect();
      if (!r) return;
      const rel = (e.clientX - r.left) / r.width;
      go(rel < (spread ? 0.5 : 0.35) ? -1 : 1);
    }
  };

  // ── what lies flat, and what is turning ──
  let baseL: number | null = null, baseR: number | null = null, single: number = cur;
  let leaf: { front: number | null; back: number | null; side: 'left' | 'right' } | null = null;
  const target = flip ? flip.to : cur;
  if (spread) {
    const ts = spreadOf(target);
    if (!flip) { baseL = leftOf(s); baseR = rightOf(s); }
    else if (flip.dir === 1) { baseL = leftOf(s); baseR = rightOf(ts); leaf = { front: rightOf(s), back: leftOf(ts), side: 'right' }; }
    else { baseL = leftOf(ts); baseR = rightOf(s); leaf = { front: leftOf(s), back: rightOf(ts), side: 'left' }; }
  } else if (flip) {
    single = flip.dir === 1 ? flip.to : cur;
    leaf = { front: flip.dir === 1 ? cur : flip.to, back: null, side: 'right' };
  }
  // center the book when only one page shows (the cover, or a lone last page)
  const ts = spreadOf(target);
  const shift = !spread ? 0 : leftOf(ts) === null ? -W / 2 : rightOf(ts) === null ? W / 2 : 0;

  const shown = spread ? [leftOf(s), rightOf(s)].filter((p): p is number => p !== null) : [cur];
  const label = spread
    ? s === 0
      ? tr('Cover', 'Portada')
      : shown.length === 2
        ? tr(`Pages ${shown[0] + 1}–${shown[1] + 1} of ${N}`, `Páginas ${shown[0] + 1}–${shown[1] + 1} de ${N}`)
        : tr(`Page ${shown[0] + 1} of ${N}`, `Página ${shown[0] + 1} de ${N}`)
    : cur === 0
      ? tr('Cover', 'Portada')
      : tr(`Page ${cur + 1} of ${N}`, `Página ${cur + 1} de ${N}`);
  const progress = ((shown[shown.length - 1] ?? 0) + 1) / N;

  const peelOn = !turned && canNext && !flip && W > 0;
  const bookW = spread ? 2 * W : W;

  return (
    <div
      ref={shellRef}
      className={`relative isolate overflow-hidden text-white ${
        full ? 'fixed inset-0 z-[100] flex flex-col justify-center px-3 py-3 sm:px-6' : 'rounded-[2rem] px-3 pb-5 pt-5 shadow-2xl sm:px-6'
      }`}
      style={{ background: 'radial-gradient(1200px 600px at 15% 0%, #1d4ed8 0%, rgba(29,78,216,0) 60%), radial-gradient(900px 500px at 100% 100%, #db2777 0%, rgba(219,39,119,0) 55%), #0b1736' }}
    >
      <style>{`
        @keyframes ir-twinkle { 0%,100% { opacity:.25 } 50% { opacity:1 } }
        @keyframes ir-peel { 0%,55%,100% { width:0; height:0 } 70%,82% { width:64px; height:64px } }
        @keyframes ir-nudge { 0%,100% { transform:translateX(0) } 50% { transform:translateX(5px) } }
        @media (prefers-reduced-motion: reduce) { .ir-anim { animation: none !important } }
      `}</style>
      {/* twinkling stars */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        {Array.from({ length: 26 }, (_, i) => (
          <span
            key={i}
            className="ir-anim absolute rounded-full bg-white"
            style={{
              left: `${(i * 37) % 100}%`,
              top: `${(i * 53) % 100}%`,
              width: i % 5 === 0 ? 3 : 2,
              height: i % 5 === 0 ? 3 : 2,
              animation: `ir-twinkle ${2 + (i % 4)}s ease-in-out ${(i % 7) * 0.4}s infinite`,
            }}
          />
        ))}
      </div>

      {/* hint / end message */}
      <div className="mb-3 flex min-h-[2rem] items-center justify-center" aria-live="polite">
        {atEnd ? (
          <span className="rounded-full bg-amber-300 px-4 py-1.5 text-sm font-black text-slate-900 shadow">
            🎉 {tr('You made it to the end! Thank you for reading.', '¡Llegaste al final! Gracias por leer.')}
          </span>
        ) : (
          <span className={`rounded-full bg-white/10 px-4 py-1.5 text-sm font-bold text-sky-100 transition-opacity ${turned ? 'opacity-0' : 'opacity-100'}`}>
            👆 {tr('Tap a page, swipe or use the arrows to turn the page', 'Toca una página, desliza o usa las flechas para pasar la página')}
          </span>
        )}
      </div>

      {/* the book */}
      <div ref={stageRef} className="relative flex w-full justify-center" style={{ height: H || 360 }}>
        {W > 0 && (
          <motion.div
            ref={bookRef}
            role="region"
            aria-roledescription={tr('flip book', 'libro para hojear')}
            aria-label={`${tr('Impact report', 'Informe de impacto')}: ${label}`}
            className="relative cursor-pointer select-none"
            style={{ width: bookW, height: H, perspective: 2600, touchAction: 'pan-y' }}
            animate={{ x: shift }}
            initial={false}
            transition={{ duration: reduce ? 0 : spread ? 0.85 : 0, ease: [0.4, 0.05, 0.2, 1] }}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={() => { down.current = null; }}
          >
            {spread ? (
              <>
                <FlatPage page={baseL} side="left" w={W} h={H} x={0} eager />
                <FlatPage page={baseR} side="right" w={W} h={H} x={W} eager />
              </>
            ) : (
              <FlatPage page={single} side="single" w={W} h={H} x={0} eager />
            )}

            {leaf && (
              <motion.div
                className="absolute top-0"
                style={{
                  left: spread && leaf.side === 'right' ? W : 0,
                  width: W,
                  height: H,
                  rotateY: rot,
                  opacity: spread ? 1 : singleFade,
                  transformOrigin: spread && leaf.side === 'left' ? 'right center' : 'left center',
                  transformStyle: 'preserve-3d',
                  zIndex: 20,
                }}
              >
                <Face page={leaf.front} shade={frontShade} edge={leaf.side === 'left' ? 'right' : 'left'} />
                <Face page={leaf.back} shade={backShade} back edge={leaf.side === 'left' ? 'left' : 'right'} />
              </motion.div>
            )}

            {/* a corner that peels up now and then, to show the page can be turned */}
            {peelOn && (
              <div
                aria-hidden
                className="ir-anim pointer-events-none absolute bottom-0 right-0 z-10"
                style={{
                  animation: 'ir-peel 3.2s ease-in-out 1s infinite',
                  background: 'linear-gradient(135deg, #ffffff 0%, #e2e8f0 46%, rgba(2,6,23,.35) 50%, rgba(11,23,54,1) 51%)',
                  borderTopLeftRadius: 6,
                  boxShadow: '-4px -4px 12px rgba(2,6,23,.25)',
                }}
              />
            )}
          </motion.div>
        )}

        {/* big side arrows on wide screens */}
        {spread && W > 0 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              disabled={!canPrev}
              aria-label={tr('Previous page', 'Página anterior')}
              className="absolute left-0 top-1/2 z-30 hidden h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-xl transition hover:scale-110 disabled:pointer-events-none disabled:opacity-0 lg:flex"
            >
              <ChevronLeft className="h-8 w-8" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              disabled={!canNext}
              aria-label={tr('Next page', 'Página siguiente')}
              className="absolute right-0 top-1/2 z-30 hidden h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full bg-amber-300 text-slate-900 shadow-xl transition hover:scale-110 disabled:pointer-events-none disabled:opacity-0 lg:flex"
            >
              <ChevronRight className="h-8 w-8" />
            </button>
          </>
        )}
      </div>

      {/* progress */}
      <div className="mx-auto mt-4 h-1.5 w-full max-w-xl overflow-hidden rounded-full bg-white/15" aria-hidden>
        <div className="h-full rounded-full bg-gradient-to-r from-sky-400 via-pink-400 to-amber-300 transition-all duration-700" style={{ width: `${progress * 100}%` }} />
      </div>

      {/* controls */}
      <div className="mt-3 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={!canPrev}
          aria-label={tr('Previous page', 'Página anterior')}
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-slate-900 shadow-lg transition hover:scale-110 active:scale-95 disabled:opacity-30 disabled:hover:scale-100"
        >
          <ChevronLeft className="h-8 w-8" />
        </button>
        <div className="min-w-0 text-center">
          <div className="text-base font-black tracking-wide sm:text-lg">{label}</div>
          <div className="truncate text-xs font-semibold text-sky-200 sm:text-sm">{title(shown[shown.length - 1] ?? 0)}</div>
        </div>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={!canNext}
          aria-label={tr('Next page', 'Página siguiente')}
          className="ir-anim flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-amber-300 text-slate-900 shadow-lg transition hover:scale-110 active:scale-95 disabled:opacity-30 disabled:hover:scale-100"
          style={!turned && canNext ? { animation: 'ir-nudge 1.4s ease-in-out infinite' } : undefined}
        >
          <ChevronRight className="h-8 w-8" />
        </button>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <ToolButton onClick={() => setThumbs((v) => !v)} label={tr('All pages', 'Todas las páginas')} active={thumbs}>
          <LayoutGrid className="h-4 w-4" />
        </ToolButton>
        <ToolButton onClick={() => setZoom(true)} label={tr('Zoom in', 'Ampliar')}>
          <ZoomIn className="h-4 w-4" />
        </ToolButton>
        <ToolButton onClick={toggleFull} label={full ? tr('Exit full screen', 'Salir de pantalla completa') : tr('Full screen', 'Pantalla completa')}>
          {full ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </ToolButton>
        <a
          href={REPORT_PDF}
          download
          className="inline-flex items-center gap-2 rounded-full bg-sky-400 px-3.5 py-2 text-sm font-black text-slate-900 transition hover:-translate-y-0.5 hover:bg-sky-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
          aria-label={tr(`Download the PDF (${REPORT_PDF_MB} MB)`, `Descargar el PDF (${REPORT_PDF_MB} MB)`)}
        >
          <Download className="h-4 w-4" />
          <span>{tr('Download PDF', 'Descargar PDF')}</span>
        </a>
      </div>

      {/* thumbnails */}
      {thumbs && (
        <div ref={thumbsRef} className="relative mx-auto mt-4 flex w-fit max-w-full gap-2 overflow-x-auto px-1 pb-2 pt-1 [scrollbar-width:thin]">
          {Array.from({ length: N }, (_, i) => {
            const on = shown.includes(i);
            return (
              <button
                key={i}
                type="button"
                data-thumb={i}
                onClick={() => jump(i)}
                aria-label={tr(`Go to page ${i + 1}: ${PAGE_TITLES[i][0]}`, `Ir a la página ${i + 1}: ${PAGE_TITLES[i][1]}`)}
                aria-current={on ? 'page' : undefined}
                title={`${i + 1}. ${title(i)}`}
                className={`relative shrink-0 overflow-hidden rounded-lg transition ${on ? 'ring-4 ring-amber-300' : 'opacity-70 ring-1 ring-white/20 hover:opacity-100'}`}
                style={{ width: 54, height: Math.round(54 / REPORT_RATIO) }}
              >
                <img src={thumbSrc(i)} alt="" loading="lazy" draggable={false} className="h-full w-full" />
                <span className="absolute bottom-0.5 right-0.5 rounded bg-slate-900/80 px-1 text-[10px] font-bold leading-4">{i + 1}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* zoom: the open page(s) at full size, scroll and pinch to read */}
      {zoom && (
        <div className="fixed inset-0 z-[120] overflow-auto bg-slate-950/95 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label={tr('Zoomed page', 'Página ampliada')}>
          <button
            type="button"
            onClick={() => setZoom(false)}
            autoFocus
            className="sticky top-0 z-10 ml-auto flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-black text-slate-900 shadow-lg"
          >
            <X className="h-4 w-4" /> {tr('Close', 'Cerrar')}
          </button>
          <div className="mx-auto mt-3 flex max-w-[1400px] flex-col gap-4">
            {shown.map((p) => (
              <img key={p} src={pageSrc(p)} alt={tr(`Page ${p + 1}: ${PAGE_TITLES[p][0]}`, `Página ${p + 1}: ${PAGE_TITLES[p][1]}`)} className="w-full rounded-lg bg-white shadow-2xl" />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FlipBook;
