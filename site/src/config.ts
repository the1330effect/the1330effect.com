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
  contentLicense: 'License to be chosen by owner',
  productionHost: 'the1330effect.com',
} as const;

export const SUBSCRIBE_LINKS: { substack: string; linkedin: string; whatsapp: string; telegram: string } = {
  substack: '', // e.g. https://<name>.substack.com
  linkedin: '', // LinkedIn Page URL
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
