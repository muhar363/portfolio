import React, { useEffect, useState, useRef } from 'react';

export const InteractiveCursor: React.FC = () => {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [trail, setTrail] = useState<{ x: number; y: number; id: number }[]>([]);

  const cursorDotRef = useRef<HTMLDivElement>(null);
  const cursorRingRef = useRef<HTMLDivElement>(null);
  const mousePos = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });
  const lastTrailRef = useRef(0);

  useEffect(() => {
    // Only enable custom cursor if fine pointer (desktop / mouse)
    const mediaQuery = window.matchMedia('(pointer: fine)');
    if (!mediaQuery.matches) return;

    const onMouseMove = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
      if (!isVisible) setIsVisible(true);

      if (cursorDotRef.current) {
        cursorDotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
      }

      // Motion trail: salinan kotak yang memudar (desktop saja, maks 6)
      const now = performance.now();
      if (now - lastTrailRef.current > 45) {
        lastTrailRef.current = now;
        setTrail((prev) => [...prev.slice(-5), { x: e.clientX, y: e.clientY, id: now }]);
      }
    };

    const onMouseDown = () => setIsPressed(true);
    const onMouseUp = () => setIsPressed(false);
    const onMouseLeave = () => setIsVisible(false);
    const onMouseEnter = () => setIsVisible(true);

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('mouseenter', onMouseEnter);

    // Track interactive elements
    const checkHover = () => {
      const interactives = document.querySelectorAll('a, button, input, textarea, select, [role="button"], .interactive, .cursor-pointer');
      interactives.forEach((el) => {
        el.addEventListener('mouseenter', () => setIsHovered(true));
        el.addEventListener('mouseleave', () => setIsHovered(false));
      });
    };

    checkHover();
    const observer = new MutationObserver(checkHover);
    observer.observe(document.body, { childList: true, subtree: true });

    // Smooth follower animation loop
    let animId: number;
    const render = () => {
      // Linear interpolation for smooth trailing ring
      ringPos.current.x += (mousePos.current.x - ringPos.current.x) * 0.2;
      ringPos.current.y += (mousePos.current.y - ringPos.current.y) * 0.2;

      if (cursorRingRef.current) {
        cursorRingRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%)`;
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
      observer.disconnect();
    };
  }, [isVisible]);

  return (
    <div className={`pointer-events-none fixed inset-0 z-50 transition-opacity duration-300 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
      {/* Motion trail */}
      {trail.map((p, i) => (
        <div
          key={p.id}
          className="fixed top-0 left-0 h-2 w-2 bg-primary/60 border border-border pointer-events-none"
          style={{
            transform: `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%)`,
            opacity: 0.08 + i * 0.05,
          }}
        />
      ))}
      {/* Precision Center Dot */}
      <div
        ref={cursorDotRef}
        className={`fixed top-0 left-0 w-2.5 h-2.5 bg-primary border border-border transition-[width,height,background-color] duration-150 pointer-events-none rounded-none shadow-xs ${
          isPressed ? 'scale-75 bg-foreground' : isHovered ? 'scale-150 bg-primary' : 'scale-100'
        }`}
        style={{ willChange: 'transform' }}
      />

      {/* Kinetic Interactive Follower Ring */}
      <div
        ref={cursorRingRef}
        className={`fixed top-0 left-0 border-2 border-primary transition-[width,height,opacity,border-color,background-color] duration-200 pointer-events-none rounded-none ${
          isPressed
            ? 'w-14 h-14 bg-primary/20 border-primary scale-90 -rotate-6'
            : isHovered
            ? 'w-12 h-12 bg-primary/10 border-primary scale-110 rotate-3'
            : 'w-8 h-8 border-primary/50 bg-transparent rotate-0'
        }`}
        style={{ willChange: 'transform' }}
      />
    </div>
  );
};
