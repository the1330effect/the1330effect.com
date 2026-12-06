#!/usr/bin/env node
// WCAG 2.x contrast check for every brand text/background pair used in src/styles/global.css.
// Fails (exit 1) if any pair used for text falls below its required ratio.
import { BRAND } from '../src/brand.mjs';

function lum(hex) {
  const n = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function ratio(a, b) {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

// [foreground, background, minimum ratio, usage]
// 4.5 = AA normal text; 3.0 = AA large text (>= 24px, or >= 18.66px bold) / non-text UI.
const PAIRS = [
  ['charcoal', 'ivory', 4.5, 'body text'],
  ['indigo', 'ivory', 4.5, 'links, secondary headings'],
  ['terracottaText', 'ivory', 4.5, 'small accent text (kicker labels)'],
  ['terracotta', 'ivory', 3.0, 'large display text (>= 24px) and non-text accents only'],
  ['ivory', 'charcoal', 4.5, 'footer text'],
  ['gold', 'charcoal', 4.5, 'footer accent text'],
  ['ivory', 'indigo', 4.5, 'mirror banner, buttons'],
  ['ivory', 'terracottaText', 4.5, 'staging banner'],
  ['charcoal', 'ivoryDeep', 4.5, 'card text'],
  ['indigo', 'ivoryDeep', 4.5, 'card links'],
  ['terracottaText', 'ivoryDeep', 4.5, 'card kicker'],
  ['charcoal', 'paper', 4.5, 'body text on page'],
  ['inkSoft', 'paper', 4.5, 'secondary text on page'],
  ['inkSoft', 'ivory', 4.5, 'secondary text on soft panels and footer'],
  ['inkSoft', 'surface', 4.5, 'secondary text on cards'],
  ['charcoal', 'surface', 4.5, 'card text'],
  ['indigo', 'paper', 4.5, 'links on page'],
  ['indigo', 'surface', 4.5, 'links on cards'],
  ['terracottaText', 'paper', 4.5, 'eyebrow labels'],
  ['terracottaText', 'ivory', 4.5, 'footer headings'],
  ['terracotta', 'paper', 3.0, 'large accent words in headings only'],
  ['ivory', 'indigo', 4.5, 'button text'],
  ['gold', 'ivory', 0, 'decorative only (ripple strokes, rules) - never text'],
];

let failed = false;
for (const [fg, bg, min, usage] of PAIRS) {
  const r = ratio(BRAND[fg], BRAND[bg]);
  const ok = r >= min;
  if (!ok) failed = true;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${fg} ${BRAND[fg]} on ${bg} ${BRAND[bg]}: ${r.toFixed(2)}:1 (min ${min}) - ${usage}`);
}
if (failed) {
  console.error('Contrast check failed.');
  process.exit(1);
}
