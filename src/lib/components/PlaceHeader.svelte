<script lang="ts">
	/** The demo's notice, the place's name and the languages: the same on both pages of a place */
	import { resolve } from '$app/paths';
	import { LANGS, translate, type Lang } from '$lib/i18n';
	import type { Place } from '$lib/place';

	let { place, lang, card = false }: { place: Place; lang: Lang; card?: boolean } = $props();
	const NAMES: Record<Lang, string> = { pl: 'Polski', en: 'English', de: 'Deutsch' };
	const path = $derived(
		card ? resolve('/[slug]/karta', { slug: place.slug }) : resolve('/[slug]', { slug: place.slug })
	);
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- resolve() above, plus the language -->
<header>
	{#if place.demo}
		<p class="demo">
			{translate(lang, 'demo')}
			{#if !card}
				<a href="{resolve('/[slug]/karta', { slug: place.slug })}?lang={lang}">
					{translate(lang, 'demoCard')}
				</a>
			{/if}
		</p>
	{/if}
	<div class="container">
		<span class="name">{place.name}</span>
		<nav aria-label={translate(lang, 'languages')}>
			{#each LANGS as l (l)}
				<a
					href="{path}?lang={l}"
					hreflang={l}
					lang={l}
					aria-label="{l.toUpperCase()}, {NAMES[l]}"
					aria-current={l === lang ? 'true' : undefined}
					data-sveltekit-noscroll
					data-sveltekit-replacestate
				>
					{l.toUpperCase()}
				</a>
			{/each}
		</nav>
	</div>
</header>

<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
	.demo {
		padding: 8px 16px;
		background: #fff7d6;
		border-bottom: 1px solid #ecd98b;
		font-size: 0.9rem;
		text-align: center;
	}
	.demo a {
		display: inline-block;
		padding: 2px 0;
		color: var(--fg);
		font-weight: 600;
	}
	header {
		background: var(--card);
		border-bottom: 1px solid var(--line);
	}
	.container {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding-block: 8px;
	}
	.name {
		font: 600 1.2rem/1.2 var(--f-head);
	}
	nav {
		display: flex;
		flex: none;
	}
	nav a {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 44px;
		min-height: 44px;
		color: var(--muted);
		font-size: 0.95rem;
		text-decoration: none;
	}
	nav a[aria-current] {
		color: var(--accent);
		font-weight: 700;
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	@media print {
		header {
			display: none;
		}
	}
</style>
