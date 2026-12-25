<script lang="ts" module>
	import type { Icon } from '$lib/place';

	// Line icons, 24 × 24
	const PATHS: Record<Icon | 'wifi', string> = {
		wifi: 'M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19v.01',
		car: 'M4 16v-4l2-5h12l2 5v4zM4 12h16M6 16v2M18 16v2',
		bike: 'M2 16a4 4 0 1 0 8 0a4 4 0 1 0-8 0M14 16a4 4 0 1 0 8 0a4 4 0 1 0-8 0M6 16l4-8h5l3 8M10 8l4 8H6M9 6h3',
		fire: 'M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z',
		pets: 'M8 16.5c0-2 2-4 4-4s4 2 4 4-2 3-4 3-4-1-4-3M6 11v.01M10 7.5v.01M14 7.5v.01M18 11v.01',
		smoking: 'M3 14h12v3H3zM18 14v3M21 14v3M4 4l16 16',
		coffee: 'M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3v3M12 3v3',
		key: 'M4 15a4 4 0 1 0 8 0a4 4 0 1 0-8 0M11 12l8-8M16 7l3 3M13.5 9.5l2 2',
		bath: 'M4 12h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM6 12V6a2 2 0 0 1 4 0M7 20l-1 2M17 20l1 2'
	};
</script>

<script lang="ts">
	/** Only a picture: the words are always beside it */
	let { name, size = 24 }: { name: Icon | 'wifi'; size?: number } = $props();
</script>

<svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
	<path d={PATHS[name]} class={{ dots: name === 'pets' }} />
</svg>

<style>
	svg {
		flex: none;
	}
	path {
		fill: none;
		stroke: var(--accent);
		stroke-width: 1.7;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.dots {
		stroke-width: 2.4;
	}
</style>
