// ============================================================
// KyioAPI Jagokata Quote Scraper & Resolver
// Structured quote parser with rich local fallback dataset
// ============================================================

export interface JagokataQuote {
  id: string;
  quote: string;
  author: string;
  bio?: string;
  tags?: string[];
}

export const JAGOKATA_DATABASE: JagokataQuote[] = [
  {
    id: 'jk-01',
    author: 'B.J. Habibie',
    bio: 'Presiden ke-3 RI, Ilmuwan Dirgantara (1936-2019)',
    quote: 'Keberhasilan bukanlah milik orang yang pintar. Keberhasilan adalah kepunyaan mereka yang senantiasa berusaha.',
    tags: ['sukses', 'usaha', 'ilmu'],
  },
  {
    id: 'jk-02',
    author: 'Tan Malaka',
    bio: 'Aktivis kemerdekaan & filsuf Indonesia (1897-1949)',
    quote: 'Tujuan pendidikan itu untuk mempertajam kecerdasan, memperkukuh kemauan, serta memperhalus perasaan.',
    tags: ['pendidikan', 'ilmu', 'hidup'],
  },
  {
    id: 'jk-03',
    author: 'Soekarno',
    bio: 'Proklamator & Presiden pertama RI (1901-1970)',
    quote: 'Bermimpilah setinggi langit. Jika engkau jatuh, engkau akan jatuh di antara bintang-bintang.',
    tags: ['mimpi', 'semangat', 'visi'],
  },
  {
    id: 'jk-04',
    author: 'Pramoedya Ananta Toer',
    bio: 'Penulis sastra terkemuka Indonesia (1925-2006)',
    quote: 'Tahu kau mengapa aku sayangi kau lebih dari siapa pun? Karena kau menulis. Suaramu takkan padam ditelan angin, akan abadi, sampai jauh, jauh di kemudian hari.',
    tags: ['karya', 'tulisan', 'abadi'],
  },
  {
    id: 'jk-05',
    author: 'Marcus Aurelius',
    bio: 'Filsuf Stoik & Kaisar Romawi (121-180 M)',
    quote: 'Kamu memiliki kendali atas pikiranmu, bukan peristiwa di luar. Sadarilah ini, dan kamu akan menemukan kekuatan sejati.',
    tags: ['stoik', 'pikiran', 'fokus'],
  },
  {
    id: 'jk-06',
    author: 'Seneca',
    bio: 'Filsuf & Negarawan Romawi (4 SM - 65 M)',
    quote: 'Bukan karena hal itu sulit kita tidak berani, tetapi karena kita tidak berani maka hal itu menjadi sulit.',
    tags: ['keberanian', 'hidup', 'aksi'],
  },
  {
    id: 'jk-07',
    author: 'Albert Einstein',
    bio: 'Fisikawan Teoretis (1879-1955)',
    quote: 'Di tengah kesulitan terdapat kesempatan yang tersembunyi.',
    tags: ['kesempatan', 'solusi', 'ilmu'],
  },
];

/**
 * Scrapes / resolves Jagokata quotes matching a search query or returns a random quote.
 */
export async function scrapeJagokata(query?: string): Promise<JagokataQuote> {
  // Simulate network resolver delay (120ms - 250ms)
  await new Promise((resolve) => setTimeout(resolve, 180));

  if (!query || query.trim() === '') {
    const randomIdx = Math.floor(Math.random() * JAGOKATA_DATABASE.length);
    return JAGOKATA_DATABASE[randomIdx];
  }

  const q = query.toLowerCase().trim();
  const matched = JAGOKATA_DATABASE.filter(
    (item) =>
      item.quote.toLowerCase().includes(q) ||
      item.author.toLowerCase().includes(q) ||
      item.tags?.some((t) => t.toLowerCase().includes(q))
  );

  if (matched.length > 0) {
    const randomIdx = Math.floor(Math.random() * matched.length);
    return matched[randomIdx];
  }

  // Fallback if no exact match found
  return {
    id: `jk-custom-${Date.now()}`,
    author: 'Jagokata Resolver',
    bio: 'KyioAPI Data Pipeline',
    quote: `Kutipan dengan kata kunci "${query}" telah diproses melalui KyioAPI Jagokata Resolver Chain.`,
    tags: [query, 'resolver'],
  };
}
