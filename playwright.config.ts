import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.E2E_PORT ?? 4173);
const ORIGIN = `http://127.0.0.1:${PORT}`;

export default defineConfig({
	testDir: 'tests/e2e',
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
	use: { baseURL: ORIGIN, locale: 'pl-PL', trace: 'retain-on-failure' },
	projects: [
		{ name: 'desktop', use: { ...devices['Desktop Chrome'], locale: 'pl-PL' } },
		{
			name: 'phone',
			use: { ...devices['Galaxy S9+'], locale: 'pl-PL', viewport: { width: 360, height: 740 } }
		}
	],
	// The app as built for production
	webServer: {
		command: 'npm run build && node build',
		url: `${ORIGIN}/health`,
		timeout: 180_000,
		env: { PORT: String(PORT), HOST: '127.0.0.1', ORIGIN },
		reuseExistingServer: !process.env.CI
	}
});
