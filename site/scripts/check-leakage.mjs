#!/usr/bin/env node
// Post-build release-gate audit. Fails (exit 1) if the built site leaks anything not yet released.
// Always uses the REAL clock (ignores RELEASE_GATE_NOW_OVERRIDE) and the same gate env as the build.
//
// Usage: node scripts/check-leakage.mjs [distDir]   (default: $OUT_DIR or ./dist)
// Checks every file in the output, including gunzipped Pagefind index/fragment files:
//   1. no data-release-date / article:published_time / RSS pubDate later than now (IST)
//   2. no text or URL belonging to any unreleased episode or weekly edition
//   3. every /episode/NNNN/, /weekly/N/ and /<collection>/N/ page belongs to a released item
//   4. gate closed (or pre-launch production): no episode or weekly content at all
//   5. every HTML page has a production canonical; mirror/staging pages carry noindex + banner
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { getContext, loadReleased, istDate, COLLECTION_IDS } from '../src/lib/release.mjs';

const distDir = path.resolve(process.argv[2] || process.env.OUT_DIR || 'dist');
const SITE_URL = (process.env.SITE_URL || 'https://the1330effect.com').replace(/\/+$/, '');
const ctx = getContext({ honourOverride: false });
const realToday = istDate(Date.now());
const { episodes, weekly, pieces, unreleased } = loadReleased(ctx);
const errors = [];
const err = (m) => { if (errors.length < 200) errors.push(m); };

if (!fs.existsSync(distDir)) {
  console.error(`check-leakage: ${distDir} does not exist`);
  process.exit(1);
}

function* walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) yield* walk(p);
    else yield p;
  }
}

const TEXT_EXT = new Set(['.html', '.xml', '.txt', '.json', '.js', '.mjs', '.css', '.svg', '.webmanifest']);
function readDecoded(file) {
  const ext = path.extname(file);
  if (TEXT_EXT.has(ext)) return fs.readFileSync(file, 'utf8');
  if (ext.startsWith('.pf_')) {
    const buf = fs.readFileSync(file);
    try { return zlib.gunzipSync(buf).toString('utf8'); } catch { return buf.toString('utf8'); }
  }
  return null; // binary assets (fonts, images, wasm)
}

const escHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const variants = (s) => [...new Set([s, escHtml(s), JSON.stringify(s).slice(1, -1), s.replace(/'/g, '&#x27;')])];
const pad = (n) => String(n).padStart(4, '0');

// Markers that identify unreleased items. Skip short strings and any text shared with released items.
const releasedText = new Set(episodes.flatMap((e) => [e.headline, e.one_takeaway, e.one_principle, e.one_practice,
  e.plain_meaning, e.contemporary_context, ...e.tamil_lines]).concat(weekly.map((w) => w.title))
  .concat(pieces.flatMap((p) => pieceTexts(p))));
function pieceTexts(p) {
  return [p.theme, p.one_takeaway, p.one_principle, p.one_practice, p.original_context, p.traditional_interpretation,
    p.editorial_application, p.analogy_limits, ...p.passages.flatMap((x) => x.original_text),
    ...(p.comparison ? [p.comparison.question, p.comparison.commonality] : [])].filter((s) => typeof s === 'string');
}
const markers = [];
for (const e of unreleased.episodes) {
  for (const s of [e.headline, e.one_takeaway, e.one_principle, e.one_practice, e.plain_meaning, e.contemporary_context, ...e.tamil_lines]) {
    if (s.trim().length >= 12 && !releasedText.has(s)) markers.push({ label: `episode ${e.episode_id} (${e.release_date})`, s });
  }
  markers.push({ label: `episode ${e.episode_id} URL`, s: `/episode/${pad(e.episode_id)}/` });
  if (e.poster) markers.push({ label: `episode ${e.episode_id} poster`, s: e.poster });
}
for (const w of unreleased.weekly) {
  if (w.title.trim().length >= 12 && !releasedText.has(w.title)) markers.push({ label: `weekly ${w.week_no} (${w.release_date})`, s: w.title });
  markers.push({ label: `weekly ${w.week_no} URL`, s: `/weekly/${w.week_no}/` });
}
for (const p of unreleased.pieces) {
  for (const s of pieceTexts(p)) {
    if (s.trim().length >= 12 && !releasedText.has(s)) markers.push({ label: `piece ${p.episode_uid} (${p.release_date})`, s });
  }
  markers.push({ label: `piece ${p.episode_uid} URL`, s: `/${p.slug}/${p.sequence}/` });
}
const markerVariants = markers.flatMap((m) => variants(m.s).map((v) => ({ ...m, v })));

const releasedEpisodeIds = new Set(episodes.map((e) => pad(e.episode_id)));
const releasedWeekNos = new Set(weekly.map((w) => String(w.week_no)));
const releasedPieceUrls = new Set(pieces.map((p) => `/${p.slug}/${p.sequence}/`));
const contentAllowed = episodes.length > 0 || weekly.length > 0 || pieces.length > 0;
const collectionPage = new RegExp(`^/(${Object.keys(COLLECTION_IDS).join('|')})/([^/]+)/`);

let files = 0;
let htmlPages = 0;
for (const file of walk(distDir)) {
  const rel = '/' + path.relative(distDir, file).split(path.sep).join('/');
  // Unreleased posters must never be copied.
  for (const e of unreleased.episodes) if (e.poster && rel === `/${e.poster}`) err(`${rel}: unreleased poster for episode ${e.episode_id}`);
  const m = rel.match(/^\/episode\/([^/]+)\//);
  if (m && !releasedEpisodeIds.has(m[1])) err(`${rel}: page for unreleased/unknown episode ${m[1]}`);
  const w = rel.match(/^\/weekly\/(\d+)\//);
  if (w && !releasedWeekNos.has(w[1])) err(`${rel}: page for unreleased/unknown weekly ${w[1]}`);
  const c = rel.match(collectionPage);
  if (c && !releasedPieceUrls.has(`/${c[1]}/${c[2]}/`)) err(`${rel}: page for unreleased/unknown ${c[1]} piece ${c[2]}`);

  const text = readDecoded(file);
  if (text === null) continue;
  files++;

  for (const [, d] of text.matchAll(/data-release-date="(\d{4}-\d{2}-\d{2})"/g)) {
    if (d > realToday) err(`${rel}: future data-release-date ${d} (today IST ${realToday})`);
  }
  for (const [, d] of text.matchAll(/article:published_time" content="([^"]+)"/g)) {
    if (Date.parse(d) > Date.now()) err(`${rel}: future article:published_time ${d}`);
  }
  if (rel.endsWith('.xml')) {
    for (const [, d] of text.matchAll(/<pubDate>([^<]+)<\/pubDate>/g)) {
      if (Date.parse(d) > Date.now()) err(`${rel}: future RSS pubDate ${d}`);
    }
    if (!contentAllowed && /<item>/.test(text)) err(`${rel}: RSS has items although nothing is released`);
  }
  if (!contentAllowed && /data-(episode-id|week-no|piece-uid)=/.test(text)) err(`${rel}: episode/weekly/collection content present although nothing is released`);

  for (const mv of markerVariants) {
    if (text.includes(mv.v)) err(`${rel}: contains text of unreleased ${mv.label}: "${mv.s.slice(0, 60)}"`);
  }

  if (rel.endsWith('.html')) {
    htmlPages++;
    const canon = text.match(/<link rel="canonical" href="([^"]+)"/);
    if (!canon) err(`${rel}: missing canonical`);
    else if (!canon[1].startsWith(SITE_URL + '/')) err(`${rel}: canonical ${canon[1]} is not on ${SITE_URL}`);
    const noindex = /<meta name="robots" content="noindex/.test(text);
    if ((ctx.mirror || ctx.staging) && !noindex) err(`${rel}: mirror/staging page missing noindex`);
    if (!ctx.mirror && !ctx.staging && noindex) err(`${rel}: production page has noindex`);
    if (ctx.staging && !text.includes('STAGING — TEST CONTENT')) err(`${rel}: missing staging banner`);
    if (ctx.mirror && !text.includes('Continuity mirror — canonical site is')) err(`${rel}: missing mirror banner`);
  }
}

console.log(`check-leakage: dist=${distDir}`);
console.log(`  gate open=${ctx.gateOpen} staging=${ctx.staging} mirror=${ctx.mirror} launched=${ctx.launched} today(IST)=${realToday}`);
console.log(`  released: ${episodes.length} episode(s), ${weekly.length} weekly, ${pieces.length} collection piece(s); withheld: ${unreleased.episodes.length} episode(s), ${unreleased.weekly.length} weekly, ${unreleased.pieces.length} collection piece(s)`);
console.log(`  scanned ${files} text/index files (${htmlPages} HTML pages), ${markers.length} unreleased markers`);
if (errors.length) {
  console.error(`check-leakage: FAILED with ${errors.length} problem(s):`);
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
console.log('check-leakage: PASS');
