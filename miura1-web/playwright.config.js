import { env } from 'node:process';
import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4173' + (env.SITE_BASE || '/');

export default defineConfig({
  testDir: './e2e',
  timeout: 60000,
  expect: { timeout: 20000 },
  use: {
    baseURL,
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: baseURL,
  },
});
