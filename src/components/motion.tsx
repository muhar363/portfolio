import React, { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  animate,
  AnimatePresence,
} from 'framer-motion';

/* ============================================================
   MUH4RHQ motion primitives — semua efek reels, versi ringan.
   Desktop boleh penuh, HP lite/nonaktif, hormati reduced-motion.
   ============================================================ */

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const fn = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, []);
  return reduced;
}

export function useFinePointer(): boolean {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    setFine(mq.matches && window.innerWidth >= 768);
    const fn = () => setFine(mq.matches && window.innerWidth >= 768);
    window.addEventListener('resize', fn);
    return () => window.removeEventListener('resize', fn);
  }, []);
  return fine;
}

/* ---------- Reveal: pop-in + overshoot spring, stagger via delay ---------- */
export const Reveal: React.FC<{
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}> = ({ children, delay = 0, y = 28, className }) => {
  const reduced = usePrefersReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ type: 'spring', stiffness: 260, damping: 20, delay }}
    >
      {children}
    </motion.div>
  );
};

/* ---------- KineticWords: headline kata demi kata, overshoot ----------
   glitch: kata aksen ber-glitch sekali saat hover (desktop, fine pointer).
   CSS di index.css (.glitch-word) — tanpa state/JS per frame. ---------- */
export const KineticWords: React.FC<{
  words: { t: string; accent?: boolean }[];
  className?: string;
  glitch?: boolean;
}> = ({ words, className, glitch = false }) => {
  const reduced = usePrefersReducedMotion();
  const fine = useFinePointer();
  const glitchOn = glitch && fine && !reduced;
  if (reduced) {
    return (
      <span className={className}>
        {words.map((w, i) => (
          <React.Fragment key={i}>
            {i > 0 ? ' ' : null}
            <span
              className={
                w.accent
                  ? 'bg-primary text-primary-foreground border-2 border-border px-2 py-0.5 inline-block shadow-md -rotate-1'
                  : undefined
              }
            >
              {w.t}
            </span>
          </React.Fragment>
        ))}
      </span>
    );
  }
  return (
    <motion.span
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-40px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } } }}
    >
      {/* Spasi HARUS jadi sibling antar wrapper kata: spasi di DALAM
          inline-block runtuh sebagai trailing whitespace (CSS) sehingga
          kata-kata menempel ("High-PerformanceAPI"). */}
      {words.map((w, i) => (
        <React.Fragment key={i}>
          {i > 0 ? ' ' : null}
          <motion.span
            className="inline-block"
            variants={{
              hidden: { opacity: 0, y: 26, rotate: 2 },
              show: {
                opacity: 1,
                y: 0,
                rotate: 0,
                transition: { type: 'spring', stiffness: 300, damping: 18 },
              },
            }}
          >
            <span
              data-text={w.accent && glitchOn ? w.t : undefined}
              className={
                w.accent
                  ? `bg-primary text-primary-foreground border-2 border-border px-2 py-0.5 inline-block shadow-md -rotate-1${
                      glitchOn ? ' glitch-word' : ''
                    }`
                  : undefined
              }
            >
              {w.t}
            </span>
          </motion.span>
        </React.Fragment>
      ))}
    </motion.span>
  );
};

/* ---------- CountUp: angka berjalan naik, tabular nums ---------- */
export const CountUp: React.FC<{ to: number; suffix?: string; className?: string }> = ({
  to,
  suffix = '',
  className,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduced = usePrefersReducedMotion();
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => `${Math.round(v)}${suffix}`);
  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      mv.set(to);
      return;
    }
    const controls = animate(mv, to, { duration: 1.4, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [inView, reduced, mv, to]);
  return (
    <span ref={ref} className={`tabular ${className ?? ''}`}>
      <motion.span>{text}</motion.span>
    </span>
  );
};

