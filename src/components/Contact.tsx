import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, GithubLogo, TelegramLogo, WhatsappLogo, Check, Copy } from '@phosphor-icons/react';
import { Badge } from '@/components/ui/badge';
import { contactLinks } from '../data';
import { Reveal, Genie, Burst, Hyperspace, FlyChip } from './motion';
import type { FlyPoint } from './motion';

const iconMap = {
  GitHub: GithubLogo,
  WhatsApp: WhatsappLogo,
  Telegram: TelegramLogo,
} as const;

const Contact: React.FC = () => {
  const [copied, setCopied] = useState<string | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const [fly, setFly] = useState<{ from: FlyPoint; to: FlyPoint; key: number } | null>(null);
  const flyKeyRef = useRef(0);
  const copyBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const linkIconRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const handleCopy = async (handle: string, title: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(handle);
      }
      setCopied(title);
      setBurstKey((k) => k + 1);
      const fromRect = copyBtnRefs.current[title]?.getBoundingClientRect();
      const toRect = linkIconRefs.current[title]?.getBoundingClientRect();
      if (fromRect && toRect) {
        flyKeyRef.current += 1;
        setFly({
          from: { x: fromRect.left + fromRect.width / 2, y: fromRect.top + fromRect.height / 2 },
          to: { x: toRect.left + toRect.width / 2, y: toRect.top + toRect.height / 2 },
          key: flyKeyRef.current,
        });
      }
      setTimeout(() => setCopied((c) => (c === title ? null : c)), 2000);
    } catch {
      /* clipboard tidak tersedia — tautan tetap bisa diklik */
    }
  };

  return (
    <section id="contact" className="py-24 sm:py-28 border-b-2 border-border bg-secondary text-secondary-foreground overflow-hidden">
      <Hyperspace className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-3xl mb-14 sm:mb-16">
          <Reveal>
            <Badge variant="default" className="font-head text-xs uppercase mb-3 border-2 border-border shadow-xs text-primary-foreground">
              04 / Kontak
            </Badge>
          </Reveal>
          <h2 className="font-head text-3xl sm:text-6xl leading-tight tracking-tight text-secondary-foreground">
            Mari{' '}
            <span className="bg-primary text-primary-foreground px-2 py-0.5 border-2 border-border shadow-sm inline-block rotate-1">
              terhubung
            </span>
          </h2>
          <Reveal delay={0.1}>
            <p className="mt-5 text-base sm:text-lg font-sans font-medium text-secondary-foreground/90 leading-relaxed">
              Tertarik berdiskusi seputar integrasi API, bot WhatsApp, atau proyek otomasi? Silakan hubungi saya melalui saluran di bawah.
            </p>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {contactLinks.map((link, i) => {
            const Icon = iconMap[link.title as keyof typeof iconMap];
            const isCopied = copied === link.title;
            return (
              <Reveal key={link.title} delay={i * 0.08}>
                <Genie>
                  <motion.div
                    whileTap={{ scale: 0.97 }}
                    className="border-2 border-border bg-card text-card-foreground p-6 flex flex-col justify-between group shadow-md hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-ring transition-[transform,box-shadow] duration-200 h-full"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-6">
                        <span className="w-12 h-12 border-2 border-border bg-primary text-primary-foreground flex items-center justify-center shadow-xs">
                          <Icon size={26} weight="bold" />
                        </span>
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          ref={(el) => {
                            linkIconRefs.current[link.title] = el;
                          }}
                          aria-label={`Buka ${link.title}`}
                          className="text-foreground group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                        >
                          <ArrowUpRight size={20} weight="bold" />
                        </a>
                      </div>
                      <span className="font-mono text-xs font-bold uppercase text-muted-foreground block mb-1">
                        {link.label}
                      </span>
                      <h3 className="font-head text-2xl tracking-tight text-foreground">
                        {link.title}
                      </h3>
                    </div>
                    <div className="mt-6 pt-4 border-t-2 border-border flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-foreground truncate">
                        {link.handle}
                      </span>
                      <span className="relative inline-flex shrink-0">
                        <button
                          type="button"
                          ref={(el) => {
                            copyBtnRefs.current[link.title] = el;
                          }}
                          onClick={() => void handleCopy(link.handle, link.title)}
                          className="inline-flex items-center gap-1 px-2 py-1 border-2 border-border bg-primary text-primary-foreground font-head text-[11px] uppercase shadow-xs active:translate-x-0.5 active:translate-y-0.5 cursor-pointer"
                          aria-label={`Salin ${link.title}`}
                        >
                          {isCopied ? (
                            <>
                              <Check size={12} weight="bold" /> Disalin
                            </>
                          ) : (
                            <>
                              <Copy size={12} weight="bold" /> Salin
                            </>
                          )}
                        </button>
                        {isCopied && <Burst burstKey={burstKey} />}
                      </span>
                    </div>
                  </motion.div>
                </Genie>
              </Reveal>
            );
          })}
        </div>
      </Hyperspace>
      <FlyChip
        from={fly?.from ?? null}
        to={fly?.to ?? null}
        flyKey={fly?.key ?? 0}
        onDone={() => setFly(null)}
      />
    </section>
  );
};

export default Contact;
