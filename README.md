# State Level Javelin Championship · Sirsi 2026

A mobile-first Next.js site for the championship. The static export includes the event page, favicon, social image, robots.txt and sitemap.

## Run locally

Install Node 22 or newer, then run:

```sh
npm install
npm run dev
```

Open http://localhost:3000. Before deploying, run:

```sh
npm run lint
npm run typecheck
npm run build
```

Serve `out/` over HTTP to preview the production export. The raw `design-reference.dc.html` is the design source and does not need to be deployed.

## Edit event details

Use `src/config/event.ts` for the event name, date, location, contacts, registration fee, categories, prizes and champion text. The `showPrizeAmounts` flag controls whether the site displays the configured prize amounts. The date supplies an all-day calendar entry. The countdown uses midnight in India as specified in the brief. The Kannada line is in `copy.kn` and needs native-speaker review.

## Replace photos and logo

Keep the four original files in a separate source folder. Name them `hero-throw.png`, `hero-medal.png`, `champion-1.jpg` and `champion-2.jpg`. Run the following with Python 3.10+ and Pillow 12+:

```sh
python -m pip install "Pillow>=12"
python scripts/prepare_photos.py --photos path/to/originals
```

The script copies the originals to `public/images/` and writes AVIF and WebP copies at 800 px wide alongside them. It also makes the 1200 x 630 social card with the hero photo. In `src/config/event.ts`, set each photo's `file` value to its basename without the extension, record the generated image's width and height, and update the alt text to describe the visible subject.

Replace `public/mark.svg` to change the site mark and favicon. Keep `id="mark"` on its root SVG so the header can reference it.

## Configure registration

Set `event.registrationFormUrl` in `src/config/event.ts`. The Google Form handles participant details, QR-code payment instructions and payment screenshot uploads.

## Deploy

- Set `NEXT_PUBLIC_SITE_URL` to the public deployment origin, then rebuild. The origin enables canonical URLs, share-image metadata and sitemap entries.
- On Vercel or Netlify, use `npm run build` as the build command and publish `out/` as the output directory. Set both public environment variables at build time if available.
- Check registration with a test participant before sharing the site. Test on a phone and confirm the social preview renders the approved photo.

## Pending event details

- Confirm the reporting time, schedule, competition rules and payment method.
- Confirm whether the supplied 35-and-above event label, **Kids Javelin**, is correct. It appears as supplied.
- Confirm photo credits and usage rights.
- Set the production origin.
- Have a native Kannada speaker review the supplied line.
