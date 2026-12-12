import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, BookOpen } from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { capabilities } from '../data';
import { SectionHeading, Reveal } from './motion';

/* Detail tambahan per capability — diringkas dari data.ts & CONTEXT.md,
   bukan fitur baru yang dikarang. */
const extraDetail: Record<string, string> = {
  '01': 'Capability yang dilayani: AI, media, scraping, dan automation — satu pintu, respons JSON terstruktur.',
  '02': 'Baileys + plugin dinamis + manajemen sesi; perintah modular yang bisa ditambah tanpa restart.',
  '03': 'Chat multi-model, file context, export dokumen, dan Provider Fallback saat model utama gagal.',
  '04': 'Schema JSON rapi, penanganan error yang andal, dan pipeline yang mudah dirawat.',
};

const COLLAGE_TILES = [
  { r: 0, c: 0 }, { r: 0, c: 2 }, { r: 1, c: 1 }, { r: 1, c: 3 },
  { r: 2, c: 0 }, { r: 2, c: 2 }, { r: 0, c: 4 }, { r: 2, c: 4 },
];

const About: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<string | null>(null);

  return (
    <section id="about" className="py-24 sm:py-28 border-b-2 border-border bg-muted/40 relative overflow-hidden">
      {/* Grid collage: ubin-ubin dekoratif yang berputar saat hover */}
      <div
        className="absolute right-4 sm:right-10 top-16 grid grid-cols-5 gap-2 opacity-60 pointer-events-none"
        aria-hidden="true"
      >
        {COLLAGE_TILES.map((t, i) => (
          <motion.span
            key={i}
            className="h-6 w-6 sm:h-8 sm:w-8 border-2 border-border bg-primary"
            style={{ gridRow: t.r + 1, gridColumn: t.c + 1 }}
            whileHover={{ rotate: 45, scale: 1.15 }}
            animate={{ rotate: [0, 3, 0], y: [0, -3, 0] }}
            transition={{ duration: 4 + i * 0.4, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
      </div>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
        <SectionHeading
          index="01"
          eyebrow="Pendekatan"
          title={[{ t: 'Fokus' }, { t: 'pada' }, { t: 'fungsi', accent: true }, { t: '&' }, { t: 'performa.', accent: true }]}
          desc="Membangun sistem dengan struktur data yang terprediksi, penanganan error yang jelas, dan arsitektur yang mudah dirawat untuk jangka panjang."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {capabilities.map((item, i) => {
            const open = openIdx === item.index;
            const standout = i === 0; // Von Restorff: kartu pertama dibedakan
            return (
              <Reveal key={item.index} delay={i * 0.08}>
                <Card
                  className={`border-2 border-border shadow-md transition-[transform,box-shadow] duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-lg group focus-within:ring-2 focus-within:ring-ring h-full ${
                    standout ? 'bg-primary text-primary-foreground' : 'bg-card'
                  }`}
                >
                  <CardHeader className={`flex flex-row items-center justify-between border-b-2 border-border pb-3 ${standout ? '' : 'bg-muted/60'}`}>
                    <span className="font-mono text-xs font-bold">
                      BIDANG / {item.index}
                    </span>
                    <ArrowUpRight
                      size={18}
                      weight="bold"
                      className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                      aria-hidden="true"
                    />
                  </CardHeader>
                  <CardContent className="pt-5 pb-6">
                    <CardTitle className="font-head text-xl tracking-tight">
                      {item.title}
                    </CardTitle>
                    <p className={`mt-3 text-sm font-sans font-medium leading-relaxed ${standout ? '' : 'text-foreground/80'}`}>
                      {item.desc}
                    </p>
                    <motion.div
                      initial={false}
                      animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                      className="overflow-hidden"
                    >
                      <p className={`mt-3 text-sm font-sans leading-relaxed border-t-2 pt-3 ${standout ? 'border-primary-foreground/30' : 'border-border/30'}`}>
                        {extraDetail[item.index]}
                      </p>
                    </motion.div>
                    <button
                      type="button"
                      onClick={() => setOpenIdx(open ? null : item.index)}
                      aria-expanded={open}
                      className={`mt-4 inline-flex items-center gap-1.5 font-head text-xs uppercase border-2 border-border px-2.5 py-1 shadow-xs cursor-pointer active:translate-x-0.5 active:translate-y-0.5 ${standout ? 'bg-card text-card-foreground' : 'bg-primary text-primary-foreground'}`}
                    >
                      <BookOpen size={14} weight="bold" />
                      {open ? 'Tutup detail' : 'Buka detail'}
                    </button>
                  </CardContent>
                </Card>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default About;
