<script lang="ts">
	import '@fontsource-variable/source-sans-3/wght.css';
	import '@fontsource-variable/source-serif-4/wght.css';
	import '../app.css';
	import { translate } from '$lib/i18n';

	let { data, children } = $props();

	// A move between languages stays in the page: the document's language moves with it
	$effect(() => {
		document.documentElement.lang = data.lang;
	});
</script>

<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- an anchor on the same page -->
<a class="skip" href="#main">{translate(data.lang, 'skip')}</a>
{@render children()}
