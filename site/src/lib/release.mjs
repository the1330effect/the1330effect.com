// Release gate and content loader. Plain ESM so that both the Astro build and the
// post-build leakage check (scripts/check-leakage.mjs) use exactly the same rules.
//
// An item is public only if ALL of the following hold:
//   1. env PUBLIC_RELEASE_GATE_OPEN === "true"
//   2. its release instant (release_date at 07:00 IST for episodes, 09:00 IST for weekly,
//      18:00 IST for collection pieces: Dharma, Convergence, Rama, Bhagavata, Arul)
//      is <= now, and release_date <= today's date in Asia/Kolkata
//   3. now >= launch (2027-01-01 07:00 IST) - waived only for STAGING=true builds, which use TEST fixtures
// Otherwise the item is omitted from every page, the RSS feed, the sitemap and the search index.
import fs from 'node:fs';
import path from 'node:path';

export const LAUNCH_ISO = '2027-01-01T07:00:00+05:30';
export const LAUNCH_MS = Date.parse(LAUNCH_ISO);
export const DAILY_RELEASE_TIME = '07:00';
export const WEEKLY_RELEASE_TIME = '09:00';
export const COLLECTION_RELEASE_TIME = '18:00';
// Collection slug (folder under <content>/collections/) -> stream id. The Kural lives in episodes/.
export const COLLECTION_IDS = { dharma: 'DHA', convergence: 'CON', rama: 'RAM', bhagavata: 'BHA', arul: 'ARU' };
export const TOTAL_KURALS = 1330;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const POSTER_RE = /^assets\/[A-Za-z0-9][A-Za-z0-9._/-]*\.(png|webp|jpg|jpeg)$/;

export function envFlag(name) {
  return (process.env[name] ?? '').trim().toLowerCase() === 'true';
}

/** YYYY-MM-DD for the given instant in Asia/Kolkata. */
export function istDate(ms) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date(ms));
}

export function releaseInstant(date, time) {
  return Date.parse(`${date}T${time}:00+05:30`);
}

/**
 * Build-time context. `honourOverride` is false for the leakage check, which always
 * uses the real clock. RELEASE_GATE_NOW_OVERRIDE (ISO date/time) is honoured by the
 * site build only when STAGING=true, so production builds cannot be time-shifted.
 */
export function getContext({ honourOverride = true } = {}) {
  const staging = envFlag('STAGING');
  const mirror = envFlag('MIRROR');
  const gateOpen = envFlag('PUBLIC_RELEASE_GATE_OPEN');
  let now = Date.now();
  const override = (process.env.RELEASE_GATE_NOW_OVERRIDE ?? '').trim();
  if (override && honourOverride) {
    if (!staging) throw new Error('RELEASE_GATE_NOW_OVERRIDE is only allowed with STAGING=true');
    const ms = Date.parse(DATE_RE.test(override) ? `${override}T23:59:59+05:30` : override);
    if (Number.isNaN(ms)) throw new Error(`Invalid RELEASE_GATE_NOW_OVERRIDE: ${override}`);
    now = ms;
  }
  const contentRoot = path.resolve(process.cwd(), process.env.CONTENT_ROOT || '..');
  return {
    staging,
    mirror,
    gateOpen,
    now,
    today: istDate(now),
    launched: now >= LAUNCH_MS,
    contentRoot,
    episodesDir: path.join(contentRoot, 'episodes'),
    weeklyDir: path.join(contentRoot, 'weekly'),
    collectionsDir: path.join(contentRoot, 'collections'),
    assetsDir: path.join(contentRoot, 'assets'),
  };
}

export function isReleased(date, time, ctx) {
  if (!ctx.gateOpen) return false;
  if (!ctx.staging && !ctx.launched) return false;
  if (!DATE_RE.test(date)) return false;
  return date <= ctx.today && releaseInstant(date, time) <= ctx.now;
}

function readJsonDir(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => {
      const file = path.join(dir, f);
      try {
        return { file, data: JSON.parse(fs.readFileSync(file, 'utf8')) };
      } catch (err) {
        throw new Error(`Invalid JSON in ${file}: ${err.message}`);
      }
    });
}

function fail(file, msg) {
  throw new Error(`Invalid content in ${file}: ${msg}`);
}

const isStr = (v) => typeof v === 'string' && v.trim().length > 0;
const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;

