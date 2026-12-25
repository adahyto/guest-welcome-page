<script lang="ts">
	/*
	 * The page the QR code in the room opens. On a phone the order is what a guest asks first: how to reach the host,
	 * what happens when, Wi-Fi, the house, the area; booking again comes last.
	 */
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Icon from '$lib/components/Icon.svelte';
	import PlaceHeader from '$lib/components/PlaceHeader.svelte';
	import { hoursText, isOn, minuteOfDay } from '$lib/hours';
	import { translate, type Key } from '$lib/i18n';

	let { data } = $props();
	const place = $derived(data.place);
	const lang = $derived(data.lang);
	const t = (key: Key, params?: Record<string, string>) => translate(lang, key, params);
	const photo = $derived(resolve('/[slug]/photo.webp', { slug: place.slug }));
	const title = $derived(`${place.name} · ${t('title')}`);

	// The page may stay open for days: "now" moves with the clock
	let ticked = $state<number | null>(null);
	const minute = $derived(ticked ?? data.minute);
	$effect(() => {
		const { timeZone } = place;
		const tick = () => (ticked = minuteOfDay(new Date(), timeZone));
		tick();
		const timer = setInterval(tick, 20_000);
		return () => clearInterval(timer);
	});

	const day = $derived(place.day.map((item) => ({ ...item, on: isOn(item, minute) })));

	const mapUrl = (what: string) =>
		`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(what)}`;
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={t('description')} />
	<meta name="theme-color" content={place.accent} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={t('description')} />
	<meta property="og:image" content="{page.url.origin}{photo}" />
</svelte:head>

