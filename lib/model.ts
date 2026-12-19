import type { ModelSummary } from './types';

/**
 * The leaderboard's qualification rule in words. Early in a season the games
 * gate is scaled down, and "16 of the first 28 games" says so without a
 * full-season number no one has reached yet.
 */
export function describeGate(model: ModelSummary): string {
  const minutes = Math.round(model.minMinutes);
  if (model.minGames < model.minGamesFullSeason) {
    return `at least ${model.minGames} of the first ${model.gamesIntoSeason} games at ${minutes}+ minutes a night`;
  }
  return `${model.minGames}+ games at ${minutes}+ minutes a night`;
}

/**
 * The low-sample bar in words, "so far" while it is scaled down early in the
 * season. Null for an older API response that doesn't report it.
 */
export function describeLowSample(model: ModelSummary): string | null {
  if (model.lowSampleGames == null || model.lowSampleMinutes == null) return null;
  const bar = `fewer than ${model.lowSampleGames} games or ${Math.round(model.lowSampleMinutes)} minutes`;
  const fullGames = model.lowSampleGamesFullSeason;
  return fullGames != null && model.lowSampleGames < fullGames ? `${bar} so far` : bar;
}
