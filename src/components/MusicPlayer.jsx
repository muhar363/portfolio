import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import walkmanImg from "../assets/images/player/walkman.webp";
import earcupImg from "../assets/images/player/earcup.webp";
import "./MusicPlayer.css";

const ITUNES_SEARCH_URL = "https://itunes.apple.com/search";
const ITUNES_SEARCH_LIMIT = 24;
const SEARCH_DEBOUNCE_MS = 450;

function mapItunesSong(raw) {
  return {
    trackId: raw.trackId,
    trackName: raw.trackName,
    artistName: raw.artistName || "",
    albumName: raw.collectionName || "",
    previewUrl: raw.previewUrl,
    artworkUrl:
      typeof raw.artworkUrl100 === "string"
        ? raw.artworkUrl100.replace("100x100bb", "512x512bb")
        : "",
    durationMs: Number.isFinite(raw.trackTimeMillis) ? raw.trackTimeMillis : 0,
  };
}

async function searchItunesSongs(query, signal) {
  const url = `${ITUNES_SEARCH_URL}?term=${encodeURIComponent(query)}&media=music&entity=song&limit=${ITUNES_SEARCH_LIMIT}&country=ID`;
  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const data = await res.json();
  const rawResults = Array.isArray(data?.results) ? data.results : [];
  const seen = new Set();
  const mapped = [];
  for (const item of rawResults) {
    if (!item || !item.previewUrl || !item.trackName) continue;
    const key = item.trackId ?? item.previewUrl;
    if (seen.has(key)) continue;
    seen.add(key);
    mapped.push(mapItunesSong(item));
  }
  return mapped;
}

const ROUTE_THEMES = {
  "/about": {
    accent: "#28d7ff",
    deep: "#051929",
    slash: "#e01e37",
    hue: "0deg",
  },
  "/resume": {
    accent: "#ff3b52",
    deep: "#14171c",
    slash: "#e01e37",
    hue: "168deg",
  },
  "/github": {
    accent: "#ff4f8b",
    deep: "#1b0611",
    slash: "#ff2a6d",
    hue: "152deg",
  },
  "/projects": {
    accent: "#e6c84f",
    deep: "#18111c",
    slash: "#d92136",
    hue: "178deg",
  },
  "/socials": {
    accent: "#e6df38",
    deep: "#1d1c0c",
    slash: "#c81d25",
    hue: "-125deg",
  },
  default: {
    accent: "#28d7ff",
    deep: "#06143b",
    slash: "#e01e37",
    hue: "0deg",
  },
};

function fmtTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "00:00";
  const s = Math.floor(sec);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

function PlayIcon({ accent, deep }) {
  return (
    <svg width="32" height="32" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <polygon points="12,6 58,32 12,58" fill={deep} stroke={accent} strokeWidth="3.2" strokeLinejoin="miter" />
      <polygon points="18,14 48,32 18,50 25,32" fill={accent} />
      <polyline points="20,10 54,32 20,54" stroke="#ffffff" strokeWidth="1.6" fill="none" opacity="0.75" />
    </svg>
  );
}

function PauseIcon({ accent, deep }) {
  return (
    <svg width="32" height="32" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <polygon points="12,6 56,6 56,52 50,58 8,58 8,12" fill={deep} stroke={accent} strokeWidth="2.2" />
      <polyline points="8,24 8,12 14,6 28,6" stroke="#ffffff" strokeWidth="3.5" fill="none" />
      <polyline points="56,40 56,52 50,58 36,58" stroke="#ffffff" strokeWidth="3.5" fill="none" />
      <rect x="19" y="16" width="9.5" height="32" fill={accent} />
      <polygon points="28.5,33 28.5,48 21,48" fill={deep} opacity="0.65" />
      <rect x="35.5" y="16" width="9.5" height="32" fill={accent} />
      <polygon points="45,33 45,48 37.5,48" fill={deep} opacity="0.65" />
      <text x="36" y="13" fill={accent} fontSize="6.5" fontFamily="monospace">&gt;&gt;&gt;&gt;</text>
      <text x="11" y="55" fill={accent} fontSize="6.5" fontFamily="monospace">&gt;&gt;&gt;&gt;</text>
    </svg>
  );
}

function NextIcon({ accent, deep }) {
  return (
    <svg width="30" height="28" viewBox="0 0 72 60" fill="none" aria-hidden="true">
      <polygon points="4,6 42,24 8,54 14,32" fill={accent} opacity="0.92" />
      <polygon points="28,11 54,30 28,49" fill="#ffffff" stroke={deep} strokeWidth="2.5" />
      <rect x="54" y="12" width="7" height="36" fill={accent} stroke={deep} strokeWidth="1.5" />
      <polyline points="12,18 32,30 12,42" fill={deep} opacity="0.28" />
    </svg>
  );
}

