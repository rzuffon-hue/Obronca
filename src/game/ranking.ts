import {
  ALL_STAGES,
  ENDLESS_STAGE_ID,
  FishColorId,
  FishHatId,
  FishOutfitId,
  FishPatternId,
  FishSpeciesId,
  RankingEntry,
  StageNumber,
} from './types';

const RANKING_STORAGE_KEY = 'coral_bastion_ranking_v3';
const LEGACY_V2_KEY = 'coral_bastion_ranking_v2';
const LEGACY_V1_KEY = 'coral_bastion_ranking_v1';
const CAREER_KILLS_STORAGE_KEY = 'coral_bastion_career_kills_v1';
const MAX_PER_STAGE_METRIC = 20;

export type RankingMetric = 'score' | 'kills' | 'puzzles' | 'endless';
export type EndlessSortBy = 'time' | 'waves' | 'kills';
export type RankingStageFilter = 'all' | StageNumber;

function isRealPlayerEntry(item: unknown): item is RankingEntry {
  if (!item || typeof item !== 'object') return false;
  const e = item as Partial<RankingEntry>;
  if (typeof e.id !== 'string' || e.id.startsWith('rival-')) return false;
  if (!e.isPlayer) return false;
  if (typeof e.stage !== 'number' || e.stage < 1 || e.stage > 14)
    return false;
  if (typeof e.score !== 'number' || !Number.isFinite(e.score)) return false;
  return true;
}

export function sortRankingByMetric(
  entries: RankingEntry[],
  metric: RankingMetric
): RankingEntry[] {
  return [...entries].sort((a, b) => {
    if (metric === 'puzzles') {
      const ap = typeof a.puzzlesOwned === 'number' ? a.puzzlesOwned : 0;
      const bp = typeof b.puzzlesOwned === 'number' ? b.puzzlesOwned : 0;
      if (bp !== ap) return bp - ap;
      if (b.score !== a.score) return b.score - a.score;
      if (b.defeatedCount !== a.defeatedCount) return b.defeatedCount - a.defeatedCount;
      return b.createdAt - a.createdAt;
    }
    if (metric === 'kills') {
      if (b.defeatedCount !== a.defeatedCount) {
        return b.defeatedCount - a.defeatedCount;
      }
      if (b.score !== a.score) return b.score - a.score;
      if (b.victory !== a.victory) return b.victory ? 1 : -1;
      return b.createdAt - a.createdAt;
    }
    if (metric === 'endless') {
      const at = typeof a.survivalSeconds === 'number' ? a.survivalSeconds : 0;
      const bt = typeof b.survivalSeconds === 'number' ? b.survivalSeconds : 0;
      if (bt !== at) return bt - at;
      if (b.wave !== a.wave) return b.wave - a.wave;
      if (b.defeatedCount !== a.defeatedCount) return b.defeatedCount - a.defeatedCount;
      if (b.score !== a.score) return b.score - a.score;
      return b.createdAt - a.createdAt;
    }
    if (b.score !== a.score) return b.score - a.score;
    if (b.defeatedCount !== a.defeatedCount) {
      return b.defeatedCount - a.defeatedCount;
    }
    if (b.victory !== a.victory) return b.victory ? 1 : -1;
    return b.createdAt - a.createdAt;
  });
}

export function getEndlessRanking(
  entries: RankingEntry[],
  sortBy: EndlessSortBy = 'time'
): RankingEntry[] {
  const endlessRuns = entries.filter((e) => e.stage === ENDLESS_STAGE_ID);
  return [...endlessRuns]
    .sort((a, b) => {
      const at = typeof a.survivalSeconds === 'number' ? a.survivalSeconds : 0;
      const bt = typeof b.survivalSeconds === 'number' ? b.survivalSeconds : 0;
      if (sortBy === 'waves') {
        if (b.wave !== a.wave) return b.wave - a.wave;
        if (bt !== at) return bt - at;
        if (b.defeatedCount !== a.defeatedCount) return b.defeatedCount - a.defeatedCount;
        return b.createdAt - a.createdAt;
      }
      if (sortBy === 'kills') {
        if (b.defeatedCount !== a.defeatedCount) return b.defeatedCount - a.defeatedCount;
        if (bt !== at) return bt - at;
        if (b.wave !== a.wave) return b.wave - a.wave;
        return b.createdAt - a.createdAt;
      }
      if (bt !== at) return bt - at;
      if (b.wave !== a.wave) return b.wave - a.wave;
      if (b.defeatedCount !== a.defeatedCount) return b.defeatedCount - a.defeatedCount;
      return b.createdAt - a.createdAt;
    })
    .slice(0, 40);
}

