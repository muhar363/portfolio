import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

// Shared motion helpers for the dark portfolio. Rules: every hook only at
// top level of a component; numbers always render as real text (canvas
// particles are an overlay that fades, never the only copy); spaces between
// words are real text nodes so headings never lose them.

export function useFinePointer(): boolean {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    setFine(window.matchMedia('(pointer: fine)').matches);
  }, []);
  return fine;
}

type Word = { t: string; accent?: boolean };

// Words with real spaces between them, staggered in on first view.
// Accent words glitch on hover (desktop only, via CSS class).
// NOTE: the h2's tight tracking (-0.07em) shrinks a plain space glyph to
// ~12px at 7rem, which reads as joined ("BOTS&"). The optional `gap` adds
// a margin-right per word that letter-spacing cannot eat; use it only
// where the gap was confirmed too tight — do not widen every heading.
export const SpacedWords: React.FC<{
  words: Word[];
  className?: string;
  wordClassName?: string;
  accentClassName?: string;
  delay?: number;
  stagger?: number;
  gap?: string;
}> = ({ words, className, wordClassName, accentClassName, delay = 0, stagger = 0.06, gap }) => {
  const reduce = useReducedMotion();
  return (
    <span className={className}>
      {words.map((w, i) => (
        <React.Fragment key={i}>
          {i > 0 ? ' ' : null}
          {reduce ? (
            <span
              className={w.accent ? accentClassName : wordClassName}
              style={gap && i < words.length - 1 ? { marginRight: gap } : undefined}
            >
              {w.t}
            </span>
          ) : (
            <motion.span
              className={w.accent ? `${accentClassName ?? ''} glitch-word`.trim() : wordClassName}
              initial={{ opacity: 0, y: 24, rotate: -2 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, margin: '-10% 0px' }}
              transition={{ delay: delay + i * stagger, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              style={{ display: 'inline-block', marginRight: gap && i < words.length - 1 ? gap : undefined }}
            >
              {w.t}
            </motion.span>
          )}
        </React.Fragment>
      ))}
    </span>
  );
};

// Clip-path reveal for section headings: hidden behind a mask that grows.
export const ClipReveal: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
}) => {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ clipPath: 'inset(0 0 100% 0)' }}
      whileInView={{ clipPath: 'inset(0 0 0% 0)' }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
};

// Jagged rift strip between sections: opens once when scrolled into view.
export const RiftDivider: React.FC = () => {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden="true" className="pointer-events-none relative h-7 overflow-hidden bg-[#050505]">
      <motion.div
        className="absolute inset-x-0 top-1/2 h-px bg-accent/60"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformOrigin: 'left' }}
      />
      <motion.div
        className="absolute inset-0 bg-[#0a0a0d]"
        style={{
          clipPath:
            'polygon(0 100%, 0 62%, 12% 45%, 24% 70%, 38% 38%, 52% 66%, 66% 40%, 78% 68%, 90% 48%, 100% 64%, 100% 100%)',
        }}
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: reduce ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}
      />
    </div>
  );
};

// Hyperspace entrance: scale + blur + fade once when the section arrives.
export const Hyperspace: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
}) => {
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  if (reduce || !fine) {
    return (
      <motion.div
        className={className}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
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
      viewport={{ once: true, margin: '-5% 0px' }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
};

// Liquid wipe: a dark panel with a cyan leading edge sweeps across the
// section once on entry, then unmounts. Content underneath is always rendered.
export const LiquidWipe: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
}) => {
  const [done, setDone] = useState(false);
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <div className={`relative ${className ?? ''}`}>
      {children}
      {!done && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 border-r-2 border-accent bg-[#0a0a0d]"
          initial={{ clipPath: 'inset(0 0% 0 0)' }}
          whileInView={{ clipPath: 'inset(0 0 0 100%)' }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ duration: 0.5, ease: [0.65, 0, 0.35, 1] }}
          onAnimationComplete={() => setDone(true)}
        />
      )}
    </div>
  );
};

type Particle = { x: number; y: number; vx: number; vy: number; life: number; size: number };

