// Brand palette (Brand book, section 1). Single source for the contrast check; mirrored as CSS
// custom properties in src/styles/global.css (keep both in sync - the contrast check reads this file).
export const BRAND = {
  ivory: '#F2ECE0',
  charcoal: '#252821',
  terracotta: '#AC5439',
  indigo: '#344B5C',
  gold: '#AD955D',
  // Derived tints (not brand primaries):
  ivoryDeep: '#E8E0CF', // card background
  terracottaText: '#984A32',
  paper: '#F8F4EC', // page background (v2 reading room)
  surface: '#FFFDF8', // reading cards
  inkSoft: '#4A4D44', // secondary text
  sage: '#607E73', // decorative / stream accent // terracotta darkened for small text; brand terracotta is 4.37:1 on ivory (AA large only)
};
