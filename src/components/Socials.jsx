import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import BgVideo from "./BgVideo";
import char1 from "../assets/images/nameplates/makoto.webp";
import char2 from "../assets/images/nameplates/junpei.webp";
import char3 from "../assets/images/nameplates/yukari.webp";
import char4 from "../assets/images/nameplates/aigis.webp";
import { STREAMS } from "../data/streams";
import profile from "../data/profile";
import posterEquip from "../assets/images/posters/poster-equip.avif";
import newsign from "../assets/images/ui/badge-new.webp";
import icon1 from "../assets/images/icons/icon-github.webp";
import icon2 from "../assets/images/icons/icon-linkedin.webp";
import icon3 from "../assets/images/icons/icon-email.webp";
import { fetchGitHubStats, formatStatValue } from "../services/githubService";
import "./Socials.css";

const CHARS = [char1, char2, char3, char4];

const ROLES = [
  { text: "LEADER", stampBg: "#c81d25" },
  { text: "PARTY", stampBg: "#c81d25" },
  { text: "PARTY", stampBg: "#c81d25" },
  { text: "PARTY", stampBg: "#c81d25" },
];

const SOCIAL_ICONS = {
  github: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
    </svg>
  ),
  whatsapp: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  ),
  instagram: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  ),
  threads: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94" />
    </svg>
  ),
};

const getChannels = (githubStats) => [
  {
    id: "github",
    label: "GITHUB",
    handle: profile.socials.githubHandle,
    roleTag: "OPEN SOURCE & BUILDS",
    icon: SOCIAL_ICONS.github,
    barIcon: icon1,
    effect: `Inspect ${profile.socials.githubHandle} repositories, WhatsApp bot projects, and API services on GitHub.`,
    slots: [
      { category: "Primary", label: "GitHub Profile", shortUrl: profile.socials.githubShortUrl, url: profile.socials.githubUrl, isNew: true },
      { category: "Source", label: "All Repositories", shortUrl: "?tab=repositories", url: `${profile.socials.githubUrl}?tab=repositories` },
      { category: "Web", label: profile.socials.domain, shortUrl: profile.socials.domain, url: `https://${profile.socials.domain}` },
    ],
    stats: [
      { tag: "REPO", value: githubStats.repos, color: "#f3ee78" },
      { tag: "STR", value: githubStats.stars, color: "#e6df38" },
    ],
  },
  {
    id: "whatsapp",
    label: "WHATSAPP",
    handle: profile.socials.whatsappHandle,
    roleTag: "DIRECT CONTACT",
    icon: SOCIAL_ICONS.whatsapp,
    barIcon: icon3,
    effect: "Direct WhatsApp contact for bot, API, or collaboration inquiries.",
    slots: [
      { category: "Chat", label: "WhatsApp", shortUrl: profile.socials.whatsappShortUrl, url: profile.socials.whatsappUrl, isNew: Boolean(profile.socials.whatsappUrl) },
    ],
    stats: [
      { tag: "MSG", value: "WA", color: "#f3ee78" },
      { tag: "STS", value: profile.socials.whatsappUrl ? "ON" : "—", color: "#e6df38" },
    ],
  },
  {
    id: "instagram",
    label: "INSTAGRAM",
    handle: profile.socials.instagramHandle,
    roleTag: "SOCIAL",
    icon: SOCIAL_ICONS.instagram,
    barIcon: icon2,
    effect: "Follow on Instagram for quick updates and project snapshots.",
    slots: [
      { category: "Profile", label: "Instagram", shortUrl: profile.socials.instagramShortUrl, url: profile.socials.instagramUrl, isNew: Boolean(profile.socials.instagramUrl) },
    ],
    stats: [
      { tag: "APP", value: "IG", color: "#f3ee78" },
      { tag: "STS", value: profile.socials.instagramUrl ? "ON" : "—", color: "#ff4d5a" },
    ],
  },
  {
    id: "threads",
    label: "THREADS",
    handle: profile.socials.threadsHandle,
    roleTag: "NOTES & UPDATES",
    icon: SOCIAL_ICONS.threads,
    barIcon: icon1,
    effect: "Short notes about WhatsApp bots, APIs, and student life on Threads.",
    slots: [
      { category: "Profile", label: "Threads", shortUrl: profile.socials.threadsShortUrl, url: profile.socials.threadsUrl, isNew: Boolean(profile.socials.threadsUrl) },
    ],
    stats: [
      { tag: "APP", value: "TH", color: "#f3ee78" },
      { tag: "STS", value: profile.socials.threadsUrl ? "ON" : "—", color: "#e6df38" },
    ],
  },
];

