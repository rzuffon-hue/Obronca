import { RankingEntry, StageNumber } from './types';

export type AchievementId =
  | 'first_blood'
  | 'kills_100'
  | 'no_damage_wave'
  | 'survive_5_min'
  | 'multikill_5'
  | 'boss_slayer'
  | 'wife_rescuer'
  | 'campaign_master'
  | 'score_10k'
  | 'puzzle_collector';

export type AchievementTier = 'bronze' | 'silver' | 'gold';

export interface AchievementStats {
  totalKills: number;
  flawlessWaves: number;
  totalSurvivalSeconds: number;
  bestRunSeconds: number;
  bestMultikill: number;
  bestRunScore: number;
  stagesCleared: StageNumber[];
  puzzleCount: number;
}

export interface AchievementsState {
  stats: AchievementStats;
  unlocked: Partial<Record<AchievementId, number>>;
  seenIds: AchievementId[];
}

export interface AchievementDefinition {
  id: AchievementId;
  tier: AchievementTier;
  target: number;
  unit?: 'time' | 'count' | 'score';
  getCurrent: (stats: AchievementStats) => number;
}

export const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
  {
    id: 'kills_100',
    tier: 'silver',
    target: 100,
    unit: 'count',
    getCurrent: (s) => s.totalKills,
  },
  {
    id: 'no_damage_wave',
    tier: 'silver',
    target: 1,
    unit: 'count',
    getCurrent: (s) => s.flawlessWaves,
  },
  {
    id: 'survive_5_min',
    tier: 'gold',
    target: 300,
    unit: 'time',
    getCurrent: (s) => Math.max(s.totalSurvivalSeconds, s.bestRunSeconds),
  },
  {
    id: 'first_blood',
    tier: 'bronze',
    target: 1,
    unit: 'count',
    getCurrent: (s) => s.totalKills,
  },
  {
    id: 'multikill_5',
    tier: 'silver',
    target: 5,
    unit: 'count',
    getCurrent: (s) => s.bestMultikill,
  },
  {
    id: 'boss_slayer',
    tier: 'bronze',
    target: 1,
    unit: 'count',
    getCurrent: (s) => (s.stagesCleared.includes(1) ? 1 : 0),
  },
  {
    id: 'wife_rescuer',
    tier: 'silver',
    target: 1,
    unit: 'count',
    getCurrent: (s) => (s.stagesCleared.includes(2) ? 1 : 0),
  },
  {
    id: 'campaign_master',
    tier: 'gold',
    target: 3,
    unit: 'count',
    getCurrent: (s) => s.stagesCleared.length,
  },
  {
    id: 'score_10k',
    tier: 'gold',
    target: 10000,
    unit: 'score',
    getCurrent: (s) => s.bestRunScore,
  },
  {
    id: 'puzzle_collector',
    tier: 'silver',
    target: 5,
    unit: 'count',
    getCurrent: (s) => s.puzzleCount,
  },
];

export const ACHIEVEMENTS_TOTAL = ACHIEVEMENT_DEFINITIONS.length;

const STORAGE_KEY = 'coral_bastion_achievements_v1';

const DEFAULT_STATS: AchievementStats = {
  totalKills: 0,
  flawlessWaves: 0,
  totalSurvivalSeconds: 0,
  bestRunSeconds: 0,
  bestMultikill: 0,
  bestRunScore: 0,
  stagesCleared: [],
  puzzleCount: 0,
};

function normalizeStages(arr: unknown): StageNumber[] {
  if (!Array.isArray(arr)) return [];
  const valid = new Set<StageNumber>();
  for (const item of arr) {
    if (
      typeof item === 'number' &&
      Number.isInteger(item) &&
      item >= 1 &&
      item <= 10
    ) {
      valid.add(item as StageNumber);
    }
  }
  return Array.from(valid).sort((a, b) => a - b);
}

