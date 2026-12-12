import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { stackCategories } from '../data';
import { SectionHeading, Reveal, Marquee } from './motion';

interface InteractiveCardProps {
  category: {
    readonly title: string;
    readonly items: readonly string[];
  };
}

const InteractiveStackCard: React.FC<InteractiveCardProps> = ({ category }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [activeItem, setActiveItem] = useState<string | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rX = ((y - centerY) / centerY) * -6;
    const rY = ((x - centerX) / centerX) * 6;

    setRotateX(rX);
    setRotateY(rY);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{
        rotateX,
        rotateY,
      }}
      transition={{ type: 'spring', stiffness: 350, damping: 25 }}
      style={{ transformStyle: 'preserve-3d' }}
      className="select-none"
    >
      <Card className="border-2 border-border bg-card shadow-md hover:shadow-xl hover:-translate-x-0.5 hover:-translate-y-0.5 transition-[transform,box-shadow,background-color] duration-150 relative overflow-hidden focus-visible:outline-2 focus-visible:outline-ring">
        <CardHeader className="border-b-2 border-border bg-muted/50 pb-3 flex flex-row items-center justify-between">
          <CardTitle className="font-head text-sm uppercase tracking-wider text-foreground">
            {category.title}
          </CardTitle>
          <span className="font-mono text-[10px] text-muted-foreground font-bold uppercase tabular">
            {category.items.length} ITEM
          </span>
        </CardHeader>
        <CardContent className="pt-5 pb-6">
          <ul className="space-y-3 font-mono text-sm font-bold text-foreground">
            {category.items.map((item) => {
              const selected = activeItem === item;
              return (
                <li
                  key={item}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveItem(selected ? null : item);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveItem(selected ? null : item);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  className={`flex items-center justify-between border-2 p-2 transition-[transform,background-color,border-color] cursor-pointer focus-visible:outline-2 focus-visible:outline-ring ${
                    selected
                      ? 'border-border bg-primary text-primary-foreground shadow-xs translate-x-0.5'
                      : 'border-transparent hover:border-border hover:bg-muted'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-primary border border-border inline-block" />
                    <span>{item}</span>
                  </span>
                  <span className="text-[10px] uppercase font-head text-muted-foreground bg-muted px-2 py-0.5 border border-border">
                    {selected ? 'AKTIF' : 'SIAP'}
                  </span>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>
    </motion.div>
  );
};

const Stack: React.FC = () => {
  const allItems = stackCategories.flatMap((c) => [...c.items]);
  return (
    <section id="stack" className="py-24 sm:py-28 border-b-2 border-border bg-muted/40 overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <SectionHeading
          index="03"
          eyebrow="Toolkit & Ekosistem"
          title={[{ t: 'Teknologi' }, { t: '&' }, { t: 'stack', accent: true }, { t: 'kerja', accent: true }]}
          desc="Perangkat lunak, runtime, dan protokol yang rutin saya gunakan untuk membangun arsitektur performa tinggi dan otomasi andal."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {stackCategories.map((category, i) => (
            <Reveal key={category.title} delay={i * 0.08}>
              <InteractiveStackCard category={category} />
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.15}>
          <div className="mt-10 border-y-2 border-border bg-card py-3">
            <Marquee>
              {allItems.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-2 whitespace-nowrap border-2 border-border bg-primary text-primary-foreground px-3 py-1 font-mono text-xs font-bold shadow-xs"
                >
                  <span className="h-2 w-2 bg-primary-foreground inline-block" aria-hidden="true" />
                  {item}
                </span>
              ))}
            </Marquee>
            <p className="mt-2 text-center font-mono text-[10px] uppercase text-muted-foreground">
              16 teknologi · arahkan kursor untuk menjeda
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default Stack;
