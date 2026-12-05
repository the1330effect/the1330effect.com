import { env } from '../lib/site';

// Production: crawl allowed + sitemap. Mirror: crawl allowed so crawlers can see the noindex
// meta tag, but no sitemap (the mirror is not an SEO channel). Staging: disallow everything
// (plus noindex meta). Note: robots/noindex is not access control.
export function GET() {
  let body: string;
  if (env.staging) body = 'User-agent: *\nDisallow: /\n';
  else if (env.mirror) body = 'User-agent: *\nAllow: /\n';
  else body = `User-agent: *\nAllow: /\n\nSitemap: ${env.siteUrl}/sitemap-index.xml\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