function saveAchievementsState(state: AchievementsState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function loadAchievementsState(bootstrap?: {
  puzzleCount?: number;
  rankingEntries?: RankingEntry[];
}): AchievementsState {
  let state: AchievementsState = {
    stats: { ...DEFAULT_STATS, stagesCleared: [] },
    unlocked: {},
    seenIds: [],
  };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AchievementsState>;
      const parsedStats = parsed.stats ?? ({} as Partial<AchievementStats>);
      state = {
        stats: {
          totalKills: Math.max(0, Number(parsedStats.totalKills) || 0),
          flawlessWaves: Math.max(0, Number(parsedStats.flawlessWaves) || 0),
          totalSurvivalSeconds: Math.max(
            0,
            Number(parsedStats.totalSurvivalSeconds) || 0
          ),
          bestRunSeconds: Math.max(0, Number(parsedStats.bestRunSeconds) || 0),
          bestMultikill: Math.max(0, Number(parsedStats.bestMultikill) || 0),
          bestRunScore: Math.max(0, Number(parsedStats.bestRunScore) || 0),
          stagesCleared: normalizeStages(parsedStats.stagesCleared),
          puzzleCount: Math.max(0, Number(parsedStats.puzzleCount) || 0),
        },
        unlocked:
          parsed.unlocked && typeof parsed.unlocked === 'object'
            ? { ...parsed.unlocked }
            : {},
        seenIds: Array.isArray(parsed.seenIds)
          ? (parsed.seenIds as AchievementId[])
          : [],
      };
    }
  } catch {
    // Use default state
  }

  // Bootstrap from existing player ranking & puzzle records so returning players keep earned milestones
  let changed = false;
  if (bootstrap?.puzzleCount && bootstrap.puzzleCount > state.stats.puzzleCount) {
    state.stats.puzzleCount = bootstrap.puzzleCount;
    changed = true;
  }

  if (bootstrap?.rankingEntries) {
    const playerRuns = bootstrap.rankingEntries.filter((e) => e.isPlayer);
    for (const run of playerRuns) {
      if (run.score > state.stats.bestRunScore) {
        state.stats.bestRunScore = run.score;
        changed = true;
      }
      if (run.maxMultikill > state.stats.bestMultikill) {
        state.stats.bestMultikill = run.maxMultikill;
        changed = true;
      }
      if (
        run.victory &&
        typeof run.stage === 'number' &&
        Number.isInteger(run.stage) &&
        run.stage >= 1 &&
        run.stage <= 14 &&
        run.stage !== 11
      ) {
        const cleared = run.stage as StageNumber;
        if (!state.stats.stagesCleared.includes(cleared)) {
          state.stats.stagesCleared = [...state.stats.stagesCleared, cleared].sort(
            (a, b) => a - b
          );
          changed = true;
        }
      }
    }
    const summedKills = playerRuns.reduce(
      (acc, r) => acc + Math.max(0, r.defeatedCount || 0),
      0
    );
    if (summedKills > state.stats.totalKills) {
      state.stats.totalKills = summedKills;
      changed = true;
    }
  }

  const now = Date.now();
  for (const def of ACHIEVEMENT_DEFINITIONS) {
    if (!state.unlocked[def.id] && def.getCurrent(state.stats) >= def.target) {
      state.unlocked[def.id] = now;
      if (!state.seenIds.includes(def.id)) {
        state.seenIds = [...state.seenIds, def.id];
      }
      changed = true;
    }
  }

  if (changed) {
    saveAchievementsState(state);
  }
  return state;
}

export interface AchievementUpdateDelta {
  addKills?: number;
  addFlawlessWaves?: number;
  addSurvivalSeconds?: number;
  runSeconds?: number;
  runMultikill?: number;
  runScore?: number;
  clearedStage?: StageNumber;
  puzzleCount?: number;
}

