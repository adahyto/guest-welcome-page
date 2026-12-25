import assert from 'node:assert/strict';
import { test } from 'node:test';
import de from '../src/lib/i18n/de.json' with { type: 'json' };
import en from '../src/lib/i18n/en.json' with { type: 'json' };
import pl from '../src/lib/i18n/pl.json' with { type: 'json' };
import { langFrom } from '../src/lib/i18n/index.ts';

test('the same keys and {parameters} in every language', () => {
	const params = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
	for (const dict of [en, de] as Record<string, string>[]) {
		assert.deepEqual(Object.keys(dict), Object.keys(pl));
		for (const [key, text] of Object.entries(pl))
			assert.deepEqual(params(dict[key]), params(text), key);
	}
});

test("the language: the address, then the browser, English for the world's other guests", () => {
	assert.equal(langFrom('de', 'pl-PL'), 'de');
	assert.equal(langFrom('xx', 'pl-PL'), 'pl');
	assert.equal(langFrom(null, 'de-AT,de;q=0.9,en;q=0.8'), 'de');
	assert.equal(langFrom(null, 'fr-FR,en;q=0.5,de;q=0.7'), 'de');
	assert.equal(langFrom(null, 'cs-CZ'), 'en');
	assert.equal(langFrom(null, null), 'pl');
	assert.equal(langFrom(null, '*'), 'pl');
});
