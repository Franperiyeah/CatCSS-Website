import type { APIRoute } from 'astro';
import { published, home, languages, type Language } from '../../blog';
export function getStaticPaths() {
  return languages.map((lang) => ({ params: { feed: home(lang).slice(1, -1) }, props: { lang } }));
}
const escape = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
export const GET: APIRoute = async ({ site, props }) => {
  const lang = props.lang as Language;
  const link = (path: string) => escape(site ? new URL(path, site).href : path);
  const items = (await published(lang))
    .map(
      (p) =>
        `<item><title>${escape(p.data.title)}</title><description>${escape(p.data.summary)}</description><link>${link(p.href)}</link><guid isPermaLink="false">catcss:${escape(p.id)}</guid><pubDate>${p.data.date.toUTCString()}</pubDate></item>`,
    )
    .join('');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>CatCSS Blog</title><link>${link(home(lang))}</link><description>CatCSS</description><language>${lang}</language>${items}</channel></rss>`,
    { headers: { 'Content-Type': 'application/rss+xml' } },
  );
};
