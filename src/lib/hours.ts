/*
 * The hours of the day at the place: its clock, not the guest's (a phone may still be on the time of home).
 */
import { translate, type Lang } from './i18n/index.ts';

/** "8:30" → 510, null when it is not a time */
export function minutes(time: string): number | null {
	const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(time);
	return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

/** The minute of the day on the clock of a time zone */
export function minuteOfDay(at: Date, timeZone: string): number {
	const parts = new Intl.DateTimeFormat('en-GB', {
		timeZone,
		hour: '2-digit',
		minute: '2-digit',
		hourCycle: 'h23'
	}).formatToParts(at);
	const part = (type: string) => Number(parts.find((p) => p.type === type)?.value);
	return part('hour') * 60 + part('minute');
}

/** Whether it is on now, also over midnight (22:00–7:00). Without both ends ("until 11:00") nothing is "on" */
export function isOn(hours: { from?: string; to?: string }, minute: number): boolean {
	const from = hours.from ? minutes(hours.from) : null;
	const to = hours.to ? minutes(hours.to) : null;
	if (from === null || to === null) return false;
	return from <= to ? minute >= from && minute < to : minute >= from || minute < to;
}

export function hoursText(lang: Lang, { from, to }: { from?: string; to?: string }): string {
	if (from && to) return `${from}–${to}`;
	return to
		? translate(lang, 'until', { time: to })
		: translate(lang, 'from', { time: from ?? '' });
}
