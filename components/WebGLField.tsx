import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useFinePointer } from './motion';

// WebGL particle field: a slow-turning disc of cyan/white points with a
// liquid sine wave running through it, plus mouse parallax.
// Purpose (R-19): depth behind the Projects carousel without changing the
// dark identity; the wave is the "liquid distortion" reel effect in 3D.
// Desktop + WebGL only. Everything else keeps the static dot-grid
// fallback underneath (also the loading state while three.js loads).
// Guards: fine pointer, no reduced motion, a real WebGL context, and
// try/catch around renderer creation — any failure leaves the fallback.

function isWebGLAvailable(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    if (typeof window.WebGLRenderingContext === 'undefined') return false;
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    return !!gl && gl instanceof window.WebGLRenderingContext;
  } catch {
    return false;
  }
}

export const WebGLField: React.FC = () => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (reduce || !fine) return;
    if (!isWebGLAvailable()) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;

    import('three')
      .then((THREE) => {
        if (cancelled) return;
        const wrap = wrapRef.current;
        if (!wrap) return;
        try {
          const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          renderer.domElement.style.width = '100%';
          renderer.domElement.style.height = '100%';
          renderer.domElement.style.display = 'block';
          renderer.domElement.setAttribute('aria-hidden', 'true');
          wrap.appendChild(renderer.domElement);

          const scene = new THREE.Scene();
          const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
          camera.position.set(0, 0, 9);

          const COUNT = 800;
          const positions = new Float32Array(COUNT * 3);
          const colors = new Float32Array(COUNT * 3);
          const base = new Float32Array(COUNT * 3);
          const cyan = new THREE.Color('#00f2fe');
          const white = new THREE.Color('#ffffff');
          for (let i = 0; i < COUNT; i++) {
            // Wide disc, denser toward the middle.
            const r = Math.pow(Math.random(), 0.6) * 13;
            const a = Math.random() * Math.PI * 2;
            const x = Math.cos(a) * r;
            const y = (Math.random() - 0.5) * 5;
            const z = (Math.random() - 0.5) * 4 - 1;
            positions[i * 3] = x;
            positions[i * 3 + 1] = y;
            positions[i * 3 + 2] = z;
            base[i * 3] = x;
            base[i * 3 + 1] = y;
            base[i * 3 + 2] = z;
            const c = Math.random() < 0.72 ? cyan : white;
            colors[i * 3] = c.r;
            colors[i * 3 + 1] = c.g;
            colors[i * 3 + 2] = c.b;
          }
          const geo = new THREE.BufferGeometry();
          geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
          geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
          const mat = new THREE.PointsMaterial({
            size: 0.055,
            vertexColors: true,
            transparent: true,
            opacity: 0.7,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            sizeAttenuation: true,
          });
          const points = new THREE.Points(geo, mat);
          scene.add(points);

          const resize = () => {
            const w = wrap.clientWidth || 1;
            const h = wrap.clientHeight || 1;
            renderer.setSize(w, h, false);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
          };
          resize();
          const ro = new ResizeObserver(resize);
          ro.observe(wrap);

          let mx = 0;
          let my = 0;
          let tx = 0;
          let ty = 0;
          const onMove = (e: PointerEvent) => {
            const rect = wrap.getBoundingClientRect();
            tx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
            ty = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
          };
          wrap.addEventListener('pointermove', onMove);

          let raf = 0;
          const clock = new THREE.Clock();
          const tick = () => {
            const t = clock.getElapsedTime();
            mx += (tx - mx) * 0.04;
            my += (ty - my) * 0.04;
            const pos = geo.attributes.position as THREE.BufferAttribute;
            const arr = pos.array as Float32Array;
            for (let i = 0; i < COUNT; i++) {
              const bx = base[i * 3];
              const by = base[i * 3 + 1];
              const bz = base[i * 3 + 2];
              // Liquid wave running through the disc.
              arr[i * 3 + 1] = by + Math.sin(t * 0.6 + bx * 0.35 + bz * 0.5) * 0.35;
              arr[i * 3] = bx + Math.sin(t * 0.4 + by * 0.5) * 0.12;
            }
            pos.needsUpdate = true;
            points.rotation.y = t * 0.02 + mx * 0.12;
            points.rotation.x = my * 0.08;
            renderer.render(scene, camera);
            raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
          setReady(true);

          cleanup = () => {
            cancelAnimationFrame(raf);
            ro.disconnect();
            wrap.removeEventListener('pointermove', onMove);
            geo.dispose();
            mat.dispose();
            renderer.dispose();
            if (renderer.domElement.parentElement === wrap) {
              wrap.removeChild(renderer.domElement);
            }
          };
        } catch {
          // WebGL failed after the support check: stay on the fallback.
        }
      })
      .catch(() => {
        // three.js chunk failed to load: stay on the fallback.
      });

    return () => {
      cancelled = true;
      if (cleanup) cleanup();
    };
  }, [reduce, fine]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={`webgl-field pointer-events-none absolute inset-0 overflow-hidden${ready ? ' ready' : ''}`}
    >
      {/* Static fallback: dot grid, always there; the canvas fades in over it. */}
      <div
        className="fx-dotgrid absolute inset-0"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(0,242,254,0.16) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
          opacity: ready ? 0.35 : 0.6,
          transition: 'opacity 1s ease',
        }}
      />
    </div>
  );
};

export default WebGLField;
