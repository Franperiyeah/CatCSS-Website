import { defineConfig } from '@playwright/test';
declare const process: { platform: string };
export default defineConfig({
  testDir: 'tests',
  workers: 2,
  use: {
    channel: process.platform === 'win32' ? 'msedge' : undefined,
    baseURL: 'http://127.0.0.1:4387',
  },
  webServer: {
    reuseExistingServer: true,
    command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4387',
    url: 'http://127.0.0.1:4387',
  },
  projects: [375, 1280].map((width) => ({
    name: 'width-' + width,
    use: { viewport: { width, height: 840 } },
  })),
});