function PrevIcon({ accent, deep }) {
  return (
    <svg width="30" height="28" viewBox="0 0 72 60" fill="none" aria-hidden="true">
      <rect x="11" y="12" width="7" height="36" fill="#ffffff" stroke={deep} strokeWidth="1.5" />
      <polygon points="44,11 18,30 44,49" fill="#ffffff" stroke={deep} strokeWidth="2.5" />
      <polygon points="64,12 36,30 64,48" fill={accent} stroke={deep} strokeWidth="2" />
      <polygon points="62,48 44,42 66,54" fill={accent} opacity="0.8" />
    </svg>
  );
}

function ChevronIcon({ accent, deep, rot = 0 }) {
  return (
    <svg
      width="22"
      height="20"
      viewBox="0 0 60 54"
      fill="none"
      aria-hidden="true"
      style={{ transform: `rotate(${rot}deg)`, transition: "transform 240ms var(--p3-ease)" }}
    >
      <polygon points="4,10 30,48 56,10 44,10 30,32 16,10" fill={deep} stroke={accent} strokeWidth="2.5" />
      <polygon points="10,12 30,40 50,12 41,12 30,27 19,12" fill="#ffffff" />
      <polyline points="8,24 22,44" stroke={accent} strokeWidth="3" />
      <polyline points="52,24 38,44" stroke={accent} strokeWidth="3" />
    </svg>
  );
}

function SearchIcon({ color = "currentColor", size = 13 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" stroke={color} strokeWidth="2.5" />
      <line x1="15.5" y1="15.5" x2="21" y2="21" stroke={color} strokeWidth="2.5" strokeLinecap="square" />
    </svg>
  );
}

function TrackCover({ src, alt, className = "p3m-cover-img", accent }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span className={`${className} p3m-cover-fallback`} aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path d="M9 18V6l11-2v12" stroke={accent || "currentColor"} strokeWidth="2" />
          <circle cx="6.5" cy="18" r="2.5" fill={accent || "currentColor"} />
          <circle cx="17.5" cy="16" r="2.5" fill={accent || "currentColor"} />
        </svg>
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}

