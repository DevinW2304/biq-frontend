// app/model/page.tsx — COURT PAPER model explainer. Every weight, tier band
// and gate on this page comes from /api/model, so it describes the model the
// live scores are computed with rather than a copy that can drift.
export const revalidate = 3600;

import Link from 'next/link';
import { fetchModelSummary } from '@/lib/api';
import { describeGate, describeLowSample } from '@/lib/model';
import { pageMetadata } from '@/lib/site';
import type { ModelComponent } from '@/lib/types';
import { MeterBar, SectionHeader } from '@/components/biq/BiqKit';

export const metadata = pageMetadata({
  title: 'How the model works',
  description: 'What goes into a BIQ score: engine, creation, efficiency, impact, availability and the rest, and how they are weighted.',
  path: '/model',
});

function pct(weight: number) {
  return `${Math.round(weight * 100)}%`;
}

function WeightRows({ rows }: { rows: ModelComponent[] }) {
  return (
    <ol className="biq-ledger" style={{ marginTop: 12 }}>
      {rows.map((row) => (
        <li key={row.label} className="biq-row">
          <div className="biq-weight-row">
            <span className="biq-display" style={{ fontSize: 17, fontWeight: 600 }}>
              {row.label}
            </span>
            <span style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--ink-2)' }}>{row.explanation}</span>
            <span className="biq-weight-bar">
              <MeterBar value={row.weight * 100} />
            </span>
            <span className="biq-num" style={{ fontSize: 20, fontWeight: 600, textAlign: 'right' }}>
              {pct(row.weight)}
            </span>
          </div>
        </li>
      ))}
    </ol>
  );
}

// When BIQ was last checked against on-court results, in plain words.
const VALIDATED = 'in December 2026 on two seasons';

const LEAVES_OUT = [
  ['Most of defense', 'Steals and blocks are the only defensive inputs. Positioning, rim protection and guarding the other team\'s best player don\'t show up.'],
  ['Off-ball offense', 'Screens, spacing, cutting and the attention a shooter draws aren\'t in the box score.'],
  ['Teammates and opponents', 'Plus-minus, PIE and win rate partly reflect who a player shares the floor with.'],
  ['The playoffs', 'Regular season only.'],
] as const;

