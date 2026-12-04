import { ALL_STAGES, FishSpeciesId, StageNumber, getNextStageNumber } from './types';

const PROGRESSION_STORAGE_KEY = 'coral_bastion_progression_v1';

export interface StageProgressionState {
  maxUnlockedStage: StageNumber;
  clearedStages: StageNumber[];
}

export interface StageClearResult {
  state: StageProgressionState;
  newlyUnlockedStage: StageNumber | null;
  newlyUnlockedSpecies: FishSpeciesId | null;
}

export const SPECIES_REQUIRED_STAGE: Record<FishSpeciesId, StageNumber | null> = {
  guardian: null,
  carp: 1,
  catfish: 3,
  dolphin: 6,
  sponge_hero: null, // Unlocked via 10x10 Sponge Reef Puzzle Album
};

function isValidStageNumber(val: unknown): val is StageNumber {
  return (
    typeof val === 'number' &&
    Number.isInteger(val) &&
    ALL_STAGES.includes(val as StageNumber)
  );
}

function stageOrderIndex(stage: StageNumber): number {
  const idx = ALL_STAGES.indexOf(stage);
  return idx >= 0 ? idx : 0;
}

export function createInitialProgression(): StageProgressionState {
  return {
    maxUnlockedStage: 1,
    clearedStages: [],
  };
}

export function loadProgression(): StageProgressionState {
  try {
    const raw = window.localStorage.getItem(PROGRESSION_STORAGE_KEY);
    if (!raw) return createInitialProgression();
    const parsed = JSON.parse(raw) as Partial<StageProgressionState>;
    const clearedSet = new Set<StageNumber>();
    if (Array.isArray(parsed.clearedStages)) {
      for (const s of parsed.clearedStages) {
        if (isValidStageNumber(s)) clearedSet.add(s);
      }
    }
    const clearedStages = Array.from(clearedSet).sort(
      (a, b) => stageOrderIndex(a) - stageOrderIndex(b)
    );
    // Recompute sequential unlock strictly from cleared stages (stage 1 is always unlocked)
    let sequentialMaxIdx = 0;
    for (let i = 0; i < ALL_STAGES.length - 1; i++) {
      if (clearedSet.has(ALL_STAGES[i])) {
        sequentialMaxIdx = Math.max(sequentialMaxIdx, i + 1);
      }
    }
    const storedMax = isValidStageNumber(parsed.maxUnlockedStage)
      ? parsed.maxUnlockedStage
      : 1;
    const clampedIdx = Math.max(
      0,
      Math.min(ALL_STAGES.length - 1, Math.min(stageOrderIndex(storedMax), sequentialMaxIdx))
    );
    const maxUnlockedStage = ALL_STAGES[clampedIdx];

    return {
      maxUnlockedStage,
      clearedStages,
    };
  } catch {
    return createInitialProgression();
  }
}

export function saveProgression(state: StageProgressionState): void {
  try {
    window.localStorage.setItem(PROGRESSION_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function isStageUnlocked(
  progression: StageProgressionState,
  stage: StageNumber
): boolean {
  return stageOrderIndex(stage) <= stageOrderIndex(progression.maxUnlockedStage);
}

export function isStageCleared(
  progression: StageProgressionState,
  stage: StageNumber
): boolean {
  return progression.clearedStages.includes(stage);
}

export function recordStageClear(
  prev: StageProgressionState,
  stage: StageNumber
): StageClearResult {
  const alreadyCleared = prev.clearedStages.includes(stage);
  const clearedSet = new Set<StageNumber>(prev.clearedStages);
  clearedSet.add(stage);
  const clearedStages = Array.from(clearedSet).sort(
    (a, b) => stageOrderIndex(a) - stageOrderIndex(b)
  );

  const nextAfterCleared = getNextStageNumber(stage) ?? stage;
  const candidateIdx = Math.max(
    stageOrderIndex(prev.maxUnlockedStage),
    stageOrderIndex(nextAfterCleared)
  );
  const candidateMax = ALL_STAGES[Math.min(ALL_STAGES.length - 1, candidateIdx)];

  const newlyUnlockedStage: StageNumber | null =
    stageOrderIndex(candidateMax) > stageOrderIndex(prev.maxUnlockedStage)
      ? candidateMax
      : null;

  let newlyUnlockedSpecies: FishSpeciesId | null = null;
  if (!alreadyCleared) {
    if (stage === 1) newlyUnlockedSpecies = 'carp';
    else if (stage === 3) newlyUnlockedSpecies = 'catfish';
    else if (stage === 6) newlyUnlockedSpecies = 'dolphin';
  }

  const state: StageProgressionState = {
    maxUnlockedStage: candidateMax,
    clearedStages,
  };
  saveProgression(state);

  return {
    state,
    newlyUnlockedStage,
    newlyUnlockedSpecies,
  };
}

export function setStageUnlockForTesting(
  maxStage: StageNumber,
  clearAll = false
): StageProgressionState {
  const targetIdx = clearAll
    ? ALL_STAGES.length - 1
    : Math.max(0, Math.min(ALL_STAGES.length - 1, stageOrderIndex(maxStage)));
  const clearedStages: StageNumber[] = [];
  const clearEndIdx = clearAll ? ALL_STAGES.length - 1 : targetIdx - 1;
  for (let i = 0; i <= clearEndIdx; i++) {
    clearedStages.push(ALL_STAGES[i]);
  }
  const state: StageProgressionState = {
    maxUnlockedStage: ALL_STAGES[targetIdx],
    clearedStages,
  };
  saveProgression(state);
  return state;
}
