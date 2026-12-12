import React, { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Coffee, Quotes, PaperPlaneRight, X, Sparkle, Spinner, ChatCenteredDots, HandWaving } from '@phosphor-icons/react';
import { scrapeJagokata } from '@/lib/jagokata';

/* Lazy-load viewer 3D (three.js berat) supaya bundle awal tetap ramping. */
const Mimo3DViewer = lazy(() =>
  import('./Mimo3DViewer').then((m) => ({ default: m.Mimo3DViewer }))
);

type Mood = 'idle' | 'drag' | 'happy' | 'thinking' | 'coffee' | 'wave';

const COMPANION_IDLE_QUIPS = [
  'Siap menemani koding hari ini.',
  'Tarik aku ke mana saja sesukamu.',
  'Ada pertanyaan seputar API atau koding? Tanya saja.',
  'Kode bersih dan arsitektur rapi.',
  'Klik aku untuk berdiskusi langsung.',
];

const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export const InteractiveMascot: React.FC = () => {
  const [mood, setMood] = useState<Mood>('idle');
  const [isDragging, setIsDragging] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [speech, setSpeech] = useState<string>('Halo! Aku Mimo, asisten companion kamu. Tanya apa saja seputar koding.');
  const [authorLabel, setAuthorLabel] = useState<string>('Mimo');
  const [quipIdx, setQuipIdx] = useState(0);
  const [currentTimeStr, setCurrentTimeStr] = useState<string>('');

  const mascotRef = useRef<HTMLDivElement>(null);

  // Live time ticker
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hrs = now.getHours().toString().padStart(2, '0');
      const mins = now.getMinutes().toString().padStart(2, '0');
      setCurrentTimeStr(`${hrs}:${mins} WIB`);
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  // Cycle idle speech quips
  useEffect(() => {
    if (isOpen || isDragging) return;
    const timer = setInterval(() => {
      setQuipIdx((prev) => (prev + 1) % COMPANION_IDLE_QUIPS.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [isOpen, isDragging]);

  // Clean emoji & format text
  const cleanResponse = (raw: string): string => {
    const stripped = raw
      .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F900}-\u{1F9FF}\u{1F018}-\u{1F270}\u{2388}\u{2B05}\u{2B06}\u{2B07}\u{2B1B}\u{2B1C}\u{2B50}\u{2B55}\u{1F004}\u{1F0CF}\u{1F18E}]/gu, '')
      .replace(/\*\*/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    return stripped.length > 280 ? stripped.slice(0, 280) + '...' : stripped;
  };

  // Seamless AI query with real-time temporal and developer context
  const askMimoAI = useCallback(async (promptText: string) => {
    if (!promptText.trim()) return;
    setAiLoading(true);
    setMood('thinking');
    setSpeech('Sedang berpikir...');
    setAuthorLabel('Mimo');

    // Build real-time date/time context
    const now = new Date();
    const dayName = DAYS_ID[now.getDay()];
    const dateNum = now.getDate();
    const monthName = MONTHS_ID[now.getMonth()];
    const year = now.getFullYear();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const timeInfo = `Hari ini adalah ${dayName}, ${dateNum} ${monthName} ${year}, pukul ${hours}:${minutes} WIB. Lokasi developer: Pontianak, Indonesia. Portfolio developer: MUH4R (High-Performance API Engineer & Automation Specialist).`;

    // Contextual system prompt prefix
    const enrichedPrompt = `[Konteks Waktu & Sistem: ${timeInfo}] ${promptText.trim()}`;

    const apiKey = 'kyio';
    const endpoints = [
      `https://api.kyio.web.id/api/v2/ai/mimo-v2-5-pro?q=${encodeURIComponent(enrichedPrompt)}&apikey=${apiKey}`,
      `https://api.kyio.web.id/api/v2/ai/gpt-5-6-terra?q=${encodeURIComponent(enrichedPrompt)}&apikey=${apiKey}`,
      `https://api.kyio.web.id/api/v2/ai/gpt-5-6-luna?q=${encodeURIComponent(enrichedPrompt)}&apikey=${apiKey}`,
      `https://api.kyio.web.id/api/v2/ai/deepseek-v4-flash?q=${encodeURIComponent(enrichedPrompt)}&apikey=${apiKey}`,
    ];

    for (const url of endpoints) {
      try {
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          const candidate = data.result?.result || data.result || data.response;
          if (typeof candidate === 'string' && candidate.trim()) {
            const cleaned = cleanResponse(candidate.trim());
            if (cleaned) {
              setSpeech(cleaned);
              setMood('happy');
              setAiLoading(false);
              return;
            }
          }
        }
      } catch {
        // Try next fallback endpoint
      }
    }

    setSpeech('Siap. Tanyakan seputar koding, arsitektur REST API, atau tanggal hari ini.');
    setMood('idle');
    setAiLoading(false);
  }, []);

  const fetchQuote = async () => {
    setAiLoading(true);
    setMood('thinking');
    try {
      const res = await scrapeJagokata();
      setAuthorLabel(`Kutipan: ${res.author}`);
      setSpeech(`"${cleanResponse(res.quote)}"`);
      setMood('happy');
    } catch {
      setSpeech('Tetap konsisten dan terus berkarya.');
    } finally {
      setAiLoading(false);
      setTimeout(() => setMood('idle'), 3000);
    }
  };

  const beriKopi = () => {
    setMood('coffee');
    setAuthorLabel('Mimo');
    setSpeech('Secangkir kopi hangat sudah siap. Energi bertambah, fokus koding makin tajam.');
    setTimeout(() => setMood('idle'), 3000);
  };

  const sapaMimo = () => {
    setMood('wave');
    setAuthorLabel('Mimo');
    setSpeech('Halo. Senang kamu menjelajahi website ini. Mau berdiskusi atau tanya hal teknis?');
    setTimeout(() => setMood('idle'), 3000);
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || aiLoading) return;
    const text = chatInput.trim();
    setChatInput('');
    void askMimoAI(text);
  };

  return (
    <motion.div
      ref={mascotRef}
      drag
      dragMomentum={false}
      dragElastic={0.15}
      onDragStart={() => {
        setIsDragging(true);
        setMood('drag');
      }}
      onDragEnd={() => {
        setIsDragging(false);
        setMood('idle');
      }}
      className="fixed top-[48%] right-1.5 sm:right-3 z-50 select-none cursor-grab active:cursor-grabbing"
      style={{ touchAction: 'none' }}
    >
      {/* Interactive AI Chat & Dialogue Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            className="absolute bottom-20 -right-1 sm:right-0 w-[min(320px,calc(100vw-24px))] border-2 border-border bg-card p-3.5 shadow-2xl overflow-hidden font-sans"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b-2 border-border pb-2 mb-2.5">
              <div className="flex items-center gap-1.5 font-head text-[11px] uppercase tracking-wider text-foreground">
                <Sparkle size={13} weight="bold" className="text-primary" />
                <span>Mimo (Companion Assistant)</span>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 border border-border bg-muted hover:bg-destructive hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-ring cursor-pointer"
                aria-label="Tutup dialog Mimo"
              >
                <X size={12} weight="bold" />
              </button>
            </div>

            {/* Dialogue Bubble */}
            <div className="border-2 border-border bg-background p-2.5 shadow-xs mb-2.5">
              <div className="flex items-center justify-between text-[9px] font-mono text-muted-foreground uppercase mb-1">
                <span>{authorLabel}</span>
                <span className="text-primary font-bold">{currentTimeStr || 'ONLINE'}</span>
              </div>
              <p className="font-sans font-bold text-xs text-foreground leading-relaxed">
                {speech}
              </p>
            </div>

            {/* AI Chat Input Form */}
            <form onSubmit={handleChatSubmit} className="flex gap-1 mb-2.5">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Tanya apa saja ke Mimo..."
                className="flex-1 px-2.5 py-1 border-2 border-border bg-background text-xs font-sans placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
              />
              <button
                type="submit"
                disabled={aiLoading || !chatInput.trim()}
                className="px-3 py-1 border-2 border-border bg-primary text-primary-foreground font-head text-xs shadow-xs hover:bg-primary-hover active:translate-x-0.5 active:translate-y-0.5 disabled:opacity-50 flex items-center justify-center cursor-pointer"
                aria-label="Kirim pertanyaan ke Mimo"
              >
                {aiLoading ? <Spinner size={12} className="animate-spin" /> : <PaperPlaneRight size={12} weight="bold" />}
              </button>
            </form>

            {/* Quick Actions */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => void fetchQuote()}
                disabled={aiLoading}
                className="inline-flex items-center justify-center gap-1 px-2 py-1 border-2 border-border bg-card text-foreground font-head text-[10px] uppercase shadow-xs active:translate-x-0.5 active:translate-y-0.5 hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
              >
                <Quotes size={11} weight="bold" />
                <span>Kutipan</span>
              </button>
              <button
                type="button"
                onClick={sapaMimo}
                className="inline-flex items-center justify-center gap-1 px-2 py-1 border-2 border-border bg-card text-foreground font-head text-[10px] uppercase shadow-xs active:translate-x-0.5 active:translate-y-0.5 hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
              >
                <HandWaving size={11} weight="bold" />
                <span>Sapa</span>
              </button>
              <button
                type="button"
                onClick={beriKopi}
                className="inline-flex items-center justify-center gap-1 px-2 py-1 border-2 border-border bg-card text-foreground font-head text-[10px] uppercase shadow-xs active:translate-x-0.5 active:translate-y-0.5 hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
              >
                <Coffee size={11} weight="bold" />
                <span>Kopi</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3D Game-Lobby Companion Character Peeking from Edge */}
      <div className="flex flex-col items-end">
        {/* Floating Companion Speech Bubble */}
        {!isOpen && (
          <motion.button
            type="button"
            onClick={() => setIsOpen(true)}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-1 max-w-40 px-2 py-1 border-2 border-border bg-background text-[10px] font-sans font-bold text-foreground shadow-sm hover:bg-primary transition-colors cursor-pointer text-left relative group rounded-none"
          >
            <div className="flex items-center gap-1 text-[8.5px] font-mono text-muted-foreground uppercase mb-0.5">
              <ChatCenteredDots size={10} weight="bold" className="text-primary" />
              <span>MIMO</span>
            </div>
            <span className="line-clamp-2 leading-tight">
              {isDragging ? 'Sedang dipindahkan' : COMPANION_IDLE_QUIPS[quipIdx]}
            </span>
            {/* Little bubble tail */}
            <div className="absolute -bottom-1 right-3 w-1.5 h-1.5 bg-background border-r-2 border-b-2 border-border rotate-45" />
          </motion.button>
        )}

        {/* 3D WebGL Boxy Robot Canvas */}
        <motion.div
          onClick={() => setIsOpen(!isOpen)}
          animate={
            isDragging
              ? { scale: 1.15 }
              : mood === 'happy' || mood === 'wave'
              ? { scale: [1, 1.08, 1] }
              : {}
          }
          transition={{
            duration: 0.3,
            ease: 'easeInOut',
          }}
          className="relative group cursor-pointer flex items-center justify-center"
          title="Klik Mimo untuk berinteraksi, atau tarik ke mana saja"
        >
          {/* Subtle Ambient Glow Base */}
          <div className="absolute inset-0 m-auto w-12 h-12 rounded-full bg-primary/25 blur-sm -z-10 pointer-events-none" />

          {/* Real-time 3D .GLB Boxy Robot Canvas (lazy) */}
          <Suspense
            fallback={
              <div className="w-16 h-16 sm:w-18 sm:h-18 border-2 border-border bg-primary animate-pulse" aria-hidden="true" />
            }
          >
            <Mimo3DViewer isDragging={isDragging} mood={mood} />
          </Suspense>
        </motion.div>
      </div>
    </motion.div>
  );
};
