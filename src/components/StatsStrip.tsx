import React from 'react';
import { CountUp, ParticleMorph, Reveal, DotMatrix } from './motion';
import { stats } from '../data';

/* Strip statistik — angka TERVERIFIKASI saja (12 Des 2026):
   422 endpoint KyioAPI (GET /api/v2/all), 13 kategori,
   4 produk, 16 teknologi stack (dari data.ts). */
const StatsStrip: React.FC = () => (
  <section aria-label="Statistik" className="border-b-2 border-border bg-secondary text-secondary-foreground overflow-hidden relative">
    <div className="absolute inset-0 opacity-40 pointer-events-none" aria-hidden="true">
      <DotMatrix className="h-full w-full" />
    </div>
    <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.08}>
            <div className="border-2 border-border bg-card text-card-foreground p-4 sm:p-5 shadow-md hover:-translate-y-0.5 transition-transform">
              <div className="font-head text-3xl sm:text-5xl leading-none tracking-tight">
                <ParticleMorph value={String(s.value)} />
                {s.suffix ? <span>{s.suffix}</span> : null}
              </div>
              <div className="mt-2 font-mono text-[11px] sm:text-xs font-bold uppercase text-muted-foreground">
                {s.label}
              </div>
              <div className="mt-3 h-1 w-full bg-muted border border-border overflow-hidden">
                <div
                  className="h-full bg-primary"
                  style={{ width: `${Math.min(100, (s.value / 422) * 100)}%` }}
                />
              </div>
              <div className="mt-2 font-mono text-[10px] text-muted-foreground tabular">
                <CountUp to={s.value} /> {s.note}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
      <p className="mt-5 font-mono text-[11px] text-secondary-foreground/85">
        * Angka KyioAPI terverifikasi live 12 Des 2026 via GET /api/v2/all.
      </p>
    </div>
  </section>
);

export default StatsStrip;