/* ---------- RollingDigits: angka digulung per digit ---------- */
export const RollingDigits: React.FC<{ value: string; className?: string }> = ({
  value,
  className,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduced = usePrefersReducedMotion();
  return (
    <span ref={ref} className={`tabular inline-flex overflow-hidden ${className ?? ''}`} aria-label={value}>
      {value.split('').map((ch, i) => {
        if (!/\d/.test(ch)) return <span key={i}>{ch}</span>;
        const d = Number(ch);
        return (
          <span key={i} className="inline-block h-[1em] overflow-hidden leading-[1em]">
            <motion.span
              className="flex flex-col leading-[1em]"
              initial={{ y: 0 }}
              animate={{ y: reduced || !inView ? 0 : `-${d}em` }}
              transition={{ type: 'spring', stiffness: 120, damping: 20, delay: i * 0.06 }}
            >
              {['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => (
                <span key={n} className="h-[1em] leading-[1em]">
                  {n}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
};

/* ---------- Typewriter: mengetik huruf demi huruf ---------- */
export const Typewriter: React.FC<{
  text: string;
  speed?: number;
  loop?: boolean;
  className?: string;
}> = ({ text, speed = 42, loop = true, className }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduced = usePrefersReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      setN(text.length);
      return;
    }
    let t: ReturnType<typeof setTimeout>;
    if (n < text.length) {
      t = setTimeout(() => setN(n + 1), n === 0 ? 350 : speed);
    } else if (loop) {
      t = setTimeout(() => setN(0), 4200);
    }
    return () => clearTimeout(t);
  }, [n, inView, reduced, text, speed, loop]);
  return (
    <span ref={ref} className={className}>
      {text.slice(0, n)}
      <span className="typewriter-caret" aria-hidden="true">
        ▌
      </span>
    </span>
  );
};

/* ---------- DotMatrix: canvas titik-titik, desktop saja ----------
   alpha: opasitas dasar titik (naik sedikit di hero sebagai latar desain). ---------- */
export const DotMatrix: React.FC<{ className?: string; alpha?: number }> = ({
  className,
  alpha = 0.28,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const alphaRef = useRef(alpha);
  alphaRef.current = alpha;
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let raf = 0;
    let running = true;
    const mouse = { x: -9999, y: -9999 };
    const draw = (t: number) => {
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      if (canvas.width !== w * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const gap = 26;
      for (let x = gap / 2; x < w; x += gap) {
        for (let y = gap / 2; y < h; y += gap) {
          const dx = x - mouse.x;
          const dy = y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const wave = reduced ? 0 : Math.sin(t / 900 + (x + y) / 90) * 0.5 + 0.5;
          const near = Math.max(0, 1 - dist / 140);
          const r = 1.3 + wave * 0.9 + near * 2.2;
          ctx.fillStyle = near > 0.25 ? '#000' : `rgba(0,0,0,${alphaRef.current})`;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (running && fine && !reduced) raf = requestAnimationFrame(draw);
    };
    const onMove = (e: PointerEvent) => {
      const rect = parent.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };
    const io = new IntersectionObserver((entries) => {
      const vis = entries[0]?.isIntersecting;
      if (vis && !running) {
        running = true;
        raf = requestAnimationFrame(draw);
      } else if (!vis) {
        running = false;
        cancelAnimationFrame(raf);
      }
    });
    io.observe(parent);
    if (fine && !reduced) {
      parent.addEventListener('pointermove', onMove, { passive: true });
      parent.addEventListener('pointerleave', onLeave);
      raf = requestAnimationFrame(draw);
    } else {
      draw(0);
    }
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      parent.removeEventListener('pointermove', onMove);
      parent.removeEventListener('pointerleave', onLeave);
    };
  }, [fine, reduced]);
  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
};

/* ---------- LineDraw: garis SVG menggambar dirinya ---------- */
export const LineDraw: React.FC<{ className?: string; d?: string }> = ({
  className,
  d = 'M4 12 C 60 4, 180 20, 320 10 S 560 6, 700 12',
}) => {
  const reduced = usePrefersReducedMotion();
  return (
    <svg viewBox="0 0 720 24" fill="none" className={className} aria-hidden="true" preserveAspectRatio="none">
      <motion.path
        d={d}
        stroke="#000"
        strokeWidth="3"
        strokeLinecap="round"
        initial={{ pathLength: reduced ? 1 : 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, ease: 'easeInOut' }}
      />
    </svg>
  );
};

/* ---------- Burst: semburan partikel kecil saat sukses ---------- */
const BURST_ANGLES = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324];
export const Burst: React.FC<{ burstKey: number }> = ({ burstKey }) => {
  if (burstKey === 0) return null;
  return (
    <span className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
      {BURST_ANGLES.map((deg, i) => {
        const rad = (deg * Math.PI) / 180;
        const dist = 34 + (i % 3) * 10;
        return (
          <motion.span
            key={`${burstKey}-${i}`}
            className="absolute h-1.5 w-1.5 bg-primary border border-border"
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{
              x: Math.cos(rad) * dist,
              y: Math.sin(rad) * dist,
              opacity: 0,
              scale: 0.4,
              rotate: deg,
            }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
          />
        );
      })}
    </span>
  );
};

/* ---------- FlipCard: klik membalik kartu (interruptible) ---------- */
export const FlipCard: React.FC<{
  front: ReactNode;
  back: ReactNode;
  label: string;
  className?: string;
}> = ({ front, back, label, className }) => {
  const [flipped, setFlipped] = useState(false);
  const reduced = usePrefersReducedMotion();
  return (
    <div className={`flip-perspective ${className ?? ''}`}>
      <motion.div
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={`${label} — klik untuk ${flipped ? 'kembali' : 'detail'}`}
        onClick={() => setFlipped((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setFlipped((v) => !v);
          }
        }}
        className="flip-inner relative h-full w-full cursor-pointer"
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={
          reduced ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 22 }
        }
      >
        <div className="flip-face absolute inset-0">{front}</div>
        <div className="flip-face flip-back absolute inset-0">{back}</div>
      </motion.div>
    </div>
  );
};

/* ---------- CylinderCarousel: scroll-snap + rotateY ringan ---------- */
export const CylinderCarousel: React.FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [scrollX, setScrollX] = useState(0);
  const [vw, setVw] = useState(0);
  const fine = useFinePointer();
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const onScroll = () => {
      requestAnimationFrame(() => {
        setScrollX(el.scrollLeft);
        setVw(el.clientWidth);
      });
    };
    const onResize = () => setVw(el.clientWidth);
    setVw(el.clientWidth);
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);
  const items = React.Children.toArray(children);
  return (
    <div
      ref={trackRef}
      className={`cylinder-track flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory ${className ?? ''}`}
    >
      {items.map((child, i) => {
        let transform = 'none';
        if (fine && vw > 0 && trackRef.current) {
          const el = trackRef.current.children[i] as HTMLElement | undefined;
          if (el) {
            const center = el.offsetLeft + el.offsetWidth / 2 - scrollX;
            const rel = (center - vw / 2) / (vw / 2);
            const rot = Math.max(-28, Math.min(28, rel * 28));
            transform = `perspective(1000px) rotateY(${-rot}deg) translateZ(${Math.max(0, 40 - Math.abs(rel) * 40)}px)`;
          }
        }
        return (
          <div
            key={i}
            className="w-[85%] sm:w-[70%] lg:w-[calc(50%-12px)] shrink-0 snap-center"
            style={{ transform, transformStyle: 'preserve-3d' }}
          >
            {child}
          </div>
        );
      })}
    </div>
  );
};

/* ---------- Genie: kartu menciut halus saat scroll ---------- */
export const Genie: React.FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const scaleY = useTransform(scrollYProgress, [0, 0.25, 0.75, 1], [0.96, 1, 1, 0.97]);
  if (reduced) return <div className={className}>{children}</div>;
  return (
    <motion.div ref={ref} style={{ scaleY, transformOrigin: 'center bottom' }} className={className}>
      {children}
    </motion.div>
  );
};

/* ---------- Skeleton ---------- */
export const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={`animate-pulse border-2 border-border bg-muted ${className ?? ''}`} aria-hidden="true" />
);

