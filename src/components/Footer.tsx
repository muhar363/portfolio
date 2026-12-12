import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUp } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { profile } from '../data';

const Footer: React.FC = () => {
  return (
    <footer className="bg-primary text-primary-foreground py-6 border-t-2 border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
        <span className="font-head text-lg uppercase tracking-tight text-primary-foreground">
          {profile.name}
        </span>

        <p className="font-mono text-xs font-bold text-primary-foreground/80 text-center">
          Terima kasih sudah mampir — sampai jumpa di baris kode berikutnya.
        </p>

        <div className="flex items-center gap-4 font-mono text-xs font-bold text-primary-foreground">
          <span>&copy; {new Date().getFullYear()} · {profile.location}</span>
          <motion.div whileTap={{ scale: 0.9, rotate: -4 }} whileHover={{ y: -3 }}>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="font-head text-xs uppercase border-2 border-border shadow-xs cursor-pointer"
            >
              <span>Top</span>
              <ArrowUp size={14} weight="bold" className="ml-1" />
            </Button>
          </motion.div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
