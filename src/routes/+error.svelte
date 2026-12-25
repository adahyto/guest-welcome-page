<script lang="ts">
	import { page } from '$app/state';
	import { translate } from '$lib/i18n';

	const lang = $derived(page.data.lang ?? 'pl');
	const missing = $derived(page.status === 404);
	const title = $derived(translate(lang, missing ? 'notFound' : 'broken'));
</script>

<svelte:head>
	<title>{title}</title>
</svelte:head>

<main id="main" tabindex="-1" class="container">
	<h1>{title}</h1>
	<p>{translate(lang, missing ? 'notFoundText' : 'brokenText')}</p>
</main>

<style>
	main {
		padding-block: 64px;
		display: flex;
		flex-direction: column;
		gap: 14px;
	}
	h1 {
		font-size: 2.25rem;
	}
</style>
