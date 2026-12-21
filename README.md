<div align="center">

# MUH4RHQ — API Engineer & Bot Dev

Interactive developer portfolio inspired by *Persona 3 Reload* — built with React 19, Vite 8, 1080p CMAF HLS video streaming, and live GitHub stats for [`@h4rcakedv`](https://github.com/h4rcakedv).

<p>
  <a href="https://muh4r.is-a.dev">
    <img src="https://img.shields.io/badge/PORTFOLIO-muh4r.is--a.dev-051348?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Portfolio" />
  </a>
  <a href="https://github.com/h4rcakedv">
    <img src="https://img.shields.io/badge/GITHUB-@h4rcakedv-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" />
  </a>
</p>

<p>
  <img src="https://img.shields.io/badge/React-19-0b1021?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8-0b1021?style=flat-square&logo=vite&logoColor=646CFF" alt="Vite 8" />
  <img src="https://img.shields.io/badge/HLS-1080p_CMAF-0b1021?style=flat-square&logo=cloudflare&logoColor=7dd3fc" alt="HLS 1080p" />
  <img src="https://img.shields.io/badge/Node.js-Baileys-0b1021?style=flat-square&logo=node.js&logoColor=38d9a9" alt="Node.js" />
</p>

</div>

---

## About

D3 Informatics Engineering student at **Politeknik Negeri Pontianak**, maintaining WhatsApp bots and REST API services used every day from Pontianak, Indonesia.

## Featured Projects

| Project | Description | Link |
| :--- | :--- | :--- |
| **WabySoft** | Multi-session WhatsApp JadiBot service built on Baileys with pairing codes, plans from free to VIP, and 1,700+ commands. | [bot.wabysoft.cloud](https://bot.wabysoft.cloud) |
| **KyioAPI** | Free REST API gateway with 418 endpoints serving daily bot and app integrations. | [api.kyio.web.id](https://api.kyio.web.id) |
| **muse2gate** | Self-hosted gateway to run Muse from WhatsApp, Telegram, web, and API. | [h4rcakedv/muse2gate](https://github.com/h4rcakedv/muse2gate) |
| **agybridge** | Universal API Gateway bridging Google Antigravity to OpenAI, Gemini, and Claude formats. | [h4rcakedv/agybridge](https://github.com/h4rcakedv/agybridge) |
| **Frieren-MD** | Modular and lightweight WhatsApp Assistant powered by AI and an RPG system. | [h4rcakedv/Frieren-MD](https://github.com/h4rcakedv/Frieren-MD) |
| **Gistify** | Web application hosted at `app.gistify.web.id`. | [app.gistify.web.id](https://app.gistify.web.id) |

## Tech Stack

`TypeScript` · `Node.js` · `Python` · `React` · `REST API` · `Baileys` · `PostgreSQL` · `Docker` · `Cloudflare` · `Linux`

---

## Preview

![Portfolio Preview](screenshots/demo.webp)

| Main Menu | About Me |
| :---: | :---: |
| ![Main Menu](screenshots/main-menu.png) | ![About Me](screenshots/about-me.png) |

| Resume | GitHub |
| :---: | :---: |
| ![Resume](screenshots/resume.png) | ![GitHub](screenshots/github.png) |

| Projects | Socials |
| :---: | :---: |
| ![Projects](screenshots/projects.png) | ![Socials](screenshots/socials.png) |

---

## Highlights

- **5 Interactive Screens** — `About Me`, `Resume`, `GitHub`, `Projects`, and `Socials`.
- **Realtime GitHub Sync** — Fetches live stats (`repos`, `stars`, `followers`) and public non-fork repositories directly from the GitHub REST API for `h4rcakedv` with 10-minute session caching.
- **1080p Chunked Streaming** — 2-second CMAF fMP4 HLS segments via `hls.js` (native HLS on Safari) with route hover prefetching.
- **Floating Music Player** — Optional audio player with playlist drawer and route-reactive styling (place an MP3 at `src/assets/audio/bgm-theme.mp3`).
- **Keyboard & Mouse Navigation** — `↑↓` select, `←→` switch tabs/filters, `Enter` open, `Esc` back.

---

## Run Locally

```bash
git clone https://github.com/muhar363/portfolio.git
cd portfolio
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```

### Customize Profile & Socials

Edit [`src/data/profile.js`](src/data/profile.js) to update bio, projects, skills, or fill in the WhatsApp, Instagram, and Threads links.

---

## Author & Credits

**MUH4RHQ** — [muh4r.is-a.dev](https://muh4r.is-a.dev) · [GitHub (@h4rcakedv)](https://github.com/h4rcakedv)

<sub>UI template based on <a href="https://github.com/RohitPoul/Person-3-Reload-Potfolio">Person-3-Reload-Potfolio</a>. <em>Persona 3 Reload</em> assets © ATLUS / SEGA.</sub>
