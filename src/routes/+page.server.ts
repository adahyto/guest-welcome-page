import { error, redirect } from '@sveltejs/kit';
import { places } from '$lib/server/places';
import type { PageServerLoad } from './$types';

/** The bare address shows the demo; the other places are not listed anywhere */
export const load: PageServerLoad = ({ url }) => {
	const demo = [...places().values()].find((p) => p.place.demo);
	if (!demo) error(404);
	redirect(307, `/${demo.place.slug}${url.search}`);
};
