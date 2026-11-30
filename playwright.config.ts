import { existsSync } from 'node:fs';
import { defineConfig } from '@playwright/test';

const systemChromium = '/usr/bin/chromium';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  reporter: 'list',
  webServer: {
    command: 'npm run start -- --hostname 127.0.0.1 --port 4175',
    url: 'http://127.0.0.1:4175',
    reuseExistingServer: false,
    timeout: 60000,
  },
  use: {
    baseURL: 'http://127.0.0.1:4175',
    browserName: 'chromium',
    launchOptions: existsSync(systemChromium)
      ? { executablePath: systemChromium, args: ['--no-sandbox'] }
      : undefined,
  },
});