/* ---------- Marquee: strip berjalan, pause saat hover ---------- */
export const Marquee: React.FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
}) => {
  const reduced = usePrefersReducedMotion();
  if (reduced) {
    return <div className={`flex flex-wrap gap-2 ${className ?? ''}`}>{children}</div>;
  }
  return (
    <div className={`marquee overflow-hidden ${className ?? ''}`}>
      <div className="marquee-track flex w-max gap-2">
        <div className="flex gap-2">{children}</div>
        <div className="flex gap-2" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
};

/* ---------- SectionHeading: badge + judul kinetik + line draw ---------- */
export const SectionHeading: React.FC<{
  index: string;
  eyebrow: string;
  title: { t: string; accent?: boolean }[];
  desc?: string;
}> = ({ index, eyebrow, title, desc }) => (
  <div className="max-w-3xl mb-12 sm:mb-14">
    <Reveal>
      <span className="neo-badge mb-3">
        {index} / {eyebrow}
      </span>
    </Reveal>
    <h2 className="font-head text-3xl sm:text-5xl leading-tight tracking-tight text-foreground">
      <KineticWords words={title} />
    </h2>
    <LineDraw className="mt-3 h-4 w-56 max-w-full" />
    {desc ? (
      <Reveal delay={0.1}>
        <p className="mt-4 text-base sm:text-lg font-sans font-medium text-foreground/90 leading-relaxed">
          {desc}
        </p>
      </Reveal>
    ) : null}
  </div>
);

/* ---------- ClipReveal: pembuka halaman, mask garis tipis → penuh ---------- */
export const ClipReveal: React.FC = () => {
  const [phase, setPhase] = useState<'in' | 'out' | 'done'>('in');
  const reduced = usePrefersReducedMotion();
  useEffect(() => {
    if (reduced) {
      setPhase('done');
      return;
    }
    const t1 = setTimeout(() => setPhase('out'), 750);
    const t2 = setTimeout(() => setPhase('done'), 1250);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [reduced]);
  if (phase === 'done') return null;
  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-primary"
      aria-hidden="true"
      initial={{ clipPath: 'inset(0 0 100% 0)' }}
      animate={{
        clipPath:
          phase === 'in' ? 'inset(0 0 0% 0)' : 'inset(100% 0 0% 0)',
      }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <span className="font-head text-4xl sm:text-6xl text-primary-foreground">
        MUH4R<span className="animate-pulse">_</span>
      </span>
    </motion.div>
  );
};

/* ---------- ScrollProgress: bar progres kuning di atas navbar ---------- */
export const ScrollProgress: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });
  return (
    <motion.div
      className="fixed left-0 right-0 top-0 z-[60] h-1 origin-left bg-primary"
      style={{ scaleX }}
      aria-hidden="true"
    />
  );
};

