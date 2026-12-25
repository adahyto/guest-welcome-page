import { minuteOfDay } from '$lib/hours';
import type { PageServerLoad } from './$types';

/** The time at the place, so that "now" is right already in the server's HTML */
export const load: PageServerLoad = async ({ parent, setHeaders }) => {
	const { place } = await parent();
	setHeaders({ 'cache-control': 'no-store' });
	return { minute: minuteOfDay(new Date(), place.timeZone) };
};
