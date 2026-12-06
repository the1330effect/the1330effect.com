import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE, copyrightLine } from '../../config';
import { episodes, episodeUrl, pad, env } from '../../lib/site';

// Per-stream feed for The Kural Effect (daily episodes only; the Sunday letter is in /rss.xml).
export function GET(context: APIContext) {
  const items = episodes
    .map((e) => ({
      title: `${SITE.daily} ${pad(e.episode_id)} (Kural ${e.kural_id}): ${e.headline}`,
      link: episodeUrl(e),
      pubDate: new Date(`${e.release_date}T07:00:00+05:30`),
      description: `${e.one_takeaway} | ${SITE.signature}`,
      categories: [e.theme],
    }))
    .sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());
  return rss({
    title: `The Kural Effect · ${SITE.name}${env.staging ? ' (STAGING - TEST CONTENT)' : ''}`,
    description: 'One Thirukkural couplet every morning, with one principle and one practice.',
    site: context.site ?? env.siteUrl,
    items,
    customData: `<language>en-us</language><copyright>${copyrightLine()}</copyright>`,
  });
}
