import type { Handle, ServerInit } from '@sveltejs/kit';
import { langFrom } from '$lib/i18n';
import { places } from '$lib/server/places';

/** A mistake in a place's file stops the start here, before the new version takes over */
export const init: ServerInit = () => {
	places();
};

export const handle: Handle = async ({ event, resolve }) => {
	const lang = langFrom(
		event.url.searchParams.get('lang'),
		event.request.headers.get('accept-language')
	);
	event.locals.lang = lang;
	const response = await resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%lang%', lang)
	});
	if (response.headers.get('content-type')?.startsWith('text/html')) {
		response.headers.set('content-language', lang);
		response.headers.append('vary', 'Accept-Language');
		// The pages are for guests who have the code, not for search engines
		response.headers.set('x-robots-tag', 'noindex');
	}
	response.headers.set('x-content-type-options', 'nosniff');
	response.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
	return response;
};
