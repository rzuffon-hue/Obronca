import {
  PUZZLE_5X5_TOTAL_PIECES,
  PUZZLE_TOTAL_PIECES,
  PuzzleAlbumId,
  PuzzleProgress,
  awardRandomPuzzle5x5Piece,
  awardRandomPuzzlePiece,
  awardRandomPuzzleSpongePiece,
  getAlbumForStage,
} from './puzzle';
import {
  FishColorId,
  FishHatId,
  FishOutfitId,
  PermanentCombatUpgrades,
  StageNumber,
} from './types';

export type PermanentUpgradeId =
  | 'damage'
  | 'fireRate'
  | 'fortressHp'
  | 'critChance'
  | 'droneFish';

export type ChestCosmeticId =
  | 'color_golden'
  | 'color_prism'
  | 'outfit_royal_robe'
  | 'hat_trident_crown';

export const MAX_PERMANENT_UPGRADE_RANK = 5;

export const PERMANENT_UPGRADE_IDS: PermanentUpgradeId[] = [
  'damage',
  'fireRate',
  'fortressHp',
  'critChance',
  'droneFish',
];

export interface ChestCosmeticDefinition {
  id: ChestCosmeticId;
  slot: 'bodyColor' | 'outfit' | 'hat';
  value: FishColorId | FishOutfitId | FishHatId;
}

export const CHEST_COSMETIC_DEFS: Record<ChestCosmeticId, ChestCosmeticDefinition> = {
  color_golden: {
    id: 'color_golden',
    slot: 'bodyColor',
    value: 'golden',
  },
  color_prism: {
    id: 'color_prism',
    slot: 'bodyColor',
    value: 'prism',
  },
  outfit_royal_robe: {
    id: 'outfit_royal_robe',
    slot: 'outfit',
    value: 'royal_robe',
  },
  hat_trident_crown: {
    id: 'hat_trident_crown',
    slot: 'hat',
    value: 'trident_crown',
  },
};

export const ALL_CHEST_COSMETIC_IDS: ChestCosmeticId[] = [
  'color_golden',
  'color_prism',
  'outfit_royal_robe',
  'hat_trident_crown',
];

export interface ChestLootState {
  permanentUpgrades: PermanentCombatUpgrades;
  unlockedCosmetics: ChestCosmeticId[];
  chestsOpened: number;
}

export const DEFAULT_PERMANENT_UPGRADES: PermanentCombatUpgrades = {
  damage: 0,
  fireRate: 0,
  fortressHp: 0,
  critChance: 0,
  droneFish: 0,
};

const CHEST_LOOT_STORAGE_KEY = 'coral_bastion_chest_loot_v1';

export type ChestRewardResult =
  | {
      kind: 'puzzle';
      album: PuzzleAlbumId;
      pieceIndex: number | null;
      unlockedCount: number;
      totalPieces: number;
      justUnlockedSkin: boolean;
      progress: PuzzleProgress;
    }
  | {
      kind: 'combat_upgrade';
      upgradeId: PermanentUpgradeId;
      newRank: number;
      maxRank: number;
    }
  | {
      kind: 'cosmetic';
      cosmeticId: ChestCosmeticId;
      slot: 'bodyColor' | 'outfit' | 'hat';
      value: FishColorId | FishOutfitId | FishHatId;
    };

export function loadChestLootState(): ChestLootState {
  try {
    const raw = window.localStorage.getItem(CHEST_LOOT_STORAGE_KEY);
    if (!raw) {
      return {
        permanentUpgrades: { ...DEFAULT_PERMANENT_UPGRADES },
        unlockedCosmetics: [],
        chestsOpened: 0,
      };
    }
    const parsed = JSON.parse(raw) as Partial<ChestLootState>;
    const pu = parsed.permanentUpgrades ?? DEFAULT_PERMANENT_UPGRADES;
    const clampRank = (v: unknown): number =>
      typeof v === 'number' && Number.isFinite(v)
        ? Math.max(0, Math.min(MAX_PERMANENT_UPGRADE_RANK, Math.floor(v)))
        : 0;

    const validCosmetics = Array.isArray(parsed.unlockedCosmetics)
      ? Array.from(
          new Set(
            parsed.unlockedCosmetics.filter(
              (id): id is ChestCosmeticId =>
                typeof id === 'string' &&
                (ALL_CHEST_COSMETIC_IDS as string[]).includes(id)
            )
          )
        )
      : [];

    return {
      permanentUpgrades: {
        damage: clampRank(pu.damage),
        fireRate: clampRank(pu.fireRate),
        fortressHp: clampRank(pu.fortressHp),
        critChance: clampRank(pu.critChance),
        droneFish: clampRank(pu.droneFish),
      },
      unlockedCosmetics: validCosmetics,
      chestsOpened:
        typeof parsed.chestsOpened === 'number' && parsed.chestsOpened >= 0
          ? Math.floor(parsed.chestsOpened)
          : 0,
    };
  } catch {
    return {
      permanentUpgrades: { ...DEFAULT_PERMANENT_UPGRADES },
      unlockedCosmetics: [],
      chestsOpened: 0,
    };
  }
}

