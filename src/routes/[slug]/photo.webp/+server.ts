import { error } from '@sveltejs/kit';
import { places } from '$lib/server/places';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ params }) => {
	const found = places().get(params.slug);
	if (!found) error(404);
	return new Response(found.photo, {
		headers: { 'content-type': 'image/webp', 'cache-control': 'public, max-age=3600' }
	});
};