/* ---------- Modal proyek: shared element transition ---------- */
export const ProjectModal: React.FC<{
  id: string;
  onClose: () => void;
  children: ReactNode;
}> = ({ id, onClose, children }) => {
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', fn);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', fn);
      document.body.style.overflow = '';
    };
  }, [onClose]);
  return (
    <motion.div
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center p-0 sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.div
        layoutId={`project-${id}`}
        className="relative w-full max-w-2xl border-2 border-border bg-card shadow-2xl max-h-[85vh] overflow-y-auto"
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={0.2}
        onDragEnd={(_e, info) => {
          if (info.offset.y > 90 || info.velocity.y > 500) onClose();
        }}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 border-2 border-border bg-primary px-2.5 py-1 font-head text-xs shadow-xs cursor-pointer"
          aria-label="Tutup detail"
        >
          TUTUP ✕
        </button>
        {children}
      </motion.div>
    </motion.div>
  );
};

/* ---------- MorphAction: tombol morph jadi spinner lalu centang ---------- */
export const useMorphAction = () => {
  const [state, setState] = useState<'idle' | 'loading' | 'done'>('idle');
  const run = async (fn: () => Promise<void> | void) => {
    if (state !== 'idle') return;
    setState('loading');
    try {
      await fn();
      setState('done');
    } catch {
      setState('idle');
      return;
    }
    setTimeout(() => setState('idle'), 2000);
  };
  return { state, run };
};

/* ============================================================
   EFEK v2 (7 efek tertunda) — semua ringan, desktop penuh,
   HP lite/nonaktif, hormati reduced-motion. Semua hook HANYA
   di top-level komponen (jangan ulangi bug useRef-di-effect).
   ============================================================ */

/* ---------- 2. RiftDivider: retakan bergerigi antar-section ---------- */
const RIFT_CLIP =
  'polygon(0 45%, 6% 18%, 12% 58%, 18% 8%, 26% 62%, 33% 22%, 41% 72%, 48% 12%, 55% 58%, 62% 18%, 70% 68%, 78% 28%, 85% 62%, 92% 22%, 100% 48%, 100% 100%, 0 100%)';
