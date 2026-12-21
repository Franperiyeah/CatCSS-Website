import { getCollection } from 'astro:content';
export const languages = ['en', 'es'] as const;
export type Language = (typeof languages)[number];
export const home = (lang: Language) => (lang === 'en' ? '/blog/' : '/es/blog/');
export async function published(lang: Language) {
  const entries = await getCollection('blog');
  return entries
    .filter(
      (p) => p.id.startsWith(lang + '/') && !p.data.draft && p.data.date.getTime() <= Date.now(),
    )
    .sort((a, b) => +b.data.date - +a.data.date)
    .map((p) => ({
      ...p,
      slug: p.id.slice(3),
      href: home(lang) + p.id.slice(3) + '/',
      minutes: Math.max(1, Math.ceil((p.body || '').split(/\s+/).length / 210)),
      when: p.data.date.toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      }),
    }));
}
