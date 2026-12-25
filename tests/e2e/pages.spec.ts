import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import jsQR from 'jsqr';
import { PNG } from 'pngjs';

const GUESTS = '/pod-lipami';
const CARD = '/pod-lipami/karta';

/** Errors of the page and what its CSP blocked */
function watch(page: Page) {
	const seen: string[] = [];
	page.on('pageerror', (e) => seen.push(e.message));
	page.on('console', (m) => void (m.type() === 'error' && seen.push(m.text())));
	return seen;
}

/** The text of a QR code as a phone's camera would read it */
async function scan(page: Page, name: string) {
	const png = PNG.sync.read(await page.getByRole('img', { name }).screenshot());
	return jsQR(new Uint8ClampedArray(png.data), png.width, png.height)?.data;
}

test('the page for guests: contact, the day, Wi-Fi, the house, the area, booking again', async ({
	page
}) => {
	const errors = watch(page);
	const res = await page.goto(GUESTS);
	expect(res!.headers()['x-robots-tag']).toBe('noindex');
	expect(res!.headers()['set-cookie']).toBeUndefined();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dobrze, że jesteś');
	await expect(page.getByRole('link', { name: 'Zadzwoń do nas' })).toHaveAttribute(
		'href',
		'tel:+48000000000'
	);
	await expect(page.getByRole('region', { name: 'Dzień w domu' }).locator('li')).toHaveCount(4);
	await expect(page.getByRole('link', { name: /^Mapa: Rynek/ })).toHaveAttribute(
		'href',
		/google\.com\/maps\/search.*Kazimierz%20Dolny/
	);
	await expect(page.getByRole('link', { name: 'Zobacz wolne terminy' })).toHaveAttribute(
		'href',
		'https://demo.rezerwi.pl/pod-lipami'
	);
	// The network's name, never its password: that one is on the card only
	await expect(page.getByRole('region', { name: 'Wi-Fi' })).toContainText('PodLipami-Goscie');
	const photo = page.getByRole('img', { name: 'Drewniany dom z ogrodem' });
	expect(await photo.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(1280);
	expect(await page.context().cookies()).toEqual([]);
	expect(await page.evaluate(() => localStorage.length)).toBe(0);
	expect(errors).toEqual([]);
});

test('"now" follows the clock of the place, not of the phone', async ({ browser, baseURL }) => {
	const context = await browser.newContext({
		baseURL,
		locale: 'pl-PL',
		timezoneId: 'America/New_York'
	});
	const page = await context.newPage();
	// 8:59 in Poland, 2:59 on the guest's phone
	await page.clock.install({ time: new Date('2026-12-26T07:59:00Z') });
	await page.goto(GUESTS);
	const now = page.locator('.day li.on');
	await expect(now).toHaveCount(1);
	await expect(now).toContainText('Śniadanie');
	await expect(now).toContainText('teraz');
	await page.clock.runFor(61 * 60_000);
	await expect(now).toHaveCount(0);
	await page.clock.runFor(4 * 60 * 60_000);
	await expect(now).toContainText('Zameldowanie');
	await context.close();
});

test('the language: of the browser, then the one chosen, kept on the way to the card', async ({
	browser,
	baseURL
}) => {
	const context = await browser.newContext({ baseURL, locale: 'de-DE' });
	const page = await context.newPage();
	await page.goto('/');
	await expect(page).toHaveURL(/\/pod-lipami$/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Schön, dass Sie da sind');
	await page.getByRole('link', { name: 'English' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Good to have you here');
	expect(await page.evaluate(() => document.documentElement.lang)).toBe('en');
	await page.getByRole('link', { name: 'See the card for the room' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('The card for the room');
	await context.close();
});

test('the card: both codes can be scanned, and what is typed never leaves the browser', async ({
	page,
	baseURL
}) => {
	const errors = watch(page);
	await page.setViewportSize({ width: 1200, height: 1100 });
	await page.goto(CARD);
	await expect(page.getByLabel('Hasło')).toHaveValue('lipowy-miod-58');
	expect(await scan(page, 'Kod QR sieci Wi-Fi')).toBe(
		'WIFI:T:WPA;S:PodLipami-Goscie;P:lipowy-miod-58;;'
	);
	expect(await scan(page, 'Kod QR strony dla gości')).toBe(`${baseURL}/pod-lipami`);

	await page.waitForLoadState('networkidle');
	const sent: string[] = [];
	page.on('request', (r) => sent.push(r.url()));
	const print = page.getByRole('button', { name: 'Drukuj kartę' });
	await page.getByLabel('Hasło').fill('krotkie');
	await expect(page.getByText('Hasło do Wi-Fi ma od 8 do 63 znaków')).toBeVisible();
	await expect(page.getByRole('img', { name: 'Kod QR sieci Wi-Fi' })).toHaveCount(0);
	await expect(print).toBeDisabled();
	await page.getByLabel('Hasło').fill('zielony;parapet');
	await page.getByLabel('Nazwa sieci').fill('Dom i ogród');
	await page.getByLabel('Nazwa sieci').press('Enter');
	await expect(print).toBeEnabled();
	expect(await scan(page, 'Kod QR sieci Wi-Fi')).toBe(
		'WIFI:T:WPA;S:Dom i ogród;P:zielony\\;parapet;;'
	);
	await page.waitForTimeout(300);
	expect(sent).toEqual([]);
	expect(page.url()).not.toContain('parapet');
	expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBeLessThan(2);
	expect(JSON.stringify(await page.evaluate(() => ({ ...sessionStorage })))).not.toContain(
		'parapet'
	);
	expect(errors).toEqual([]);
});

test('the card prints as one A5 page', async ({ page, isMobile }) => {
	test.skip(isMobile, 'the same print');
	await page.goto(CARD);
	const pdf = (await page.pdf({ preferCSSPageSize: true, printBackground: true })).toString(
		'latin1'
	);
	expect(pdf.match(/\/Type\s*\/Page\b(?!s)/g)).toHaveLength(1);
	const [w, h] = /\/MediaBox\s*\[0 0 ([\d.]+) ([\d.]+)\]/.exec(pdf)!.slice(1).map(Number);
	// 148 × 210 mm in points
	expect(Math.abs(w - 419.5)).toBeLessThan(1);
	expect(Math.abs(h - 595.3)).toBeLessThan(1);
});

test('nothing on the card is cut off, even with the longest name and password', async ({
	page
}) => {
	for (const width of [1200, 320]) {
		await page.setViewportSize({ width, height: 900 });
		await page.goto(CARD);
		// The longest a network may have
		await page.getByLabel('Nazwa sieci').fill('W'.repeat(32));
		await page.getByLabel('Hasło').fill('w'.repeat(63));
		const over = await page
			.locator('.sheet')
			.evaluate((el) => el.scrollHeight - el.clientHeight + (el.scrollWidth - el.clientWidth));
		expect(over, `${width} px`).toBeLessThanOrEqual(0);
	}
});

test('WCAG 2.2 AA, 320 px, and a 404 in plain words', async ({ page }) => {
	const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
	for (const p of [GUESTS, `${GUESTS}?lang=de`, CARD, `${CARD}?lang=de`, '/nie-ma']) {
		await page.goto(p);
		const axe = await new AxeBuilder({ page }).withTags(tags).analyze();
		expect(axe.violations.map((v) => `${p}: ${v.id} ${v.nodes[0].target}`)).toEqual([]);
	}
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nie ma takiej strony');
	await page.setViewportSize({ width: 320, height: 640 });
	for (const p of [GUESTS, `${GUESTS}?lang=de`, CARD, `${CARD}?lang=de`]) {
		await page.goto(p);
		const wide = await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth
		);
		expect(wide, p).toBe(0);
	}
});

test('the keyboard: "skip to content" first', async ({ page, isMobile }) => {
	test.skip(isMobile, 'a keyboard');
	await page.goto(GUESTS);
	await page.keyboard.press('Tab');
	await expect(page.getByRole('link', { name: 'Przejdź do treści' })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.locator('main')).toBeFocused();
});