<!-- eslint-disable svelte/no-navigation-without-resolve -- phone, e-mail, the map and the booking page -->
<div style:--accent={place.accent}>
	<PlaceHeader {place} {lang} />
	<main id="main" tabindex="-1">
		<div class="hero">
			<img src={photo} alt={place.photoAlt[lang]} width="1280" height="963" />
			<div class="hello">
				<h1>{t('title')}</h1>
				<p class="lead muted">{t('lead')}</p>
				{#if place.phone || place.email}
					<div class="contact">
						{#if place.phone}
							<a class="btn main" href="tel:{place.phone.replaceAll(' ', '')}">{t('call')}</a>
						{/if}
						{#if place.email}
							<a class="btn" href="mailto:{place.email}">{t('write')}</a>
						{/if}
					</div>
				{/if}
			</div>
		</div>

		<div class="columns">
			<div class="column">
				<section class="card day" aria-labelledby="day">
					<h2 id="day">{t('day')}</h2>
					<ul>
						{#each day as item, i (i)}
							<li class={{ on: item.on }}>
								<span class="hours">{hoursText(lang, item)}</span>
								<span>
									<strong>{item.title[lang]}</strong>
									{#if item.on}<span class="now">{t('now')}</span>{/if}
									<span class="more">{item.text[lang]}</span>
								</span>
							</li>
						{/each}
					</ul>
				</section>

				<section class="card house" aria-labelledby="house">
					<h2 id="house">{t('house')}</h2>
					<ul>
						{#each place.house as item, i (i)}
							<li>
								<Icon name={item.icon} />
								<span>
									<strong>{item.title[lang]}</strong>
									<span class="more">{item.text[lang]}</span>
								</span>
							</li>
						{/each}
					</ul>
				</section>
			</div>
			<div class="column">
				{#if place.wifi}
					<section class="card wifi" aria-labelledby="wifi">
						<h2 id="wifi"><Icon name="wifi" size={28} />{t('wifi')}</h2>
						<p>{t('network')} <strong class="network">{place.wifi.network}</strong></p>
						<p class="muted">{t('wifiHow')}</p>
					</section>
				{/if}

				<section class="card nearby" aria-labelledby="nearby">
					<h2 id="nearby">{t('nearby')}</h2>
					<ul>
						{#each place.nearby as item, i (i)}
							<li>
								<span>
									<strong>{item.title[lang]}</strong>
									<span class="more">{item.text[lang]}</span>
								</span>
								<a
									href={mapUrl(item.map)}
									target="_blank"
									rel="noopener noreferrer"
									aria-label={t('mapOf', { place: item.title[lang] })}
								>
									{t('map')}
								</a>
							</li>
						{/each}
					</ul>
				</section>

				{#if place.bookingUrl}
					<section class="card again" aria-labelledby="again">
						<h2 id="again">{t('back')}</h2>
						<p>{t('backText')}</p>
						<a class="btn" href={place.bookingUrl}>{t('book')}</a>
					</section>
				{/if}
			</div>
		</div>
	</main>
	<footer class="muted">
		<p>{t('emergency')} <a href="tel:112">112</a></p>
		<p>{t('noData')}</p>
	</footer>
</div>

<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
	main {
		max-width: 1100px;
		margin: 0 auto;
		padding: 32px 16px 40px;
	}
	.hero {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 32px;
		align-items: center;
	}
	img {
		order: 2;
		display: block;
		width: 100%;
		height: 300px;
		object-fit: cover;
		object-position: 30% 75%;
		border-radius: var(--radius);
	}
	.hello {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}
	h1 {
		font-size: 3rem;
	}
	.lead {
		font-size: 1.2rem;
	}
	.contact {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
	.columns {
		margin-top: 32px;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 20px;
		align-items: start;
	}
	.column {
		display: flex;
		flex-direction: column;
		gap: 20px;
	}
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
	}
	.more {
		display: block;
		color: var(--muted);
		font-size: 1rem;
	}
	.day ul {
		margin: 0 -12px -10px;
	}
	.day li {
		display: grid;
		grid-template-columns: 6.6rem minmax(0, 1fr);
		gap: 12px;
		padding: 12px;
		border-top: 1px solid var(--line);
	}
	.day li:first-child,
	.day li.on,
	.day li.on + li {
		border-top-color: transparent;
	}
	.day li.on {
		border-radius: var(--radius);
		background: color-mix(in srgb, var(--accent) 12%, var(--card));
	}
	.day li.on .more {
		color: var(--fg);
	}
	.hours {
		color: var(--accent);
		font: 600 1.1rem/1.4 var(--f-head);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	.now {
		display: inline-block;
		margin-left: 4px;
		padding: 1px 9px;
		border-radius: 99px;
		background: var(--accent);
		color: var(--on-accent);
		font-size: 0.875rem;
		font-weight: 600;
	}
	.wifi h2 {
		display: flex;
		align-items: center;
		gap: 10px;
	}
	.network {
		overflow-wrap: anywhere;
	}
	.house ul {
		gap: 14px;
	}
	.house li {
		display: flex;
		gap: 12px;
	}
	.nearby ul {
		margin-bottom: -8px;
	}
	.nearby li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 8px 0;
	}
	.nearby li + li {
		border-top: 1px solid var(--line);
	}
	.nearby a {
		flex: none;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 44px;
		min-height: 44px;
		font-weight: 600;
	}
	.again {
		align-items: flex-start;
		border-color: var(--deep);
		background: var(--deep);
		color: var(--on-accent);
	}
	.again .btn {
		border-color: var(--on-accent);
		color: var(--deep);
	}
	.again :focus-visible {
		outline-color: var(--on-accent);
	}
	footer {
		padding: 16px;
		border-top: 1px solid var(--line);
		font-size: 0.95rem;
		text-align: center;
	}
	footer a {
		display: inline-block;
		min-width: 24px;
		padding: 2px 0;
		font-weight: 600;
	}
	@media (max-width: 760px) {
		main {
			padding: 0 0 8px;
		}
		.hero {
			grid-template-columns: minmax(0, 1fr);
			gap: 20px;
		}
		img {
			order: 0;
			height: 190px;
			border-radius: 0;
		}
		.hello,
		.columns {
			padding-inline: 16px;
		}
		h1 {
			font-size: 2.25rem;
		}
		/* One column: Wi-Fi goes up, before the house (neither has a link, so the order of focus stays) */
		.columns {
			margin-top: 24px;
			display: flex;
			flex-direction: column;
			align-items: stretch;
		}
		.column {
			display: contents;
		}
		.day,
		.wifi {
			order: -1;
		}
	}
</style>