export const RiftDivider: React.FC<{ className?: string }> = ({ className }) => {
  const reduced = usePrefersReducedMotion();
  if (reduced) return <div className={`h-px bg-border ${className ?? ''}`} aria-hidden="true" />;
  return (
    <motion.div
      className={`relative h-7 overflow-hidden ${className ?? ''}`}
      initial={{ scaleY: 0, opacity: 0 }}
      whileInView={{ scaleY: 1, opacity: 1 }}
      viewport={{ once: true, margin: '-20px' }}
      transition={{ type: 'spring', stiffness: 200, damping: 22 }}
      style={{ transformOrigin: 'center' }}
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-primary" style={{ clipPath: RIFT_CLIP }} />
      <div className="absolute inset-x-0 top-[3px] bottom-[3px] bg-black" style={{ clipPath: RIFT_CLIP }} />
    </motion.div>
  );
};

/* ---------- 3. Hyperspace: masuk Contact dengan scale + blur ---------- */
export const Hyperspace: React.FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
}) => {
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  if (!fine || reduced) {
    return (
      <motion.div
        className={className}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
      >
        {children}
      </motion.div>
    );
  }
  return (
    <motion.div
      className={className}
      initial={{ scale: 1.12, filter: 'blur(6px)', opacity: 0 }}
      whileInView={{ scale: 1, filter: 'blur(0px)', opacity: 1 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
};

/* ---------- 4. Disintegrate: strip pecah jadi partikel saat kursor lewat ---------- */
type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  color: string;
};
const DISINTEGRATE_COLORS = ['#ffdc58', '#000000', '#ffffff'];
export const Disintegrate: React.FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef(0);
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!fine || reduced) return;
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const tick = () => {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      if (canvas.width !== Math.round(w * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const ps = particlesRef.current;
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.12;
        p.life -= 0.02;
        if (p.life <= 0 || p.y > h + 10) {
          ps.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
      ctx.globalAlpha = 1;
      if (ps.length > 0) rafRef.current = requestAnimationFrame(tick);
    };
    const spawn = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const ps = particlesRef.current;
      for (let k = 0; k < 6 && ps.length < 120; k++) {
        ps.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 2.4,
          vy: -(Math.random() * 2.2 + 0.4),
          life: 1,
          size: 2 + Math.random() * 3,
          color: DISINTEGRATE_COLORS[(Math.random() * DISINTEGRATE_COLORS.length) | 0],
        });
      }
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };
    wrap.addEventListener('pointermove', spawn, { passive: true });
    return () => {
      wrap.removeEventListener('pointermove', spawn);
      cancelAnimationFrame(rafRef.current);
    };
  }, [fine, reduced]);

  if (!fine || reduced) return <div className={className}>{children}</div>;
  return (
    <div ref={wrapRef} className={`relative ${className ?? ''}`}>
      {children}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      />
    </div>
  );
};

/* ---------- 5. LiquidWipe: panel kuning menyapu saat section masuk ---------- */
export const LiquidWipe: React.FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const [done, setDone] = useState(false);
  const reduced = usePrefersReducedMotion();
  if (reduced || done) return <div className={className}>{children}</div>;
  return (
    <div ref={ref} className={`relative ${className ?? ''}`}>
      {children}
      {inView && (
        <motion.div
          className="pointer-events-none absolute inset-0 z-20 bg-primary"
          initial={{ clipPath: 'inset(0 0 0 0)' }}
          animate={{ clipPath: 'inset(0 0 0 100%)' }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          onAnimationComplete={() => setDone(true)}
          aria-hidden="true"
        />
      )}
    </div>
  );
};

/* ---------- 6. ParticleMorph: angka pecah jadi partikel lalu membentuk ulang ----------
   ROBUST (perbaikan 12 Des 2026): angka SELALU tampil sebagai teks normal
   (RollingDigits) — partikel hanya overlay canvas sementara di atasnya yang
   memudar lalu unmount. Penyebab cacat sebelumnya: useInView terpasang pada
   ref yang null saat render pertama (komponen awalnya me-render RollingDigits
   karena useFinePointer masih false), sehingga observer framer-motion tidak
   pernah terpasang, inView tetap false, done tidak pernah true, dan span
   angka bertahan `invisible` selamanya. Di sini wrapper span SELALU ter-render
   sehingga ref terpasang sejak awal, plus failsafe 1,2 detik: bila morph tidak
   selesai, angka penuh tetap tampil. Desktop saja; mobile/reduced tanpa canvas. ---------- */
