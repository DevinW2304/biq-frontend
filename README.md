# BIQ

[![CI](https://github.com/DevinW2304/biq-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/DevinW2304/biq-frontend/actions/workflows/ci.yml)
![Next.js 14](https://img.shields.io/badge/Next.js-14-000000)
![TypeScript 5.5](https://img.shields.io/badge/TypeScript-5.5-3178C6)
![Vercel](https://img.shields.io/badge/deployed%20on-Vercel-000000)

The frontend for [BIQ](https://biq-mind.vercel.app), a site that rates NBA players with one score and shows how the score was built. It's a Next.js 14 App Router app that renders pages on the server from the [BIQ API](https://github.com/DevinW2304/biq-backend), a FastAPI service backed by Supabase.

![The BIQ home page](screenshots/home.png)

## Pages

| Route | What's on it | API calls |
|---|---|---|
| `/` | Search, BIQ's starting five, the top 20 by rank score, a scrolling ticker | `/api/season`, `/api/players/biq-leaders` |
| `/leaderboard` | Every qualified player as a ranked list or a sortable table, or the top 25 as an interactive card stack | `/api/players/biq-leaders`, `/api/model` |
| `/players` | Every active player A–Z, or search results with matching teams listed first | `/api/players`, `/api/teams/search` |
| `/players/[id]` | BIQ by season and its breakdown, leaderboard position, similar players, stats with percentiles, per-100 stats, shot profile, on/off, recent trend, splits, game log | `/api/players/{id}`, `/api/players/biq-leaders` |
| `/teams` | Every team ordered by net rating, with search and a conference filter | `/api/teams/leaders` |
| `/teams/[id]` | Record and ratings, four factors, shot profile, top lineups, roster | `/api/teams/{id}` |
| `/compare` | Two players side by side, with who's ahead on each stat | `/api/compare`, `/api/players/biq-leaders` |
| `/model` | The BIQ weights, rank blend, tiers and leaderboard bar, as the API reports them | `/api/model` |

<table>
  <tr>
    <td><img src="screenshots/leaderboard.png" alt="Leaderboard"></td>
    <td><img src="screenshots/player-profile.png" alt="Player profile"></td>
  </tr>
  <tr>
    <td align="center">Leaderboard</td>
    <td align="center">Player profile</td>
  </tr>
  <tr>
    <td><img src="screenshots/compare.png" alt="Compare"></td>
    <td><img src="screenshots/team.png" alt="Team dashboard"></td>
  </tr>
  <tr>
    <td align="center">Compare, with the edge on each stat marked</td>
    <td align="center">Team dashboard: four factors and shot profile</td>
  </tr>
</table>

<p align="center"><img src="screenshots/mobile-home.png" alt="Home page at phone width" width="260"></p>

Screenshots are from the live site on 2026-11-28 (games through Nov 25).

## How it works

```mermaid
flowchart LR
    browser["Browser"] -->|page request| next["Next.js on Vercel<br/>server components"]
    next -->|"fetch, cached 5 min"| api["BIQ API<br/>FastAPI on Render"]
    browser -->|"search as you type"| api
    api --> db[("Supabase Postgres")]
```

### Fetching data

Pages are server components that call the API through `lib/api.ts`. `fetchCachedJSON` goes through Next's data cache, revalidating every 300 seconds on most pages and every 3600 on `/model` and the sitemap, so most visits are served from the cache instead of reaching the API.

`lib/api.ts` throws an `ApiError` that carries the HTTP status. The player and team pages show the 404 page only when the API says the player or team doesn't exist; any other failure goes to the error page (`app/error.tsx`), so a backend outage doesn't look like "player not found". Fetches that only feed a label, like the current season, return `null` on failure and the page leaves the label out.

The build doesn't need the API to be up. The pages prerendered at build time (`/`, `/teams`, `/model`, the sitemap) still build when the API can't be reached, and fill in with data on the next revalidation. CI checks this by building against a closed port.

### Search

`components/PlayerTypeahead.tsx` is the one place the browser calls the API directly. It's used by the main search bar, the header search and the compare pickers. Requests are debounced, and a new keystroke cancels the request in flight with an `AbortController`. Teams are listed above players (at most two, once the query has two characters), and a failed team search still shows the players. It follows the ARIA combobox pattern: arrow keys move through results, Enter picks, Escape closes, and a live region announces how many matched. The arrow-key logic is in `lib/typeahead.ts` so it can be tested without a browser.

### The starting five

The home page picks a lineup of two guards, two forwards and a center from the players who qualify for the leaderboard, choosing the combination with the highest total rank score (`lib/lineup.ts`). A player listed at two positions, like "F-G", can fill either one but only one spot.

### Leaderboard views

The list is the default. The table sorts with plain links (`?sort=&dir=`), so sorting works without JavaScript and a sorted view can be shared. The card stack (`components/stacked-leaderboard.tsx`) is the animated one of the three, driven by a small spring class in `lib/spring.ts`.

### Compare

`lib/compare.ts` decides who has the edge on each stat by comparing the numbers at the precision the cards show them, so two values that read the same never give anyone an edge. With no players picked, the page suggests neighbours on the current leaderboard (#1 vs #2, #3 vs #4, and so on).

### Search engines and sharing

Each page sets its own title, canonical URL and Open Graph tags (`lib/site.ts`). The site and each player page get a generated share image (`lib/og.tsx`, using the Bricolage Grotesque font in `assets/fonts/`). `sitemap.xml` lists the static pages, every player who has played this season and every team, and is rebuilt hourly. The home page and player pages include JSON-LD.

### Styling

The site is dark-themed. Colors and shared classes are tokens in `app/styles/biq-theme.css`, and `components/biq/` holds the shared pieces (score meters, stat grids, shot profile, player photos), documented in [its README](components/biq/README.md). `lib/theme.test.ts` checks the theme's text colors against its background colors for WCAG AA contrast (4.5:1), and fails if a light background is added through an inline style.

## Running locally

You'll need Node (CI uses 22) and the [BIQ API](https://github.com/DevinW2304/biq-backend) running somewhere.

```bash
npm install
cp .env.example .env.local    # point NEXT_PUBLIC_API_BASE_URL at the API
npm run dev
```

Then open http://localhost:3000. If the API is running locally on port 8000, the default works as is; the API already allows requests from `localhost:3000`.

| Variable | Default | What it does |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:8000` | The BIQ API. Production builds log a warning when it isn't set. |
| `NEXT_PUBLIC_SITE_URL` | `https://biq-mind.vercel.app` | The site's own address, used for the sitemap, canonical links and share images |
| `NEXT_PUBLIC_CONTACT_EMAIL` | `devin.washington.eto@gmail.com` | The address on the contact page, the footer and the privacy policy |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | (none) | Umami site id. Unset, no analytics load at all; set, they load only after a visitor accepts |
| `NEXT_PUBLIC_UMAMI_SRC` | `https://cloud.umami.is/script.js` | The Umami script, for a self-hosted Umami |

| Script | Does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build, and serving it |
| `npm run lint` | ESLint (`next/core-web-vitals`) |
| `npm test` | Vitest, once |

## Tests and CI

`npm test` runs 34 Vitest tests (as of 2026-11-28) on the pure logic in `lib/`: the compare edges, number and date formatting, the starting-five picker, team nicknames, typeahead keyboard movement and the theme contrast checks. There are no component or browser tests.

GitHub Actions (`.github/workflows/ci.yml`) runs on every push to `main` and every pull request, on Node 22: `npm ci`, `npm run lint`, `npx tsc --noEmit`, `npm test`, then `npm run build` with `NEXT_PUBLIC_API_BASE_URL` pointed at a closed port, so a build that only works with the API up fails CI.

## Deployment

The site is on Vercel at https://biq-mind.vercel.app, with `NEXT_PUBLIC_API_BASE_URL` set in the Vercel project. Vercel Speed Insights is on the home and leaderboard pages. It and Umami load only after a visitor accepts analytics in the banner (`components/ConsentBanner.tsx`); the choice is kept in localStorage, and the footer's "Privacy choices" asks again.

## Project layout

```
app/                  routes: pages, share images, sitemap, robots, error and 404 pages
  styles/biq-theme.css  design tokens and shared classes
components/           navigation, search, starting five, leaderboard views, team list
  biq/                shared UI pieces
lib/                  API client, types, and the tested logic
assets/fonts/         Bricolage Grotesque, for the share images
screenshots/          images used in this README
```

## Related

- Backend: [DevinW2304/biq-backend](https://github.com/DevinW2304/biq-backend). It loads the NBA data, computes BIQ and serves the API this site reads.
- Live site: https://biq-mind.vercel.app
