import assert from 'node:assert/strict';
import { test } from 'node:test';
import { wifiCode, wifiProblems } from '../src/lib/wifi.ts';

test('the code of a network, with the special characters escaped', () => {
	assert.equal(wifiCode('Dom', 'lipowy-miod'), 'WIFI:T:WPA;S:Dom;P:lipowy-miod;;');
	assert.equal(wifiCode('Dom', ''), 'WIFI:T:nopass;S:Dom;;');
	assert.equal(wifiCode('A;B', 'a:b,c"d\\e'), 'WIFI:T:WPA;S:A\\;B;P:a\\:b\\,c\\"d\\\\e;;');
});

test('what the standard does not allow', () => {
	const ok = { network: null, password: null };
	assert.deepEqual(wifiProblems('Dom', ''), ok);
	assert.deepEqual(wifiProblems('Dom', '12345678'), ok);
	assert.equal(wifiProblems(' ', '').network, 'cardNoNetwork');
	assert.equal(wifiProblems('ż'.repeat(16), '').network, null);
	assert.equal(wifiProblems('ż'.repeat(17), '').network, 'cardLongNetwork');
	assert.equal(wifiProblems('Dom', '1234567').password, 'cardBadPassword');
	assert.equal(wifiProblems('Dom', 'x'.repeat(64)).password, 'cardBadPassword');
	assert.equal(wifiProblems('Dom', 'zażółćgęśl').password, 'cardBadPassword');
});
