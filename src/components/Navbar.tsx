import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { List, X } from '@phosphor-icons/react';
import { profile } from '../data';
import { ScrollProgress } from './motion';

const navLinks = [
  { label: 'Tentang', href: '#about' },
  { label: 'Projek', href: '#work' },
  { label: 'Stack', href: '#stack' },
  { label: 'Kontak', href: '#contact' },
];

const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('#top');

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  /* Active section — recognition over recall: nav menandai posisi saat ini */
  useEffect(() => {
    const ids = ['about', 'work', 'stack', 'contact'];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(`#${entry.target.id}`);
        }
      },
      { rootMargin: '-30% 0px -60% 0px' }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const scrollTo = (href: string) => {
    setOpen(false);
    const element = document.querySelector(href);
    element?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <ScrollProgress />
      <header
        className={`fixed top-0 left-0 right-0 z-50 bg-background border-b-2 border-border transition-[box-shadow] duration-150 ${
          scrolled ? 'shadow-md' : ''
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16 sm:h-20">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-head text-xl tracking-tight text-foreground flex items-center gap-1.5 group no-underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            <span>{profile.name}</span>
            <span className="bg-primary text-primary-foreground border-2 border-border px-1.5 py-0.5 text-xs font-mono font-bold shadow-xs group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
              _
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2" aria-label="Main Navigation">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo(link.href);
                }}
                aria-current={active === link.href ? 'true' : undefined}
                className={`font-sans font-bold text-sm text-foreground px-3 py-1.5 border-2 transition-[background-color,border-color,box-shadow] no-underline ${
                  active === link.href
                    ? 'border-border bg-primary text-primary-foreground shadow-xs'
                    : 'border-transparent hover:border-border hover:bg-card hover:shadow-xs focus-visible:border-border focus-visible:bg-card focus-visible:shadow-xs focus-visible:outline-none'
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Mobile Menu Button */}
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            onClick={() => setOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 border-2 border-border bg-card shadow-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none focus-visible:outline-2 focus-visible:outline-ring cursor-pointer"
          >
            {open ? <X size={20} weight="bold" /> : <List size={20} weight="bold" />}
          </button>
        </div>

        {/* Mobile Dropdown — origin awareness: tumbuh dari tombol */}
        <AnimatePresence>
          {open && (
            <motion.div
              id="mobile-menu"
              className="md:hidden border-t-2 border-border bg-background px-6 py-5 shadow-lg origin-top-right"
              initial={{ opacity: 0, scale: 0.92, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: -6 }}
              transition={{ type: 'spring', stiffness: 380, damping: 26 }}
            >
              <nav className="flex flex-col space-y-3" aria-label="Mobile Navigation">
                {navLinks.map((link, i) => (
                  <motion.a
                    key={link.label}
                    href={link.href}
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * i }}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo(link.href);
                    }}
                    className={`font-head text-base border-2 border-border p-3 shadow-xs active:translate-x-0.5 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-ring ${
                      active === link.href ? 'bg-primary text-primary-foreground' : 'bg-card text-foreground'
                    }`}
                  >
                    {link.label}
                  </motion.a>
                ))}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
};

export default Navbar;
