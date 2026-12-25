<script lang="ts">
	/*
	 * The host's page: the network's name and password in, the card out. All of it happens in this browser. The fields
	 * have no name and the button is no submit button, so even without scripts nothing can leave with the form.
	 */
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { untrack } from 'svelte';
	import PlaceHeader from '$lib/components/PlaceHeader.svelte';
	import RoomCard from '$lib/components/RoomCard.svelte';
	import { translate, type Key } from '$lib/i18n';
	import { wifiProblems } from '$lib/wifi';

	let { data } = $props();
	const place = $derived(data.place);
	const lang = $derived(data.lang);
	const t = (key: Key) => translate(lang, key);
	const guests = $derived(resolve('/[slug]', { slug: place.slug }));

	let network = $state(untrack(() => data.place.wifi?.network ?? ''));
	let password = $state(untrack(() => data.place.wifi?.sample ?? ''));
	const problems = $derived(wifiProblems(network, password));
	const ready = $derived(!problems.network && !problems.password);
</script>

<svelte:head>
	<title>{t('cardPage')} · {place.name}</title>
	<meta name="description" content={t('cardLead')} />
</svelte:head>

<div style:--accent={place.accent}>
	<PlaceHeader {place} {lang} card />
	<main id="main" tabindex="-1" class="container">
		<div class="tool">
			<h1>{t('cardPage')}</h1>
			<p>{t('cardLead')}</p>
			<div class="field">
				<label for="card-network">{t('cardNetwork')}</label>
				<input
					id="card-network"
					type="text"
					autocomplete="off"
					autocapitalize="off"
					spellcheck="false"
					bind:value={network}
					aria-invalid={problems.network ? 'true' : undefined}
					aria-describedby="card-network-problem"
				/>
				<p id="card-network-problem" class="problem" aria-live="polite">
					{problems.network ? t(problems.network) : ''}
				</p>
			</div>
			<div class="field">
				<label for="card-password">{t('cardPassword')}</label>
				<input
					id="card-password"
					type="text"
					autocomplete="off"
					autocapitalize="off"
					spellcheck="false"
					bind:value={password}
					aria-invalid={problems.password ? 'true' : undefined}
					aria-describedby="card-password-hint card-password-problem"
				/>
				<p id="card-password-hint" class="muted">{t('cardPasswordHint')}</p>
				<p id="card-password-problem" class="problem" aria-live="polite">
					{problems.password ? t(problems.password) : ''}
				</p>
			</div>
			<p class="private">{t('cardPrivate')}</p>
			<div class="actions">
				<button type="button" class="btn main" disabled={!ready} onclick={() => window.print()}>
					{t('cardPrint')}
				</button>
				<!-- eslint-disable svelte/no-navigation-without-resolve -- resolve() above, plus the language -->
				<a class="btn" href="{guests}?lang={lang}">{t('cardBack')}</a>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			</div>
		</div>
		<section aria-label={t('cardPreview')}>
			<RoomCard {place} address="{page.url.origin}{guests}" {network} {password} {ready} />
		</section>
	</main>
</div>

<style>
	:global {
		@page {
			size: A5 portrait;
			margin: 0;
		}
	}
	main {
		padding-block: 32px 48px;
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 148mm);
		gap: 40px;
		align-items: start;
	}
	.tool {
		display: flex;
		flex-direction: column;
		gap: 18px;
	}
	h1 {
		font-size: 2.25rem;
	}
	label {
		font-weight: 600;
	}
	input {
		display: block;
		width: 100%;
		min-height: 48px;
		margin: 4px 0;
		padding: 0 12px;
		border: 1px solid var(--field);
		border-radius: var(--radius);
		background: #fff;
		color: inherit;
		font: inherit;
	}
	input[aria-invalid] {
		border-color: var(--error);
		box-shadow: 0 0 0 1px var(--error);
	}
	.problem {
		color: var(--error);
		font-weight: 600;
	}
	.private {
		padding: 12px 14px;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		background: var(--card);
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
	.btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
	@media (max-width: 860px) {
		main {
			grid-template-columns: minmax(0, 1fr);
			gap: 28px;
		}
	}
	@media print {
		main {
			display: block;
			max-width: none;
			padding: 0;
		}
		.tool {
			display: none;
		}
	}
</style>
