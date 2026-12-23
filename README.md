# xng.airframes.io

Documentation and marketing site for **[xng](https://github.com/airframesio/xng)** —
the next-generation, open-source SDR decoder from Airframes. One native binary that
decodes ACARS, VDL2, HFDL, satcom, Iridium, AIS, ADS-B and more.

The site is built to make an intimidating tool approachable: a live decoder-console
hero, a friendly quickstart, and a deep multi-page docs area.

## Stack

- **Next.js 16** (Pages Router) with `output: 'export'` — fully static, no server runtime.
- **React 18.**
- Design system lifted from [Airwaves Flasher](https://flasher.airwavesos.com) (amber-on-navy,
  Archivo / Instrument Serif / JetBrains Mono, dark + light themes).
- Animated `Waterfall` spectrum and `Ticker` lifted from [Airwaves OS](https://www.airwavesos.com).
- Zero UI dependencies beyond React/Next — all CSS is hand-authored in `styles/globals.css`.

## Structure

```
pages/
  index.js              landing page (hero, modes, features, quickstart, install)
  hardware.js           SDR compatibility (radios, tuning chart, pick-by-signal grid)
  docs/                 multi-page docs (sidebar + search + per-page TOC)
    index.js            introduction and release changes
    examples.js         task-based examples shared with the homepage
    migrate.js          browser-only command converter and compatibility guide
    install.js  quickstart.js  configuration.js
    modes.js  inputs-outputs.js  cli.js  architecture.js
    recipes.js  troubleshooting.js
components/
  SiteNav · SiteFooter · DocsLayout · DecoderConsole · Waterfall
  Ticker · CodeBlock · Callout · XngMark
lib/
  fonts.js · gtag.js · useFx.js · docs.js   (docs IA + search index)
  hardware.js                               (radios, bands and support tiers for /hardware)
```

All site content is sourced from the xng repository (README, docs/, crates, CLI).

## Develop

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # static export to ./out
```

## Check a release update

Run `node --test tests/convert.test.mjs` and `npm run build`. Compare the latest
published CLI and asset names with `lib/modes.js`, then run `xng airframes ingests`
to check the gateway list. Keep benchmark versions tied to their recordings.
The converter accepts a restricted subset of decoder commands. Test new flags
with local fixtures and no public feeds. Pasted text must stay in component state
and must never be evaluated, stored in URLs or sent to analytics.

## Deploy

Deploys as a static site. Configured for **Vercel** (`vercel.json`) and **Netlify**
(`netlify.toml`); the build output is the `out/` directory.

```bash
vercel deploy            # preview
vercel deploy --prod     # production
```

## License

Site content © Airframes. xng itself is dual-licensed MIT OR Apache-2.0.

## Search and social discovery

`data/discovery.json` is the editorial route registry. `npm run build` generates per-route, content-addressed 1200×630 OG images, sitemap, robots and an optional `llms.txt` resource directory before the static Next.js export. The build verifies every exported public route, canonical, social metadata, JSON-LD, and actual image dimensions. Add new public routes to the registry and provide distinct, accurate descriptions. Keep private or error pages out of the index. No runtime image rendering, live telemetry or external API calls are required for metadata. The generator is shared with the Airframes site family.