export default function Socials() {
  const [active, setActive] = useState(0);
  const [activeSlot, setActiveSlot] = useState(0);
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [githubStats, setGithubStats] = useState({ repos: "0+", stars: "0+" });
  const navigate = useNavigate();

  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    let alive = true;
    fetchGitHubStats().then((stats) => {
      if (alive && stats) {
        setGithubStats({
          repos: formatStatValue(stats.repos),
          stars: formatStatValue(stats.stars),
        });
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  const channels = getChannels(githubStats);
  const current = channels[active];
  const safeSlot = Math.min(activeSlot, current.slots.length - 1);

  const handleSlotAction = (slot) => {
    if (slot.copy) {
      navigator.clipboard?.writeText(slot.copy).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } else if (slot.url) {
      window.open(slot.url, "_blank", "noopener,noreferrer");
    }
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowUp") {
        setActive((i) => Math.max(0, i - 1));
        setActiveSlot(0);
      } else if (e.key === "ArrowDown") {
        setActive((i) => Math.min(channels.length - 1, i + 1));
        setActiveSlot(0);
      } else if (e.key === "ArrowRight") {
        setActiveSlot((s) => (s + 1) % current.slots.length);
      } else if (e.key === "ArrowLeft") {
        navigate(-1);
      } else if (e.key === "Enter") {
        handleSlotAction(current.slots[safeSlot]);
      } else if (e.key === "Escape" || e.key === "Backspace") {
        navigate(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [channels.length, current.slots, navigate, safeSlot]);

  return (
    <div id="menu-screen" style={{ background: "#24220b" }}>
      <BgVideo src={STREAMS.socials} poster={posterEquip} />

      <div className="eq-stage">
        <div className="eq-page-title" aria-hidden="true">SOCIALS</div>
        <div className="eq-layout">
          <div className="eq-bars-col" role="navigation">
            {channels.map((item, i) => (
              <div
                key={item.id}
                className={`eq-bar-outer${active === i ? " active" : ""}${mounted ? " mounted" : ""}`}
              >
                <div className="eq-bar-frame" aria-hidden="true" />
                <div className="eq-bar-red" aria-hidden="true" />
                <div
                  className="eq-bar"
                  onClick={() => {
                    setActive(i);
                    setActiveSlot(0);
                  }}
                  onMouseEnter={() => {
                    setActive(i);
                    setActiveSlot(0);
                  }}
                >
                  <img className="eq-char" src={CHARS[i]} decoding="async" alt="" />
                  <div className="eq-bar-fill" />
                  <div className="eq-bar-content">
                    <div className="eq-role">{ROLES[i].text}</div>
                    <div className="eq-main">
                      <div className="eq-icon">{item.icon}</div>
                      <div className="eq-label">{item.label}</div>
                    </div>
                    <div className="eq-stats">
                      {item.stats.map((s) => (
                        <div className="eq-stat" key={s.tag}>
                          <div className="eq-stat-top">
                            <span className="eq-stat-tag" style={{ color: s.color, borderColor: s.color }}>
                              {s.tag}
                            </span>
                            <span className="eq-stat-num">{s.value}</span>
                          </div>
                          <div className="eq-stat-bar-color" style={{ background: s.color }} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className={`eq-panel${mounted ? " mounted" : ""}`}>
            <div className="eq-head-ribbon" key={`head-${current.id}`}>
              <div>
                <div className="eq-head-title">{current.label}</div>
                <div className="eq-head-sub">{current.handle}</div>
              </div>
              <span className="eq-head-badge" style={{ background: ROLES[active].stampBg }}>
                {current.roleTag}
              </span>
            </div>

            <div className="eq-slots-stack" key={`slots-${current.id}`}>
              {current.slots.map((slot, idx) => (
                <div className="eq-slot-group" key={slot.label}>
                  <span className="eq-slot-cat">{slot.category}</span>
                  <div className="eq-slot-wrap">
                    <span className="eq-slot-pointer" aria-hidden="true">▶</span>
                    <div className="eq-slot-shadow" aria-hidden="true" />
                    <button
                      type="button"
                      className={`eq-slot-btn${safeSlot === idx ? " selected" : ""}`}
                      onMouseEnter={() => setActiveSlot(idx)}
                      onFocus={() => setActiveSlot(idx)}
                      onClick={() => {
                        setActiveSlot(idx);
                        handleSlotAction(slot);
                      }}
                    >
                      <span className="eq-slot-wipe" aria-hidden="true" />
                      <span className="eq-slot-icon-badge">
                        <img className="eq-slot-icon" src={current.barIcon} decoding="async" alt="" />
                      </span>
                      <span className="eq-slot-label">{slot.label}</span>
                      {slot.copy && copied ? (
                        <span className="eq-slot-copied">COPIED</span>
                      ) : (
                        <span className="eq-slot-url">
                          {slot.url ? `${slot.shortUrl} ↗` : slot.shortUrl}
                        </span>
                      )}
                      {slot.isNew && !(slot.copy && copied) && (
                        <img className="eq-slot-new" src={newsign} decoding="async" alt="New" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="eq-effect-card" key={`eff-${current.id}-${safeSlot}`}>
              <div className="eq-effect-top">
                <span className="eq-effect-pill">Effect</span>
                <span className="eq-effect-url-preview">
                  {current.slots[safeSlot]?.url || "Link not set in src/data/profile.js"}
                </span>
              </div>
              <div className="eq-effect-text">
                {copied ? "Copied to clipboard." : current.effect}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="eq-footer">
        <div className="eq-footer-row"><span className="eq-footer-key">↑↓</span><span>CHANNEL</span></div>
        <div className="eq-footer-row"><span className="eq-footer-key">→</span><span>CYCLE LINK</span></div>
        <div className="eq-footer-row"><span className="eq-footer-key">↵</span><span>OPEN</span></div>
        <div className="eq-footer-row"><span className="eq-footer-key">ESC</span><span>BACK</span></div>
      </div>

      <div className="eq-mobile-controls" aria-label="Socials mobile controls">
        <button className="eq-mobile-btn" type="button" onClick={() => navigate(-1)}>
          BACK
        </button>
        <button
          className="eq-mobile-btn"
          type="button"
          onClick={() => handleSlotAction(current.slots[safeSlot])}
        >
          {current.slots[safeSlot]?.url ? `OPEN ${current.label}` : "NOT SET"}
        </button>
      </div>
    </div>
  );
}
