import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Check, Copy, Terminal, ArrowsOut, ArrowCounterClockwise } from '@phosphor-icons/react';
import { buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { codeLanguageLabels, codeSnippets, projects } from '../data';
import {
  SectionHeading,
  Reveal,
  FlipCard,
  CylinderCarousel,
  Genie,
  Burst,
  Skeleton,
  ProjectModal,
  FlyChip,
  AnimatePresence,
  usePrefersReducedMotion,
} from './motion';
import type { FlyPoint } from './motion';

type CodeLanguage = keyof typeof codeSnippets;
type CopyStatus = 'idle' | 'copied' | 'failed';
type RunState = 'idle' | 'running' | 'done';

const CodeViewer: React.FC = () => {
  const [activeTab, setActiveTab] = useState<CodeLanguage>('curl');
  const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle');
  const [burstKey, setBurstKey] = useState(0);
  const [runState, setRunState] = useState<RunState>('idle');
  const [runStep, setRunStep] = useState(0);
  const [fly, setFly] = useState<{ from: FlyPoint; to: FlyPoint; key: number } | null>(null);
  const flyKeyRef = useRef(0);
  const copyBtnRef = useRef<HTMLButtonElement>(null);
  const terminalIconRef = useRef<HTMLSpanElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const reduced = usePrefersReducedMotion();
  const languages = Object.keys(codeSnippets) as CodeLanguage[];

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const handleCopy = async () => {
    const text = codeSnippets[activeTab];
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const el = document.createElement('textarea');
        el.value = text;
        el.setAttribute('readonly', '');
        el.style.position = 'absolute';
        el.style.left = '-9999px';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setCopyStatus('copied');
      setBurstKey((k) => k + 1);
      const fromRect = copyBtnRef.current?.getBoundingClientRect();
      const toRect = terminalIconRef.current?.getBoundingClientRect();
      if (fromRect && toRect) {
        flyKeyRef.current += 1;
        setFly({
          from: { x: fromRect.left + fromRect.width / 2, y: fromRect.top + fromRect.height / 2 },
          to: { x: toRect.left + toRect.width / 2, y: toRect.top + toRect.height / 2 },
          key: flyKeyRef.current,
        });
      }
    } catch {
      setCopyStatus('failed');
    }
    setTimeout(() => setCopyStatus('idle'), 2000);
  };

  const handleRun = () => {
    if (runState === 'running') return;
    setRunState('running');
    setRunStep(0);
    const steps = [0, 1, 2];
    steps.forEach((s, i) => {
      timers.current.push(setTimeout(() => setRunStep(s), reduced ? 0 : 450 * (i + 1)));
    });
    timers.current.push(setTimeout(() => setRunState('done'), reduced ? 100 : 1600));
  };

  const runLabels = ['Mengetik perintah…', 'Mengirim ke api.kyio.web.id…', 'Membaca katalog…'];

  return (
    <div className="border-2 border-border bg-secondary text-secondary-foreground shadow-lg overflow-hidden flex flex-col">
      <div className="flex items-center justify-between px-4 py-2.5 border-b-2 border-border bg-primary text-primary-foreground font-head text-xs uppercase tracking-wider">
        <div className="flex items-center gap-2">
          <span ref={terminalIconRef} className="inline-flex">
            <Terminal size={16} weight="bold" />
          </span>
          <span>CONTOH_REQUEST</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRun}
            disabled={runState === 'running'}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 border-2 border-border bg-secondary text-secondary-foreground font-head text-[11px] uppercase shadow-xs active:translate-x-0.5 active:translate-y-0.5 hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring cursor-pointer disabled:opacity-60"
          >
            {runState === 'running' ? (
              <span className="inline-block h-3 w-3 border-2 border-current border-t-transparent rounded-full animate-spin" aria-hidden="true" />
            ) : runState === 'done' ? (
              <Check size={12} weight="bold" />
            ) : null}
            <span>{runState === 'running' ? 'JALAN…' : runState === 'done' ? 'SELESAI' : 'JALANKAN'}</span>
          </button>
          <span className="relative inline-flex">
            <button
              type="button"
              ref={copyBtnRef}
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 border-2 border-border bg-card text-card-foreground font-head text-[11px] uppercase shadow-xs active:translate-x-0.5 active:translate-y-0.5 hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring cursor-pointer"
              aria-label="Copy code sample"
            >
              {copyStatus === 'copied' ? (
                <>
                  <Check size={12} weight="bold" className="text-emerald-600" />
                  <span>TERUSALIN</span>
                </>
              ) : (
                <>
                  <Copy size={12} weight="bold" />
                  <span>SALIN</span>
                </>
              )}
            </button>
            <Burst burstKey={burstKey} />
          </span>
        </div>
      </div>

      <div role="tablist" aria-label="Code sample language" className="flex border-b-2 border-border/40 bg-secondary/90 px-3 pt-2 gap-1.5">
        {languages.map((lang) => (
          <button
            key={lang}
            type="button"
            role="tab"
            aria-selected={activeTab === lang}
            id={`tab-${lang}`}
            aria-controls={`panel-${lang}`}
            onClick={() => setActiveTab(lang)}
            className={`px-3 py-1 font-head text-xs uppercase border-2 border-b-0 transition-[background-color,color] focus-visible:outline-2 focus-visible:outline-ring cursor-pointer ${
              activeTab === lang
                ? 'bg-primary text-primary-foreground border-border font-bold'
                : 'bg-secondary text-secondary-foreground/85 border-transparent hover:text-secondary-foreground'
            }`}
          >
            {codeLanguageLabels[lang]}
          </button>
        ))}
      </div>

      <div
        id={`panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`tab-${activeTab}`}
        tabIndex={0}
        className="p-4 overflow-x-auto min-h-[120px] max-h-[220px] font-mono text-xs leading-relaxed text-secondary-foreground bg-secondary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-border"
      >
        <code>{codeSnippets[activeTab]}</code>
      </div>

      {/* Labour illusion + skeleton saat "menjalankan" */}
      {runState !== 'idle' && (
        <div className="border-t-2 border-border bg-secondary/90 px-4 py-3 font-mono text-xs">
          {runState === 'running' ? (
            <div className="space-y-2">
              <p className="text-secondary-foreground/80">{runLabels[runStep]}</p>
              <Skeleton className="h-3 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ) : (
            <div>
              <p className="text-primary font-bold">✓ GET /api/v2/all — respons ringkas (terverifikasi 12 Des 2026):</p>
              <pre className="mt-2 overflow-x-auto text-secondary-foreground/90">{`{
  "status": true,
  "result": { "total": 422, "categories": 13 }
}`}</pre>
            </div>
          )}
        </div>
      )}
      <FlyChip
        from={fly?.from ?? null}
        to={fly?.to ?? null}
        flyKey={fly?.key ?? 0}
        onDone={() => setFly(null)}
      />
    </div>
  );
};

const Projects: React.FC = () => {
  const [featured, ...otherProjects] = projects;
  const [modalId, setModalId] = useState<string | null>(null);
  const modalProject = modalId ? projects.find((p) => p.id === modalId) ?? null : null;

  return (
    <section id="work" className="py-24 sm:py-28 border-b-2 border-border bg-background overflow-hidden relative">
      {/* Record wall: strip kolase ubin di belakang heading */}
      <div
        className="absolute right-4 sm:right-10 top-10 hidden sm:grid grid-cols-6 gap-2 opacity-50 pointer-events-none"
        aria-hidden="true"
      >
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            className={`h-6 w-6 border-2 border-border ${i % 2 === 0 ? 'bg-primary' : 'bg-card'}`}
            style={{ transform: `rotate(${i % 2 === 0 ? -6 : 6}deg)` }}
          />
        ))}
      </div>
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
        <SectionHeading
          index="02"
          eyebrow="Projek"
          title={[{ t: 'Karya' }, { t: '&' }, { t: 'repositori', accent: true }, { t: 'aktif', accent: true }]}
          desc="Beberapa gateway API, platform bot pesan, dan workspace AI yang saya kembangkan."
        />

        <div className="space-y-8">
          {/* Featured Project: KyioAPI */}
          <Genie>
            <motion.div
              initial={{ rotateY: 8, opacity: 0 }}
              whileInView={{ rotateY: 0, opacity: 1 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ type: 'spring', stiffness: 160, damping: 20 }}
              style={{ transformPerspective: 1200 }}
              className="light-sweep relative border-2 border-border bg-card p-6 sm:p-8 shadow-xl overflow-hidden"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                <div className="lg:col-span-6 flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant="default" className="font-head text-[11px] uppercase border-2 border-border shadow-xs">
                        {featured.category}
                      </Badge>
                      <span className="font-mono text-xs text-muted-foreground font-bold tabular">
                        {featured.id}
                      </span>
                    </div>
                    <h3 className="font-head text-3xl sm:text-4xl tracking-tight text-foreground mt-2">
                      {featured.name}
                    </h3>
                    <p className="mt-3 text-base sm:text-lg font-sans font-bold text-foreground leading-snug">
                      {featured.summary}
                    </p>
                    <p className="mt-3 text-sm font-sans font-medium text-foreground/80 leading-relaxed">
                      {featured.description}
                    </p>

                    <div className="flex flex-wrap gap-2 mt-6">
                      {featured.tech.map((tech) => (
                        <span
                          key={tech}
                          className="px-2.5 py-1 font-mono text-xs font-bold uppercase bg-muted text-foreground border-2 border-border shadow-xs"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t-2 border-border flex items-center justify-between">
                    <div className="font-mono text-xs font-bold text-foreground">
                      <span className="font-head text-lg text-foreground mr-1.5 tabular">{featured.metric}</span>
                      <span className="text-muted-foreground">{featured.metricLabel}</span>
                    </div>
                    <a
                      href={featured.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        buttonVariants({ variant: 'default', size: 'default' }),
                        'font-head uppercase text-xs border-2 border-border shadow-md no-underline focus-visible:outline-2 focus-visible:outline-ring'
                      )}
                    >
                      {featured.cta} <ArrowUpRight size={16} weight="bold" className="ml-1" />
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <CodeViewer />
                </div>
              </div>
            </motion.div>
          </Genie>

          {/* Cylinder carousel: MZAI, Command Center & WabySoft — flip + shared element */}
          <Reveal delay={0.1}>
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground font-bold mb-3">
              Geser / jentik untuk melihat kartu — klik kartu untuk membalik, tombol perbesar untuk detail
            </p>
          </Reveal>
          <CylinderCarousel>
            {otherProjects.map((project, i) => (
              <motion.div
                key={project.id}
                style={{ rotate: i % 2 === 0 ? -1 : 1 }}
                whileHover={{ rotate: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 22 }}
              >
              <FlipCard
                label={project.name}
                className="h-[380px] sm:h-[360px]"
                front={
                  <motion.div layoutId={`project-${project.id}`} className="h-full">
                    <Card className="border-2 border-border bg-card shadow-md flex flex-col justify-between h-full">
                      <CardHeader className="border-b-2 border-border bg-muted/40 pb-4">
                        <div className="flex items-center justify-between mb-2">
                          <Badge variant="outline" className="font-head text-[11px] uppercase border-2 border-border bg-card shadow-xs">
                            {project.category}
                          </Badge>
                          <button
                            type="button"
                            aria-label={`Perbesar ${project.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setModalId(project.id);
                            }}
                            className="inline-flex p-1 border-2 border-border bg-primary shadow-xs hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 transition-[transform,box-shadow] text-primary-foreground focus-visible:outline-2 focus-visible:outline-ring cursor-pointer"
                          >
                            <ArrowsOut size={18} weight="bold" />
                          </button>
                        </div>
                        <CardTitle className="font-head text-2xl tracking-tight text-foreground">
                          {project.name}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-5 pb-6 flex-1 flex flex-col justify-between">
                        <p className="font-sans font-bold text-base text-foreground leading-snug">
                          {project.summary}
                        </p>
                        <div className="mt-8 pt-5 border-t-2 border-border flex items-center justify-between font-mono text-xs font-bold text-foreground">
                          <div>
                            <span className="font-head text-base text-foreground mr-1.5">{project.metric}</span>
                            <span className="text-muted-foreground">{project.metricLabel}</span>
                          </div>
                          <span className="inline-flex items-center gap-1 font-head uppercase text-xs">
                            <ArrowCounterClockwise size={14} weight="bold" /> Balik
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                }
                back={
                  <Card className="border-2 border-border bg-primary text-primary-foreground shadow-md flex flex-col justify-between h-full">
                    <CardHeader className="border-b-2 border-border pb-4">
                      <CardTitle className="font-head text-2xl tracking-tight">
                        {project.name} — Detail
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-5 pb-6 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-sm font-sans font-medium leading-relaxed">
                          {project.description}
                        </p>
                        <div className="flex flex-wrap gap-2 mt-6">
                          {project.tech.map((tech) => (
                            <span
                              key={tech}
                              className="px-2 py-0.5 font-mono text-xs font-bold uppercase bg-card text-card-foreground border-2 border-border shadow-xs"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="mt-8 pt-5 border-t-2 border-border">
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 font-head uppercase text-xs border-2 border-border bg-card text-card-foreground px-3 py-1.5 shadow-xs no-underline"
                        >
                          {project.cta} <ArrowUpRight size={14} weight="bold" />
                        </a>
                      </div>
                    </CardContent>
                  </Card>
                }
              />
              </motion.div>
            ))}
          </CylinderCarousel>
        </div>
      </div>

      <AnimatePresence>
        {modalProject && (
          <ProjectModal id={modalProject.id} onClose={() => setModalId(null)}>
            <div className="p-6 sm:p-8">
              <Badge variant="default" className="font-head text-[11px] uppercase border-2 border-border shadow-xs">
                {modalProject.category}
              </Badge>
              <h3 className="font-head text-3xl tracking-tight mt-3">{modalProject.name}</h3>
              <p className="mt-3 font-sans font-bold text-base leading-snug">{modalProject.summary}</p>
              <p className="mt-3 text-sm font-medium text-foreground/80 leading-relaxed">
                {modalProject.description}
              </p>
              <div className="flex flex-wrap gap-2 mt-6">
                {modalProject.tech.map((tech) => (
                  <span
                    key={tech}
                    className="px-2.5 py-1 font-mono text-xs font-bold uppercase bg-muted border-2 border-border shadow-xs"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <div className="mt-8 pt-6 border-t-2 border-border flex items-center justify-between">
                <span className="font-mono text-xs font-bold">
                  <span className="font-head text-lg mr-1.5">{modalProject.metric}</span>
                  <span className="text-muted-foreground">{modalProject.metricLabel}</span>
                </span>
                <a
                  href={modalProject.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: 'default', size: 'default' }),
                    'font-head uppercase text-xs border-2 border-border shadow-md no-underline'
                  )}
                >
                  {modalProject.cta} <ArrowUpRight size={16} weight="bold" className="ml-1" />
                </a>
              </div>
            </div>
          </ProjectModal>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Projects;