export function applyAchievementUpdate(
  prev: AchievementsState,
  delta: AchievementUpdateDelta
): {
  state: AchievementsState;
  newlyUnlocked: AchievementId[];
  changed: boolean;
} {
  const nextStats: AchievementStats = {
    ...prev.stats,
    stagesCleared: [...prev.stats.stagesCleared],
  };

  let statsChanged = false;

  if (delta.addKills && delta.addKills > 0) {
    nextStats.totalKills += delta.addKills;
    statsChanged = true;
  }
  if (delta.addFlawlessWaves && delta.addFlawlessWaves > 0) {
    nextStats.flawlessWaves += delta.addFlawlessWaves;
    statsChanged = true;
  }
  if (delta.addSurvivalSeconds && delta.addSurvivalSeconds > 0) {
    nextStats.totalSurvivalSeconds += delta.addSurvivalSeconds;
    statsChanged = true;
  }
  if (delta.runSeconds && delta.runSeconds > nextStats.bestRunSeconds) {
    nextStats.bestRunSeconds = delta.runSeconds;
    statsChanged = true;
  }
  if (delta.runMultikill && delta.runMultikill > nextStats.bestMultikill) {
    nextStats.bestMultikill = delta.runMultikill;
    statsChanged = true;
  }
  if (delta.runScore && delta.runScore > nextStats.bestRunScore) {
    nextStats.bestRunScore = delta.runScore;
    statsChanged = true;
  }
  if (
    delta.clearedStage &&
    !nextStats.stagesCleared.includes(delta.clearedStage)
  ) {
    nextStats.stagesCleared = [...nextStats.stagesCleared, delta.clearedStage].sort(
      (a, b) => a - b
    );
    statsChanged = true;
  }
  if (
    typeof delta.puzzleCount === 'number' &&
    delta.puzzleCount > nextStats.puzzleCount
  ) {
    nextStats.puzzleCount = delta.puzzleCount;
    statsChanged = true;
  }

  if (!statsChanged) {
    return { state: prev, newlyUnlocked: [], changed: false };
  }

  const nextUnlocked = { ...prev.unlocked };
  const newlyUnlocked: AchievementId[] = [];
  const now = Date.now();

  for (const def of ACHIEVEMENT_DEFINITIONS) {
    if (!nextUnlocked[def.id] && def.getCurrent(nextStats) >= def.target) {
      nextUnlocked[def.id] = now;
      newlyUnlocked.push(def.id);
    }
  }

  const nextState: AchievementsState = {
    stats: nextStats,
    unlocked: nextUnlocked,
    seenIds: prev.seenIds,
  };
  saveAchievementsState(nextState);

  return { state: nextState, newlyUnlocked, changed: true };
}

export function markAllAchievementsSeen(
  prev: AchievementsState
): AchievementsState {
  const unlockedIds = Object.keys(prev.unlocked) as AchievementId[];
  const allSeen = Array.from(new Set([...prev.seenIds, ...unlockedIds]));
  if (allSeen.length === prev.seenIds.length) return prev;
  const next: AchievementsState = {
    ...prev,
    seenIds: allSeen,
  };
  saveAchievementsState(next);
  return next;
}

export function formatAchievementTime(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function getAchievementProgress(
  def: AchievementDefinition,
  stats: AchievementStats,
  unlocked: boolean
): {
  current: number;
  target: number;
  ratio: number;
  label: string;
} {
  const rawCurrent = def.getCurrent(stats);
  const current = unlocked ? def.target : Math.min(def.target, rawCurrent);
  const ratio = Math.max(0, Math.min(1, current / Math.max(1, def.target)));

  if (def.unit === 'time') {
    return {
      current,
      target: def.target,
      ratio,
      label: `${formatAchievementTime(current)} / ${formatAchievementTime(def.target)}`,
    };
  }
  if (def.unit === 'score') {
    return {
      current,
      target: def.target,
      ratio,
      label: `${current.toLocaleString()} / ${def.target.toLocaleString()}`,
    };
  }
  return {
    current,
    target: def.target,
    ratio,
    label: `${current} / ${def.target}`,
  };
}
