// GitHub API Service - Fetch real stats & repos with session caching
import profile from "../data/profile";

const GITHUB_USERNAME = profile.github.username;
const GITHUB_API = "https://api.github.com";
const CACHE_KEY = `p3r_gh_stats_v3_${GITHUB_USERNAME}`;
const CACHE_TTL_MS = 60 * 1000;

let memoryCache = null;

function readSessionCache() {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Date.now() - parsed.ts < CACHE_TTL_MS && parsed.data) {
      return parsed.data;
    }
  } catch {
    // Ignore storage access errors
  }
  return null;
}

function writeSessionCache(data) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    // Ignore storage quota/access errors
  }
}

const LANG_TAG_MAP = {
  TypeScript: "TS",
  JavaScript: "JS",
  Python: "PY",
  HTML: "HTML",
  CSS: "CSS",
  Shell: "SH",
  Go: "GO",
  Rust: "RS",
};

function normalizeRepos(repos) {
  if (!Array.isArray(repos)) return [];
  return repos
    .filter(
      (repo) =>
        repo &&
        !repo.fork &&
        !repo.archived &&
        repo.name &&
        repo.name.toLowerCase() !== GITHUB_USERNAME.toLowerCase()
    )
    .sort((a, b) => {
      const starDiff = (b.stargazers_count || 0) - (a.stargazers_count || 0);
      if (starDiff !== 0) return starDiff;
      return new Date(b.updated_at || 0) - new Date(a.updated_at || 0);
    })
    .map((repo) => {
      const updatedYear = repo.updated_at
        ? `'${String(new Date(repo.updated_at).getUTCFullYear()).slice(-2)}`
        : "'26";
      const lang = repo.language || "Code";
      const langTag = LANG_TAG_MAP[lang] || lang.slice(0, 3).toUpperCase();
      const stars = repo.stargazers_count || 0;
      const forks = repo.forks_count || 0;
      const openIssues = repo.open_issues_count || 0;
      const watchers = repo.watchers_count || 0;
      const tags = [{ tag: langTag, name: lang }];
      if (stars > 0) tags.push({ tag: "STR", name: `${stars} Stars` });
      if (forks > 0) tags.push({ tag: "FRK", name: `${forks} Forks` });

      const safeUrl =
        typeof repo.html_url === "string" && repo.html_url.startsWith("https://github.com/")
          ? repo.html_url
          : `https://github.com/${GITHUB_USERNAME}/${encodeURIComponent(repo.name)}`;

      return {
        id: `gh-${repo.id || repo.name}`,
        name: repo.name,
        year: updatedYear,
        title: repo.name.toUpperCase(),
        repoPath: repo.full_name || `${GITHUB_USERNAME}/${repo.name}`,
        summary: repo.description || `Public ${lang} repository on GitHub by ${profile.github.displayName}.`,
        tags,
        url: safeUrl,
        stars,
        forks,
        watchers,
        openIssues,
        cta: "VIEW REPOSITORY →",
      };
    });
}

/**
 * Fetch GitHub user stats and public non-fork repos (cached 10 min per session).
 * Never exposes the GitHub account's real `name` field — display name stays profile.github.displayName.
 * @returns {Promise<Object>}
 */
export async function fetchGitHubStats({ force = false } = {}) {
  if (!force && memoryCache && Date.now() - (memoryCache._ts || 0) < CACHE_TTL_MS) {
    return memoryCache;
  }

  if (!force) {
    const cached = readSessionCache();
    if (cached) {
      memoryCache = { ...cached, _ts: Date.now() };
      return memoryCache;
    }
  }

  try {
    const [userResponse, reposResponse] = await Promise.all([
      fetch(`${GITHUB_API}/users/${GITHUB_USERNAME}`),
      fetch(`${GITHUB_API}/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated`),
    ]);

    if (!userResponse.ok || !reposResponse.ok) {
      throw new Error("GitHub API rate limited or unavailable");
    }

    const [userData, repos] = await Promise.all([
      userResponse.json(),
      reposResponse.json(),
    ]);

    const totalStars = Array.isArray(repos)
      ? repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0)
      : 0;
    const totalForks = Array.isArray(repos)
      ? repos.reduce((sum, repo) => sum + (repo.forks_count || 0), 0)
      : 0;

    const result = {
      repos: userData.public_repos ?? 0,
      followers: userData.followers ?? 0,
      following: userData.following ?? 0,
      gists: userData.public_gists ?? 0,
      stars: totalStars,
      forks: totalForks,
      bio: null,
      location: userData.location ?? null,
      company: userData.company ?? null,
      blog: userData.blog ?? null,
      avatar: userData.avatar_url ?? null,
      topRepos: normalizeRepos(repos),
    };

    memoryCache = { ...result, _ts: Date.now() };
    writeSessionCache(result);
    return result;
  } catch {
    if (memoryCache) return memoryCache;
    const stale = readSessionCache();
    if (stale) return stale;
    return {
      repos: 0,
      followers: 0,
      following: 0,
      gists: 0,
      stars: 0,
      forks: 0,
      bio: null,
      location: null,
      company: null,
      blog: null,
      avatar: null,
      topRepos: [],
    };
  }
}

/**
 * Format number with + suffix (e.g., 10+, 50+)
 */
export function formatStatValue(value) {
  if (value >= 100) return "100+";
  if (value >= 50) return "50+";
  if (value >= 10) return "10+";
  if (value >= 5) return "5+";
  return `${value}+`;
}
