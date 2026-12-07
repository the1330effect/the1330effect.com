// Single place for public, non-secret site configuration.
// Subscribe links are EMPTY by default; an empty link is hidden everywhere on the site.
// Fill them in only once each channel actually exists (see spec section 12.3).

export const SITE = {
  name: 'The 1330 Effect',
  daily: 'The Daily Effect',
  weekly: 'The Weekly Effect',
  library: 'The 1330 Library',
  tagline: 'Wisdom, Applied.',
  subtitle: 'Ancient Intelligence. Contemporary Impact.',
  signature: 'One Day. One Principle. One Practice.',
  description:
    'One accessible, actionable learning a day, inspired by a Thirukkural couplet by Thiruvalluvar. Wisdom, Applied.',
  curator: 'R Koushik',
  // Public contact: the hello@ alias only. Never put a personal address here.
  contactEmail: 'hello@the1330effect.com',
  launchLabel: '1 January 2027, 07:00 IST',
  // Copyright in everything the project originates (editorial text, design, posters, site, feeds).
  // Thiruvalluvar's verses are public domain and are never claimed.
  copyrightHolders: 'Bhargavi Gopalan, Ojas Koushik and R Koushik',
  copyrightFirstYear: 2026,
  productionHost: 'the1330effect.com',
} as const;

export const SUBSCRIBE_LINKS: { substack: string; linkedin: string; whatsapp: string; telegram: string } = {
  substack: 'https://the1330effect.substack.com',
  linkedin: 'https://www.linkedin.com/company/the1330effect/',
  whatsapp: '', // WhatsApp Channel invite URL
  telegram: '', // Telegram channel URL (optional)
};

export const SUBSCRIBE_LABELS: Record<keyof typeof SUBSCRIBE_LINKS, { label: string; note: string }> = {
  substack: { label: 'Substack', note: 'The Weekly Effect newsletter, every Sunday.' },
  linkedin: { label: 'LinkedIn', note: 'The Daily Effect poster and the weekly newsletter.' },
  whatsapp: { label: 'WhatsApp Channel', note: 'The Daily Effect, each morning.' },
  telegram: { label: 'Telegram', note: 'The Daily Effect, each morning.' },
};

// Editorial calendar (IST), spec section 1.
export const CALENDAR_THEMES = [
  { day: 'Monday', theme: 'Management' },
  { day: 'Tuesday', theme: 'Daily Discipline' },
  { day: 'Wednesday', theme: 'Scientific Thinking' },
  { day: 'Thursday', theme: 'Technology & Tomorrow' },
  { day: 'Friday', theme: 'Human Equation' },
  { day: 'Saturday', theme: 'Decisions' },
  { day: 'Sunday', theme: 'Wisdom & Reflection' },
] as const;

// v2.0 collections (spec section 13). Mirrors the factory's streams/STREAM_REGISTRY.json.
// `live` is true only for the flagship. Supplemental collections are shown as "in preparation"
// with no entries: nothing is published from them until a verified edition, rights, a qualified
// reviewer and the owner's approval are all in place.
export interface Collection {
  id: 'KUR' | 'CON' | 'DHA' | 'RAM' | 'BHA' | 'ARU';
  name: string;
  slug: string;
  source: string;
  sourceNative?: string;
  lens: string;
  accent: string;
  cadence: string;
  hoped: string;
  live: boolean;
  format: string[];
  illustration: string;
  about: string;
}

export const COLLECTIONS: Collection[] = [
  { id: 'KUR', name: 'The Kural Effect', slug: 'kural', source: 'Thirukkural', sourceNative: 'திருக்குறள்',
    lens: 'Living wisely at work, at home and in the community.', accent: '#AC5439', cadence: 'Every morning, 07:00 IST',
    hoped: 'From 1 January 2027', live: true, illustration: 'lamp',
    format: ['The couplet', 'Its plain meaning', "Today's situation", 'One practice'],
    about: 'All 1,330 couplets of the Thirukkural, one a day, each exactly once. The flagship of The 1330 Effect.' },
  { id: 'CON', name: 'The Convergence Effect', slug: 'convergence', source: 'Several verified sources, side by side',
    lens: 'Where traditions meet, and where they differ.', accent: '#252821', cadence: 'An occasional feature in the Sunday letter',
    hoped: 'Not before a second collection is ready', live: false, illustration: 'bridge',
    format: ['A question', 'Two or more exact sources', 'What they share, and how they differ', 'One practical insight'],
    about: 'A careful comparison of passages from different works. Differences are stated plainly; nothing is presented as the same teaching unless it is.' },
  { id: 'DHA', name: 'The Dharma Effect', slug: 'dharma', source: 'Mahabharata',
    lens: 'Choices, competing duties, ethics and strategy.', accent: '#344B5C', cadence: 'Weekly feature, once ready',
    hoped: 'Hoped for mid-2027', live: false, illustration: 'scales',
    format: ['The situation', 'The duties in tension', 'The alternatives and their consequences', 'One decision practice'],
    about: 'Selected passages and dialogues from the Mahabharata, read for the hard choices they put in front of us.' },
  { id: 'RAM', name: 'The Rama Effect', slug: 'rama', source: 'Valmiki Ramayana',
    lens: 'Responsibility, leadership, trust and resilience.', accent: '#AD955D', cadence: 'Weekly feature, once ready',
    hoped: 'Hoped for late 2027', live: false, illustration: 'path',
    format: ['The event', 'Responsibility and context', 'A leadership reflection', 'One practice'],
    about: "Moments from Valmiki's Ramayana. Other retellings, such as Kamban's, would be named and kept separate." },
  { id: 'BHA', name: 'The Bhagavata Effect', slug: 'bhagavata', source: 'Srimad Bhagavatam',
    lens: 'Devotion, inner growth, learning and humility.', accent: '#607E73', cadence: 'Weekly feature, once ready',
    hoped: 'Hoped for late 2027', live: false, illustration: 'lotus',
    format: ['The passage or story', 'Its devotional or philosophical context', 'A reflection', 'One practice'],
    about: 'Passages and stories from the Bhagavatam, with their devotional meaning kept intact.' },
  { id: 'ARU', name: 'The Arul Effect', slug: 'arul', source: 'Nalayira Divya Prabandham', sourceNative: 'நாலாயிர திவ்வியப் பிரபந்தம்',
    lens: 'Devotion, grace, service, belonging and meaning.', accent: '#84647F', cadence: 'Weekly feature, once ready',
    hoped: 'Hoped for 2028', live: false, illustration: 'sunrise',
    format: ['The pasuram', 'Its meaning in the tradition', 'A reflection', 'One practice'],
    about: 'Pasurams of the Alvars, read with care for the tradition they belong to.' },
];

export const PREPARATION_STEPS = [
  'Choose a recognised edition of the original text, with advice from people who know it well.',
  'Confirm the rights to quote it, and record where the text came from.',
  'Check the text against an independent copy, passage by passage.',
  'Have a qualified reader of the tradition review the source and the first five pieces.',
  "Get the curator's approval to begin. The daily Kural always comes first.",
];

/** e.g. "© 2026–2027 Bhargavi Gopalan, Ojas Koushik and R Koushik. All rights reserved." */
export function copyrightLine(year: number = new Date().getFullYear()): string {
  const span = year <= SITE.copyrightFirstYear ? `${SITE.copyrightFirstYear}` : `${SITE.copyrightFirstYear}–${year}`;
  return `© ${span} ${SITE.copyrightHolders}. All rights reserved.`;
}
