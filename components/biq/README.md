# BIQ kit

Primitives for the BIQ dark design system. Tokens and classes live in
`app/styles/biq-theme.css` (imported once in `app/layout.tsx`). Only
`SubjectPhoto.tsx` (missing-headshot fallback) and `InfoTip.tsx` (Radix
popover) are client components; everything else here is plain,
server-component safe React, and server components can render both.

`InfoTip` and `Skeleton` are adapted from shadcn/ui registry items
(`@shadcn/popover`, `@shadcn/skeleton`): the structure and Radix wiring come
from the registry, the styling from the tokens here. `shadcn init` isn't
run in this repo: it would rewrite `globals.css`, whose `--border` and
`--muted` mean something else here.

## BiqKit.tsx

```tsx
import { MeterBar, ScoreMeter, SectionHeader, TierChip } from '@/components/biq/BiqKit';

// The consistent BIQ score unit: label, tabular number, tier chip, gauge.
// The gauge is static: it renders filled to value/max from the first paint.
<ScoreMeter value={player.biqScore} label="BIQ SCORE" tier={player.biqTier} size="xl" />

// Bare gauge for rows and small tiles (value out of 100 by default).
<MeterBar value={component.score} />

// Small-caps label over a section title, with an optional right-side action.
<SectionHeader label="Top ten by BIQ" title="The board" action={<Link .../>} />

// Tier string as a quiet pill.
<TierChip>{player.biqTier}</TierChip>

// "Small sample" chip; tap, click or Enter opens why.
<LowSampleMark />
```

## Explanations, loading and similar players

```tsx
import { InfoTip } from '@/components/biq/InfoTip';
import { LoadingPage, Skeleton, SkeletonHeading, SkeletonRows } from '@/components/biq/Skeleton';
import { SimilarPlayers } from '@/components/biq/SimilarPlayers';

// A short explanation behind a small "i" (or any trigger). Use it instead of
// a title attribute, which touch screens and keyboards never show.
<InfoTip label={`About ${factor.label}`}>{factor.description}</InfoTip>

// A route's loading.tsx: the page's outline in panel-tone blocks, announced
// to screen readers. Not for a dynamic route's parent folder: Next prefetches
// down to the first loading.tsx, so it would stand in for the child's.
<LoadingPage label="Loading team">
  <SkeletonHeading />
  <SkeletonRows rows={10} />
</LoadingPage>

// Closest component profiles, each with a compare link.
<SimilarPlayers playerId={player.id} players={player.similarPlayers ?? []} />
```

## Server-safe pieces

```tsx
import { SubjectPhoto } from '@/components/biq/SubjectPhoto'; // color headshot, rounded
import { RuleGrid, StatCell } from '@/components/biq/StatGrid'; // hairline stat tile grid
import { TrendBars } from '@/components/biq/TrendBars'; // last-10 bars, latest in key blue

<SubjectPhoto id={player.id} name={player.name} size={52} />

<RuleGrid>
  {player.stats.map((s) => <StatCell key={s.label} {...s} />)}
</RuleGrid>

<TrendBars data={player.recentTrend} />
```

## Rules of thumb

- Every BIQ score on the site renders through ScoreMeter (or number +
  MeterBar). Never a bare styled number.
- Key blue only on verdicts, meter fills, links, and live/selected states.
- No new animation. Hovers come from the `.biq-row`, `.biq-card`, `.biq-btn`
  classes.
- Explanations go in an `InfoTip`, not a `title` attribute.
