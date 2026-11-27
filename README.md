# DealLedger — Black Friday deal finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/xexdartono-prog/makefun-black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/xexdartono-prog/makefun-black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Bounty: https://make.fun/bounty/black-friday-deal-finder-01

DealLedger is a static Black Friday and Cyber Monday deal finder. Every deal
was found and price-checked on 27 Nov 2026 at its store page or in a dated
deals source that names the store. Each listing shows the sale price, the
usual price, the discount, when the price was checked, where it was read, and
an honest verdict: new low, strong price, routine sale, or inflated sale.

## Features

- Search plus filters by category, store, verdict and minimum discount
- Sorting by score, discount, dollars saved or lowest price
- A score that blends discount size with the verdict, so inflated sales sink
- A detail view per deal with the price maths, the evidence and cheaper
  alternatives in the same category
- Phone-friendly layout, no build step, no network requests

## Run it

Serve `app/` with any static HTTP server and open `index.html`, for example:

```sh
python3 -m http.server --directory app 8080
```

Hand the entry in with Node 22:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `app/deals.js` — the checked deal data
- `app/finder.js` — filtering, sorting and scoring
- `app/render.js` — cards, stats and the detail view
- `app/app.js` — controls and hash routing
- `app/style.css` — the site's look
- `main.ts` — copies `app/` and `screenshots/` out and writes `dossier.json`

Prices were checked on 27 Nov 2026 and can change; confirm on the store page
before paying.

<sub>Entered on [make.fun](https://make.fun/?ref=6k6wxasr&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
