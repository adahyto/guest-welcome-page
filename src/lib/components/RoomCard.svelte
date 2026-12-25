<script lang="ts">
	/*
	 * The card for the room, A5: join the Wi-Fi, open the page. In the place's own language with English under it (or
	 * Polish, where the place speaks English). Everything is sized in --u, a 559th of the card's width (559 px is A5
	 * on a screen), so the preview on a phone is the printed card, only smaller.
	 */
	import Qr from './Qr.svelte';
	import { translate, type Key, type Lang } from '$lib/i18n';
	import type { Place } from '$lib/place';
	import { wifiCode } from '$lib/wifi';

	let {
		place,
		address,
		network,
		password,
		ready
	}: {
		place: Place;
		/** The page's full address */
		address: string;
		network: string;
		password: string;
		/** Whether the network's details can go into a code */
		ready: boolean;
	} = $props();
	const lang = $derived(place.defaultLang);
	const second = $derived<Lang>(lang === 'en' ? 'pl' : 'en');
	const t = (key: Key, params?: Record<string, string>) => translate(lang, key, params);
	const t2 = (key: Key) => translate(second, key);
	const both = (key: 'network' | 'cardPassword') =>
		[lang, second].map((l) => translate(l, key).replace(':', '')).join(' / ');
</script>

<article {lang}>
	<div class="sheet">
		<p class="name">{place.name}</p>
		<p class="title">{t('title')}</p>
		<p class="second" lang={second}>{t2('title')}</p>
		<div class="steps">
			<div class="step">
				<p class="what">1. {t('cardJoin')}</p>
				<p class="also" lang={second}>{t2('cardJoin')}</p>
				<div class="code">
					{#if ready}
						<Qr text={wifiCode(network, password)} label={t('qrWifi')} />
					{:else}
						<p class="missing">{t('qrMissing')}</p>
					{/if}
				</div>
				<p>{both('network')}<br /><strong>{network}</strong></p>
				<p>{both('cardPassword')}<br /><strong>{password || t('cardNoPassword')}</strong></p>
			</div>
			<div class="step">
				<p class="what">2. {t('cardOpen')}</p>
				<p class="also" lang={second}>{t2('cardOpen')}</p>
				<div class="code"><Qr text={address} label={t('qrPage')} /></div>
				<p>{t('cardWhat')}<br /><strong>{address.replace(/^https?:\/\//, '')}</strong></p>
			</div>
		</div>
		<p class="foot">
			{t('cardOut', { time: place.checkOut })}
			{#if place.phone}{t('cardCall')} <strong class="phone">{place.phone}</strong>{/if}
		</p>
	</div>
</article>

<style>
	article {
		container-type: inline-size;
		width: 100%;
		max-width: 148mm;
		aspect-ratio: 148 / 210;
		overflow: hidden;
		background: var(--bg);
		border: 1px solid var(--line);
		print-color-adjust: exact;
		-webkit-print-color-adjust: exact;
	}
	.sheet {
		--u: calc(100cqw / 559);
		height: 100%;
		padding: calc(42 * var(--u)) calc(40 * var(--u)) calc(32 * var(--u));
		display: flex;
		flex-direction: column;
		font-size: calc(17 * var(--u));
		line-height: 1.45;
	}
	p {
		overflow-wrap: anywhere;
	}
	.name {
		color: var(--accent);
		font: 600 calc(21 * var(--u)) / 1.2 var(--f-head);
	}
	.title {
		margin-top: calc(14 * var(--u));
		font: 600 calc(56 * var(--u)) / 1.05 var(--f-head);
	}
	.second {
		margin-top: calc(10 * var(--u));
		color: var(--muted);
		font-size: calc(20 * var(--u));
	}
	.steps {
		margin-top: calc(30 * var(--u));
		padding-top: calc(22 * var(--u));
		border-top: calc(2 * var(--u)) solid var(--accent);
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: calc(32 * var(--u));
	}
	.step {
		display: flex;
		flex-direction: column;
	}
	.what {
		font: 600 calc(22 * var(--u)) / 1.25 var(--f-head);
	}
	.also {
		color: var(--muted);
		font-size: calc(16 * var(--u));
	}
	.code {
		margin: calc(10 * var(--u)) 0;
		aspect-ratio: 1;
		display: grid;
		align-items: center;
		overflow: hidden;
		background: #fff;
		border: 1px solid var(--line);
		border-radius: calc(4 * var(--u));
	}
	.missing {
		padding: calc(24 * var(--u));
		text-align: center;
	}
	.foot {
		margin-top: auto;
		padding-top: calc(16 * var(--u));
		border-top: 1px solid var(--line);
	}
	.phone {
		white-space: nowrap;
	}
	@media print {
		article {
			width: 148mm;
			height: 209.5mm;
			aspect-ratio: auto;
			border: 0;
		}
	}
</style>
