export const stats = [
  { value: 422, suffix: '', label: 'Endpoint KyioAPI', note: 'endpoint live' },
  { value: 13, suffix: '', label: 'Kategori capability', note: 'kategori' },
  { value: 4, suffix: '', label: 'Produk aktif', note: 'produk' },
  { value: 16, suffix: '', label: 'Teknologi stack', note: 'teknologi' },
] as const;

export const profile = {
  name: 'MUH4R',
  monogram: 'MUH4R',
  role: 'API Engineer & Automation Specialist',
  location: 'Pontianak, Indonesia',
  intro:
    'Pengembang API dan otomasi — gateway performa tinggi, bot WhatsApp, dan workspace AI.',
};

export const links = {
  github: 'https://github.com/kyiov',
  whatsapp: 'https://wa.me/6282148570591',
  telegram: 'https://t.me/Muh4r',
  kyioapi: 'https://api.kyio.web.id',
  mzai: 'https://mzai.kyio.web.id',
  wabysoft: 'https://wabysoft.cloud',
  frierenMd: 'https://github.com/kyiov/Frieren-MD',
};

export const tags = [
  'REST API Gateway',
  'WhatsApp Bot (Baileys)',
  'AI Integration',
  'Automation Systems',
];

export const capabilities = [
  {
    index: '01',
    title: 'REST API & Gateways',
    desc: 'Membangun gateway API publik dan privat untuk AI, media processing, dan utilities developer.',
  },
  {
    index: '02',
    title: 'Bot WhatsApp & Otomasi',
    desc: 'Pengembangan asisten pesan modular menggunakan Baileys dengan plugin dinamis dan manajemen sesi.',
  },
  {
    index: '03',
    title: 'AI Workspace & Tooling',
    desc: 'Web interface mandiri untuk interaksi multi-model dengan streaming respon dan context file.',
  },
  {
    index: '04',
    title: 'Scraper & Data Pipeline',
    desc: 'Pengambilan data web terstruktur dengan schema JSON yang rapi dan penanganan error yang andal.',
  },
] as const;

export const projects = [
  {
    id: '01',
    category: 'Developer Platform',
    name: 'KyioAPI',
    summary: 'REST API gateway publik yang menyediakan endpoint AI, media downloader, dan developer tools.',
    description:
      'Dibangun dengan plugin registry, tiered access, rate limiting, dan resolver chain multi-sumber.',
    tech: ['Node.js', 'TypeScript', 'REST API', 'Resolver Chain'],
    url: links.kyioapi,
    cta: 'Open Website',
    metric: '422',
    metricLabel: 'endpoint · 13 kategori',
  },
  {
    id: '02',
    category: 'AI Workspace',
    name: 'MZAI',
    summary: 'Workspace AI mandiri untuk chat multi-model, file context, dan export dokumen.',
    description:
      'Dilengkapi mekanisme Provider Fallback untuk meminimalkan kegagalan request saat model utama bermasalah.',
    tech: ['TypeScript', 'Tailwind CSS', 'SSE Streaming', 'Provider Fallback'],
    url: links.mzai,
    cta: 'Open Website',
    metric: 'Web App',
    metricLabel: 'mzai.kyio.web.id',
  },
  {
    id: '03',
    category: 'Bot Infrastructure',
    name: 'Command Center',
    summary: 'Infrastruktur bot WhatsApp/Telegram modular di atas engine Mithra-EX (repo Frieren-MD).',
    description:
      'Mendukung command handler dinamis, konversi media audio/video, manajemen session file, dan plugin extensible.',
    tech: ['Node.js', 'Baileys', 'AI Plugins', 'Modular Engine'],
    url: links.frierenMd,
    cta: 'View Repository',
    metric: 'Open Source',
    metricLabel: 'github.com/kyiov/Frieren-MD',
  },
  {
    id: '04',
    category: 'Bot Platform',
    name: 'WabySoft',
    summary: 'Layanan JadiBot/Sub-Bot WhatsApp multi-session dengan pairing code dan pembayaran QRIS.',
    description:
      'Bot WhatsApp berbasis Baileys dengan multi-session, pairing code 8 digit, dan pembayaran QRIS; sub-bot mandiri per pelanggan.',
    tech: ['Node.js', 'TypeScript', 'Baileys', 'QRIS'],
    url: links.wabysoft,
    cta: 'Open Website',
    metric: 'Live',
    metricLabel: 'wabysoft.cloud',
  },
] as const;

export const codeSnippets = {
  curl: `curl -sL "https://api.kyio.web.id/api/v2/ai/gpt-5-6-terra?q=Hello"`,
  js: `// Contoh request ke KyioAPI
const res = await fetch("https://api.kyio.web.id/api/v2/ai/gpt-5-6-terra?q=Hello");
const data = await res.json();
console.log(data);`,
  python: `import requests

res = requests.get(
    "https://api.kyio.web.id/api/v2/ai/gpt-5-6-terra",
    params={"q": "Hello"}
)
print(res.json())`,
} as const;

export const codeLanguageLabels = {
  curl: 'cURL',
  js: 'JavaScript',
  python: 'Python',
} as const;

export const stackCategories = [
  {
    title: 'Core & Runtimes',
    items: ['Node.js', 'TypeScript', 'JavaScript (ESNext)', 'NPM'],
  },
  {
    title: 'Protocols & APIs',
    items: ['REST API', 'Server-Sent Events (SSE)', 'Baileys (WhatsApp)', 'HTTP / JSON'],
  },
  {
    title: 'Frameworks & Tools',
    items: ['Express.js', 'Tailwind CSS', 'Axios', 'Cheerio'],
  },
  {
    title: 'Database & Environment',
    items: ['MySQL', 'Redis', 'Git / GitHub', 'Linux VPS'],
  },
] as const;

export const contactLinks = [
  {
    label: 'Repositori & kode sumber',
    title: 'GitHub',
    url: links.github,
    handle: '@kyiov',
  },
  {
    label: 'Kontak WhatsApp',
    title: 'WhatsApp',
    url: links.whatsapp,
    handle: '+62 821-4857-0591',
  },
  {
    label: 'Diskusi & chat teknis',
    title: 'Telegram',
    url: links.telegram,
    handle: '@Muh4r',
  },
] as const;
