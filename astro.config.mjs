// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
const runtime =
  /** @type {typeof globalThis & { process: { env: { CATCSS_SITE_URL?: string, VERCEL_ENV?: string } } }} */ (
    globalThis
  );
const env = runtime.process.env;
const origin =
  env.CATCSS_SITE_URL?.trim() ||
  (env.VERCEL_ENV === 'production' ? 'https://catcss.org' : undefined);
if (
  origin &&
  (new URL(origin).protocol !== 'https:' || new URL(origin).origin !== origin.replace(/\/$/, ''))
)
  throw new Error('CATCSS_SITE_URL must be an HTTPS origin without a path.');
export default defineConfig({ site: origin || undefined });
