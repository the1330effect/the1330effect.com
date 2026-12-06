import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE, copyrightLine } from '../config';
import { episodes, weeklies, episodeUrl, weeklyUrl, pad, env } from '../lib/site';

export function GET(context: APIContext) {
  const items = [
    ...episodes.map((e) => ({
      title: `${SITE.daily} ${pad(e.episode_id)} (Kural ${e.kural_id}): ${e.headline}`,
      link: episodeUrl(e),
      pubDate: new Date(`${e.release_date}T07:00:00+05:30`),
      description: `${e.one_takeaway} | ${SITE.signature}`,
      categories: [e.theme],
    })),
    ...weeklies.map((w) => ({
      title: `${SITE.weekly}, week ${w.week_no}: ${w.title}`,
      link: weeklyUrl(w),
      pubDate: new Date(`${w.release_date}T09:00:00+05:30`),
      description: `${SITE.weekly}, week ${w.week_no}.`,
      categories: ['Weekly'],
    })),
  ].sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

  return rss({
    title: `${SITE.name}${env.staging ? ' (STAGING - TEST CONTENT)' : ''}`,
    description: `${SITE.tagline} ${SITE.description}`,
    site: context.site ?? env.siteUrl,
    items,
    customData: `<language>en-us</language><copyright>${copyrightLine()}</copyright>`,
  });
}