/**
 * Loads persistent cumulative kills across EVERY run (including repeated stages & Free-Roam).
 * On first migration, initializes from the sum of all existing local runs (or achievement kills).
 */
export function loadCareerKills(minFallback = 0): number {
  try {
    const raw = window.localStorage.getItem(CAREER_KILLS_STORAGE_KEY);
    if (raw !== null) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed >= 0) {
        const val = Math.max(Math.floor(parsed), Math.max(0, Math.floor(minFallback)));
        if (val !== Math.floor(parsed)) {
          window.localStorage.setItem(CAREER_KILLS_STORAGE_KEY, String(val));
        }
        return val;
      }
    }
    // Initial migration: sum kills from all existing local runs
    const localRuns = loadRanking();
    const sumRuns = localRuns.reduce((acc, r) => acc + Math.max(0, r.defeatedCount), 0);
    const seeded = Math.max(sumRuns, Math.max(0, Math.floor(minFallback)));
    window.localStorage.setItem(CAREER_KILLS_STORAGE_KEY, String(seeded));
    return seeded;
  } catch {
    return Math.max(0, Math.floor(minFallback));
  }
}

export function addCareerKills(delta: number, minFallback = 0): number {
  const add = Math.max(0, Math.floor(delta));
  const current = loadCareerKills(minFallback);
  if (add === 0) return current;
  const next = current + add;
  try {
    window.localStorage.setItem(CAREER_KILLS_STORAGE_KEY, String(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

/**
 * Aggregates all-stage totals ("Wszystkie") per player:
 * - Total Score = SUM of the player's best score on each stage (1..10).
 * - Total Kills = SUM of ALL kills across every run, INCLUDING repeated plays of the same stage!
 */
export function aggregateAllStagesRanking(
  entries: RankingEntry[],
  metric: 'score' | 'kills',
  localCareerKills?: number
): RankingEntry[] {
  interface PlayerBucket {
    latest: RankingEntry;
    isPlayer: boolean;
    hasCloud: boolean;
    latestDateKey?: string;
    ownerUid?: string;
    bestScoreByStage: Map<number, number>;
    summedRunKills: number;
    maxCareerKills: number;
    maxMultikill: number;
    maxPuzzles: number;
    anyVictory: boolean;
    highestStage: number;
  }

  const buckets = new Map<string, PlayerBucket>();

  for (const entry of entries) {
    // Unify all current player entries (local + own cloud) under a single bucket
    const key = entry.isPlayer
      ? 'player:self'
      : entry.ownerUid
      ? `uid:${entry.ownerUid}`
      : `name:${entry.name.trim().toLowerCase()}`;

    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = {
        latest: entry,
        isPlayer: entry.isPlayer,
        hasCloud: Boolean(entry.isCloud),
        latestDateKey: entry.dateKey,
        ownerUid: entry.ownerUid,
        bestScoreByStage: new Map<number, number>(),
        summedRunKills: 0,
        maxCareerKills: 0,
        maxMultikill: 0,
        maxPuzzles: 0,
        anyVictory: false,
        highestStage: entry.stage,
      };
      buckets.set(key, bucket);
    }

    if (entry.createdAt >= bucket.latest.createdAt) {
      bucket.latest = entry;
    }
    if (entry.isPlayer) bucket.isPlayer = true;
    if (entry.isCloud) {
      bucket.hasCloud = true;
      if (
        entry.dateKey &&
        (!bucket.latestDateKey || entry.dateKey > bucket.latestDateKey)
      ) {
        bucket.latestDateKey = entry.dateKey;
      }
    }
    if (entry.ownerUid && !bucket.ownerUid) {
      bucket.ownerUid = entry.ownerUid;
    }

    // Score sum = sum of best score per story stage (1..10 & Chapter 2: 12..14)
    if ((entry.stage >= 1 && entry.stage <= 10) || (entry.stage >= 12 && entry.stage <= 14)) {
      const prevStageBest = bucket.bestScoreByStage.get(entry.stage) ?? 0;
      if (entry.score > prevStageBest) {
        bucket.bestScoreByStage.set(entry.stage, entry.score);
      }
      if (entry.stage > bucket.highestStage) bucket.highestStage = entry.stage;
    }

    // Kills sum = sum of ALL runs (including repeated stage runs & Endless Waves!)
    bucket.summedRunKills += Math.max(0, entry.defeatedCount);
    if (typeof entry.careerKills === 'number' && entry.careerKills > bucket.maxCareerKills) {
      bucket.maxCareerKills = entry.careerKills;
    }
    bucket.maxMultikill = Math.max(bucket.maxMultikill, entry.maxMultikill);
    bucket.maxPuzzles = Math.max(bucket.maxPuzzles, entry.puzzlesOwned ?? 0);
    if (entry.victory) bucket.anyVictory = true;
  }

  const aggregated: RankingEntry[] = [];
  for (const [key, b] of buckets.entries()) {
    let totalScore = 0;
    for (const s of b.bestScoreByStage.values()) {
      totalScore += s;
    }
    const totalKills = b.isPlayer
      ? Math.max(localCareerKills ?? 0, b.maxCareerKills, b.summedRunKills)
      : Math.max(b.maxCareerKills, b.summedRunKills);

    aggregated.push({
      ...b.latest,
      id: `agg-${key}`,
      score: totalScore,
      defeatedCount: totalKills,
      careerKills: totalKills,
      stagesPlayedCount: b.bestScoreByStage.size,
      stage: b.highestStage,
      victory: b.anyVictory,
      maxMultikill: b.maxMultikill,
      puzzlesOwned: b.maxPuzzles,
      isPlayer: b.isPlayer,
      isCloud: b.hasCloud,
      dateKey: b.latestDateKey,
      ownerUid: b.ownerUid,
    });
  }

  return sortRankingByMetric(aggregated, metric).slice(0, 40);
}

export function getFilteredRanking(
  entries: RankingEntry[],
  stageFilter: RankingStageFilter,
  metric: RankingMetric,
  localCareerKills?: number
): RankingEntry[] {
  if (metric === 'endless') {
    return getEndlessRanking(entries, 'time');
  }
  if (stageFilter === 'all' && (metric === 'score' || metric === 'kills')) {
    return aggregateAllStagesRanking(entries, metric, localCareerKills);
  }
  const filtered =
    stageFilter === 'all'
      ? entries
      : entries.filter((e) => e.stage === stageFilter);
  return sortRankingByMetric(filtered, metric).slice(
    0,
    stageFilter === 'all' ? 40 : MAX_PER_STAGE_METRIC
  );
}

/**
 * Ensures every stage retains up to MAX_PER_STAGE_METRIC top real entries by score
 * AND up to MAX_PER_STAGE_METRIC top real entries by kills (deduplicated),
 * plus top Endless Waves runs by time, waves, and kills.
 */
function prunePerStageRanking(entries: RankingEntry[]): RankingEntry[] {
  const kept = new Map<string, RankingEntry>();

  for (const stage of ALL_STAGES) {
    const stageEntries = entries.filter((e) => e.stage === stage);
    const byScore = sortRankingByMetric(stageEntries, 'score').slice(
      0,
      MAX_PER_STAGE_METRIC
    );
    const byKills = sortRankingByMetric(stageEntries, 'kills').slice(
      0,
      MAX_PER_STAGE_METRIC
    );
    for (const item of [...byScore, ...byKills]) {
      kept.set(item.id, item);
    }
  }

  const endlessEntries = entries.filter((e) => e.stage === ENDLESS_STAGE_ID);
  if (endlessEntries.length > 0) {
    const byTime = getEndlessRanking(endlessEntries, 'time').slice(0, MAX_PER_STAGE_METRIC);
    const byWaves = getEndlessRanking(endlessEntries, 'waves').slice(0, MAX_PER_STAGE_METRIC);
    const byKills = getEndlessRanking(endlessEntries, 'kills').slice(0, MAX_PER_STAGE_METRIC);
    for (const item of [...byTime, ...byWaves, ...byKills]) {
      kept.set(item.id, item);
    }
  }

  return sortRankingByMetric(Array.from(kept.values()), 'score');
}

export function loadRanking(): RankingEntry[] {
  try {
    const raw = window.localStorage.getItem(RANKING_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const cleaned = parsed.filter(isRealPlayerEntry);
        return prunePerStageRanking(cleaned);
      }
    }

    // Migrate ONLY real player runs from legacy v2/v1 storage, purging all old fake seeded rivals!
    const migrated: RankingEntry[] = [];
    for (const key of [LEGACY_V2_KEY, LEGACY_V1_KEY]) {
      const legacyRaw = window.localStorage.getItem(key);
      if (!legacyRaw) continue;
      try {
        const legacyParsed = JSON.parse(legacyRaw);
        if (Array.isArray(legacyParsed)) {
          for (const item of legacyParsed) {
            if (isRealPlayerEntry(item)) {
              migrated.push(item);
            }
          }
        }
      } catch {
        // Ignore malformed legacy storage
      }
    }

    const dedup = prunePerStageRanking(migrated);
    window.localStorage.setItem(RANKING_STORAGE_KEY, JSON.stringify(dedup));
    return dedup;
  } catch {
    return [];
  }
}

export interface NewRunRecord {
  name: string;
  score: number;
  stage: number;
  wave: number;
  victory: boolean;
  defeatedCount: number;
  survivalSeconds?: number;
  careerKills?: number;
  maxMultikill: number;
  puzzlesOwned: number;
  fishSpecies: FishSpeciesId;
  fishColor: FishColorId;
  fishPattern: FishPatternId;
  fishOutfit: FishOutfitId;
  fishHat: FishHatId;
}

export function recordRunInRanking(run: NewRunRecord): {
  entries: RankingEntry[];
  entry: RankingEntry;
  entryId: string;
  rank: number;
  stageKillsRank: number;
} {
  const existing = loadRanking();
  const cleanName = run.name.trim().slice(0, 18) || 'Strażnik';
  const entryId = `run-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const entry: RankingEntry = {
    id: entryId,
    name: cleanName,
    score: Math.max(0, Math.round(run.score)),
    stage: run.stage,
    wave: Math.max(1, Math.round(run.wave)),
    victory: run.victory,
    defeatedCount: Math.max(0, Math.round(run.defeatedCount)),
    survivalSeconds:
      typeof run.survivalSeconds === 'number' && Number.isFinite(run.survivalSeconds)
        ? Math.max(0, Math.round(run.survivalSeconds))
        : undefined,
    careerKills:
      typeof run.careerKills === 'number'
        ? Math.max(0, Math.round(run.careerKills))
        : undefined,
    maxMultikill: run.maxMultikill,
    puzzlesOwned: Math.max(0, Math.round(run.puzzlesOwned)),
    fishSpecies: run.fishSpecies,
    fishColor: run.fishColor,
    fishPattern: run.fishPattern,
    fishOutfit: run.fishOutfit,
    fishHat: run.fishHat,
    isPlayer: true,
    createdAt: Date.now(),
  };

  const merged = prunePerStageRanking([...existing, entry]);
  try {
    window.localStorage.setItem(RANKING_STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage quota errors
  }

  if (run.stage === ENDLESS_STAGE_ID) {
    const endlessTimeBoard = getEndlessRanking(merged, 'time');
    const endlessKillsBoard = getEndlessRanking(merged, 'kills');
    const timeIdx = endlessTimeBoard.findIndex((item) => item.id === entryId);
    const killsIdx = endlessKillsBoard.findIndex((item) => item.id === entryId);
    return {
      entries: merged,
      entry,
      entryId,
      rank: timeIdx >= 0 ? timeIdx + 1 : endlessTimeBoard.length + 1,
      stageKillsRank: killsIdx >= 0 ? killsIdx + 1 : endlessKillsBoard.length + 1,
    };
  }

  const stageFilter = run.stage as StageNumber;
  const stageScoreBoard = getFilteredRanking(merged, stageFilter, 'score');
  const stageKillsBoard = getFilteredRanking(merged, stageFilter, 'kills');

  const scoreIdx = stageScoreBoard.findIndex((item) => item.id === entryId);
  const killsIdx = stageKillsBoard.findIndex((item) => item.id === entryId);

  return {
    entries: merged,
    entry,
    entryId,
    rank: scoreIdx >= 0 ? scoreIdx + 1 : stageScoreBoard.length + 1,
    stageKillsRank: killsIdx >= 0 ? killsIdx + 1 : stageKillsBoard.length + 1,
  };
}

export function resetPlayerRanking(): RankingEntry[] {
  try {
    window.localStorage.setItem(RANKING_STORAGE_KEY, JSON.stringify([]));
    window.localStorage.setItem(CAREER_KILLS_STORAGE_KEY, '0');
  } catch {
    // Ignore storage errors
  }
  return [];
}

/**
 * Merges real shared cloud daily records with local unsynced runs so the player
 * can compare against everyone else without duplicate entries.
 */
export function mergeLocalAndCloudRanking(
  localEntries: RankingEntry[],
  cloudEntries: RankingEntry[]
): RankingEntry[] {
  const result: RankingEntry[] = [...cloudEntries];

  for (const local of localEntries) {
    // Skip local entry if an identical player cloud record already exists for the same stage & score/kills
    const duplicateInCloud = cloudEntries.some(
      (c) =>
        c.isPlayer &&
        c.stage === local.stage &&
        c.score === local.score &&
        c.defeatedCount === local.defeatedCount
    );
    if (!duplicateInCloud) {
      result.push(local);
    }
  }

  return result;
}
