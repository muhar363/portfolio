// Optional local BGM override (gitignored — drop bgm-theme.mp3 into src/assets/audio/)
const bgmModules = import.meta.glob("../assets/audio/bgm-theme.mp3", {
  eager: true,
  import: "default",
});
const localBgm = bgmModules["../assets/audio/bgm-theme.mp3"] || "";
const remoteBgm = "https://raw.githubusercontent.com/h4rcakedv/cdn/main/uploads/mxx2l11v.mp3";

/**
 * Portfolio BGM Playlist
 * Uses local bgm-theme.mp3 if present, otherwise streams from the configured URL.
 */
export const PLAYLIST = [
  {
    id: "color-your-night",
    title: "COLOR YOUR NIGHT",
    artist: "Azumi Takahashi, Lotus Juice",
    tag: "P3R OST",
    duration: 223,
    src: localBgm || remoteBgm,
  },
];
