<script lang="ts">
	/** A QR code as one SVG path, with the quiet zone of 4 modules that scanners need */
	import { encode } from 'uqr';

	let { text, label }: { text: string; label: string } = $props();
	const qr = $derived(encode(text, { ecc: 'M', border: 4 }));
	const path = $derived(
		qr.data.flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : ''))).join('')
	);
</script>

<svg viewBox="0 0 {qr.size} {qr.size}" role="img" aria-label={label} shape-rendering="crispEdges">
	<path d={path} />
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		background: #fff;
	}
	path {
		fill: #16211b;
	}
</style>
