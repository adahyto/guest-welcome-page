import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { contrast } from '../src/lib/colour.ts';
import { parsePlace } from '../src/lib/place.ts';
import { readPlaces } from '../src/lib/server/places.ts';

const demo = () => JSON.parse(readFileSync('properties/pod-lipami/property.json', 'utf8'));

test('the demo is right', () => {
	const place = parsePlace('pod-lipami', demo());
	assert.equal(place.slug, 'pod-lipami');
	assert.equal(place.demo, true);
});

test('a Wi-Fi password in the file of a place stops the start', () => {
	assert.throws(
		() => parsePlace('dom', { ...demo(), wifi: { network: 'Dom', password: 'tajne-haslo' } }),
		/wifi\.password: a password never goes into this file/
	);
	assert.throws(
		() => parsePlace('dom', { ...demo(), demo: false }),
		/wifi\.sample: a password never goes into this file/
	);
});

test('every mistake is named at once', () => {
	const raw = demo();
	raw.accent = '#d8e0a0';
	raw.checkOut = '11';
	raw.phome = '+48 000 000 000';
	delete raw.day[0].title.de;
	raw.house[0].icon = 'rocket';
	raw.bookingUrl = 'javascript:alert(1)';
	assert.throws(
		() => parsePlace('dom', raw),
		(e: Error) => {
			for (const part of [
				'accent: too light',
				'checkOut:',
				'phome: unknown',
				'day[0].title.de',
				'house[0].icon',
				'bookingUrl:'
			])
				assert.ok(e.message.includes(part), part);
			return true;
		}
	);
	assert.throws(() => parsePlace('Zły Adres', demo()), /lower-case letters/);
});

test('places from a directory outside the repository, beside the demo', () => {
	const dir = mkdtempSync(path.join(tmpdir(), 'places-'));
	cpSync('properties/pod-lipami', path.join(dir, 'zielony-parapet'), { recursive: true });
	assert.deepEqual([...readPlaces(['properties', dir]).keys()], ['pod-lipami', 'zielony-parapet']);
	assert.deepEqual(
		[...readPlaces(['properties', path.join(dir, 'nie-ma')]).keys()],
		['pod-lipami']
	);
	writeFileSync(path.join(dir, 'zielony-parapet', 'property.json'), '{}');
	assert.throws(() => readPlaces(['properties', dir]), /zielony-parapet/);
});

test('contrast as in WCAG', () => {
	assert.equal(Math.round(contrast('#000000', '#ffffff')), 21);
	assert.ok(Math.abs(contrast('#767676', '#ffffff') - 4.54) < 0.01);
});
