import { preview } from 'astro';
export default async function startPreview() {
  const server = await preview({ server: { host: '127.0.0.1', port: 4387 }, logLevel: 'error' });
  if (server.port !== 4387) {
    await server.stop();
    throw new Error('Port 4387 is already in use');
  }
  return () => server.stop();
}
