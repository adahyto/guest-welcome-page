/*
 * What a place is (properties/<slug>/property.json) and the check it goes through when the app starts: a mistake in a
 * file stops the start with every problem named, instead of showing up on a guest's phone.
 */
import { contrast } from './colour.ts';
import { isLang, LANGS, type Lang, type Text } from './i18n/index.ts';
import { minutes } from './hours.ts';

export const ICONS = ['car', 'bike', 'fire', 'pets', 'smoking', 'coffee', 'key', 'bath'] as const;
export type Icon = (typeof ICONS)[number];

export interface Hours {
	from?: string;
	to?: string;
}
export interface Place {
	slug: string;
	name: string;
	/** A made-up place: says so at the top */
	demo?: boolean;
	defaultLang: Lang;
	timeZone: string;
	/** The colour of what can be pressed, at least 4.5:1 with the card's background */
	accent: string;
	phone?: string;
	email?: string;
	bookingUrl?: string;
	photoAlt: Text;
	checkOut: string;
	/** The password is never here: it is only on the printed card. `sample` is a made-up one for a demo */
	wifi?: { network: string; sample?: string };
	day: (Hours & { title: Text; text: Text })[];
	house: { icon: Icon; title: Text; text: Text }[];
	/** `map` is what to search for on the map */
	nearby: { title: Text; text: Text; map: string }[];
}

const KEYS = new Set([
	'name',
	'demo',
	'defaultLang',
	'timeZone',
	'accent',
	'phone',
	'email',
	'bookingUrl',
	'photoAlt',
	'checkOut',
	'wifi',
	'day',
	'house',
	'nearby'
]);
const CARD = '#fffdf8';

const isObject = (v: unknown): v is Record<string, unknown> =>
	typeof v === 'object' && v !== null && !Array.isArray(v);
const isTimeZone = (v: unknown) => {
	try {
		return typeof v === 'string' && !!new Intl.DateTimeFormat('en', { timeZone: v });
	} catch {
		return false;
	}
};
const isHttps = (v: unknown) =>
	typeof v === 'string' && URL.canParse(v) && new URL(v).protocol === 'https:';

/** The place, or an error that lists everything wrong with its file */
export function parsePlace(slug: string, raw: unknown): Place {
	const wrong: string[] = [];
	const need = (ok: boolean, what: string) => void (ok || wrong.push(what));
	const filled = (v: unknown) => typeof v === 'string' && v.trim() !== '';
	const text = (v: unknown, at: string) => {
		for (const l of LANGS) need(isObject(v) && filled(v[l]), `${at}.${l}: missing text`);
	};
	const time = (v: unknown, at: string) =>
		need(typeof v === 'string' && minutes(v) !== null, `${at}: a time like "8:00"`);
	const list = (v: unknown, at: string, each: (o: Record<string, unknown>, at: string) => void) => {
		if (!Array.isArray(v)) return need(false, `${at}: a list`);
		v.forEach((o, i) =>
			isObject(o) ? each(o, `${at}[${i}]`) : need(false, `${at}[${i}]: an object`)
		);
	};

	need(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug), `"${slug}": lower-case letters, digits and hyphens`);
	if (!isObject(raw)) throw new Error(`${slug}: not an object`);
	for (const k of Object.keys(raw)) need(KEYS.has(k), `${k}: unknown`);
	need(filled(raw.name), 'name: missing');
	need(raw.demo === undefined || typeof raw.demo === 'boolean', 'demo: true or false');
	need(isLang(raw.defaultLang), `defaultLang: one of ${LANGS.join(', ')}`);
	need(isTimeZone(raw.timeZone), 'timeZone: like "Europe/Warsaw"');
	if (typeof raw.accent === 'string' && /^#[0-9a-f]{6}$/i.test(raw.accent))
		need(contrast(raw.accent, CARD) >= 4.5, 'accent: too light, under 4.5:1 with the background');
	else need(false, 'accent: a colour like "#3f6e4a"');
	need(raw.phone === undefined || /^\+[\d ]{8,20}$/.test(String(raw.phone)), 'phone: like "+48 …"');
	need(raw.email === undefined || /^\S+@\S+\.\S+$/.test(String(raw.email)), 'email: an address');
	need(raw.bookingUrl === undefined || isHttps(raw.bookingUrl), 'bookingUrl: an https address');
	text(raw.photoAlt, 'photoAlt');
	time(raw.checkOut, 'checkOut');
	if (raw.wifi !== undefined) {
		const wifi = isObject(raw.wifi) ? raw.wifi : {};
		need(filled(wifi.network), 'wifi.network: missing');
		for (const k of Object.keys(wifi))
			need(
				k === 'network' || (k === 'sample' && raw.demo === true),
				`wifi.${k}: a password never goes into this file, only onto the printed card`
			);
	}
	list(raw.day, 'day', (o, at) => {
		need(o.from !== undefined || o.to !== undefined, `${at}: "from", "to" or both`);
		if (o.from !== undefined) time(o.from, `${at}.from`);
		if (o.to !== undefined) time(o.to, `${at}.to`);
		text(o.title, `${at}.title`);
		text(o.text, `${at}.text`);
	});
	list(raw.house, 'house', (o, at) => {
		need(ICONS.includes(o.icon as Icon), `${at}.icon: one of ${ICONS.join(', ')}`);
		text(o.title, `${at}.title`);
		text(o.text, `${at}.text`);
	});
	list(raw.nearby, 'nearby', (o, at) => {
		text(o.title, `${at}.title`);
		text(o.text, `${at}.text`);
		need(filled(o.map), `${at}.map: missing`);
	});
	if (wrong.length) throw new Error(`${slug}/property.json\n  ${wrong.join('\n  ')}`);
	return { ...(raw as unknown as Omit<Place, 'slug'>), slug };
}
