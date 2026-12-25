import { json } from '@sveltejs/kit';
import { places } from '$lib/server/places';

/** GET /health: the app is up and its places are read */
export const GET = () =>
	json(
		{ status: 'ok', places: places().size, uptimeSeconds: Math.round(process.uptime()) },
		{ headers: { 'cache-control': 'no-store' } }
	);
