import {
  SPECIES_REQUIRED_STAGE,
  StageProgressionState,
  isStageCleared,
} from './progression';
import { PUZZLE_TOTAL_PIECES, PuzzleProgress, loadPuzzleSpongeProgress } from './puzzle';
import { FishSpeciesId, StageNumber } from './types';

export const ALL_FISH_SPECIES: FishSpeciesId[] = [
  'guardian',
  'carp',
  'catfish',
  'dolphin',
  'sponge_hero',
];

export interface SpeciesUnlockInfo {
  id: FishSpeciesId;
  unlocked: boolean;
  requiredStage: StageNumber | null;
  requiresSpongePuzzle?: boolean;
  progressRatio: number;
  current: number;
  target: number;
}

export function isSpeciesUnlocked(
  species: FishSpeciesId,
  progression: StageProgressionState,
  spongePuzzle?: PuzzleProgress
): boolean {
  if (species === 'sponge_hero') {
    const p = spongePuzzle ?? loadPuzzleSpongeProgress();
    return p.skinUnlocked || p.unlockedPieces.length >= PUZZLE_TOTAL_PIECES;
  }
  const req = SPECIES_REQUIRED_STAGE[species];
  if (req === null) return true;
  return isStageCleared(progression, req);
}

export function getSpeciesUnlockInfo(
  species: FishSpeciesId,
  progression: StageProgressionState,
  spongePuzzle?: PuzzleProgress
): SpeciesUnlockInfo {
  if (species === 'sponge_hero') {
    const p = spongePuzzle ?? loadPuzzleSpongeProgress();
    const current = p.unlockedPieces.length;
    const unlocked = p.skinUnlocked || current >= PUZZLE_TOTAL_PIECES;
    return {
      id: species,
      unlocked,
      requiredStage: null,
      requiresSpongePuzzle: true,
      progressRatio: unlocked ? 1 : Math.min(1, current / PUZZLE_TOTAL_PIECES),
      current,
      target: PUZZLE_TOTAL_PIECES,
    };
  }

  const req = SPECIES_REQUIRED_STAGE[species];
  if (req === null) {
    return {
      id: species,
      unlocked: true,
      requiredStage: null,
      progressRatio: 1,
      current: 1,
      target: 1,
    };
  }

  const unlocked = isStageCleared(progression, req);
  const highestClearedBeforeOrAt = progression.clearedStages.filter(
    (s) => s <= req
  ).length;
  const current = unlocked ? req : Math.min(req - 1, highestClearedBeforeOrAt);

  return {
    id: species,
    unlocked,
    requiredStage: req,
    progressRatio: unlocked ? 1 : Math.min(1, current / req),
    current,
    target: req,
  };
}
