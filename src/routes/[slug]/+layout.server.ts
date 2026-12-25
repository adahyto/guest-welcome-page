import { error } from '@sveltejs/kit';
import { places } from '$lib/server/places';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ params }) => {
	const found = places().get(params.slug);
	if (!found) error(404);
	return { place: found.place };
};
