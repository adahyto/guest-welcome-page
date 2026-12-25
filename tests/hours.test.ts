import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hoursText, isOn, minuteOfDay, minutes } from '../src/lib/hours.ts';

test('times of the day', () => {
	assert.equal(minutes('8:00'), 480);
	assert.equal(minutes('23:59'), 1439);
	for (const bad of ['24:00', '8.00', '8:60', '', 'rano']) assert.equal(minutes(bad), null);
});

test('what is on now: to the minute, over midnight, never with one end open', () => {
	const breakfast = { from: '8:00', to: '10:00' };
	assert.equal(isOn(breakfast, 479), false);
	assert.equal(isOn(breakfast, 480), true);
	assert.equal(isOn(breakfast, 599), true);
	assert.equal(isOn(breakfast, 600), false);
	const quiet = { from: '22:00', to: '7:00' };
	assert.equal(isOn(quiet, 23 * 60), true);
	assert.equal(isOn(quiet, 60), true);
	assert.equal(isOn(quiet, 7 * 60), false);
	assert.equal(isOn({ to: '11:00' }, 600), false);
});

test('the clock of the place, in summer and winter time', () => {
	assert.equal(minuteOfDay(new Date('2026-12-25T07:30:00Z'), 'Europe/Warsaw'), 8 * 60 + 30);
	assert.equal(minuteOfDay(new Date('2026-07-01T07:30:00Z'), 'Europe/Warsaw'), 9 * 60 + 30);
	assert.equal(minuteOfDay(new Date('2026-12-25T23:05:00Z'), 'Europe/Warsaw'), 5);
});

test('hours in words', () => {
	assert.equal(hoursText('pl', { from: '8:00', to: '10:00' }), '8:00–10:00');
	assert.equal(hoursText('pl', { to: '11:00' }), 'do 11:00');
	assert.equal(hoursText('de', { from: '14:00' }), 'ab 14:00');
});
