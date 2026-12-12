<div align="center">

# MUH4RHQ_

**Personal Portfolio — Dark Edition**

[![Live](https://img.shields.io/badge/Live-muh4r.zone.id-000?style=flat-square&labelColor=000&color=2563EB)](https://muh4r.zone.id)
[![GitHub](https://img.shields.io/badge/GitHub-muhar363-000?style=flat-square&logo=github&labelColor=000)](https://github.com/muhar363)

</div>

---

## Stack

| Layer | Tech |
|---|---|
| Framework | React 19 + TypeScript |
| Styling | Tailwind CSS (CDN) |
| Animation | Framer Motion |
| Build | Vite 6 |
| Deploy | Vercel |

## Projects

- **KyioAPI Gateway** — REST API gateway, 422 endpoints in 13 categories (verified live via GET /api/v2/all, 12 Dec 2026), provider fallback
- **Gistify** — Multi-file code snippet platform, GitHub Gist sync
- **WabySoft** — JadiBot/Sub-Bot WhatsApp multi-session, pairing code, QRIS

## Features

- **Dark design with photo background** — Hero photo, single solid cyan accent `#00f2fe`, no companion/mascot
- **Motion from the reels** — Glitch headlines, rift dividers, hyperspace Contact, particle disintegration, liquid wipe, particle morph numbers, fly-to-target copy chip, liquid cursor reveal, dot matrix reveal, kinetic typography, cylinder tilt, typewriter code demo, motion trail, 3D arc carousel, WebGL particle field, liquid wobble
- **Music Player** — Local track playback (Black Beatles), vinyl disc UI
- **Projects Carousel** — 3D arc carousel (arrows, dots, keyboard, swipe, auto-advance with pause), WebGL particle field (lazy, desktop only), no terminal or chat mock
- **Custom Cursor** — Dot + follower with magnetic hover and motion trail
- **CRT Aesthetic** — Scanlines, noise overlay, cyan accents on dark `#050505`

## Structure

```
components/
├── Hero.tsx            Landing section, photo background
├── About.tsx           Profile & background
├── Projects.tsx        KyioAPI, Gistify, WabySoft showcase
├── Stack.tsx           Tech stack marquee + metrics
├── Contact.tsx         Links & contact
├── Navbar.tsx          Navigation + smooth scroll
├── MusicPlayer.tsx     Vinyl audio player
├── WebGLField.tsx      Lazy three.js particle field (desktop only)
└── motion.tsx          Shared reel effects (glitch, rift, wipe, particles)

services/
└── musicApi.ts         Audio stream resolver

CONTEXT.md              Domain terms, live numbers, design identity
```

## Run Locally

```bash
git clone https://github.com/muhar363/portfolio.git
cd portfolio
npm install
npm run dev             # localhost:3000
```

## Author

**MUH4RHQ** — API Engineer & Bot Developer
Pontianak, ID

- [GitHub](https://github.com/muhar363)
- [WhatsApp](https://wa.me/6282148570591)
- [Telegram](https://t.me/Muh4r)
- [KyioAPI](https://api.kyio.web.id)
- [WabySoft](https://wabysoft.cloud)

## License

[MIT](LICENSE)
