/*
 * The places, read once at the start: the demo from this repository (properties/) and the real ones from PLACES_DIR,
 * a directory outside it. Each is a directory with property.json and photo.webp.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { parsePlace, type Place } from '../place.ts';

export interface Stored {
	place: Place;
	photo: Buffer<ArrayBuffer>;
}

export function readPlaces(dirs: string[]): Map<string, Stored> {
	const places = new Map<string, Stored>();
	const wrong: string[] = [];
	const files = new Set(dirs.map((d) => path.resolve(d)).filter((d) => existsSync(d)));
	for (const dir of files)
		for (const entry of readdirSync(dir, { withFileTypes: true })) {
			const file = path.join(dir, entry.name, 'property.json');
			if (!entry.isDirectory() || !existsSync(file)) continue;
			try {
				const place = parsePlace(entry.name, JSON.parse(readFileSync(file, 'utf8')));
				const photo = readFileSync(path.join(dir, entry.name, 'photo.webp'));
				// The demo may be in both directories (docker-compose.yaml without PLACES_DIR): the later one stays
				places.set(entry.name, { place, photo });
			} catch (e) {
				wrong.push(`${file}: ${e instanceof Error ? e.message : e}`);
			}
		}
	if (wrong.length) throw new Error(`Places with mistakes:\n${wrong.join('\n')}`);
	return places;
}

let read: Map<string, Stored> | null = null;
export const places = () =>
	(read ??= readPlaces(['properties', process.env.PLACES_DIR ?? ''].filter(Boolean)));
