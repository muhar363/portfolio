import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { SpacedWords, ClipReveal, ParticleMorphNumber } from './motion';
import { WebGLField } from './WebGLField';

// Projects as a 3D arc carousel only. No terminal, no code panel, no chat
// mock anywhere in this section (the Hero keeps its own content).
// Each slide: name, category, description, tech/features, verified stats,
// one real CTA. KyioAPI numbers are real, from GET /api/v2/all on
// 12 Dec 2026 (422 total, 13 categories). Do not edit without re-checking live.

const externalLinkIcon = (
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

/* ─── Project data (verified only) ─── */
const kyioCategories = [
  { label: 'AI', count: 103, desc: 'GPT, Llama, Gemini' },
  { label: 'Tools', count: 86, desc: 'Maker, Search, Info' },
  { label: 'Downloader', count: 62, desc: 'YT, TT, IG, FB' },
  { label: 'Search', count: 57, desc: 'Web, Images, Video' },
];

const gistifyFeatures = [
  { icon: 'file', label: 'Multi-File Snippets' },
  { icon: 'sync', label: 'GitHub Gist Sync' },
  { icon: 'verified', label: 'Verified Profiles' },
  { icon: 'code', label: 'Syntax Highlighting' },
];

const wabyFeatures = [
  { icon: 'key', label: 'Pairing Code 8 Digit' },
  { icon: 'layers', label: 'Multi-Session' },
  { icon: 'qr', label: 'Pembayaran QRIS' },
  { icon: 'bolt', label: 'Sub-Bot Mandiri' },
];

const wabySpecs = [
  { label: 'Platform', value: 'WhatsApp' },
  { label: 'Engine', value: 'Baileys' },
  { label: 'Auth', value: 'Pairing code 8 digit' },
  { label: 'Pembayaran', value: 'QRIS' },
  { label: 'Mode', value: 'Multi-session' },
];

// Small inline icons, each relevant to its label (no generic sparkles).
const FeatureIcon: React.FC<{ name: string }> = ({ name }) => {
  const common = 'w-5 h-5 text-accent';
  switch (name) {
    case 'file':
      return (
        <svg aria-hidden="true" className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
      );
    case 'sync':
      return (
        <svg aria-hidden="true" className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12a9 9 0 1 1-2.64-6.36" />
          <polyline points="21 3 21 9 15 9" />
        </svg>
      );
    case 'verified':
      return (
        <svg aria-hidden="true" className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
      );
    case 'code':
      return (
        <svg aria-hidden="true" className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      );
    case 'key':
      return (
        <svg aria-hidden="true" className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="7.5" cy="15.5" r="4.5" />
          <path d="M11 12 21 2" />
          <path d="M15 8l3 3" />
        </svg>
      );
    case 'layers':
      return (
        <svg aria-hidden="true" className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 17 12 22 22 17" />
          <polyline points="2 12 12 17 22 12" />
        </svg>
      );
    case 'qr':
      return (
        <svg aria-hidden="true" className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" />
          <rect x="14" y="3" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" />
          <path d="M14 14h3v3h-3zM21 14v.01M14 21v.01M21 21v.01" />
        </svg>
      );
    default:
      return (
        <svg aria-hidden="true" className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      );
  }
};

/* ─── Tactile 3D Tilt & Touch Spotlight Wrapper ─── */
export const InteractiveSpotlightCard: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [spotlight, setSpotlight] = useState<{ x: number; y: number; opacity: number; rx: number; ry: number }>({
    x: 0,
    y: 0,
    opacity: 0,
    rx: 0,
    ry: 0,
  });

  const handleMove = (clientX: number, clientY: number) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const px = (x / rect.width) * 2 - 1;
    const py = (y / rect.height) * 2 - 1;

    setSpotlight({
      x,
      y,
      opacity: 1,
      rx: -py * 3.5, // max 3.5deg tilt
      ry: px * 3.5,
    });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    handleMove(e.clientX, e.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches[0]) {
      handleMove(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  const handleEnd = () => {
    setSpotlight((prev) => ({ ...prev, opacity: 0, rx: 0, ry: 0 }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleEnd}
      onTouchStart={handleTouchMove}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleEnd}
      style={{
        transform: `perspective(1000px) rotateX(${spotlight.rx}deg) rotateY(${spotlight.ry}deg)`,
        transition: spotlight.opacity === 0 ? 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
      }}
      className={`relative overflow-hidden transition-all duration-300 ${className}`}
    >
      {/* Radial Spotlight Follower (follows mouse & touch finger) */}
      <div
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
        style={{
          opacity: spotlight.opacity,
          background: `radial-gradient(550px circle at ${spotlight.x}px ${spotlight.y}px, rgba(0, 242, 254, 0.1), transparent 45%)`,
        }}
      />
      {children}
    </div>
  );
};

/* ─── Right-column visuals (replacing terminal / code / chat) ─── */

// KyioAPI: animated category bars — the verified counts as comparable bars,
// so the numbers can be read at a glance instead of typed in a terminal.
const CategoryBars: React.FC<{ active: boolean }> = ({ active }) => {
  const reduce = useReducedMotion();
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#050507] shadow-2xl">
      <div className="border-b border-white/5 bg-white/[0.02] px-4 py-3">
        <span className="font-mono text-[10px] uppercase tracking-widest text-white/50">Kategori endpoint · live</span>
      </div>
      <div className="flex flex-col gap-4 p-4 sm:p-5">
        {kyioCategories.map((cat, i) => (
          <div key={cat.label}>
            <div className="mb-1.5 flex items-baseline justify-between gap-2">
              <span className="font-mono text-xs uppercase tracking-wider text-white/70">{cat.label}</span>
              <span className="flex-1 text-right font-mono text-[10px] text-white/40">{cat.desc}</span>
              <span className="font-space text-lg font-black leading-none text-white">{cat.count}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
              <motion.div
                className="h-full rounded-full bg-accent"
                initial={{ width: 0 }}
                animate={{ width: active ? `${(cat.count / 103) * 100}%` : 0 }}
                transition={{ duration: reduce ? 0 : 0.7, delay: 0.15 + i * 0.08, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between border-t border-white/5 px-4 py-2">
        <span className="font-mono text-[10px] text-white/40">422 endpoints · 13 kategori</span>
        <span className="font-mono text-[10px] font-bold text-accent">GET /api/v2/all</span>
      </div>
    </div>
  );
};

// Gistify: file list — what the snippet contains, not its source code.
const GistifyFiles: React.FC = () => (
  <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#050507] shadow-2xl">
    <div className="flex items-center gap-3 border-b border-white/5 bg-white/[0.02] px-4 py-3">
      <div aria-hidden="true" className="flex shrink-0 items-center gap-1.5">
        <div className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
        <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/80" />
        <div className="h-2.5 w-2.5 rounded-full bg-green-500/80" />
      </div>
      <span className="truncate font-mono text-[10px] text-white/50">gistify.web.id/snippet/akunlama-scraper</span>
    </div>
    <ul className="flex flex-col gap-1 p-3">
      {[
        { name: 'scraper.js', lang: 'JavaScript', icon: 'code' },
        { name: 'README.md', lang: 'Markdown', icon: 'file' },
      ].map((f) => (
        <li
          key={f.name}
          className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] px-3 py-3"
        >
          <FeatureIcon name={f.icon} />
          <span className="min-w-0 flex-1 truncate font-mono text-xs text-white/80">{f.name}</span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-white/40">{f.lang}</span>
        </li>
      ))}
    </ul>
    <div className="flex items-center justify-between border-t border-white/5 px-4 py-2">
      <span className="font-mono text-[10px] text-white/40">Gist synced · 2 files</span>
      <span className="font-mono text-[10px] text-white/30">JAVASCRIPT</span>
    </div>
  </div>
);

// WabySoft: spec sheet — verified facts about the service, no chat mock.
const WabySpecs: React.FC = () => (
  <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#050507] shadow-2xl">
    <div className="border-b border-white/5 bg-white/[0.02] px-4 py-3">
      <span className="font-mono text-[10px] uppercase tracking-widest text-white/50">Spesifikasi layanan</span>
    </div>
    <dl className="flex flex-col">
      {wabySpecs.map((row) => (
        <div
          key={row.label}
          className="flex items-center justify-between gap-4 border-b border-white/5 px-4 py-3 last:border-b-0"
        >
          <dt className="font-mono text-[10px] uppercase tracking-wider text-white/40">{row.label}</dt>
          <dd className="text-right text-sm font-medium text-white/85">{row.value}</dd>
        </div>
      ))}
    </dl>
    <div className="flex items-center justify-between border-t border-white/5 px-4 py-2">
      <span className="font-mono text-[10px] text-white/40">Sub-bot mandiri per pelanggan</span>
      <span className="font-mono text-[10px] font-bold text-accent">wabysoft.cloud</span>
    </div>
  </div>
);

/* ─── Slide definitions ─── */
type SlideKind = 'kyio' | 'gistify' | 'waby';

interface SlideDef {
  id: SlideKind;
  indexLabel: string;
  category: string;
  name: string;
  desc: string;
  footnote?: string;
  ctaLabel: string;
  ctaHref: string;
  ctaAria: string;
  ctaHint: string;
}

const SLIDES: SlideDef[] = [
  {
    id: 'kyio',
    indexLabel: '01',
    category: 'API PLATFORM',
    name: 'KyioAPI Gateway',
    desc: 'REST API gateway with 422 endpoints across 13 categories for AI, media downloading, search, and automation. Provider fallback keeps it working when individual providers go down.',
    footnote: '* Jumlah endpoint live 12 Des 2026 via GET /api/v2/all.',
    ctaLabel: 'Buka Gateway',
    ctaHref: 'https://api.kyio.web.id',
    ctaAria: 'Buka KyioAPI Gateway di tab baru',
    ctaHint: 'Free · No API key needed',
  },
  {
    id: 'gistify',
    indexLabel: '02',
    category: 'CODE PLATFORM',
    name: 'Gistify',
    desc: 'Platform for publishing and sharing multi-file code snippets with syntax highlighting. Syncs with GitHub Gist API v3 and gives developers a verified profile page.',
    ctaLabel: 'Buka Gistify',
    ctaHref: 'https://app.gistify.web.id',
    ctaAria: 'Buka Gistify di tab baru',
    ctaHint: 'Next.js · GitHub Gist API',
  },
  {
    id: 'waby',
    indexLabel: '03',
    category: 'BOT PLATFORM',
    name: 'WabySoft',
    desc: 'Layanan JadiBot/Sub-Bot WhatsApp multi-session dengan pairing code 8 digit dan pembayaran QRIS. Sub-bot mandiri per pelanggan, berbasis Baileys.',
    ctaLabel: 'Buka WabySoft',
    ctaHref: 'https://wabysoft.cloud',
    ctaAria: 'Buka WabySoft di tab baru',
    ctaHint: 'JadiBot · Pairing code',
  },
];

/* ─── Slide body: text column + visual panel ─── */
const SlideBody: React.FC<{ slide: SlideDef; active: boolean }> = ({ slide, active }) => {
  const reduce = useReducedMotion();
  const parent = {
    hidden: {},
    show: { transition: { staggerChildren: reduce ? 0 : 0.07, delayChildren: 0.05 } },
  };
  const child = {
    hidden: { opacity: 0.3, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: reduce ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] } },
  };
  // KyioAPI: text left, panel right. Gistify / WabySoft: panel left on desktop.
  const panelFirst = slide.id !== 'kyio';

  const textCol = (
    <motion.div
      variants={parent}
      initial="hidden"
      animate={active ? 'show' : 'hidden'}
      className={`flex flex-col items-start gap-6 lg:col-span-6 ${panelFirst ? 'order-1 lg:order-2' : ''}`}
    >
      <motion.span
        variants={child}
        className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-accent"
      >
        {slide.indexLabel} / {slide.category}
      </motion.span>

      <motion.div variants={child}>
        <h3 className="mb-3 font-space text-3xl font-bold tracking-tight text-white md:text-5xl">{slide.name}</h3>
        <p className="text-sm font-light leading-relaxed text-white/65 md:text-base">{slide.desc}</p>
        {slide.footnote && <p className="mt-2 font-mono text-[10px] text-white/40">{slide.footnote}</p>}
      </motion.div>

      {slide.id === 'gistify' && (
        <motion.div variants={child} className="grid w-full grid-cols-2 gap-3" aria-label="Fitur Gistify">
          {gistifyFeatures.map((feat) => (
            <div
              key={feat.label}
              className="group/feat flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3 transition-all hover:border-accent/30 hover:bg-white/[0.04] active:scale-95 touch-manipulation"
            >
              <FeatureIcon name={feat.icon} />
              <span className="text-xs font-medium text-white/70 transition group-hover/feat:text-white">{feat.label}</span>
            </div>
          ))}
        </motion.div>
      )}

      {slide.id === 'waby' && (
        <motion.div variants={child} className="grid w-full grid-cols-2 gap-3" aria-label="Fitur WabySoft">
          {wabyFeatures.map((feat) => (
            <div
              key={feat.label}
              className="group/feat flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3 transition-all hover:border-accent/30 hover:bg-white/[0.04] active:scale-95 touch-manipulation"
            >
              <FeatureIcon name={feat.icon} />
              <span className="text-xs font-medium text-white/70 transition group-hover/feat:text-white">{feat.label}</span>
            </div>
          ))}
        </motion.div>
      )}

      <motion.div variants={child} className="grid w-full grid-cols-2 gap-4 border-t border-white/10 pt-5 sm:gap-6">
        {slide.id === 'kyio' && (
          <>
            <div>
              <span className="block font-space text-2xl font-black text-white md:text-4xl">
                <ParticleMorphNumber value="422" />
              </span>
              <span className="mt-1 block font-mono text-[10px] uppercase tracking-wider text-white/50">Active Endpoints</span>
            </div>
            <div>
              <span className="block font-space text-2xl font-black text-accent md:text-4xl">Provider Fallback</span>
              <span className="mt-1 block font-mono text-[10px] uppercase tracking-wider text-white/50">Fallback Redundancy</span>
            </div>
          </>
        )}
        {slide.id === 'gistify' && (
          <>
            <div>
              <span className="block font-space text-2xl font-black text-white md:text-4xl">GitHub</span>
              <span className="mt-1 block font-mono text-[10px] uppercase tracking-wider text-white/50">Gist API v3 Sync</span>
            </div>
            <div>
              <span className="block font-space text-2xl font-black text-accent md:text-4xl">Next.js</span>
              <span className="mt-1 block font-mono text-[10px] uppercase tracking-wider text-white/50">App Router</span>
            </div>
          </>
        )}
        {slide.id === 'waby' && (
          <>
            <div>
              <span className="block font-space text-2xl font-black text-white md:text-4xl">Baileys</span>
              <span className="mt-1 block font-mono text-[10px] uppercase tracking-wider text-white/50">WhatsApp Multi-Session</span>
            </div>
            <div>
              <span className="block font-space text-2xl font-black text-accent md:text-4xl">QRIS</span>
              <span className="mt-1 block font-mono text-[10px] uppercase tracking-wider text-white/50">Pembayaran</span>
            </div>
          </>
        )}
      </motion.div>

      <motion.div variants={child} className="flex flex-wrap items-center gap-3 pt-1">
        <a
          href={slide.ctaHref}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={active ? undefined : -1}
          aria-label={slide.ctaAria}
          className="interactive inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#050505] transition duration-200 hover:brightness-110 active:scale-95 touch-manipulation"
        >
          <span>{slide.ctaLabel}</span>
          {externalLinkIcon}
        </a>
        <span className="font-mono text-[10px] uppercase tracking-wider text-white/40">{slide.ctaHint}</span>
      </motion.div>
    </motion.div>
  );

  const panelCol = (
    <motion.div
      variants={parent}
      initial="hidden"
      animate={active ? 'show' : 'hidden'}
      className={`w-full lg:col-span-6 ${panelFirst ? 'order-2 lg:order-1' : ''}`}
    >
      <motion.div variants={child}>
        {slide.id === 'kyio' && <CategoryBars active={active} />}
        {slide.id === 'gistify' && <GistifyFiles />}
        {slide.id === 'waby' && <WabySpecs />}
      </motion.div>
    </motion.div>
  );

  return (
    <div className="relative z-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
      {textCol}
      {panelCol}
    </div>
  );
};

/* ─── 3D arc carousel ─── */
// A true 3-panel cylinder only ever shows 1 panel at rest (the other two
// face away) and its translateZ magnifies the front panel past the stage,
// so the stable choice is a 3D arc: the active slide faces front while
// its neighbours lean in at ±48deg and peek from the sides. Same rotating
// feel, no overflow, neighbours always visible as wayfinding.
const positionFor = (i: number, index: number): -1 | 0 | 1 => {
  const off = (i - index + SLIDES.length) % SLIDES.length;
  return off === 0 ? 0 : off === 1 ? 1 : -1;
};

const ChevronLeft: React.FC = () => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

const ChevronRight: React.FC = () => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

const PauseIcon: React.FC = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <rect x="6" y="4" width="4" height="16" rx="1" />
    <rect x="14" y="4" width="4" height="16" rx="1" />
  </svg>
);

const PlayIcon: React.FC = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M7 4.5v15l13-7.5-13-7.5z" />
  </svg>
);

/* ─── Main Projects component ─── */
const Projects: React.FC = () => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const reduce = useReducedMotion();
  const dragRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });
  const swipedRef = useRef(false);

  const goTo = useCallback((i: number) => setIndex(((i % SLIDES.length) + SLIDES.length) % SLIDES.length), []);
  const next = useCallback(() => setIndex((i) => (i + 1) % SLIDES.length), []);
  const prev = useCallback(() => setIndex((i) => (i + SLIDES.length - 1) % SLIDES.length), []);

  // Auto-advance pauses on hover, keyboard focus, drag, hidden tab, or
  // reduced motion. Anything moving longer than 5s needs a pause control,
  // so there is also an explicit pause/play toggle below.
  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const autoPlay = !reduce && !paused && !hovering && !focused && !dragging && !tabHidden;
  useEffect(() => {
    if (!autoPlay) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 6000);
    return () => window.clearInterval(id);
  }, [autoPlay]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      next();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prev();
    } else if (e.key === 'Home') {
      e.preventDefault();
      goTo(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goTo(SLIDES.length - 1);
    }
  };

  // Swipe: horizontal drag over 50px. A swipe must not trigger a click
  // on the slide underneath, so the capture-phase click handler below
  // swallows the click that follows a swipe.
  const onPointerDown = (e: React.PointerEvent) => {
    dragRef.current = { x: e.clientX, y: e.clientY, active: true };
    setDragging(true);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = dragRef.current;
    setDragging(false);
    if (!d.active) return;
    dragRef.current.active = false;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      swipedRef.current = true;
      if (dx < 0) next();
      else prev();
    }
  };
  const onClickCapture = (e: React.MouseEvent) => {
    if (swipedRef.current) {
      swipedRef.current = false;
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const prevSlide = SLIDES[(index + SLIDES.length - 1) % SLIDES.length];
  const nextSlide = SLIDES[(index + 1) % SLIDES.length];
  const controlBtn =
    'interactive flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/70 transition-all hover:border-accent/40 hover:text-white active:scale-95 touch-manipulation';

  return (
    <section id="projects" className="relative overflow-hidden border-t border-white/5 bg-[#050505] py-20 sm:py-28 md:py-40">
      <WebGLField />
      <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-20">
        <div className="mb-12 flex flex-col justify-between gap-6 sm:mb-16 md:mb-24 md:flex-row md:items-end sm:gap-8">
          <div>
            <span className="mb-3 block font-mono text-xs uppercase tracking-[0.3em] text-accent">Portfolio Highlights</span>
            <ClipReveal>
              <h2 className="font-jakarta text-4xl font-black uppercase leading-none tracking-tighter text-white sm:text-6xl md:text-7xl lg:text-[8rem]">
                <SpacedWords
                  words={[{ t: 'FLAGSHIP' }, { t: 'PROJECTS', accent: true }]}
                  wordClassName="text-white"
                  accentClassName="text-accent"
                />
              </h2>
            </ClipReveal>
          </div>
          <div className="max-w-md">
            <p className="text-base font-light leading-relaxed text-white/65 md:text-lg">
              Three platforms I built and maintain: a high-throughput REST API gateway, a developer code snippet platform, and a WhatsApp bot service.
            </p>
          </div>
        </div>

        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Proyek unggulan"
          tabIndex={0}
          onKeyDown={onKeyDown}
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
          onFocusCapture={() => setFocused(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocused(false);
          }}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => setDragging(false)}
          onClickCapture={onClickCapture}
          className="relative outline-none"
        >
          <div className="grid">
            {SLIDES.map((slide, i) => {
              const pos = positionFor(i, index);
              const active = pos === 0;
              return (
                <motion.div
                  key={slide.id}
                  className="col-start-1 row-start-1"
                  style={{
                    transformPerspective: 1200,
                    zIndex: active ? 3 : 2,
                    display: reduce && !active ? 'none' : undefined,
                  }}
                  initial={false}
                  animate={
                    reduce
                      ? { x: 0, rotateY: 0, scale: 1, opacity: 1 }
                      : {
                          x: pos === 0 ? '0%' : pos === 1 ? '58%' : '-58%',
                          rotateY: pos === 0 ? 0 : pos === 1 ? 48 : -48,
                          scale: pos === 0 ? 1 : 0.85,
                          opacity: pos === 0 ? 1 : 0.55,
                        }
                  }
                  transition={reduce ? { duration: 0 } : { duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  aria-hidden={!active}
                >
                  <InteractiveSpotlightCard className="group rounded-3xl border border-white/10 bg-[#0a0a0d] p-5 shadow-[0_0_50px_rgba(0,0,0,0.8)] sm:p-7 md:p-12 active:scale-[0.99] touch-manipulation">
                    {active && (
                      <div
                        aria-hidden="true"
                        className="liquid-bar absolute left-0 right-0 top-0 z-10 h-[3px] bg-accent"
                      />
                    )}
                    <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-accent/10 blur-[100px]" />
                    <SlideBody slide={slide} active={active} />
                    {!active && (
                      <button
                        type="button"
                        onClick={() => goTo(i)}
                        aria-label={`Lihat proyek ${slide.name}`}
                        className="absolute inset-0 z-20 cursor-pointer rounded-3xl"
                      />
                    )}
                  </InteractiveSpotlightCard>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Carousel controls: arrows + dots + pause, neighbour names, status */}
        <div className="mt-10 flex flex-col items-center gap-4">
          <div className="flex items-center gap-2">
            <button type="button" onClick={prev} aria-label="Proyek sebelumnya" className={controlBtn}>
              <ChevronLeft />
            </button>
            {SLIDES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Ke proyek ${s.name}`}
                aria-current={i === index}
                className="flex h-11 w-11 items-center justify-center"
              >
                <span
                  className={`block h-2 w-2 rounded-full transition-all ${
                    i === index ? 'scale-125 bg-accent' : 'bg-white/30 hover:bg-white/60'
                  }`}
                />
              </button>
            ))}
            <button type="button" onClick={next} aria-label="Proyek berikutnya" className={controlBtn}>
              <ChevronRight />
            </button>
            {!reduce && (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? 'Lanjutkan putar otomatis' : 'Jeda putar otomatis'}
                aria-pressed={paused}
                className={controlBtn}
              >
                {paused ? <PlayIcon /> : <PauseIcon />}
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <button
              type="button"
              onClick={prev}
              className="font-mono text-xs text-white/50 transition-colors hover:text-accent active:scale-95"
            >
              ← {prevSlide.name}
            </button>
            <span aria-live="polite" className="font-mono text-[11px] text-white/50">
              Proyek {index + 1} dari {SLIDES.length} · {SLIDES[index].name}
            </span>
            <button
              type="button"
              onClick={next}
              className="font-mono text-xs text-white/50 transition-colors hover:text-accent active:scale-95"
            >
              {nextSlide.name} →
            </button>
          </div>

          <p className="font-mono text-[10px] uppercase tracking-wider text-white/30">
            Geser di layar sentuh · tombol ← → di keyboard
          </p>
        </div>
      </div>
    </section>
  );
};

export default Projects;