// Particle disintegration: cursor passing over the parent bursts small
// cyan/white particles that fall and fade. Canvas 2D, desktop only.
export const Disintegrate: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const reduce = useReducedMotion();
  const fine = useFinePointer();

  useEffect(() => {
    if (reduce || !fine) return;
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    let running = false;

    const resize = () => {
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const tick = () => {
      const ps = particlesRef.current;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.vy += 0.12;
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.02;
        if (p.life <= 0) {
          ps.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.size > 2 ? '#00f2fe' : '#ffffff';
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
      ctx.globalAlpha = 1;
      if (ps.length > 0) {
        raf = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const spawn = (e: PointerEvent) => {
      const rect = parent.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const ps = particlesRef.current;
      for (let i = 0; i < 6 && ps.length < 120; i++) {
        ps.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 2.4,
          vy: -Math.random() * 2.2,
          life: 0.6 + Math.random() * 0.4,
          size: 1 + Math.random() * 2.5,
        });
      }
      if (!running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };

    parent.addEventListener('pointermove', spawn);
    return () => {
      parent.removeEventListener('pointermove', spawn);
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(raf);
    };
  }, [reduce, fine]);

  if (reduce || !fine) return null;
  return <canvas ref={canvasRef} aria-hidden="true" className="fx-canvas pointer-events-none absolute inset-0 z-10 h-full w-full" />;
};

// Number that is always real text, with a particle overlay that converges
// onto the digit shape once on entry, then fades out. If canvas fails,
// the text is still there.
export const ParticleMorphNumber: React.FC<{ value: string; className?: string }> = ({
  value,
  className,
}) => {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  const fine = useFinePointer();

  useEffect(() => {
    if (reduce || !fine) return;
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    let started = false;

    const run = () => {
      if (started) return;
      started = true;
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      canvas.width = w;
      canvas.height = h;
      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const octx = off.getContext('2d');
      if (!octx) return;
      const style = window.getComputedStyle(wrap);
      octx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      octx.fillStyle = '#fff';
      octx.textBaseline = 'middle';
      octx.fillText(value, 0, h / 2);
      const data = octx.getImageData(0, 0, w, h).data;
      const targets: { x: number; y: number }[] = [];
      for (let y = 0; y < h; y += 4) {
        for (let x = 0; x < w; x += 4) {
          if (data[(y * w + x) * 4 + 3] > 128 && targets.length < 600) {
            targets.push({ x, y });
          }
        }
      }
      if (targets.length === 0) return;
      const ps = targets.map((t) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        tx: t.x,
        ty: t.y,
      }));
      let t0 = 0;
      const step = (ts: number) => {
        if (!t0) t0 = ts;
        const k = Math.min(1, (ts - t0) / 900);
        const fade = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1;
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#00f2fe';
        for (const p of ps) {
          const x = p.x + (p.tx - p.x) * k;
          const y = p.y + (p.ty - p.y) * k;
          ctx.globalAlpha = fade;
          ctx.fillRect(x, y, 2, 2);
        }
        ctx.globalAlpha = 1;
        if (k < 1) raf = requestAnimationFrame(step);
        else ctx.clearRect(0, 0, w, h);
      };
      raf = requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          run();
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(wrap);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [reduce, fine, value]);

  return (
    <span ref={wrapRef} className={`relative inline-block ${className ?? ''}`}>
      {value}
      {reduce || !fine ? null : (
        <canvas ref={canvasRef} aria-hidden="true" className="fx-canvas pointer-events-none absolute inset-0 h-full w-full" />
      )}
    </span>
  );
};

// Count-up that always ends on the real value, and shows it immediately
// when IntersectionObserver is unavailable.
export const CountUp: React.FC<{ value: number; suffix?: string; duration?: number }> = ({
  value,
  suffix = '',
  duration = 1200,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? value : 0);

  useEffect(() => {
    if (reduce) return;
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setN(value);
      return;
    }
    let raf = 0;
    const start = () => {
      const t0 = performance.now();
      const step = (ts: number) => {
        const k = Math.min(1, (ts - t0) / duration);
        setN(Math.round(value * (1 - Math.pow(1 - k, 3))));
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          start();
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [reduce, value, duration]);

  return (
    <span ref={ref}>
      {n}
      {suffix}
    </span>
  );
};

// Flying chip: animates from a source rect to a target rect along an arc,
// bursts at the target, then reports done.
export const FlyChip: React.FC<{
  from: { x: number; y: number };
  to: { x: number; y: number };
  label: string;
  onDone: () => void;
}> = ({ from, to, label, onDone }) => {
  const [burst, setBurst] = useState(false);
  return (
    <>
      <motion.div
        className="pointer-events-none fixed z-[200] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent px-3 py-1 font-mono text-[11px] font-bold text-black shadow-lg"
        style={{ left: from.x, top: from.y }}
        initial={{ opacity: 1, scale: 0.8 }}
        animate={{
          left: [from.x, (from.x + to.x) / 2, to.x],
          top: [from.y, Math.min(from.y, to.y) - 60, to.y],
          opacity: [1, 1, 0],
          scale: [0.8, 1, 0.9],
        }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], times: [0, 0.55, 1] }}
        onAnimationComplete={() => {
          setBurst(true);
          setTimeout(onDone, 250);
        }}
      >
        {label}
      </motion.div>
      {burst && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none fixed z-[200] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-accent"
          style={{ left: to.x, top: to.y, width: 12, height: 12 }}
          initial={{ scale: 0.5, opacity: 1 }}
          animate={{ scale: 3.2, opacity: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        />
      )}
    </>
  );
};

// Typewriter hook: types `text` once `start` is true; full text when
// reduced motion is on.
export function useTypewriter(text: string, start: boolean, speed = 6): string {
  const reduce = useReducedMotion();
  const [out, setOut] = useState('');
  useEffect(() => {
    if (!start) return;
    if (reduce) {
      setOut(text);
      return;
    }
    let i = 0;
    const id = window.setInterval(() => {
      i += 3;
      setOut(text.slice(0, i));
      if (i >= text.length) window.clearInterval(id);
    }, speed);
    return () => window.clearInterval(id);
  }, [start, text, speed, reduce]);
  return out;
}

// Liquid cursor reveal: a brighter copy of the photo is revealed under a
// circular mask that follows the cursor. Desktop only.
export const LiquidReveal: React.FC<{ src: string; alt: string; className?: string }> = ({
  src,
  alt,
  className,
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const fine = useFinePointer();

  useEffect(() => {
    if (reduce || !fine) return;
    const wrap = wrapRef.current;
    const layer = layerRef.current;
    if (!wrap || !layer) return;
    let raf = 0;
    let px = -500;
    let py = -500;
    let tx = -500;
    let ty = -500;
    let active = false;

    const draw = () => {
      px += (tx - px) * 0.2;
      py += (ty - py) * 0.2;
      const r = active ? 150 : 0;
      layer.style.clipPath = `circle(${r}px at ${px}px ${py}px)`;
      if (active || r > 1) raf = requestAnimationFrame(draw);
    };
    const move = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      tx = e.clientX - rect.left;
      ty = e.clientY - rect.top;
      if (!active) {
        active = true;
        raf = requestAnimationFrame(draw);
      }
    };
    const leave = () => {
      active = false;
    };
    wrap.addEventListener('pointermove', move);
    wrap.addEventListener('pointerleave', leave);
    return () => {
      wrap.removeEventListener('pointermove', move);
      wrap.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(raf);
    };
  }, [reduce, fine]);

  return (
    <div ref={wrapRef} className={`relative ${className ?? ''}`}>
      <img src={src} alt={alt} className="h-full w-full object-cover" loading="eager" fetchPriority="high" />
      {reduce || !fine ? null : (
        <div ref={layerRef} aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ clipPath: 'circle(0px at -500px -500px)' }}>
          <img src={src} alt="" className="h-full w-full object-cover brightness-125 saturate-125" />
        </div>
      )}
    </div>
  );
};

// Dot matrix reveal: a grid of dark dots over the photo dissolves after load.
export const DotMatrixReveal: React.FC = () => {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <div
      aria-hidden="true"
      className="fx-dotmatrix pointer-events-none absolute inset-0 z-10"
      style={{
        backgroundImage: 'radial-gradient(circle, #050505 1.6px, transparent 1.6px)',
        backgroundSize: '9px 9px',
        animation: 'dot-dissolve 1.4s ease-out 0.35s forwards',
      }}
    />
  );
};