function saveChestLootState(state: ChestLootState): void {
  try {
    window.localStorage.setItem(CHEST_LOOT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function isChestCosmeticUnlocked(
  state: ChestLootState,
  cosmeticId: ChestCosmeticId
): boolean {
  return state.unlockedCosmetics.includes(cosmeticId);
}

/**
 * Rolls the weighted post-boss Treasure Chest reward:
 * - 1% chance: Rare Mythic Fish Appearance Unlock (color/outfit/hat)
 * - 3% chance: Permanent Combat Upgrade (+damage / +fireRate / +fortressHp / +critChance)
 * - Remaining 96% (displayed as 95% / 3% / 1% classic odds): Random Puzzle Piece for the stage's album
 */
export function rollVictoryChestReward(stage: StageNumber): {
  state: ChestLootState;
  reward: ChestRewardResult;
} {
  const current = loadChestLootState();
  const nextState: ChestLootState = {
    permanentUpgrades: { ...current.permanentUpgrades },
    unlockedCosmetics: [...current.unlockedCosmetics],
    chestsOpened: current.chestsOpened + 1,
  };

  const lockedCosmetics = ALL_CHEST_COSMETIC_IDS.filter(
    (id) => !nextState.unlockedCosmetics.includes(id)
  );
  const availableUpgrades = PERMANENT_UPGRADE_IDS.filter(
    (id) => nextState.permanentUpgrades[id] < MAX_PERMANENT_UPGRADE_RANK
  );

  const roll = Math.random() * 100;

  // 1% Mythic Rare Cosmetic Unlock
  if (roll < 1 && lockedCosmetics.length > 0) {
    const pickedId =
      lockedCosmetics[Math.floor(Math.random() * lockedCosmetics.length)];
    nextState.unlockedCosmetics.push(pickedId);
    saveChestLootState(nextState);
    const def = CHEST_COSMETIC_DEFS[pickedId];
    return {
      state: nextState,
      reward: {
        kind: 'cosmetic',
        cosmeticId: pickedId,
        slot: def.slot,
        value: def.value,
      },
    };
  }

  // 3% Permanent Combat Upgrade (also fallback if 1% hit when all cosmetics already unlocked)
  if (roll < 4 && availableUpgrades.length > 0) {
    const pickedUpgrade =
      availableUpgrades[Math.floor(Math.random() * availableUpgrades.length)];
    const newRank = nextState.permanentUpgrades[pickedUpgrade] + 1;
    nextState.permanentUpgrades[pickedUpgrade] = newRank;
    saveChestLootState(nextState);
    return {
      state: nextState,
      reward: {
        kind: 'combat_upgrade',
        upgradeId: pickedUpgrade,
        newRank,
        maxRank: MAX_PERMANENT_UPGRADE_RANK,
      },
    };
  }

  // 95% (remaining) Random Puzzle Piece for this stage's album
  const album = getAlbumForStage(stage);
  const award =
    album === 'doryFriends5x5'
      ? awardRandomPuzzle5x5Piece()
      : album === 'sponge10x10'
      ? awardRandomPuzzleSpongePiece()
      : awardRandomPuzzlePiece();

  // If this album is already 100% complete and permanent upgrades remain, gift a bonus Permanent Upgrade!
  if (award.awardedPiece === null && availableUpgrades.length > 0) {
    const pickedUpgrade =
      availableUpgrades[Math.floor(Math.random() * availableUpgrades.length)];
    const newRank = nextState.permanentUpgrades[pickedUpgrade] + 1;
    nextState.permanentUpgrades[pickedUpgrade] = newRank;
    saveChestLootState(nextState);
    return {
      state: nextState,
      reward: {
        kind: 'combat_upgrade',
        upgradeId: pickedUpgrade,
        newRank,
        maxRank: MAX_PERMANENT_UPGRADE_RANK,
      },
    };
  }

  saveChestLootState(nextState);
  return {
    state: nextState,
    reward: {
      kind: 'puzzle',
      album,
      pieceIndex: award.awardedPiece,
      unlockedCount: award.progress.unlockedPieces.length,
      totalPieces:
        album === 'doryFriends5x5' ? PUZZLE_5X5_TOTAL_PIECES : PUZZLE_TOTAL_PIECES,
      justUnlockedSkin: award.justUnlockedSkin,
      progress: award.progress,
    },
  };
}

export function maxOutChestLootForTesting(prev: ChestLootState): ChestLootState {
  const next: ChestLootState = {
    permanentUpgrades: {
      damage: MAX_PERMANENT_UPGRADE_RANK,
      fireRate: MAX_PERMANENT_UPGRADE_RANK,
      fortressHp: MAX_PERMANENT_UPGRADE_RANK,
      critChance: MAX_PERMANENT_UPGRADE_RANK,
      droneFish: MAX_PERMANENT_UPGRADE_RANK,
    },
    unlockedCosmetics: [...ALL_CHEST_COSMETIC_IDS],
    chestsOpened: Math.max(prev.chestsOpened, 25),
  };
  saveChestLootState(next);
  return next;
}
