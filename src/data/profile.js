/**
 * Portfolio Profile Data — MUH4RHQ
 * --------------------------------
 * Edit this file to update profile details, projects, or social links.
 */
const DEFAULT_PROFILE = {
  seo: {
    title: "MUH4RHQ | Informatics Engineering Student",
    description:
      "Informatics Engineering student and API developer focused on automation, messaging platforms, and developer tools.",
  },
  menuTag: {
    line1: "MUH4RHQ's",
    line2: "portfolio",
  },
  about: {
    level: "D3",
    name: "MUH4RHQ",
    title: "API ENGINEER • BOT DEV",
    degree: "D3 INFORMATICS ENGINEERING — POLITEKNIK NEGERI PONTIANAK",
    statusPill: "ACTIVE",
    instituteLabel: "CAMPUS",
    institute: "POLITEKNIK NEGERI PONTIANAK",
    focus: "WHATSAPP BOTS • REST API • SELF-HOSTED",
    experience: "PONTIANAK, ID",
    bio: "Running WhatsApp bots and APIs from Pontianak while studying D3 Informatics Engineering. Services built here are used daily.",
    meters: [
      { label: "API", value: 78 },
      { label: "BOT", value: 82 },
    ],
    equippedSkills: [
      { name: "TypeScript", tag: "TS", color: "#3178c6", desc: "Main language for bot backends, API gateways, and typed services." },
      { name: "Node.js", tag: "ND", color: "#38d9a9", desc: "Runtime powering multi-session WhatsApp bots and daily API servers." },
      { name: "Python", tag: "PY", color: "#ffbe55", desc: "Used for automation, backend utilities, and supporting gateways." },
      { name: "React", tag: "UI", color: "#61dafb", desc: "Building web interfaces and dashboards to manage services." },
      { name: "REST API", tag: "API", color: "#3ce2ff", desc: "Designing and maintaining API endpoints for bots and apps." },
      { name: "Baileys", tag: "WA", color: "#4de1c1", desc: "WhatsApp Web library for multi-session setups and pairing codes." },
      { name: "PostgreSQL", tag: "DB", color: "#8c9eff", desc: "Relational database storing sessions, users, and service state." },
      { name: "Docker", tag: "OPS", color: "#3ce2ff", desc: "Containerized self-hosted services for easier deployment." },
      { name: "Cloudflare", tag: "CF", color: "#ff8c42", desc: "DNS, proxy routing, and domain management for public services." },
      { name: "Linux", tag: "LNX", color: "#ff5c39", desc: "Server OS for daily deployments, monitoring, and maintenance." },
    ],
    statGauges: [
      { code: "TS", label: "TYPESCRIPT", value: 75 },
      { code: "ND", label: "NODE.JS", value: 80 },
      { code: "PY", label: "PYTHON", value: 70 },
      { code: "DB", label: "POSTGRESQL", value: 72 },
      { code: "LN", label: "LINUX", value: 74 },
    ],
    specializations: [
      {
        index: "01",
        title: "MULTI-SESSION WHATSAPP BOTS",
        tag: "PRIMARY",
        summary: "Running a Baileys-based JadiBot WhatsApp service with pairing codes, plans from free to VIP, and over 1,700 commands.",
        stack: "TypeScript • Node.js • Baileys • PostgreSQL",
      },
      {
        index: "02",
        title: "REST API & SELF-HOSTED GATEWAYS",
        tag: "API",
        summary: "Building and maintaining a free REST API gateway and self-hosted gateway across WhatsApp, Telegram, web, and API.",
        stack: "REST API • Python • Docker • Cloudflare • Linux",
      },
    ],
  },
  github: {
    username: "h4rcakedv",
    displayName: "MUH4RHQ",
    year: "26",
    bio: "D3 Informatics Engineering student at Politeknik Negeri Pontianak. Maintaining WhatsApp bots and APIs used daily. Domain: muh4r.is-a.dev",
    repos: [
      {
        id: "wabysoft",
        year: "'26",
        title: "WABYSOFT",
        repoPath: "bot.wabysoft.cloud",
        summary:
          "Multi-session WhatsApp JadiBot service built on Baileys with pairing codes, plans from free to VIP, and 1,700+ commands.",
        tags: [
          { tag: "WA", name: "Baileys" },
          { tag: "TS", name: "TypeScript" },
          { tag: "ND", name: "Node.js" },
        ],
        url: "https://bot.wabysoft.cloud",
        cta: "VISIT SITE →",
      },
      {
        id: "kyioapi",
        year: "'26",
        title: "KYIOAPI",
        repoPath: "api.kyio.web.id",
        summary:
          "Free REST API gateway with 418 endpoints serving daily bot and app integrations.",
        tags: [
          { tag: "API", name: "REST API" },
          { tag: "TS", name: "TypeScript" },
          { tag: "CF", name: "Cloudflare" },
        ],
        url: "https://api.kyio.web.id",
        cta: "VISIT SITE →",
      },
      {
        id: "muse2gate",
        year: "'26",
        title: "MUSE2GATE",
        repoPath: "h4rcakedv/muse2gate",
        summary:
          "Self-hosted gateway to run Muse from WhatsApp, Telegram, web, and API.",
        tags: [
          { tag: "WA", name: "WhatsApp" },
          { tag: "TG", name: "Telegram" },
          { tag: "OPS", name: "Docker" },
        ],
        url: "https://github.com/h4rcakedv/muse2gate",
        cta: "VIEW REPOSITORY →",
      },
      {
        id: "agybridge",
        year: "'26",
        title: "AGYBRIDGE",
        repoPath: "h4rcakedv/agybridge",
        summary:
          "Universal API Gateway bridging Google Antigravity to OpenAI, Gemini, and Claude formats.",
        tags: [
          { tag: "PY", name: "Python" },
          { tag: "API", name: "REST API" },
          { tag: "AI", name: "Gateway" },
        ],
        url: "https://github.com/h4rcakedv/agybridge",
        cta: "VIEW REPOSITORY →",
      },
      {
        id: "frieren-md",
        year: "'26",
        title: "FRIEREN-MD",
        repoPath: "h4rcakedv/Frieren-MD",
        summary:
          "Modular and lightweight WhatsApp Assistant powered by AI and an RPG system.",
        tags: [
          { tag: "JS", name: "JavaScript" },
          { tag: "WA", name: "WhatsApp Bot" },
          { tag: "AI", name: "Assistant" },
        ],
        url: "https://github.com/h4rcakedv/Frieren-MD",
        cta: "VIEW REPOSITORY →",
      },
      {
        id: "gistify",
        year: "'26",
        title: "GISTIFY",
        repoPath: "app.gistify.web.id",
        summary:
          "Web application hosted at app.gistify.web.id.",
        tags: [
          { tag: "WEB", name: "Web App" },
          { tag: "CF", name: "Cloudflare" },
        ],
        url: "https://app.gistify.web.id",
        cta: "VISIT SITE →",
      },
    ],
  },
  resume: {
    educationStory:
      "Studying D3 Informatics Engineering at Politeknik Negeri Pontianak while running WhatsApp bot and API services used every day.",
    educationEntries: [
      {
        label: "Politeknik Negeri Pontianak",
        meta: "D3 INFORMATICS ENGINEERING • ACTIVE",
        headline: "Pontianak, West Kalimantan",
        detail:
          "Student maintaining multi-session WhatsApp bots and REST API gateways alongside coursework.",
      },
      {
        label: "muh4r.is-a.dev",
        meta: "PERSONAL DOMAIN",
        headline: "MUH4RHQ",
        detail:
          "Portfolio and service index maintained between classes.",
      },
    ],
    projectsStory:
      "Six live services and open-source projects maintained from Pontianak.",
    skillsStory:
      "Languages, runtimes, database, and server tooling used daily for bots and API gateways.",
    skillsEntries: [
      {
        label: "Languages & Frontend",
        meta: "CORE",
        headline: "TypeScript • Node.js • Python • React",
        detail: "Used for bot backends, API services, automation scripts, and web interfaces.",
      },
      {
        label: "Bots & API",
        meta: "DAILY",
        headline: "REST API • Baileys",
        detail: "Multi-session WhatsApp bots with pairing codes and API gateways with hundreds of endpoints.",
      },
      {
        label: "Data & Infrastructure",
        meta: "OPS",
        headline: "PostgreSQL • Docker • Cloudflare • Linux",
        detail: "Database storage, containerized self-hosted apps, DNS/proxy routing, and server upkeep.",
      },
    ],
    certificationsStory:
      "Current focus is finishing the degree while keeping active services reliable.",
    certificationsEntries: [
      {
        label: "Service Operations",
        meta: "ACTIVE • PONTIANAK",
        headline: "WhatsApp Bots & API Gateways",
        detail: "Keeping WabySoft, KyioAPI, muse2gate, agybridge, Frieren-MD, and Gistify maintained for daily users.",
      },
    ],
    projectEntries: [
      {
        label: "WabySoft",
        meta: "WA BOT • bot.wabysoft.cloud",
        headline: "Multi-Session WhatsApp JadiBot",
        detail:
          "Built on Baileys with pairing codes, plans from free to VIP, and 1,700+ commands.",
      },
      {
        label: "KyioAPI",
        meta: "REST API • api.kyio.web.id",
        headline: "Free REST API Gateway",
        detail:
          "Provides 418 free endpoints for bots and everyday app integrations.",
      },
      {
        label: "muse2gate",
        meta: "SELF-HOSTED • h4rcakedv/muse2gate",
        headline: "Multi-Channel Muse Gateway",
        detail:
          "Self-hosted gateway to run Muse from WhatsApp, Telegram, web, and API.",
      },
      {
        label: "agybridge",
        meta: "API GATEWAY • h4rcakedv/agybridge",
        headline: "Universal API Gateway",
        detail:
          "Bridges Google Antigravity to OpenAI, Gemini, and Claude API formats.",
      },
      {
        label: "Frieren-MD",
        meta: "WA BOT • h4rcakedv/Frieren-MD",
        headline: "Modular WhatsApp Assistant",
        detail:
          "Lightweight WhatsApp bot powered by AI and an advanced RPG system.",
      },
      {
        label: "Gistify",
        meta: "WEB • app.gistify.web.id",
        headline: "Gistify Web App",
        detail:
          "Web application hosted at app.gistify.web.id.",
      },
    ],
  },
  projects: [
    {
      id: "wabysoft",
      code: "01",
      title: "WabySoft",
      category: "bot",
      year: "2026",
      status: "LIVE",
      summary:
        "Multi-session WhatsApp JadiBot service built on Baileys with pairing codes, plans from free to VIP, and 1,700+ commands.",
      tags: ["Baileys", "TypeScript", "Node.js", "PostgreSQL"],
      url: "https://bot.wabysoft.cloud",
    },
    {
      id: "kyioapi",
      code: "02",
      title: "KyioAPI",
      category: "api",
      year: "2026",
      status: "LIVE",
      summary:
        "Free REST API gateway with 418 endpoints serving daily bot and app integrations.",
      tags: ["REST API", "TypeScript", "Node.js", "Cloudflare"],
      url: "https://api.kyio.web.id",
    },
    {
      id: "muse2gate",
      code: "03",
      title: "muse2gate",
      category: "api",
      year: "2026",
      status: "LIVE",
      summary:
        "Self-hosted gateway to run Muse from WhatsApp, Telegram, web, and API.",
      tags: ["Self-Hosted", "WhatsApp", "Telegram", "Docker"],
      url: "https://github.com/h4rcakedv/muse2gate",
    },
    {
      id: "agybridge",
      code: "04",
      title: "agybridge",
      category: "api",
      year: "2026",
      status: "LIVE",
      summary:
        "Universal API Gateway bridging Google Antigravity to OpenAI, Gemini, and Claude formats.",
      tags: ["Python", "REST API", "OpenAI", "Gemini"],
      url: "https://github.com/h4rcakedv/agybridge",
    },
    {
      id: "frieren-md",
      code: "05",
      title: "Frieren-MD",
      category: "bot",
      year: "2026",
      status: "LIVE",
      summary:
        "Modular and lightweight WhatsApp Assistant powered by AI and an RPG system.",
      tags: ["JavaScript", "WhatsApp Bot", "AI", "RPG"],
      url: "https://github.com/h4rcakedv/Frieren-MD",
    },
    {
      id: "gistify",
      code: "06",
      title: "Gistify",
      category: "api",
      year: "2026",
      status: "LIVE",
      summary:
        "Web application hosted at app.gistify.web.id.",
      tags: ["Web App", "Cloudflare"],
      url: "https://app.gistify.web.id",
    },
  ],
  socials: {
    domain: "muh4r.is-a.dev",
    githubHandle: "@h4rcakedv",
    githubUrl: "https://github.com/h4rcakedv",
    githubShortUrl: "github.com/h4rcakedv",
    whatsappHandle: "+62 821-4857-0591",
    whatsappUrl: "https://wa.me/6282148570591",
    whatsappShortUrl: "wa.me/6282148570591",
    instagramHandle: "@muh4r_fgh",
    instagramUrl: "https://www.instagram.com/muh4r_fgh",
    instagramShortUrl: "instagram.com/muh4r_fgh",
    threadsHandle: "@estherrgh",
    threadsUrl: "https://www.threads.com/@estherrgh",
    threadsShortUrl: "threads.com/@estherrgh",
  },
};

const useDummy = import.meta.env.VITE_USE_DUMMY === "true";
const localModules = useDummy ? {} : import.meta.glob("./profile.local.js", { eager: true });
const localOverrides = localModules["./profile.local.js"]?.default || {};

function deepMerge(base, override) {
  if (!override || typeof override !== "object" || Array.isArray(override)) {
    return override !== undefined ? override : base;
  }
  const out = { ...base };
  for (const key of Object.keys(override)) {
    if (
      override[key] &&
      typeof override[key] === "object" &&
      !Array.isArray(override[key]) &&
      base[key] &&
      typeof base[key] === "object" &&
      !Array.isArray(base[key])
    ) {
      out[key] = deepMerge(base[key], override[key]);
    } else if (override[key] !== undefined) {
      out[key] = override[key];
    }
  }
  return out;
}

export default deepMerge(DEFAULT_PROFILE, localOverrides);
