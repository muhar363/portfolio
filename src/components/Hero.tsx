import React, { useRef, useState } from 'react';
import { motion, useAnimationControls, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Sparkle, Terminal, CaretLeft, CaretRight } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { profile, codeSnippets } from '../data';
import {
  KineticWords,
  Typewriter,
  DotMatrix,
  Reveal,
  Disintegrate,
  useFinePointer,
  usePrefersReducedMotion,
} from './motion';

const SCATTER_DOTS = [
  { x: 12, y: 8 }, { x: 26, y: 22 }, { x: 44, y: 6 }, { x: 62, y: 18 },
  { x: 78, y: 8 }, { x: 90, y: 24 }, { x: 34, y: 30 }, { x: 56, y: 32 },
  { x: 8, y: 34 }, { x: 84, y: 38 },
];

const TOUR_STEPS = [
  {
    title: '1 / Kirim request',
    body: 'Satu pintu untuk semua capability: AI, media, scraping, automation.',
  },
  {
    title: '2 / Respons terstruktur',
    body: 'GET /api/v2/all → 422 endpoint · 13 kategori. Terverifikasi live 12 Des 2026.',
  },
  {
    title: '3 / Pakai di bot & aplikasi',
    body: 'Buka api.kyio.web.id, salin contoh curl di bawah, dan mulai membangun.',
  },
];