function validDate(s) {
  if (!DATE_RE.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

export function validateEpisode(e, file) {
  if (!e || typeof e !== 'object') fail(file, 'not an object');
  if (!isInt(e.episode_id, 1, TOTAL_KURALS)) fail(file, 'episode_id must be an integer 1..1330');
  if (!isInt(e.kural_id, 1, TOTAL_KURALS)) fail(file, 'kural_id must be an integer 1..1330');
  if (!isInt(e.chapter_id, 1, 133)) fail(file, 'chapter_id must be an integer 1..133');
  if (!validDate(e.release_date)) fail(file, 'release_date must be YYYY-MM-DD');
  for (const k of ['theme', 'headline', 'chapter_en', 'chapter_ta', 'plain_meaning', 'contemporary_context',
    'one_principle', 'one_practice', 'one_takeaway', 'alt_text', 'attribution']) {
    if (!isStr(e[k])) fail(file, `${k} must be a non-empty string`);
  }
  if (!Array.isArray(e.tamil_lines) || e.tamil_lines.length !== 2 || !e.tamil_lines.every(isStr)) {
    fail(file, 'tamil_lines must be exactly 2 non-empty strings');
  }
  if (e.poster !== undefined && e.poster !== null) {
    if (typeof e.poster !== 'string' || !POSTER_RE.test(e.poster) || e.poster.includes('..')) {
      fail(file, 'poster must look like "assets/<name>.png" (no "..")');
    }
  }
  return e;
}

export function validateWeekly(w, file) {
  if (!w || typeof w !== 'object') fail(file, 'not an object');
  if (!isInt(w.week_no, 1, 1000)) fail(file, 'week_no must be a positive integer');
  if (!validDate(w.release_date)) fail(file, 'release_date must be YYYY-MM-DD');
  if (!isStr(w.title)) fail(file, 'title must be a non-empty string');
  if (typeof w.body_md !== 'string') fail(file, 'body_md must be a string');
  if (!Array.isArray(w.episode_ids) || !w.episode_ids.every((n) => isInt(n, 1, TOTAL_KURALS))) {
    fail(file, 'episode_ids must be an array of integers');
  }
  return w;
}

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function validatePiece(p, file, slug) {
  if (!p || typeof p !== 'object') fail(file, 'not an object');
  if (COLLECTION_IDS[slug] === undefined) fail(file, `unknown collection folder "${slug}"`);
  if (p.slug !== slug) fail(file, `slug must be "${slug}" (its folder)`);
  if (p.collection !== COLLECTION_IDS[slug]) fail(file, `collection must be ${COLLECTION_IDS[slug]}`);
  if (!isInt(p.sequence, 1, 1000)) fail(file, 'sequence must be an integer 1..1000');
  if (p.episode_uid !== `${p.collection}-${String(p.sequence).padStart(4, '0')}`) fail(file, 'episode_uid must be <collection>-<sequence:04d>');
  if (!validDate(p.release_date)) fail(file, 'release_date must be YYYY-MM-DD');
  // Never earlier than the collection release time, whatever the record says.
  if (!TIME_RE.test(p.release_time_ist ?? '') || p.release_time_ist < COLLECTION_RELEASE_TIME) {
    fail(file, `release_time_ist must be HH:MM, not earlier than ${COLLECTION_RELEASE_TIME}`);
  }
  for (const k of ['collection_name', 'theme', 'one_principle', 'one_practice', 'one_takeaway', 'attribution']) {
    if (!isStr(p[k])) fail(file, `${k} must be a non-empty string`);
  }
  for (const k of ['original_context', 'traditional_interpretation', 'editorial_application', 'analogy_limits']) {
    if (typeof p[k] !== 'string') fail(file, `${k} must be a string`);
  }
  if (!Array.isArray(p.passages) || p.passages.length < 1) fail(file, 'passages must be a non-empty array (the original text comes first)');
  for (const x of p.passages) {
    if (!x || !isStr(x.reference) || !isStr(x.original_language)) fail(file, 'each passage needs reference and original_language');
    if (!Array.isArray(x.original_text) || x.original_text.length < 1 || !x.original_text.every(isStr)) {
      fail(file, 'each passage needs original_text: non-empty strings');
    }
  }
  if (!Array.isArray(p.source_attributions) || !p.source_attributions.every(isStr) || p.source_attributions.length < 1) {
    fail(file, 'source_attributions must name the source of every quoted text');
  }
  return p;
}

function readCollections(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((d) => readJsonDir(path.join(dir, d.name))
      .map((x) => ({ ...x, data: validatePiece(x.data, x.file, d.name) })));
}

function assertUnique(items, key, label) {
  const seen = new Map();
  for (const { file, data } of items) {
    const v = data[key];
    if (seen.has(v)) throw new Error(`Duplicate ${label} ${v} in ${seen.get(v)} and ${file}`);
    seen.set(v, file);
  }
}

/** Loads and validates ALL source content (released or not). */
export function loadAllContent(ctx) {
  const episodes = readJsonDir(ctx.episodesDir).map((x) => ({ ...x, data: validateEpisode(x.data, x.file) }));
  const weekly = readJsonDir(ctx.weeklyDir).map((x) => ({ ...x, data: validateWeekly(x.data, x.file) }));
  assertUnique(episodes, 'episode_id', 'episode_id');
  assertUnique(episodes, 'kural_id', 'kural_id');
  assertUnique(weekly, 'week_no', 'week_no');
  const pieces = readCollections(ctx.collectionsDir);
  assertUnique(pieces, 'episode_uid', 'collection piece');
  return { episodes: episodes.map((x) => x.data), weekly: weekly.map((x) => x.data), pieces: pieces.map((x) => x.data) };
}

/** Only what may be public right now. Newest first. */
export function loadReleased(ctx) {
  const all = loadAllContent(ctx);
  const episodes = all.episodes
    .filter((e) => isReleased(e.release_date, DAILY_RELEASE_TIME, ctx))
    .sort((a, b) => (b.release_date.localeCompare(a.release_date)) || (b.episode_id - a.episode_id));
  const releasedIds = new Set(episodes.map((e) => e.episode_id));
  const weekly = all.weekly
    .filter((w) => isReleased(w.release_date, WEEKLY_RELEASE_TIME, ctx))
    .map((w) => ({ ...w, episode_ids: w.episode_ids.filter((id) => releasedIds.has(id)) }))
    .sort((a, b) => b.week_no - a.week_no);
  const pieces = all.pieces
    .filter((p) => isReleased(p.release_date, p.release_time_ist, ctx))
    .sort((a, b) => (b.release_date.localeCompare(a.release_date)) || a.episode_uid.localeCompare(b.episode_uid));
  const releasedUids = new Set(pieces.map((p) => p.episode_uid));
  const unreleased = {
    episodes: all.episodes.filter((e) => !releasedIds.has(e.episode_id)),
    weekly: all.weekly.filter((w) => !weekly.some((x) => x.week_no === w.week_no)),
    pieces: all.pieces.filter((p) => !releasedUids.has(p.episode_uid)),
  };
  return { episodes, weekly, pieces, unreleased };
}
