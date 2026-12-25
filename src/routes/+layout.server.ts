import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ locals, url }) => ({
	lang: locals.lang,
	// Whether the address says the language, so that links inside keep it
	chosen: url.searchParams.has('lang')
});