export const Hero: React.FC = () => {
  const [activeSticker, setActiveSticker] = useState<string | null>(null);
  const [tourStep, setTourStep] = useState(0);
  const [mouse, setMouse] = useState({ x: -999, y: -999 });
  const [revealPos, setRevealPos] = useState({ x: 50, y: 50 });
  const sectionRef = useRef<HTMLElement>(null);
  const shake = useAnimationControls();
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const gridY = useTransform(scrollYProgress, [0, 1], [0, 70]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -30]);

  const stickers = [
    { id: 'api', label: 'REST API GATEWAY', color: 'bg-primary text-primary-foreground', reaction: 'KyioAPI melayani request AI, scraper, dan media resolver — 422 endpoint.' },
    { id: 'wa', label: 'WHATSAPP ASSISTANT', color: 'bg-card text-foreground', reaction: 'Command Center: infrastruktur bot modular di atas engine Mithra-EX.' },
    { id: 'ai', label: 'AI WORKSPACE', color: 'bg-secondary text-secondary-foreground', reaction: 'MZAI multi-model streaming dengan Provider Fallback.' },
    { id: 'waby', label: 'WABYSOFT', color: 'bg-accent text-accent-foreground', reaction: 'WabySoft: JadiBot WhatsApp multi-session dengan pairing code dan QRIS.' },
  ];

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    setMouse({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    setRevealPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  const triggerShake = () => {
    if (reduced) return;
    void shake.start({ x: [0, -5, 5, -3, 0], transition: { duration: 0.2 } });
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      onPointerMove={fine ? onPointerMove : undefined}
      className="pt-28 sm:pt-36 pb-16 sm:pb-24 border-b-2 border-border bg-background relative overflow-hidden"
    >
      {/* Warped grid background (SVG melengkung + parallax) */}
      <motion.svg
        style={{ y: gridY }}
        className="absolute inset-0 h-full w-full pointer-events-none"
        aria-hidden="true"
        preserveAspectRatio="none"
        viewBox="0 0 1200 600"
      >
        <g stroke="#000" strokeOpacity="0.09" strokeWidth="1.5" fill="none">
          <path d="M0 120 Q 300 90 600 120 T 1200 120" />
          <path d="M0 240 Q 300 210 600 240 T 1200 240" />
          <path d="M0 360 Q 300 330 600 360 T 1200 360" />
          <path d="M0 480 Q 300 450 600 480 T 1200 480" />
          <path d="M200 0 Q 230 300 200 600" />
          <path d="M500 0 Q 530 300 500 600" />
          <path d="M800 0 Q 830 300 800 600" />
          <path d="M1050 0 Q 1080 300 1050 600" />
        </g>
      </motion.svg>
      {/* Dot matrix reveal (canvas, desktop saja) */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <DotMatrix className="h-full w-full" alpha={0.36} />
      </div>
      {/* Floral scramble lite: kotak kecil menyebar dari kursor */}
      {fine && !reduced && (
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          {SCATTER_DOTS.map((d, i) => {
            const dx = mouse.x === -999 ? 0 : (d.x / 100) * (sectionRef.current?.clientWidth ?? 800) - mouse.x;
            const dy = mouse.y === -999 ? 0 : (d.y / 100) * 300 - mouse.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const push = dist < 110 && dist > 0 ? (110 - dist) / 110 : 0;
            return (
              <span
                key={i}
                className="absolute h-2.5 w-2.5 bg-primary border border-border"
                style={{
                  left: `${d.x}%`,
                  top: `${d.y}%`,
                  transform: `translate(${(dx / (dist || 1)) * push * 46}px, ${(dy / (dist || 1)) * push * 46}px) rotate(${push * 45}deg)`,
                  transition: 'transform 0.25s ease-out',
                }}
              />
            );
          })}
        </div>
      )}

      <motion.div animate={shake} style={{ y: contentY }} className="relative max-w-4xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col items-start">
          {/* Location */}
          <Reveal>
            <div className="flex flex-wrap items-center gap-2.5 mb-6">
              <Badge variant="default" className="font-head text-xs uppercase px-3 py-1 border-2 border-border shadow-xs">
                {profile.location}
              </Badge>
            </div>
          </Reveal>

          {/* Headline — kinetic typography + glitch hover */}
          <h1 className="font-head text-4xl sm:text-6xl md:text-7xl leading-[0.98] tracking-tight text-foreground">
            <KineticWords
              glitch
              words={[
                { t: 'High-Performance' },
                { t: 'API' },
                { t: 'Engineer' },
                { t: '&' },
                { t: 'Automation', accent: true },
                { t: 'Specialist.', accent: true },
              ]}
            />
          </h1>

          {/* Subtext */}
          <Reveal delay={0.15}>
            <p className="mt-6 text-lg sm:text-xl font-sans font-medium text-foreground leading-relaxed max-w-2xl">
              {profile.intro}
            </p>
          </Reveal>

          {/* Action Buttons */}
          <Reveal delay={0.25}>
            <div className="flex flex-wrap items-center gap-4 mt-8">
              <Button
                size="lg"
                variant="default"
                onClick={() => {
                  triggerShake();
                  document.querySelector('#work')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="light-sweep font-head text-base border-2 border-border shadow-lg px-6 py-3"
              >
                Lihat Projek <ArrowRight size={18} weight="bold" className="ml-1" />
              </Button>
              <Button
                size="lg"
                variant="secondary"
                onClick={() => {
                  document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="font-head text-sm border-2 border-border shadow-md"
              >
                Hubungi Saya
              </Button>
            </div>
          </Reveal>

          {/* Terminal typewriter + walkthrough zoom */}
          <Reveal delay={0.35} className="w-full">
            <motion.div
              key={tourStep}
              initial={{ scale: 0.96, opacity: 0.6 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 22 }}
              className="mt-8 border-2 border-border bg-secondary text-secondary-foreground shadow-xl overflow-hidden"
            >
              <div className="flex items-center justify-between px-4 py-2.5 border-b-2 border-border bg-primary text-primary-foreground font-head text-xs uppercase tracking-wider">
                <span className="flex items-center gap-2">
                  <Terminal size={16} weight="bold" />
                  <span>{TOUR_STEPS[tourStep].title}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="flex items-center gap-1.5" aria-hidden="true">
                    {TOUR_STEPS.map((_, i) => (
                      <span
                        key={i}
                        className={`h-2.5 w-2.5 border border-border ${
                          i === tourStep ? 'bg-primary-foreground' : 'bg-primary/40'
                        }`}
                      />
                    ))}
                  </span>
                  <button
                    type="button"
                    aria-label="Langkah sebelumnya"
                    onClick={() => setTourStep((s) => (s - 1 + TOUR_STEPS.length) % TOUR_STEPS.length)}
                    className="p-1 border-2 border-border bg-card text-card-foreground cursor-pointer"
                  >
                    <CaretLeft size={14} weight="bold" />
                  </button>
                  <button
                    type="button"
                    aria-label="Langkah berikutnya"
                    onClick={() => setTourStep((s) => (s + 1) % TOUR_STEPS.length)}
                    className="p-1 border-2 border-border bg-card text-card-foreground cursor-pointer"
                  >
                    <CaretRight size={14} weight="bold" />
                  </button>
                </span>
              </div>
              <div className="p-4 sm:p-5 font-mono text-sm sm:text-base leading-relaxed min-h-[140px]">
                {tourStep === 0 ? (
                  <span>
                    <span className="text-primary">$ </span>
                    <Typewriter text={codeSnippets.curl} speed={28} />
                  </span>
                ) : (
                  <span>{TOUR_STEPS[tourStep].body}</span>
                )}
              </div>
            </motion.div>
          </Reveal>

          {/* Liquid cursor reveal + particle disintegration — desktop saja */}
          {fine && !reduced && (
            <Reveal delay={0.4} className="w-full">
              <Disintegrate className="relative mt-6 border-2 border-border overflow-hidden select-none">
                <div className="bg-secondary text-secondary-foreground px-4 py-5 text-center">
                  <span className="font-head text-2xl sm:text-4xl tracking-tight text-primary">
                    BUILD · SHIP · AUTOMATE
                  </span>
                </div>
                <div
                  className="absolute inset-0 bg-background flex items-center justify-center"
                  style={{
                    maskImage: `radial-gradient(circle 110px at ${revealPos.x}% ${revealPos.y}%, transparent 92%, black 100%)`,
                    WebkitMaskImage: `radial-gradient(circle 110px at ${revealPos.x}% ${revealPos.y}%, transparent 92%, black 100%)`,
                  }}
                >
                  <span className="font-head text-2xl sm:text-4xl tracking-tight">
                    BUILD · SHIP · AUTOMATE
                  </span>
                </div>
                <span className="absolute bottom-1 right-2 font-mono text-[10px] text-muted-foreground">
                  gerakkan kursor untuk mengungkap
                </span>
              </Disintegrate>
            </Reveal>
          )}

          {/* Interactive Badges — object click momentum */}
          <div className="mt-10 pt-6 border-t-2 border-border/40 w-full">
            <div className="flex items-center gap-2 mb-3">
              <Sparkle size={14} weight="bold" className="text-primary" />
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground font-bold">
                Fokus Projek (Klik untuk detail)
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {stickers.map((st) => (
                <motion.button
                  key={st.id}
                  type="button"
                  whileTap={{ scale: 0.88, rotate: -3 }}
                  drag="x"
                  dragConstraints={{ left: -14, right: 14 }}
                  dragElastic={0.6}
                  onClick={() => setActiveSticker(activeSticker === st.id ? null : st.id)}
                  className={`font-head text-xs uppercase px-3 py-1.5 border-2 border-border shadow-md focus-visible:outline-2 focus-visible:outline-ring cursor-pointer ${st.color}`}
                >
                  {st.label}
                </motion.button>
              ))}
            </div>

            {activeSticker && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                className="mt-3 p-3 border-2 border-border bg-card shadow-sm text-xs font-mono font-bold text-foreground flex items-center justify-between"
              >
                <span>&gt; {stickers.find((s) => s.id === activeSticker)?.reaction}</span>
                <button
                  type="button"
                  onClick={() => setActiveSticker(null)}
                  className="text-xs text-muted-foreground hover:text-foreground font-head ml-2 focus-visible:outline-2 focus-visible:outline-ring"
                >
                  [TUTUP]
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default Hero;