export default function MusicPlayer({
  tracks = [],
  src,
  autoPlay = false,
  initialVolume = 0.4,
}) {
  const location = useLocation();
  const defaultTracks = useMemo(
    () =>
      tracks.length > 0
        ? tracks
        : [{ id: "bgm", title: "COLOR YOUR NIGHT", artist: "P3R OST", tag: "P3R OST", duration: 223, src }],
    [tracks, src]
  );

  const [addedTracks, setAddedTracks] = useState([]);
  const playlistTracks = useMemo(
    () => (addedTracks.length > 0 ? [...defaultTracks, ...addedTracks] : defaultTracks),
    [defaultTracks, addedTracks]
  );

  const [trackIdx, setTrackIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [hasOpenedHud, setHasOpenedHud] = useState(false);
  const [playlistOpen, setPlaylistOpen] = useState(false);
  const [volSteps, setVolSteps] = useState(() => Math.max(1, Math.min(8, Math.round(initialVolume * 8))));
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(defaultTracks[0]?.duration || 0);
  const [kick, setKick] = useState(false);

  // Song search state (iTunes Search API)
  const [searchQuery, setSearchQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [searchMode, setSearchMode] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");

  const audioRef = useRef(null);
  const oledTimeRef = useRef(null);
  const expandedRef = useRef(expanded);
  const wantPlayRef = useRef(autoPlay);
  const prevSrcRef = useRef(defaultTracks[0]?.src);
  const lastSecRef = useRef(0);
  const searchAbortRef = useRef(null);
  const searchDebounceRef = useRef(null);
  const searchInputRef = useRef(null);
  const lastFetchedQueryRef = useRef("");

  useEffect(() => {
    expandedRef.current = expanded;
    if (expanded) setCurrentTime(lastSecRef.current);
  }, [expanded]);

  const safeTrackIdx = trackIdx < playlistTracks.length ? trackIdx : 0;
  const currentTrack = playlistTracks[safeTrackIdx] || playlistTracks[0];
  const theme = ROUTE_THEMES[location.pathname] || ROUTE_THEMES.default;

  const cancelPendingSearch = useCallback(() => {
    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
      searchDebounceRef.current = null;
    }
    if (searchAbortRef.current) {
      searchAbortRef.current.abort();
      searchAbortRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => cancelPendingSearch();
  }, [cancelPendingSearch]);

  const runSearch = useCallback(
    async (rawQuery, { force = false } = {}) => {
      const q = rawQuery.trim();
      if (!q) {
        cancelPendingSearch();
        lastFetchedQueryRef.current = "";
        setSearchMode(false);
        setSubmittedQuery("");
        setSearchResults([]);
        setSearchError("");
        setSearchLoading(false);
        return;
      }

      if (!force && q === lastFetchedQueryRef.current && searchMode) {
        return;
      }

      cancelPendingSearch();
      const controller = new AbortController();
      searchAbortRef.current = controller;
      lastFetchedQueryRef.current = q;

      setSearchMode(true);
      setSubmittedQuery(q);
      setSearchLoading(true);
      setSearchError("");

      try {
        const items = await searchItunesSongs(q, controller.signal);
        if (controller.signal.aborted) return;
        setSearchResults(items);
      } catch (err) {
        if (err?.name === "AbortError" || controller.signal.aborted) return;
        setSearchResults([]);
        setSearchError("Tidak bisa memuat hasil dari iTunes API. Cek koneksi lalu coba lagi.");
      } finally {
        if (!controller.signal.aborted) {
          setSearchLoading(false);
          if (searchAbortRef.current === controller) {
            searchAbortRef.current = null;
          }
        }
      }
    },
    [cancelPendingSearch, searchMode]
  );

  const handleSearchInputChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);

    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
      searchDebounceRef.current = null;
    }

    const trimmed = val.trim();
    if (!trimmed) {
      cancelPendingSearch();
      lastFetchedQueryRef.current = "";
      setSearchMode(false);
      setSubmittedQuery("");
      setSearchResults([]);
      setSearchError("");
      setSearchLoading(false);
      return;
    }

    if (trimmed.length >= 2) {
      searchDebounceRef.current = setTimeout(() => {
        runSearch(trimmed);
      }, SEARCH_DEBOUNCE_MS);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    runSearch(trimmed, { force: true });
  };

  const handleClearSearch = useCallback(() => {
    cancelPendingSearch();
    lastFetchedQueryRef.current = "";
    setSearchQuery("");
    setSubmittedQuery("");
    setSearchMode(false);
    setSearchResults([]);
    setSearchError("");
    setSearchLoading(false);
  }, [cancelPendingSearch]);

  const triggerKick = () => {
    setKick(true);
    setTimeout(() => setKick(false), 260);
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = muted ? 0 : volSteps / 8;
  }, [volSteps, muted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;

    let delayTimer = null;

    const onLoadedMeta = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };
    const onTimeUpdate = () => {
      const sec = Math.floor(audio.currentTime || 0);
      if (sec !== lastSecRef.current) {
        lastSecRef.current = sec;
        if (oledTimeRef.current) {
          oledTimeRef.current.textContent = fmtTime(sec);
        }
        if (expandedRef.current) {
          setCurrentTime(sec);
        }
      }
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      if (playlistTracks.length > 1) {
        setTrackIdx((i) => (i + 1) % playlistTracks.length);
      } else {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      }
    };

    // Defer unlocking BGM on navigation clicks so destination route media gets clean bandwidth
    const unlock = (e) => {
      if (!wantPlayRef.current || !audio.paused) return;
      const isNavClick = e?.target instanceof Element && e.target.closest(".p3-row");
      const startPlay = () => {
        if (!wantPlayRef.current) return;
        audio.play().then(() => setIsPlaying(true)).catch(() => {});
      };
      if (isNavClick) {
        delayTimer = setTimeout(startPlay, 650);
      } else {
        startPlay();
      }
    };

    audio.addEventListener("loadedmetadata", onLoadedMeta);
    audio.addEventListener("durationchange", onLoadedMeta);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);

    if (autoPlay) {
      document.addEventListener("click", unlock, { once: true });
      document.addEventListener("keydown", unlock, { once: true });
    }

    return () => {
      if (delayTimer) clearTimeout(delayTimer);
      audio.removeEventListener("loadedmetadata", onLoadedMeta);
      audio.removeEventListener("durationchange", onLoadedMeta);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
      document.removeEventListener("click", unlock);
      document.removeEventListener("keydown", unlock);
    };
  }, [autoPlay, playlistTracks.length]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || prevSrcRef.current === currentTrack.src) return;
    prevSrcRef.current = currentTrack.src;
    lastSecRef.current = 0;
    setCurrentTime(0);
    if (oledTimeRef.current) {
      oledTimeRef.current.textContent = "00:00";
    }
    setDuration(currentTrack.duration || 0);
    audio.load();
    if (wantPlayRef.current) {
      audio.play().catch(() => {});
    }
  }, [currentTrack.src, currentTrack.duration]);

  const playTrackDirect = (trackObj, nextIdx) => {
    const audio = audioRef.current;
    triggerKick();
    wantPlayRef.current = true;
    lastSecRef.current = 0;
    setCurrentTime(0);
    if (oledTimeRef.current) {
      oledTimeRef.current.textContent = "00:00";
    }
    setDuration(trackObj.duration || 0);
    setTrackIdx(nextIdx);

    if (audio) {
      if (prevSrcRef.current === trackObj.src) {
        audio.currentTime = 0;
      } else {
        prevSrcRef.current = trackObj.src;
        audio.src = trackObj.src;
        audio.load();
      }
      audio.play().catch(() => {});
    }
  };

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    triggerKick();
    if (audio.paused) {
      wantPlayRef.current = true;
      audio.play().catch(() => {});
    } else {
      wantPlayRef.current = false;
      audio.pause();
    }
  };

  const stepTrack = (delta) => {
    const audio = audioRef.current;
    if (playlistTracks.length > 1) {
      const nextIdx = (safeTrackIdx + delta + playlistTracks.length) % playlistTracks.length;
      playTrackDirect(playlistTracks[nextIdx], nextIdx);
    } else if (audio) {
      triggerKick();
      audio.currentTime = 0;
      lastSecRef.current = 0;
      setCurrentTime(0);
      if (oledTimeRef.current) {
        oledTimeRef.current.textContent = "00:00";
      }
      if (audio.paused) {
        wantPlayRef.current = true;
        audio.play().catch(() => {});
      }
    }
  };

  const selectTrack = (idx) => {
    const target = playlistTracks[idx];
    if (!target) return;
    playTrackDirect(target, idx);
  };

  const selectSearchResult = (item) => {
    const id = `itunes-${item.trackId ?? item.previewUrl}`;
    const existingIdx = playlistTracks.findIndex((tr) => tr.id === id);
    if (existingIdx !== -1) {
      playTrackDirect(playlistTracks[existingIdx], existingIdx);
      return;
    }

    const newTrack = {
      id,
      trackId: item.trackId,
      title: item.trackName,
      artist: item.artistName || "",
      albumName: item.albumName || "",
      tag: "PREVIEW",
      duration: item.durationMs > 0 ? Math.round(item.durationMs / 1000) : 30,
      src: item.previewUrl,
      artworkUrl: item.artworkUrl || "",
      isPreview: true,
    };

    const nextIdx = playlistTracks.length;
    setAddedTracks((prev) => (prev.some((tr) => tr.id === id) ? prev : [...prev, newTrack]));
    playTrackDirect(newTrack, nextIdx);
  };

  const handleResetAddedTracks = () => {
    const wasPlayingAdded = safeTrackIdx >= defaultTracks.length;
    setAddedTracks([]);
    if (wasPlayingAdded) {
      playTrackDirect(defaultTracks[0], 0);
    }
  };

  const handleScrub = (e) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const t = ratio * duration;
    audio.currentTime = t;
    lastSecRef.current = Math.floor(t);
    setCurrentTime(Math.floor(t));
  };

  const toggleHud = () => {
    if (!hasOpenedHud) setHasOpenedHud(true);
    setExpanded((ex) => {
      if (ex) setPlaylistOpen(false);
      return !ex;
    });
  };

  const progress = duration > 0 ? Math.max(0.02, Math.min(1, currentTime / duration)) : 0.02;
  const fillW = 198 * progress;
  const starX = 12 + fillW;
  const activeLevel = muted ? 0 : volSteps;

  return (
    <>
      <audio ref={audioRef} src={currentTrack.src} preload="none" />

      <div className="p3m-dock" aria-label="Persona 3 Reload music player">
        {hasOpenedHud && (
          <div className={`p3m-wing-stack${expanded ? " open" : " closed"}`}>
            <div className="p3m-wing-wrap">
              <div className="p3m-wing-shadow" style={{ background: theme.slash }} aria-hidden="true" />
              <div
                className="p3m-wing"
                style={{
                  background: `${theme.deep}f2`,
                  borderTop: `2.5px solid ${theme.accent}`,
                  borderLeft: `4px solid ${theme.accent}`,
                }}
              >
                <div className="p3m-head-row">
                  <div className="p3m-track-id">
                    <button
                      type="button"
                      className="p3m-earcup-btn"
                      onClick={() => setMuted((m) => !m)}
                      title={muted ? "Unmute audio" : "Mute audio"}
                      aria-label={muted ? "Unmute audio" : "Mute audio"}
                    >
                      {isPlaying && !muted && (
                        <>
                          <span className="p3m-wave" style={{ borderColor: theme.accent }} />
                          <span className="p3m-wave w2" style={{ borderColor: theme.accent }} />
                        </>
                      )}
                      {currentTrack.artworkUrl ? (
                        <span
                          className="p3m-hud-cover-wrap"
                          style={{ borderColor: theme.accent, opacity: muted ? 0.42 : 1 }}
                        >
                          <TrackCover
                            key={currentTrack.artworkUrl}
                            src={currentTrack.artworkUrl}
                            alt={currentTrack.title}
                            className="p3m-hud-cover-img"
                            accent={theme.accent}
                          />
                        </span>
                      ) : (
                        <img
                          className="p3m-earcup-img"
                          src={earcupImg}
                          decoding="async"
                          alt=""
                          style={{
                            filter: theme.hue === "0deg" ? undefined : `hue-rotate(${theme.hue})`,
                            opacity: muted ? 0.42 : 1,
                          }}
                        />
                      )}
                    </button>

                    <div className="p3m-meta-col">
                      <div className="p3m-meta-top">
                        <span className="p3m-tag-pill" style={{ background: theme.slash }}>
                          {currentTrack.tag}
                        </span>
                        <span className="p3m-time-txt" style={{ color: theme.accent }}>
                          {fmtTime(currentTime)} / {fmtTime(duration)}
                        </span>
                      </div>
                      <div className="p3m-title-mask">
                        <div className={`p3m-title-txt${isPlaying && currentTrack.title.length > 15 ? " scroll" : ""}`}>
                          {currentTrack.title}
                        </div>
                      </div>
                      {currentTrack.artworkUrl && currentTrack.artist && (
                        <div className="p3m-artist-txt">{currentTrack.artist}</div>
                      )}
                    </div>
                  </div>

                  <div className="p3m-head-actions">
                    <button
                      type="button"
                      className="p3m-list-btn"
                      onClick={() => setPlaylistOpen((o) => !o)}
                      aria-expanded={playlistOpen}
                      style={{
                        background: playlistOpen ? "#ffffff" : "rgba(255,255,255,0.08)",
                        color: playlistOpen ? theme.deep : theme.accent,
                        borderColor: theme.accent,
                      }}
                      title="Toggle playlist"
                    >
                      LIST
                    </button>
                    <button
                      type="button"
                      className="p3m-icon-btn"
                      onClick={() => {
                        setExpanded(false);
                        setPlaylistOpen(false);
                      }}
                      title="Collapse player HUD"
                      aria-label="Collapse player HUD"
                    >
                      <ChevronIcon accent={theme.accent} deep={theme.deep} rot={-90} />
                    </button>
                  </div>
                </div>

                <div className="p3m-prog-row">
                  <svg
                    width="256"
                    height="22"
                    viewBox="0 0 224 26"
                    fill="none"
                    style={{ cursor: "pointer", width: "100%", maxWidth: 262 }}
                    onClick={handleScrub}
                    role="slider"
                    aria-label="Track progress"
                    aria-valuemin={0}
                    aria-valuemax={Math.round(duration)}
                    aria-valuenow={Math.round(currentTime)}
                  >
                    <defs>
                      <clipPath id="p3mProgClip">
                        <polygon points="14,5 214,5 204,21 4,21" />
                      </clipPath>
                    </defs>
                    <polygon points="12,3 218,3 206,23 2,23" fill={theme.deep} stroke={theme.accent} strokeWidth="2.2" />
                    <polyline points="12,3 218,3 210,16" stroke="#ffffff" strokeWidth="1.3" fill="none" opacity="0.8" />
                    <g clipPath="url(#p3mProgClip)">
                      <rect x="4" y="5" width={fillW + 8} height="16" fill={theme.accent} />
                      <polygon
                        points={`${Math.max(4, starX - 42)},5 ${starX + 4},5 ${starX - 8},21 ${Math.max(4, starX - 54)},21`}
                        fill="#ffffff"
                        opacity="0.9"
                      />
                      <line x1="52" y1="3" x2="42" y2="23" stroke={theme.deep} strokeWidth="2.6" />
                      <line x1="94" y1="3" x2="84" y2="23" stroke={theme.deep} strokeWidth="2.6" />
                      <line x1="136" y1="3" x2="126" y2="23" stroke={theme.deep} strokeWidth="2.6" />
                      <line x1="178" y1="3" x2="168" y2="23" stroke={theme.deep} strokeWidth="2.6" />
                    </g>
                    <path
                      d={`M${starX},4 L${starX + 3},10.5 L${starX + 9.5},13 L${starX + 3},15.5 L${starX},22 L${starX - 3},15.5 L${starX - 9.5},13 L${starX - 3},10.5 Z`}
                      fill="#ffffff"
                      stroke={theme.accent}
                      strokeWidth="1"
                    />
                  </svg>
                </div>

                <div className="p3m-controls-row">
                  <div className="p3m-transport">
                    <button
                      type="button"
                      className="p3m-icon-btn"
                      onClick={() => stepTrack(-1)}
                      aria-label="Previous track"
                      title={playlistTracks.length > 1 ? "Previous track" : "Restart track"}
                    >
                      <PrevIcon accent={theme.accent} deep={theme.deep} />
                    </button>
                    <button
                      type="button"
                      className="p3m-icon-btn"
                      onClick={togglePlay}
                      aria-label={isPlaying ? "Pause music" : "Play music"}
                      title={isPlaying ? "Pause" : "Play"}
                    >
                      {isPlaying ? (
                        <PauseIcon accent={theme.accent} deep={theme.deep} />
                      ) : (
                        <PlayIcon accent={theme.accent} deep={theme.deep} />
                      )}
                    </button>
                    <button
                      type="button"
                      className="p3m-icon-btn"
                      onClick={() => stepTrack(1)}
                      aria-label="Next track"
                      title={playlistTracks.length > 1 ? "Next track" : "Restart track"}
                    >
                      <NextIcon accent={theme.accent} deep={theme.deep} />
                    </button>
                  </div>

                  <div className="p3m-vol-col">
                    <span className="p3m-vol-label">
                      {muted ? "MUTED" : `VOL ${Math.round((volSteps / 8) * 100)}%`}
                    </span>
                    <svg width="116" height="34" viewBox="0 0 120 44" fill="none" aria-label="Volume controls">
                      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                        const h = 8 + i * 4.4;
                        const x = 6 + i * 13.5;
                        const y = 42 - h;
                        const lit = i < activeLevel;
                        return (
                          <g
                            key={i}
                            style={{ cursor: "pointer" }}
                            onClick={() => {
                              setMuted(false);
                              setVolSteps(i + 1);
                            }}
                          >
                            <rect x={x} y="2" width="11" height="42" fill="transparent" />
                            <polygon
                              points={`${x + 4},${y} ${x + 13},${y - 1.5} ${x + 10.5},42 ${x + 1.5},42`}
                              fill={lit ? theme.accent : "rgba(255,255,255,0.16)"}
                              stroke={theme.deep}
                              strokeWidth="0.8"
                            />
                            {lit && (
                              <polygon
                                points={`${x + 4},${y} ${x + 13},${y - 1.5} ${x + 11.8},${y + Math.min(h * 0.42, 13)} ${x + 3.2},${y + Math.min(h * 0.28, 9)}`}
                                fill="#ffffff"
                                opacity="0.88"
                              />
                            )}
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {expanded && playlistOpen && (
              <div
                className={`p3m-playlist-drawer${searchMode ? " is-searching" : ""}`}
                style={{
                  background: `${theme.deep}f5`,
                  borderTop: `2.5px solid ${theme.accent}`,
                  borderLeft: `4px solid ${theme.slash}`,
                  "--p3m-accent": theme.accent,
                  "--p3m-deep": theme.deep,
                  "--p3m-slash": theme.slash,
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape" || e.key === "Backspace" || e.key === "Enter") {
                    e.stopPropagation();
                  }
                }}
              >
                <div className="p3m-pl-header" style={{ color: theme.accent }}>
                  <span className="p3m-pl-header-title">
                    {searchMode ? "HASIL PENCARIAN" : "S.E.E.S. PLAYLIST"}
                  </span>
                  <div className="p3m-pl-header-right">
                    {searchMode ? (
                      <>
                        <span className="p3m-pl-count">
                          {searchLoading ? "..." : `${searchResults.length} LAGU`}
                        </span>
                        <button
                          type="button"
                          className="p3m-pl-mini-btn"
                          onClick={handleClearSearch}
                          style={{ borderColor: theme.accent, color: theme.accent }}
                          title="Kembali ke playlist bawaan"
                        >
                          ← LIST
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="p3m-pl-count">
                          {String(safeTrackIdx + 1).padStart(2, "0")} / {String(playlistTracks.length).padStart(2, "0")}
                        </span>
                        {addedTracks.length > 0 && (
                          <button
                            type="button"
                            className="p3m-pl-mini-btn"
                            onClick={handleResetAddedTracks}
                            style={{ borderColor: theme.slash, color: "#ff99a8" }}
                            title="Hapus lagu hasil cari dan kembali ke playlist bawaan"
                          >
                            RESET
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>

                <form
                  className="p3m-search-form"
                  onSubmit={handleSearchSubmit}
                  onKeyDown={(e) => {
                    e.stopPropagation();
                    if (e.key === "Escape" && (searchQuery || searchMode)) {
                      e.preventDefault();
                      handleClearSearch();
                      searchInputRef.current?.blur();
                    }
                  }}
                  role="search"
                  aria-label="Cari lagu iTunes"
                >
                  <div className="p3m-search-field">
                    <span className="p3m-search-ico" style={{ color: theme.accent }}>
                      <SearchIcon color="currentColor" size={12} />
                    </span>
                    <input
                      ref={searchInputRef}
                      type="search"
                      className="p3m-search-input"
                      value={searchQuery}
                      onChange={handleSearchInputChange}
                      placeholder="Cari lagu/artis..."
                      aria-label="Cari judul lagu atau artis"
                      enterKeyHint="search"
                      autoComplete="off"
                      spellCheck={false}
                    />
                    {(searchQuery || searchMode) && (
                      <button
                        type="button"
                        className="p3m-search-clear"
                        onClick={handleClearSearch}
                        aria-label="Bersihkan pencarian"
                        title="Bersihkan pencarian"
                      >
                        ×
                      </button>
                    )}
                  </div>
                  <button
                    type="submit"
                    className="p3m-search-submit"
                    disabled={searchLoading || !searchQuery.trim()}
                    style={{
                      background: theme.accent,
                      color: theme.deep,
                    }}
                    title="Cari lagu"
                  >
                    {searchLoading ? "..." : "CARI"}
                  </button>
                </form>

                {searchMode ? (
                  <div className="p3m-pl-list p3m-sr-list" aria-live="polite">
                    {searchLoading && (
                      <div className="p3m-sr-state">
                        <div className="p3m-sr-scan" style={{ background: theme.accent }} />
                        <span className="p3m-sr-state-title" style={{ color: theme.accent }}>
                          MEMUAT DATA...
                        </span>
                        <span className="p3m-sr-state-sub">Mencari &ldquo;{submittedQuery}&rdquo;</span>
                      </div>
                    )}

                    {!searchLoading && searchError && (
                      <div className="p3m-sr-state is-error">
                        <span className="p3m-sr-state-title">GAGAL MEMUAT</span>
                        <span className="p3m-sr-state-sub">{searchError}</span>
                        <div className="p3m-sr-state-actions">
                          <button
                            type="button"
                            className="p3m-pl-mini-btn"
                            onClick={() => runSearch(submittedQuery || searchQuery, { force: true })}
                            style={{ borderColor: theme.accent, color: theme.accent }}
                          >
                            COBA LAGI
                          </button>
                          <button
                            type="button"
                            className="p3m-pl-mini-btn"
                            onClick={handleClearSearch}
                            style={{ borderColor: "rgba(255,255,255,0.4)", color: "#ffffff" }}
                          >
                            KEMBALI
                          </button>
                        </div>
                      </div>
                    )}

                    {!searchLoading && !searchError && searchResults.length === 0 && (
                      <div className="p3m-sr-state">
                        <span className="p3m-sr-state-title" style={{ color: theme.accent }}>
                          TIDAK DITEMUKAN
                        </span>
                        <span className="p3m-sr-state-sub">
                          Tidak ada preview untuk &ldquo;{submittedQuery}&rdquo;. Coba kata kunci lain.
                        </span>
                        <div className="p3m-sr-state-actions">
                          <button
                            type="button"
                            className="p3m-pl-mini-btn"
                            onClick={handleClearSearch}
                            style={{ borderColor: theme.accent, color: theme.accent }}
                          >
                            KEMBALI KE PLAYLIST
                          </button>
                        </div>
                      </div>
                    )}

                    {!searchLoading &&
                      !searchError &&
                      searchResults.map((item) => {
                        const trackKey = `itunes-${item.trackId ?? item.previewUrl}`;
                        const active = currentTrack.id === trackKey;
                        return (
                          <button
                            key={trackKey}
                            type="button"
                            className={`p3m-pl-row p3m-sr-row${active ? " active" : ""}`}
                            onClick={() => selectSearchResult(item)}
                            title={`${item.trackName} — ${item.artistName}`}
                          >
                            <span className="p3m-pl-fill" aria-hidden="true" />
                            <div className="p3m-sr-cover-wrap">
                              <TrackCover
                                src={item.artworkUrl}
                                alt=""
                                className="p3m-cover-img"
                                accent={active ? theme.deep : theme.accent}
                              />
                              {active && (
                                <span className="p3m-sr-playing-badge" style={{ background: theme.slash }}>
                                  {isPlaying ? "▶" : "❚❚"}
                                </span>
                              )}
                            </div>
                            <div className="p3m-pl-left p3m-sr-meta">
                              <span className="p3m-pl-title">{item.trackName}</span>
                              <span className="p3m-pl-artist">{item.artistName || "Unknown Artist"}</span>
                              {item.albumName && <span className="p3m-sr-album">{item.albumName}</span>}
                            </div>
                            <div className="p3m-sr-right">
                              <span className="p3m-pl-dur">
                                {item.durationMs > 0 ? fmtTime(item.durationMs / 1000) : "00:30"}
                              </span>
                              {active && (
                                <span className="p3m-sr-active-tag" style={{ color: theme.slash }}>
                                  AKTIF
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                  </div>
                ) : (
                  <div className="p3m-pl-list">
                    {playlistTracks.map((tr, idx) => {
                      const active = idx === safeTrackIdx;
                      return (
                        <button
                          key={tr.id}
                          type="button"
                          className={`p3m-pl-row${active ? " active" : ""}${tr.artworkUrl ? " has-cover" : ""}`}
                          onClick={() => selectTrack(idx)}
                        >
                          <span className="p3m-pl-fill" aria-hidden="true" />
                          {tr.artworkUrl && (
                            <div className="p3m-pl-thumb">
                              <TrackCover
                                src={tr.artworkUrl}
                                alt=""
                                className="p3m-cover-img"
                                accent={active ? theme.deep : theme.accent}
                              />
                            </div>
                          )}
                          <div className="p3m-pl-left">
                            <span className="p3m-pl-title">
                              {active && isPlaying ? "▶ " : `${String(idx + 1).padStart(2, "0")} • `}
                              {tr.title}
                            </span>
                            {tr.artist && <span className="p3m-pl-artist">{tr.artist}</span>}
                          </div>
                          <span className="p3m-pl-dur">{fmtTime(tr.duration)}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {searchMode && !searchLoading && !searchError && searchResults.length > 0 && (
                  <div className="p3m-pl-foot">PREVIEW 30S • iTUNES ID • KLIK UNTUK PUTAR</div>
                )}
                {!searchMode && playlistTracks.length === 1 && (
                  <div className="p3m-pl-foot">PLAYLIST READY • CARI LAGU DI ATAS</div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="p3m-walkman-col">
          <button
            type="button"
            className="p3m-hud-toggle"
            onClick={toggleHud}
            style={{
              background: `${theme.deep}e8`,
              borderColor: theme.accent,
              color: theme.accent,
            }}
            title={expanded ? "Hide player controls" : "Open Cyber-HUD & Playlist"}
          >
            <ChevronIcon accent={theme.accent} deep={theme.deep} rot={expanded ? -90 : 90} />
            <span>{expanded ? "HIDE" : "HUD"}</span>
          </button>

          <div
            className={`p3m-walkman${isPlaying ? " playing" : ""}${kick ? " kicking" : ""}`}
            onClick={(e) => {
              if (e.target.closest(".p3m-side-btn")) return;
              togglePlay();
            }}
            role="button"
            tabIndex={0}
            aria-label={isPlaying ? "Pause music" : "Play music"}
            title="Click Walkman to Play / Pause"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                togglePlay();
              }
            }}
          >
            <img
              className="p3m-walkman-img"
              src={walkmanImg}
              decoding="async"
              alt=""
              style={theme.hue === "0deg" ? undefined : { filter: `hue-rotate(${theme.hue})` }}
            />
            <div className={`p3m-oled ${isPlaying ? "playing" : "paused"}`} aria-hidden="true">
              <span className="p3m-oled-txt">{isPlaying ? "▶PLAY" : "❚❚HOLD"}</span>
              <div className="p3m-oled-eq">
                <span className="p3m-oled-col c1" />
                <span className="p3m-oled-col c2" />
                <span className="p3m-oled-col c3" />
                <span className="p3m-oled-col c4" />
                <span className="p3m-oled-col c5" />
              </div>
              <span className="p3m-oled-txt" ref={oledTimeRef}>{fmtTime(lastSecRef.current)}</span>
            </div>

            <button
              type="button"
              className="p3m-side-btn p3m-side-skip"
              aria-label="Next track"
              title="Skip / Restart track"
              onClick={(e) => {
                e.stopPropagation();
                stepTrack(1);
              }}
            />
            <button
              type="button"
              className="p3m-side-btn p3m-side-vol"
              aria-label="Cycle volume"
              title="Cycle volume"
              onClick={(e) => {
                e.stopPropagation();
                setMuted(false);
                setVolSteps((v) => (v % 8) + 1);
              }}
            />
          </div>
        </div>
      </div>
    </>
  );
}
