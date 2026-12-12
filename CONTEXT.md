## WabySoft

**WabySoft** adalah layanan JadiBot/Sub-Bot WhatsApp multi-session berbasis Baileys, dengan pairing code 8 digit dan pembayaran QRIS. Sub-bot mandiri per pelanggan. Situs: https://wabysoft.cloud. Tech: Node.js, TypeScript, Baileys, QRIS. Jangan cantumkan harga/paket atau angka statistik untuk WabySoft.

## KyioAPI — Angka Live

Jumlah endpoint dan kategori terverifikasi live via GET /api/v2/all pada 12 Des 2026: **422 endpoint, 13 kategori** (AI 103, Tools 86, Downloader 62, Search 57, Movie & Anime 34, Information 22, News 12, Maker 11, Image 9, Fun 7, Islamic 7, Games & Other 6, Text to Speech 6). Angka lama "250+" sudah tidak dipakai. Istilah yang dipakai: **Provider Fallback**, bukan "Multi-Engine".

## Identitas Desain (jangan diubah)

Tema gelap #050505 dengan background foto hero (https://c.termai.cc/i161/eVaNqs7.jpg), satu aksen solid cyan #00f2fe (bukan gradasi), font Archivo / Plus Jakarta Sans / Space Grotesk. Headline: "BUILD BOTS & APIS". Flagship: KyioAPI, Gistify, WabySoft. Tidak ada companion/maskot. MusicPlayer (piringan vinyl Black Beatles) dipertahankan apa adanya.

## KyioAPI Gateway

**KyioAPI Gateway** adalah platform akses terpadu yang menyediakan kemampuan digital melalui satu pintu bagi developer dan bot otomasi. Gateway menjadi titik temu untuk permintaan ke beberapa kategori kemampuan, termasuk AI, multimedia, scraping, dan automation.

**Capability** adalah kemampuan yang dapat diminta melalui KyioAPI Gateway, seperti percakapan AI, pemrosesan multimedia, scraping, atau automation. Capability menjelaskan apa yang dapat dilakukan pengguna, bukan bagaimana kemampuan itu diwujudkan.

**Endpoint** adalah titik akses yang mewakili satu capability atau operasi tertentu di dalam KyioAPI Gateway.

**AI Model** adalah persona atau kemampuan pemrosesan bahasa yang dipilih untuk memenuhi permintaan AI. Dalam konteks showcase saat ini, **GPT-5.6 Terra AI** adalah AI Model yang berfokus pada coding dan logic.

**Gateway Routing** adalah keputusan internal untuk meneruskan permintaan ke capability atau AI Model yang sesuai. Istilah ini dipakai untuk KyioAPI Gateway dan tidak disamakan dengan mekanisme pemilihan sumber audio pada Music Player.

**Provider Fallback** adalah perpindahan ke penyedia atau jalur pemenuhan alternatif ketika jalur utama tidak dapat memenuhi permintaan. Dalam domain KyioAPI Gateway, istilah ini lebih tepat daripada “Multi-Engine” karena menekankan ketahanan pemenuhan capability.

**Integrasi** adalah penggunaan capability KyioAPI Gateway oleh aplikasi, developer, atau bot otomasi. Integrasi berfokus pada hubungan pengguna dengan gateway, bukan pada implementasi internal gateway.

## Batas Domain

KyioAPI Gateway berfokus pada penyediaan capability digital melalui gateway dan integrasi oleh consumer. Music Player adalah domain terpisah yang menggunakan resolver audio untuk menemukan dan memutar track; istilah “audio resolver chain” digunakan di domain tersebut, bukan “Provider Fallback” dari KyioAPI Gateway.

## Projects — Carousel + WebGL (12 Des 2026)

Section Projects hanya carousel 3D arc (bukan silinder literal: silinder 3 panel hanya menampilkan 1 panel dan translateZ memperbesar panel depan melewati stage; arc ±48deg menampilkan tetangga sebagai penanda arah dan stabil). Tanpa terminal, tanpa panel kode, tanpa mock chat. Navigasi: panah, dots, nama tetangga, keyboard (panah kiri/kanan, Home, End), swipe di HP, auto-advance 6 detik dengan jeda saat hover/fokus/drag/tab tersembunyi + tombol jeda eksplisit. Visual per slide: KyioAPI = bar kategori animasi (AI 103, Tools 86, Downloader 62, Search 57); Gistify = daftar file (scraper.js, README.md, Gist synced); WabySoft = spec sheet (WhatsApp, Baileys, pairing code 8 digit, QRIS, multi-session). WebGL: particle field three.js lazy (chunk terpisah ~753 kB, bundle utama tetap ~382 kB), desktop + WebGL saja; HP/reduced-motion/tanpa WebGL memakai dot-grid statis. Angka selalu teks nyata; spasi judul dipertahankan.

## Istilah yang Dihindari

- **Multi-Engine** — hindari sebagai istilah kanonik KyioAPI Gateway karena terlalu luas dan mudah tertukar dengan mekanisme resolver audio Music Player.
- **API key** — bukan konsep domain publik KyioAPI Gateway dalam showcase saat ini; jangan menggunakannya untuk menjelaskan hubungan consumer dengan gateway.
