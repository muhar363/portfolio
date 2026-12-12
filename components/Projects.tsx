import React, { useState, useCallback, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { SpacedWords, ClipReveal, ParticleMorphNumber, FlyChip, useTypewriter, CylinderTilt } from './motion';

/* ─── KyioAPI code preview ─── */
const codeSnippets = {
  curl: `curl -sL "https://api.kyio.web.id/api/v2/ai/gpt-5-6-terra?q=Hello"`,
  js: `const res = await fetch("https://api.kyio.web.id/api/v2/ai/gpt-5-6-terra?q=Hello");\nconst data = await res.json();\nconsole.log(data);`,
  python: `import requests\n\nresponse = requests.get(\n    "https://api.kyio.web.id/api/v2/ai/gpt-5-6-terra",\n    params={"q": "Hello"}\n)\nprint(response.json())`,
} as const;

type CodeLanguage = keyof typeof codeSnippets;
type CopyState = 'idle' | 'copied' | 'failed';

const codeLanguageLabels: Record<CodeLanguage, string> = {
  curl: 'cURL',
  js: 'JavaScript',
  python: 'Python',
};

const externalLinkIcon = (
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

/* ─── Project data ─── */
// Category counts are real, from GET /api/v2/all on 12 Dec 2026 (422 total,
// 13 categories). Do not edit without re-checking live.
const kyioCategories = [
  { label: 'AI', count: '103', desc: 'GPT, Llama, Gemini' },
  { label: 'Tools', count: '86', desc: 'Maker, Search, Info' },
  { label: 'Downloader', count: '62', desc: 'YT, TT, IG, FB' },
  { label: 'Search', count: '57', desc: 'Web, Images, Video' },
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

/* ─── Code showcase component ─── */
const CodeShowcase: React.FC = () => {
  const [activeTab, setActiveTab] = useState<CodeLanguage>('curl');
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const [fly, setFly] = useState<null | { from: { x: number; y: number }; to: { x: number; y: number } }>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const copyBtnRef = useRef<HTMLButtonElement>(null);
  const okRef = useRef<HTMLSpanElement>(null);
  const inView = useInView(boxRef, { once: true, margin: '-10% 0px' });
  const typedCurl = useTypewriter(codeSnippets.curl, inView);

  const handleCopy = useCallback(async () => {
    const snippet = codeSnippets[activeTab];
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(snippet);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = snippet;
        textArea.setAttribute('readonly', '');
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopyState('copied');
      const fromRect = copyBtnRef.current?.getBoundingClientRect();
      const toRect = okRef.current?.getBoundingClientRect();
      if (fromRect && toRect) {
        setFly({
          from: { x: fromRect.left + fromRect.width / 2, y: fromRect.top + fromRect.height / 2 },
          to: { x: toRect.left + toRect.width / 2, y: toRect.top + toRect.height / 2 },
        });
      }
      setTimeout(() => setCopyState('idle'), 2000);
    } catch {
      setCopyState('failed');
      setTimeout(() => setCopyState('idle'), 3000);
    }
  }, [activeTab]);

  const displayCode = activeTab === 'curl' ? typedCurl || codeSnippets.curl : codeSnippets[activeTab];

  return (
    <div ref={boxRef} className="w-full lg:col-span-6">
      {fly && <FlyChip from={fly.from} to={fly.to} label="Disalin" onDone={() => setFly(null)} />}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#050507] shadow-2xl transition-colors hover:border-white/20">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 bg-white/[0.02] px-4 py-3">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Bahasa kode contoh">
            {(Object.keys(codeSnippets) as CodeLanguage[]).map((lang) => {
              const active = activeTab === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(lang)}
                  className={`interactive relative rounded-lg px-3 py-1 font-mono text-xs transition-all active:scale-95 touch-manipulation ${
                    active ? 'bg-accent/15 text-accent font-bold' : 'text-white/40 hover:text-white'
                  }`}
                >
                  {codeLanguageLabels[lang]}
                  {active && (
                    <motion.span
                      layoutId="tab-underline"
                      className="absolute inset-0 rounded-lg border border-accent/40"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <button
            ref={copyBtnRef}
            type="button"
            onClick={handleCopy}
            aria-label="Salin contoh kode ke clipboard"
            className="interactive flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-mono text-white/60 transition-all hover:border-accent/40 hover:text-white active:scale-95 touch-manipulation"
          >
            {copyState === 'copied' ? (
              <>
                <svg className="w-3 h-3 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span className="text-accent font-bold">Copied!</span>
              </>
            ) : (
              <>
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        <div className="min-h-32 max-h-60 overflow-auto bg-black/85 p-4 font-mono text-xs leading-relaxed text-white/80">
          <pre className="whitespace-pre-wrap break-words sm:whitespace-pre">
            <code>{displayCode}</code>
          </pre>
        </div>

        <div className="border-t border-white/5 px-4 py-2 text-[10px] font-mono text-white/40 flex justify-between items-center">
          <span>{copyState === 'copied' ? '✓ Tersalin ke clipboard.' : 'Endpoint: /api/v2/ai/gpt-5-6-terra'}</span>
          <span ref={okRef} className="text-accent font-bold">200 OK</span>
        </div>
      </div>
    </div>
  );
};

/* ─── Main Projects component ─── */
const Projects: React.FC = () => {
  return (
    <section id="projects" className="relative overflow-hidden border-t border-white/5 bg-[#050505] py-20 sm:py-28 md:py-40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-20">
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

        {/* Project 1: KyioAPI Gateway */}
        <CylinderTilt className="mb-8">
        <InteractiveSpotlightCard className="group rounded-3xl border border-white/10 bg-[#0a0a0d] p-5 shadow-[0_0_50px_rgba(0,0,0,0.8)] sm:p-7 md:p-12 active:scale-[0.99] touch-manipulation">
          <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-accent/10 blur-[100px]" />

          <div className="relative z-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col items-start gap-6 lg:col-span-6">
              <span className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-accent">
                01 / API PLATFORM
              </span>

              <div>
                <h3 className="mb-3 font-space text-3xl font-bold tracking-tight text-white md:text-5xl">KyioAPI Gateway</h3>
                <p className="text-sm font-light leading-relaxed text-white/65 md:text-base">
                  REST API gateway with 422 endpoints across 13 categories for AI, media downloading, search, and automation. Provider fallback keeps it working when individual providers go down.
                </p>
                <p className="mt-2 text-[10px] font-mono text-white/40">* Jumlah endpoint live 12 Des 2026 via GET /api/v2/all.</p>
              </div>

              <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-3" aria-label="Kategori endpoint KyioAPI">
                {kyioCategories.map((cat) => (
                  <div
                    key={cat.label}
                    className="group/cat relative rounded-xl border border-white/5 bg-white/[0.02] p-3 transition-all hover:border-accent/30 hover:bg-white/[0.04] active:scale-95 touch-manipulation"
                  >
                    <span className="block text-[9px] font-mono uppercase tracking-wider text-white/40">{cat.label}</span>
                    <span className="block font-space text-xl font-black text-white transition group-hover/cat:text-accent">{cat.count}</span>
                    <span className="block text-[9px] text-white/30">{cat.desc}</span>
                  </div>
                ))}
              </div>

              <div className="grid w-full grid-cols-2 gap-4 border-t border-white/10 pt-5 sm:gap-6">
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
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="https://api.kyio.web.id"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Buka KyioAPI Gateway di tab baru"
                  className="interactive inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#050505] transition duration-200 hover:brightness-110 active:scale-95 touch-manipulation"
                >
                  <span>Buka Gateway</span>
                  {externalLinkIcon}
                </a>
                <span className="text-[10px] font-mono uppercase tracking-wider text-white/40">Free · No API key needed</span>
              </div>
            </div>

            <CodeShowcase />
          </div>
        </InteractiveSpotlightCard>
        </CylinderTilt>

        {/* Project 2: Gistify */}
        <CylinderTilt className="mb-8">
        <InteractiveSpotlightCard className="group rounded-3xl border border-white/10 bg-[#0a0a0d] p-5 shadow-[0_0_50px_rgba(0,0,0,0.8)] sm:p-7 md:p-12 active:scale-[0.99] touch-manipulation">
          <div aria-hidden="true" className="pointer-events-none absolute -left-32 -bottom-32 h-96 w-96 rounded-full bg-accent/10 blur-[100px]" />

          <div className="relative z-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6 w-full order-2 lg:order-1">
              <div className="bg-[#050507] border border-white/10 rounded-2xl overflow-hidden shadow-2xl transition-colors hover:border-white/20">
                <div className="flex items-center justify-between gap-3 px-4 py-3 bg-white/[0.02] border-b border-white/5">
                  <div className="flex min-w-0 items-center gap-2">
                    <div aria-hidden="true" className="flex shrink-0 items-center gap-1.5">
                      <div className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
                      <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/80" />
                      <div className="h-2.5 w-2.5 rounded-full bg-green-500/80" />
                    </div>
                    <span className="truncate text-[10px] font-mono text-white/50">gistify.web.id/snippet/akunlama-scraper</span>
                  </div>
                </div>
                <div className="bg-black/85 p-4 font-mono text-xs leading-relaxed text-white/80">
                  <div className="flex gap-4">
                    <div className="select-none text-white/20 text-right">
                      {Array.from({ length: 8 }, (_, i) => (
                        <div key={i}>{i + 1}</div>
                      ))}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div><span className="text-accent">const</span> <span className="text-white/60">snippet</span> = <span className="text-white/40">{'{'}</span></div>
                      <div className="pl-4"><span className="text-white/60">title:</span> <span className="text-green-400">'AkunLama Scraper'</span>,</div>
                      <div className="pl-4"><span className="text-white/60">author:</span> <span className="text-green-400">'@kyiov'</span>,</div>
                      <div className="pl-4"><span className="text-white/60">files:</span> <span className="text-white/40">[</span></div>
                      <div className="pl-8"><span className="text-green-400">'scraper.js'</span>,</div>
                      <div className="pl-8"><span className="text-green-400">'README.md'</span></div>
                      <div className="pl-4"><span className="text-white/40">]</span>,</div>
                      <div className="pl-4"><span className="text-white/60">synced:</span> <span className="text-accent">true</span></div>
                      <div><span className="text-white/40">{'}'}</span></div>
                    </div>
                  </div>
                </div>
                <div className="border-t border-white/5 px-4 py-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_6px_currentColor]" />
                    <span className="text-[10px] font-mono text-white/40">Gist synced · 2 files</span>
                  </div>
                  <span className="text-[10px] font-mono text-white/30">JAVASCRIPT</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-start gap-6 lg:col-span-6 order-1 lg:order-2">
              <span className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-accent">
                02 / CODE PLATFORM
              </span>

              <div>
                <h3 className="mb-3 font-space text-3xl font-bold tracking-tight text-white md:text-5xl">Gistify</h3>
                <p className="text-sm font-light leading-relaxed text-white/65 md:text-base">
                  Platform for publishing and sharing multi-file code snippets with syntax highlighting. Syncs with GitHub Gist API v3 and gives developers a verified profile page.
                </p>
              </div>

              <div className="grid w-full grid-cols-2 gap-3" aria-label="Fitur Gistify">
                {gistifyFeatures.map((feat) => (
                  <div
                    key={feat.label}
                    className="group/feat flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3 transition-all hover:border-accent/30 hover:bg-white/[0.04] active:scale-95 touch-manipulation"
                  >
                    <FeatureIcon name={feat.icon} />
                    <span className="text-xs font-medium text-white/70 transition group-hover/feat:text-white">{feat.label}</span>
                  </div>
                ))}
              </div>

              <div className="grid w-full grid-cols-2 gap-4 border-t border-white/10 pt-5 sm:gap-6">
                <div>
                  <span className="block font-space text-2xl font-black text-white md:text-4xl">GitHub</span>
                  <span className="mt-1 block font-mono text-[10px] uppercase tracking-wider text-white/50">Gist API v3 Sync</span>
                </div>
                <div>
                  <span className="block font-space text-2xl font-black text-accent md:text-4xl">Next.js</span>
                  <span className="mt-1 block font-mono text-[10px] uppercase tracking-wider text-white/50">App Router</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="https://app.gistify.web.id"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Buka Gistify di tab baru"
                  className="interactive inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#050505] transition duration-200 hover:brightness-110 active:scale-95 touch-manipulation"
                >
                  <span>Buka Gistify</span>
                  {externalLinkIcon}
                </a>
                <span className="text-[10px] font-mono uppercase tracking-wider text-white/40">Next.js · GitHub Gist API</span>
              </div>
            </div>
          </div>
        </InteractiveSpotlightCard>
        </CylinderTilt>

        {/* Project 3: WabySoft */}
        <CylinderTilt>
        <InteractiveSpotlightCard className="group rounded-3xl border border-white/10 bg-[#0a0a0d] p-5 shadow-[0_0_50px_rgba(0,0,0,0.8)] sm:p-7 md:p-12 active:scale-[0.99] touch-manipulation">
          <div aria-hidden="true" className="pointer-events-none absolute -right-32 -bottom-32 h-96 w-96 rounded-full bg-accent/10 blur-[100px]" />

          <div className="relative z-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6 w-full order-2 lg:order-1">
              <div className="bg-[#050507] border border-white/10 rounded-2xl overflow-hidden shadow-2xl transition-colors hover:border-white/20">
                <div className="flex items-center justify-between gap-3 px-4 py-3 bg-white/[0.02] border-b border-white/5">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-black text-black">W</span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-white">WabySoft</p>
                      <p className="text-[10px] font-mono text-white/40">Sub-bot WhatsApp</p>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-3 p-4 text-sm leading-relaxed">
                  <div className="max-w-[85%] self-end rounded-2xl rounded-br-sm bg-accent px-3.5 py-2.5 font-mono text-xs text-black">
                    .menu
                  </div>
                  <div className="max-w-[90%] rounded-2xl rounded-bl-sm bg-white/[0.06] px-3.5 py-2.5 text-xs text-white/80">
                    Halo! Saya WabySoft, bot WhatsApp kamu.
                    <span className="mt-1.5 block text-white/50">JadiBot · Pairing code · QRIS</span>
                  </div>
                  <div className="max-w-[85%] self-end rounded-2xl rounded-br-sm bg-accent px-3.5 py-2.5 font-mono text-xs text-black">
                    .jadibot
                  </div>
                  <div className="max-w-[90%] rounded-2xl rounded-bl-sm bg-white/[0.06] px-3.5 py-2.5 text-xs text-white/80">
                    Masukkan kode pairing 8 digit untuk menghubungkan sub-bot kamu.
                  </div>
                </div>
                <div className="border-t border-white/5 px-4 py-2 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-white/40">Contoh tampilan chat</span>
                  <span className="text-[10px] font-mono text-accent font-bold">wabysoft.cloud</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-start gap-6 lg:col-span-6 order-1 lg:order-2">
              <span className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-accent">
                03 / BOT PLATFORM
              </span>

              <div>
                <h3 className="mb-3 font-space text-3xl font-bold tracking-tight text-white md:text-5xl">WabySoft</h3>
                <p className="text-sm font-light leading-relaxed text-white/65 md:text-base">
                  Layanan JadiBot/Sub-Bot WhatsApp multi-session dengan pairing code 8 digit dan pembayaran QRIS. Sub-bot mandiri per pelanggan, berbasis Baileys.
                </p>
              </div>

              <div className="grid w-full grid-cols-2 gap-3" aria-label="Fitur WabySoft">
                {wabyFeatures.map((feat) => (
                  <div
                    key={feat.label}
                    className="group/feat flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3 transition-all hover:border-accent/30 hover:bg-white/[0.04] active:scale-95 touch-manipulation"
                  >
                    <FeatureIcon name={feat.icon} />
                    <span className="text-xs font-medium text-white/70 transition group-hover/feat:text-white">{feat.label}</span>
                  </div>
                ))}
              </div>

              <div className="grid w-full grid-cols-2 gap-4 border-t border-white/10 pt-5 sm:gap-6">
                <div>
                  <span className="block font-space text-2xl font-black text-white md:text-4xl">Baileys</span>
                  <span className="mt-1 block font-mono text-[10px] uppercase tracking-wider text-white/50">WhatsApp Multi-Session</span>
                </div>
                <div>
                  <span className="block font-space text-2xl font-black text-accent md:text-4xl">QRIS</span>
                  <span className="mt-1 block font-mono text-[10px] uppercase tracking-wider text-white/50">Pembayaran</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="https://wabysoft.cloud"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Buka WabySoft di tab baru"
                  className="interactive inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#050505] transition duration-200 hover:brightness-110 active:scale-95 touch-manipulation"
                >
                  <span>Buka WabySoft</span>
                  {externalLinkIcon}
                </a>
                <span className="text-[10px] font-mono uppercase tracking-wider text-white/40">JadiBot · Pairing code</span>
              </div>
            </div>
          </div>
        </InteractiveSpotlightCard>
        </CylinderTilt>
      </div>
    </section>
  );
};

export default Projects;
