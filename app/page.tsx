// app/page.tsx — the homepage: the live ticker, the title and search beside
// BIQ's starting five, then the top 20 and a link to how BIQ works. Server
// component, fetchCachedJSON, revalidate 300.

export const revalidate = 300;

import Link from 'next/link';
import type { Metadata } from 'next';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import { PAGES } from '@/lib/meta';
import { PlayerSearchBar } from '@/components/PlayerSearchBar';
import { MobileSearchBar } from '@/components/MobileSearchBar';
import { BiqTicker } from '@/components/BiqTicker';
import { fetchLeaders, fetchSeasonInfo } from '@/lib/api';
import { formatShortDate } from '@/lib/format';
import { BIQLeaderboardEntry } from '@/lib/types';
import { SpeedInsightsWhenAllowed } from '@/components/Analytics';
import { JsonLd } from '@/components/JsonLd';
import { StartingFive } from '@/components/StartingFive';
import { nextInLine, startingFive } from '@/lib/lineup';

export const metadata: Metadata = {
  title: { absolute: PAGES.home.title },
  description: PAGES.home.description,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    title: PAGES.home.title,
    description: PAGES.home.description,
    url: '/',
  },
};

// Lets search engines offer a sitelinks search box that lands on /players.
const WEBSITE_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  url: SITE_URL,
  potentialAction: {
    '@type': 'SearchAction',
    target: `${SITE_URL}/players?q={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
};

async function loadLeaders(): Promise<BIQLeaderboardEntry[]> {
  try {
    return await fetchLeaders();
  } catch (error) {
    console.error('Failed to load the homepage leaders', error);
    return [];
  }
}

export default async function HomePage() {
  const seasonInfo = await fetchSeasonInfo();
  const season = seasonInfo?.season ?? null;
  const dataThrough = formatShortDate(seasonInfo?.dataThrough);
  const leaders = await loadLeaders();
  const board = leaders.slice(0, 20);
  const five = leaders.length ? startingFive(leaders) : null;
  // Open on the two players at the top right now, not a fixed pairing.
  const compareHref =
    board.length >= 2 ? `/compare?a=${board[0].id}&b=${board[1].id}` : '/compare?a=2544&b=201939';

  return (
    <main
      className="biq-page"
      style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}
    >
      <JsonLd data={WEBSITE_JSON_LD} />

      {/* Live numbers first, the way a scores strip opens a sports site. */}
      <div style={{ paddingTop: 16 }}>
        <BiqTicker players={leaders.slice(0, 14)} />
      </div>

      {/* ---------------- 1. HERO ---------------- */}
      <section className="biq-home-hero">
        <div className="biq-home-pitch">
          {season && (
            <p className="biq-home-dateline">
              <strong>The {season.replace('-', '–')} season</strong>
              {dataThrough ? `, through games of ${dataThrough}` : ''}
            </p>
          )}
          <h1 className="biq-display biq-home-headline">BIQ&apos;s NBA Rankings</h1>
          <p className="biq-home-dek">
            BIQ rates each player&apos;s season from 0 to 100.{' '}
            <Link href="/model" className="biq-cta" style={{ fontSize: 'inherit' }}>
              How it works
            </Link>
          </p>

          <div id="home-search" style={{ maxWidth: 460, marginTop: 4 }}>
            <PlayerSearchBar />
          </div>

          <p className="biq-home-links">
            <Link href={compareHref} className="biq-btn-ghost" data-umami-event="cta_click" data-umami-event-cta="compare">
              Compare two players
            </Link>
            <Link href="/players" className="biq-btn-ghost" data-umami-event="cta_click" data-umami-event-cta="browse_players">
              Browse every player
            </Link>
          </p>
        </div>

        {five && (
          <StartingFive slots={five.slots} runnersUp={nextInLine(leaders, five.slots)} dataThrough={dataThrough} />
        )}
      </section>

      {/* ---------------- 2. THE BOARD — top 20 ----------------
           */}
      {board.length ? (
        <section className="biq-module" style={{ marginBottom: 24 }}>
          <div className="biq-board-head">
            <h2 id="biq-board-label" className="biq-display biq-board-title">
              Top {board.length}
            </h2>
            <Link href="/leaderboard" className="biq-btn-ghost biq-btn-sm" data-umami-event="cta_click" data-umami-event-cta="full_leaderboard">
              Full leaderboard
            </Link>
          </div>
          <ol className="biq-board-rows" aria-labelledby="biq-board-label">
            {board.map((p, i) => (
              <li key={p.id} className="biq-board-row">
                <Link href={`/players/${p.id}`} className="biq-board-link">
                  <span className="biq-mono biq-board-rank">{String(i + 1).padStart(2, '0')}</span>
                  <span className="biq-board-name">{p.name}</span>
                  <span className="biq-mono biq-board-team">{p.team}</span>
                  <span className="biq-board-score">
                    <span className="biq-num">{p.biqRankScore.toFixed(1)}</span>
                    <span className="biq-mono biq-board-biq">BIQ {p.biqScore.toFixed(1)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <section style={{ marginBottom: 24 }}>
          <div className="biq-card" style={{ padding: 28 }}>
            <p className="biq-mono">The board</p>
            <p style={{ marginTop: 12, fontSize: 14, lineHeight: 1.6, color: 'var(--ink-2)' }}>
              Leaderboard data is warming up. Search a player to get started.
            </p>
          </div>
        </section>
      )}

      {/* ---------------- 3. HOW IT WORKS ---------------- */}
      <div style={{ padding: '0 0 72px' }}>
        <Link href="/model" className="biq-next" data-umami-event="cta_click" data-umami-event-cta="how_biq_works">
          <span className="biq-next-title">How BIQ works</span>
          <span aria-hidden="true" className="biq-next-arrow">→</span>
        </Link>
      </div>

      <MobileSearchBar searchId="home-search" />
      <SpeedInsightsWhenAllowed />
    </main>
  );
}
