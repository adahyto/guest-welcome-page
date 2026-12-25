/*
 * Polish, English and German on the same addresses. The language is in the address (?lang=en) or the browser's: no
 * cookie remembers it, so the QR code opens in the guest's own language.
 */
import de from './de.json' with { type: 'json' };
import en from './en.json' with { type: 'json' };
import pl from './pl.json' with { type: 'json' };

export type Lang = 'pl' | 'en' | 'de';
export const LANGS: readonly Lang[] = ['pl', 'en', 'de'];
export type Key = keyof typeof pl;
/** A text of a place, in every language */
export type Text = Record<Lang, string>;

const DICTS: Record<Lang, Record<Key, string>> = { pl, en, de };

export const isLang = (v: unknown): v is Lang => LANGS.includes(v as Lang);

export const translate = (lang: Lang, key: Key, params: Record<string, string> = {}) =>
	DICTS[lang][key].replace(/\{(\w+)\}/g, (m, k: string) => params[k] ?? m);

/** ?lang=, else the first of the browser's languages that we have, else Polish; a guest from elsewhere gets English */
export function langFrom(query: string | null, acceptLanguage: string | null): Lang {
	if (isLang(query)) return query;
	const tags = (acceptLanguage ?? '').split(',').map((part) => {
		const [tag, ...rest] = part.trim().toLowerCase().split(';');
		const q = rest.map((r) => /^\s*q=([\d.]+)/.exec(r)?.[1]).find(Boolean);
		return { lang: tag.slice(0, 2), q: q ? Number(q) : 1 };
	});
	const wanted = tags.filter((t) => t.lang && t.lang !== '*').sort((a, b) => b.q - a.q);
	if (!wanted.length) return 'pl';
	return wanted.map((t) => t.lang).find(isLang) ?? 'en';
}
