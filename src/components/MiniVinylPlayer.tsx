import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, SkipForward, SkipBack, X, Disc, MagnifyingGlass, Spinner } from '@phosphor-icons/react';

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  image: string;
  src: string;
}

export const PLAYLIST: MusicTrack[] = [
  {
    id: 't-01',
    title: 'Black Beatles',
    artist: 'Rae Sremmurd & Gucci Mane',
    image: '/audio/black-beatles.jpg',
    src: '/audio/black-beatles.mp3',
  },
  {
    id: 't-02',
    title: 'Evaluasi',
    artist: 'Hindia',
    image: 'https://i.ytimg.com/vi/cWrSjCZ5AeE/hqdefault.jpg',
    src: '/audio/sample-1.mp3',
  },
  {
    id: 't-03',
    title: 'Babydoll',
    artist: 'Dominic Fike',
    image: 'https://i.ytimg.com/vi/UnuEzP1rDLY/hqdefault.jpg',
    src: '/audio/black-beatles.mp3',
  },
  {
    id: 't-04',
    title: 'her',
    artist: 'JVKE',
    image: 'https://i.ytimg.com/vi/xITJ35Kwpv4/hqdefault.jpg',
    src: '/audio/sample-1.mp3',
  },
];

export const MiniVinylPlayer: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [searchQ, setSearchQ] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentTrack = PLAYLIST[currentIdx];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onTimeUpdate = () => setProgress(audio.currentTime || 0);
    const onLoadedMetadata = () => setDuration(audio.duration || 0);
    const onEnded = () => {
      setCurrentIdx((prev) => (prev + 1) % PLAYLIST.length);
    };

    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('ended', onEnded);
    };
  }, []);

  const playTrack = useCallback(async (idx: number) => {
    setCurrentIdx(idx);
    const audio = audioRef.current;
    if (!audio) return;

    audio.src = PLAYLIST[idx].src;
    audio.load();
    try {
      await audio.play();
      setIsPlaying(true);
    } catch (err) {
      console.warn('Audio play error:', err);
    }
  }, []);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.src) {
      audio.src = currentTrack.src;
      audio.load();
    }

    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch (err) {
        console.warn('Playback error:', err);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const nextTrack = () => {
    const next = (currentIdx + 1) % PLAYLIST.length;
    void playTrack(next);
  };

  const prevTrack = () => {
    const prev = (currentIdx - 1 + PLAYLIST.length) % PLAYLIST.length;
    void playTrack(prev);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const target = Number(e.target.value);
    audio.currentTime = target;
    setProgress(target);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQ.trim()) return;

    setIsSearching(true);
    try {
      const res = await fetch(`https://api.kyio.web.id/api/dl/yt-play?q=${encodeURIComponent(searchQ.trim())}&apikey=kyio`);
      if (res.ok) {
        const data = await res.json();
        let dlUrl = data.download?.downloadURL || data.download?.url || data.result?.url;
        if (dlUrl && dlUrl.startsWith('/')) {
          dlUrl = `https://api.kyio.web.id${dlUrl}`;
        }
        if (dlUrl) {
          const customSong: MusicTrack = {
            id: `s-${Date.now()}`,
            title: data.song?.title || searchQ,
            artist: data.song?.artist?.name || 'Artis Musik',
            image: data.song?.thumbnail || currentTrack.image,
            src: dlUrl,
          };
          PLAYLIST.unshift(customSong);
          void playTrack(0);
        }
      }
    } catch {
      // Fallback
    } finally {
      setIsSearching(false);
      setSearchQ('');
    }
  };

  const formatTime = (sec: number) => {
    if (!Number.isFinite(sec) || sec <= 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <audio ref={audioRef} preload="auto" src={currentTrack.src} />

      {/* Mini Player Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            className="w-76 border-2 border-border bg-card p-3.5 shadow-xl overflow-hidden font-sans"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b-2 border-border pb-2 mb-2.5">
              <div className="flex items-center gap-1.5 font-head text-[11px] uppercase tracking-wider text-foreground">
                <Disc size={15} weight="bold" className={isPlaying ? 'animate-spin' : ''} />
                <span>Pemutar Musik ({currentIdx + 1}/{PLAYLIST.length})</span>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 border border-border bg-muted hover:bg-destructive hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-ring cursor-pointer"
                aria-label="Tutup pemutar musik"
              >
                <X size={12} weight="bold" />
              </button>
            </div>

            {/* Search Track Form */}
            <form onSubmit={(e) => void handleSearch(e)} className="flex gap-1 mb-2.5">
              <input
                type="text"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Cari lagu / artis..."
                className="flex-1 px-2 py-1 border-2 border-border bg-background text-xs font-sans placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
              />
              <button
                type="submit"
                disabled={isSearching || !searchQ.trim()}
                className="px-2.5 py-1 border-2 border-border bg-primary text-primary-foreground font-head text-xs shadow-xs hover:bg-primary-hover active:translate-x-0.5 active:translate-y-0.5 disabled:opacity-50 flex items-center justify-center cursor-pointer"
                aria-label="Cari lagu"
              >
                {isSearching ? <Spinner size={13} className="animate-spin" /> : <MagnifyingGlass size={13} weight="bold" />}
              </button>
            </form>

            {/* Current Track Info */}
            <div className="flex items-center gap-3 bg-muted/60 border-2 border-border p-2.5 mb-2.5">
              {/* Spinning Vinyl Cover */}
              <div
                className={`w-12 h-12 rounded-full border-2 border-border bg-secondary flex items-center justify-center relative shrink-0 overflow-hidden ${
                  isPlaying ? 'animate-[spin_4s_linear_infinite]' : ''
                }`}
              >
                <img
                  src={currentTrack.image}
                  alt={currentTrack.title}
                  className="w-full h-full object-cover rounded-full"
                />
                <div className="absolute inset-0 m-auto w-2.5 h-2.5 rounded-full bg-primary border border-border" />
              </div>

              <div className="min-w-0 flex-1">
                <span className="font-head text-xs text-foreground block truncate">
                  {currentTrack.title}
                </span>
                <span className="font-sans text-[11px] font-bold text-muted-foreground block truncate">
                  {currentTrack.artist}
                </span>
              </div>
            </div>

            {/* Seek bar */}
            <div className="space-y-1 mb-2.5">
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={progress}
                onChange={handleSeek}
                className="w-full h-1.5 bg-muted rounded-none border border-border accent-primary cursor-pointer"
                aria-label="Progres lagu"
              />
              <div className="flex justify-between font-mono text-[9px] text-muted-foreground font-bold">
                <span>{formatTime(progress)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Transport Controls */}
            <div className="flex items-center justify-center gap-2 mb-2.5">
              <button
                type="button"
                onClick={prevTrack}
                className="p-1.5 border-2 border-border bg-card hover:bg-muted text-foreground active:translate-x-0.5 active:translate-y-0.5 shadow-xs focus-visible:outline-2 focus-visible:outline-ring cursor-pointer"
                aria-label="Lagu sebelumnya"
              >
                <SkipBack size={14} weight="bold" />
              </button>
              <button
                type="button"
                onClick={() => void togglePlay()}
                className="px-4 py-1.5 border-2 border-border bg-primary text-primary-foreground font-head text-xs uppercase shadow-xs active:translate-x-0.5 active:translate-y-0.5 hover:bg-primary-hover flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-ring cursor-pointer"
              >
                {isPlaying ? <Pause size={14} weight="bold" /> : <Play size={14} weight="bold" />}
                <span>{isPlaying ? 'PAUSE' : 'PUTAR'}</span>
              </button>
              <button
                type="button"
                onClick={nextTrack}
                className="p-1.5 border-2 border-border bg-card hover:bg-muted text-foreground active:translate-x-0.5 active:translate-y-0.5 shadow-xs focus-visible:outline-2 focus-visible:outline-ring cursor-pointer"
                aria-label="Lagu berikutnya"
              >
                <SkipForward size={14} weight="bold" />
              </button>
            </div>

            {/* Tracklist */}
            <div className="border-t-2 border-border pt-2 space-y-1 max-h-32 overflow-y-auto">
              {PLAYLIST.map((t, i) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => void playTrack(i)}
                  className={`w-full text-left px-2 py-1 border text-[11px] font-sans font-bold flex items-center justify-between transition-colors cursor-pointer ${
                    currentIdx === i
                      ? 'border-border bg-primary text-primary-foreground shadow-xs'
                      : 'border-transparent hover:border-border hover:bg-muted text-foreground'
                  }`}
                >
                  <span className="truncate mr-2">{t.title} - {t.artist}</span>
                  <span className="font-mono text-[9px] uppercase shrink-0">
                    {currentIdx === i && isPlaying ? 'PUTAR' : `0${i + 1}`}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Vinyl Record Button (Hidden when open) */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => {
            setIsOpen(true);
            if (!isPlaying) {
              void togglePlay();
            }
          }}
          className="w-11 h-11 rounded-full border-2 border-border bg-secondary text-secondary-foreground flex items-center justify-center shadow-lg active:translate-x-0.5 active:translate-y-0.5 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-xl transition-[transform,box-shadow] group cursor-pointer focus-visible:outline-2 focus-visible:outline-ring"
          title="Buka Pemutar Musik"
          aria-label="Buka Pemutar Musik"
        >
          <div
            className={`w-9 h-9 rounded-full border border-border/60 bg-secondary flex items-center justify-center overflow-hidden ${
              isPlaying ? 'animate-[spin_3s_linear_infinite]' : ''
            }`}
          >
            <img
              src={currentTrack.image}
              alt={currentTrack.title}
              className="w-full h-full object-cover rounded-full"
            />
            <div className="absolute inset-0 m-auto w-2.5 h-2.5 rounded-full bg-primary border border-border" />
          </div>
        </button>
      )}
    </div>
  );
};