export default async function ModelPage() {
  const model = await fetchModelSummary();
  const components = model ? [...model.components].sort((a, b) => b.weight - a.weight) : [];
  const tiers = model?.tiers ?? [];

  return (
    <main className="biq-page" style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
      {/* ---------------- COVER ---------------- */}
      <section style={{ padding: '56px 0 40px' }}>
        <p className="biq-mono">The BIQ model</p>
        <h1 className="biq-display biq-hero-size" style={{ marginTop: 12, maxWidth: '15ch' }}>
          How a BIQ score is built
        </h1>
        <p style={{ marginTop: 18, maxWidth: '62ch', fontSize: 16, lineHeight: 1.7, color: 'var(--ink-2)' }}>
          BIQ rates a player&apos;s season from 0 to 100. Each input is a percentile against the
          league&apos;s rotation players, blended with the weights below. A second blend, rank
          score, orders the leaderboard.
        </p>
      </section>

      {!model ? (
        <section style={{ padding: '0 0 88px' }}>
          <div className="biq-card" style={{ padding: 28 }}>
            <p className="biq-display" style={{ fontSize: 18, fontWeight: 600 }}>
              The model details didn&apos;t load
            </p>
            <p style={{ marginTop: 10, fontSize: 14, lineHeight: 1.6, color: 'var(--ink-2)' }}>
              The weights come straight from the scoring service, which isn&apos;t responding.
              Reload in a minute, or see the scores themselves on the{' '}
              <Link href="/leaderboard" className="biq-link">leaderboard</Link>.
            </p>
          </div>
        </section>
      ) : (
        <>
          {/* ---------------- STEP 1: BIQ ---------------- */}
          <section style={{ padding: '40px 0' }}>
            <SectionHeader label={`Step 1 · ${components.length} weighted inputs`} title="The BIQ score" />
            <p style={{ marginTop: 20, maxWidth: '64ch', fontSize: 15, lineHeight: 1.7, color: 'var(--ink-2)' }}>
              Engine, impact and efficiency carry most of the weight. Players who have missed many
              games take a small reduction on top.
            </p>
            <WeightRows rows={components} />
          </section>

          {/* ---------------- STEP 2: RANK SCORE ---------------- */}
          <section id="rank-score" className="biq-anchor" style={{ padding: '40px 0' }}>
            <SectionHeader label="Step 2 · What orders the board" title="Rank score" />
            <p style={{ marginTop: 20, maxWidth: '64ch', fontSize: 15, lineHeight: 1.7, color: 'var(--ink-2)' }}>
              Rank score blends BIQ with two measures of how much offense a player carries. Players
              elite at scoring, creating and efficiency at once get a bonus; big volume without the
              efficiency to match takes a penalty.
            </p>
            <WeightRows rows={model.rankBlend} />
          </section>

          {/* ---------------- TIERS ---------------- */}
          <section style={{ padding: '40px 0' }}>
            <SectionHeader label="What a score means" title="Tiers" />
            <ol className="biq-ledger" style={{ marginTop: 12 }}>
              {tiers.map((tier, index) => {
                const ceiling = index === 0 ? 100 : tiers[index - 1].minScore;
                return (
                  <li key={tier.label} className="biq-row">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '14px 8px' }}>
                      <span className="biq-chip">{tier.label}</span>
                      <span className="biq-num" style={{ fontSize: 15 }}>
                        {index === 0
                          ? `${tier.minScore}+`
                          : tier.minScore === 0
                            ? `Below ${ceiling}`
                            : `${tier.minScore} to ${ceiling}`}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* ---------------- LIMITS ---------------- */}
          <section style={{ padding: '40px 0' }}>
            <SectionHeader label="What it can't see" title="What BIQ leaves out" />
            <ul className="biq-ledger" style={{ marginTop: 12 }}>
              {LEAVES_OUT.map(([title, detail]) => (
                <li key={title} className="biq-row" style={{ padding: '14px 8px' }}>
                  <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--ink)' }}>{title}</p>
                  <p style={{ marginTop: 4, fontSize: 14, lineHeight: 1.6, color: 'var(--ink-2)' }}>{detail}</p>
                </li>
              ))}
            </ul>
            <p style={{ marginTop: 20, maxWidth: '64ch', fontSize: 15, lineHeight: 1.7, color: 'var(--ink-2)' }}>
              Checked {VALIDATED}: BIQ carries over well from one season to the next, but lines up only
              moderately with how a team does with the player on the floor. Read it as a summary of the
              box score, not a full measure of value.
            </p>
          </section>

          {/* ---------------- QUALIFICATION ---------------- */}
          <section style={{ padding: '40px 0 88px' }}>
            <SectionHeader label="Who gets ranked" title="Qualifying for the board" />
            <p style={{ marginTop: 20, maxWidth: '64ch', fontSize: 15, lineHeight: 1.7, color: 'var(--ink-2)' }}>
              The leaderboard ranks players with {describeGate(model)}. Everyone else still gets a
              profile and a BIQ score.
            </p>
            {describeLowSample(model) ? (
              <p style={{ marginTop: 14, maxWidth: '64ch', fontSize: 15, lineHeight: 1.7, color: 'var(--ink-2)' }}>
                A score built on {describeLowSample(model)} is marked{' '}
                <span className="biq-chip biq-chip-muted">Small sample</span>: it will still move.
              </p>
            ) : null}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 24 }}>
              <Link href="/leaderboard" className="biq-btn">
                See the leaderboard
              </Link>
              <Link href="/players" className="biq-btn-ghost">
                Search every player
              </Link>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