type MorphParticle = { x: number; y: number; tx: number; ty: number; size: number };
export const ParticleMorph: React.FC<{ value: string; className?: string }> = ({
  value,
  className,
}) => {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<MorphParticle[]>([]);
  const rafRef = useRef(0);
  const [done, setDone] = useState(false);
  const inView = useInView(wrapRef, { once: true, margin: '-40px' });
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const enabled = fine && !reduced;

  useEffect(() => {
    if (!enabled || !inView || done) return;
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) {
      setDone(true);
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setDone(true);
      return;
    }
    // Failsafe: efek tidak boleh menahan angka lebih dari ~1,2 detik.
    const failsafe = window.setTimeout(() => setDone(true), 1200);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    if (w === 0 || h === 0) {
      setDone(true);
      return;
    }
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const off = document.createElement('canvas');
    off.width = Math.round(w * dpr);
    off.height = Math.round(h * dpr);
    const octx = off.getContext('2d');
    if (!octx) {
      setDone(true);
      return;
    }
    const fontSize = h * 0.82;
    octx.setTransform(dpr, 0, 0, dpr, 0, 0);
    octx.font = `${fontSize}px "Archivo Black", sans-serif`;
    octx.textBaseline = 'middle';
    octx.fillStyle = '#000';
    octx.fillText(value, 0, h / 2);
    const img = octx.getImageData(0, 0, off.width, off.height).data;
    const targets: { x: number; y: number }[] = [];
    const stride = 4;
    for (let y = 0; y < off.height; y += stride) {
      for (let x = 0; x < off.width; x += stride) {
        if (img[(y * off.width + x) * 4 + 3] > 128) {
          targets.push({ x: x / dpr, y: y / dpr });
        }
      }
    }
    if (targets.length === 0) {
      setDone(true);
      return;
    }
    const step = Math.max(1, Math.floor(targets.length / 600));
    const pts = targets.filter((_, i) => i % step === 0);
    particlesRef.current = pts.map((t) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      tx: t.x,
      ty: t.y,
      size: 2,
    }));
    const start = performance.now();
    const dur = 900;
    let fadeTimer: number | undefined;
    const finish = () => {
      canvas.style.transition = 'opacity 300ms ease';
      canvas.style.opacity = '0';
      fadeTimer = window.setTimeout(() => setDone(true), 320);
    };
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#000';
      for (const pt of particlesRef.current) {
        const x = pt.x + (pt.tx - pt.x) * e;
        const y = pt.y + (pt.ty - pt.y) * e;
        ctx.fillRect(x, y, pt.size, pt.size);
      }
      if (p < 1) rafRef.current = requestAnimationFrame(tick);
      else finish();
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      clearTimeout(failsafe);
      if (fadeTimer !== undefined) clearTimeout(fadeTimer);
      cancelAnimationFrame(rafRef.current);
    };
  }, [enabled, inView, done, value]);

  return (
    <span
      ref={wrapRef}
      className={`relative inline-block tabular ${className ?? ''}`}
      aria-label={value}
    >
      {/* Angka selalu terlihat sebagai teks normal; canvas hanya overlay. */}
      <RollingDigits value={value} />
      {enabled && !done && (
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        />
      )}
    </span>
  );
};

/* ---------- 7. FlyChip: chip "Disalin" terbang ke ikon tujuan ---------- */
export type FlyPoint = { x: number; y: number };
export const FlyChip: React.FC<{
  from: FlyPoint | null;
  to: FlyPoint | null;
  flyKey: number;
  onDone: () => void;
}> = ({ from, to, flyKey, onDone }) => {
  if (flyKey === 0 || !from || !to) return null;
  const midX = (from.x + to.x) / 2;
  const midY = Math.min(from.y, to.y) - 70;
  return (
    <motion.div
      className="pointer-events-none fixed left-0 top-0 z-[95] border-2 border-border bg-primary px-2 py-0.5 font-head text-[11px] uppercase shadow-md"
      initial={{ x: from.x, y: from.y, opacity: 1, scale: 1 }}
      animate={{
        x: [from.x, midX, to.x],
        y: [from.y, midY, to.y],
        opacity: [1, 1, 1],
        scale: [1, 1.1, 0.9],
      }}
      transition={{ duration: 0.7, ease: 'easeInOut' }}
      onAnimationComplete={onDone}
      aria-hidden="true"
    >
      Disalin ✓
    </motion.div>
  );
};

export { AnimatePresence };