// Cursor motion trail: fading ghost dots behind the pointer. Desktop only.
export const MotionTrail: React.FC = () => {
  const [ghosts, setGhosts] = useState<{ id: number; x: number; y: number }[]>([]);
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const lastRef = useRef(0);
  const idRef = useRef(0);

  useEffect(() => {
    if (!fine || reduce) return;
    const onMove = (e: MouseEvent) => {
      const now = performance.now();
      if (now - lastRef.current < 45) return;
      lastRef.current = now;
      const id = ++idRef.current;
      setGhosts((g) => [...g.slice(-9), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => setGhosts((g) => g.filter((p) => p.id !== id)), 600);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [fine, reduce]);

  if (!fine || reduce) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9998]">
      {ghosts.map((g) => (
        <span
          key={g.id}
          className="absolute h-1.5 w-1.5 rounded-full bg-accent"
          style={{ left: g.x - 3, top: g.y - 3, animation: 'trail-fade 0.6s ease-out forwards' }}
        />
      ))}
    </div>
  );
};

// Subtle cylinder tilt: cards lean a few degrees based on their position
// relative to the viewport center. Desktop only.
export const CylinderTilt: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!fine || reduce) return;
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const center = rect.top + rect.height / 2;
      const k = Math.max(-1, Math.min(1, (center - vh / 2) / (vh / 2)));
      el.style.transform = `perspective(1200px) rotateY(${(-k * 5).toFixed(2)}deg)`;
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [fine, reduce]);

  return (
    <div ref={ref} className={className} style={{ willChange: 'transform' }}>
      {children}
    </div>
  );
};
