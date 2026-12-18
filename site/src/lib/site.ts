import { getContext, loadReleased, TOTAL_KURALS, LAUNCH_ISO } from './release.mjs';

export interface Episode {
  episode_id: number;
  kural_id: number;
  release_date: string;
  theme: string;
  headline: string;
  tamil_lines: [string, string];
  chapter_id: number;
  chapter_en: string;
  chapter_ta: string;
  plain_meaning: string;
  contemporary_context: string;
  one_principle: string;
  one_practice: string;
  one_takeaway: string;
  alt_text: string;
  poster?: string;
  attribution: string;
  copyright?: string;
}

export interface Weekly {
  week_no: number;
  release_date: string;
  title: string;
  body_md: string;
  episode_ids: number[];
}

export interface PiecePassage {
  passage_id: string;
  reference: string;
  original_text: string[];
  original_language: string;
  script?: string;
  transliteration?: string[] | null;
  primary?: boolean;
}

/** A released collection piece (Dharma, Convergence, Rama, Bhagavata, Arul), written by `factory collection-release`. */
export interface Piece {
  collection: 'DHA' | 'CON' | 'RAM' | 'BHA' | 'ARU';
  slug: string;
  collection_name: string;
  episode_uid: string;
  sequence: number;
  release_date: string;
  release_time_ist: string;
  theme: string;
  passages: PiecePassage[];
  comparison?: { question: string; commonality: string; differences: string[]; link_kind?: string } | null;
  original_context: string;
  traditional_interpretation: string;
  editorial_application: string;
  analogy_limits: string;
  one_principle: string;
  one_practice: string;
  one_takeaway: string;
  concepts?: string[];
  source_attributions: string[];
  attribution: string;
  copyright?: string;
}

export const ctx = getContext();
const released = loadReleased(ctx);

export const episodes: Episode[] = released.episodes;
export const weeklies: Weekly[] = released.weekly;
export const pieces: Piece[] = released.pieces;
export const piecesOf = (slug: string) => pieces.filter((p) => p.slug === slug);
export const pieceUrl = (p: Pick<Piece, 'slug' | 'sequence'>) => `/${p.slug}/${p.sequence}/`;
export const releasedCount = episodes.length;
export { TOTAL_KURALS, LAUNCH_ISO };

export const env = {
  staging: ctx.staging,
  mirror: ctx.mirror,
  siteUrl: (process.env.SITE_URL || 'https://the1330effect.com').replace(/\/+$/, ''),
};

export const pad = (n: number) => String(n).padStart(4, '0');
export const episodeUrl = (e: Pick<Episode, 'episode_id'>) => `/episode/${pad(e.episode_id)}/`;
export const weeklyUrl = (w: Pick<Weekly, 'week_no'>) => `/weekly/${w.week_no}/`;
export const posterUrl = (e: Episode) => (e.poster ? `/${e.poster}` : undefined);

export function slugify(s: string) {
  return s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
export const themeUrl = (theme: string) => `/theme/${slugify(theme)}/`;
export const chapterUrl = (id: number) => `/chapter/${id}/`;

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${iso}T00:00:00Z`));
}

export function episodeById(id: number) {
  return episodes.find((e) => e.episode_id === id);
}
