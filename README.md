# Guest welcome page

A page for guests of small places to stay: guest houses, cottages, farm stays. A card in the room has two QR codes.
The first joins the Wi-Fi, the second opens this page with the hours, the house rules, places nearby and the host's
phone number. No app, no account, no router with a captive portal.

**[Live demo](https://gosc.rezerwi.pl/pod-lipami)** of a made-up guest house, and
[the card for its rooms](https://gosc.rezerwi.pl/pod-lipami/karta).

<p>
	<img src="docs/phone.png" alt="The page for guests on a phone: a photo of the house, contact buttons, the hours of the day" width="260">
	<img src="docs/card.png" alt="The A5 card for the room with two QR codes" width="370">
</p>

The guest house in the pictures is made up.

## What is in it

- **The day at the house** with what is on _now_, by the clock of the place and not of the guest's phone.
- **Polish, English and German.** The page opens in the language of the guest's browser. The choice is kept in the
  address, so there are no cookies.
- **A card generator** at `/<place>/karta`. The host types the network's name and password and prints an A5 card.
- **One file per place**, checked at the start: missing translations, colours with too little contrast and unknown
  keys stop the start with a list of what to fix.

## Decisions

**The Wi-Fi password is not on the page.** An address on the internet can be passed on, so the password is only on the
card. The generator makes the card in the browser: the fields have no `name`, the button does not submit, and a test
checks that nothing is requested while someone types. A password put into a place's file stops the start.

**No captive portal.** Phones show portals in a cut-down browser, and they need special equipment. A QR code of a
Wi-Fi network works with the camera of current iPhones and Android phones.

**Nothing is collected.** The first version of this repository, from 2021, was a captive portal with a form for the
guest's name, e-mail and phone number. This one asks for nothing, and is more useful for it. The old code is still in
the [history](https://github.com/adahyto/guest-welcome-page/commits/cc313cb).

## Run it

Node 22:

```sh
npm install
npm run dev
```

or Docker, at <http://localhost:3028>:

```sh
docker compose up --build
```

## Adding a place

Each place is a directory with `property.json` and `photo.webp`, as in [`properties/pod-lipami`](properties/pod-lipami).
Its name is the address. Real places stay out of this repository: put them in another directory and point `PLACES_DIR`
at it.

```sh
ORIGIN=https://guests.example.com PLACES_DIR=/srv/places docker compose up -d --build
```

`ORIGIN` is the public address; the card's QR code leads there. Places are read at the start, so restart after a change.

## Tests

```sh
npm run lint && npm run check && npm test
npx playwright install chromium && npm run test:e2e
```

The browser tests run on a desktop and a phone. They scan both QR codes from the screen, print the card to PDF and check
that it is one A5 page, and check every page with axe (WCAG 2.2 AA) and at 320 px.

## Built with

SvelteKit 2, Svelte 5 and TypeScript, with a strict Content Security Policy. Fonts come from Fontsource and the
codes from [uqr](https://github.com/unjs/uqr); there are no other runtime dependencies.

## Licence

The code is [MIT](LICENSE). Source Serif 4 and Source Sans 3 are under the SIL Open Font License. The photo is
[CC0, from the WordPress Photo Directory](https://wordpress.org/photos/photo/696543f8dd/).
