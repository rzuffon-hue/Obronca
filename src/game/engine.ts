import {
  BaseComputedSummary,
  BaseState,
  computeBaseSummary,
  createInitialBaseState,
} from './base';
import { DEFAULT_PERMANENT_UPGRADES } from './chestLoot';
import {
  FishProfileState,
  createInitialFishProfile,
  getXpToNextProfileLevel,
} from './fishProfile';
import { getTranslations } from './i18n';
import {
  DEFAULT_MYTHIC_PUZZLE_BONUSES,
  MythicPuzzleBonuses,
} from './puzzle';
import { createAmbientBubbles, createCoralProps, renderScene } from './renderer';
import {
  SHOP_DAMAGE_PCT_PER_RANK,
  ShopState,
  StageBoostId,
} from './shop';
import { soundEngine } from './sound';
import {
  ActiveBattleAlly,
  AllyVisualEffect,
  AmbientBubble,
  ArenaMetrics,
  BloodCloud,
  BossStyle,
  BouncingShell,
  CaptiveKind,
  ChaseObstacle,
  ChaseState,
  ChestCutsceneState,
  CompanionDrone,
  CoralProp,
  DEFAULT_OPTIONS,
  Enemy,
  EnemyFragment,
  EnemyKind,
  FloatingText,
  FreeRoamProp,
  FreeRoamState,
  FreeRoamZone,
  GameOptions,
  GamePhase,
  HudSnapshot,
  IceBloodSmear,
  IntroCutsceneState,
  MultikillNotice,
  OctopusBoss,
  Particle,
  PermanentCombatUpgrades,
  PlayerFish,
  PowerId,
  PowerRanks,
  Projectile,
  RealtimeUpgradeNotice,
  StageNumber,
  Whirlpool,
  XpPearl,
  computeArenaMetrics,
  getTotalWavesForStage,
  isChapter2Stage,
  isChaseStage,
  isHybridFinalStage,
} from './types';

interface WaveSpawnEntry {
  delay: number;
  kind: EnemyKind;
  count: number;
}

const STAGE_WAVE_SPAWNS: Record<StageNumber, WaveSpawnEntry[][]> = {
  1: [
    [
      { delay: 0.4, kind: 'dartfish', count: 5 },
      { delay: 3.0, kind: 'jellyfish', count: 4 },
      { delay: 5.6, kind: 'dartfish', count: 6 },
      { delay: 8.4, kind: 'jellyfish', count: 5 },
      { delay: 11.2, kind: 'dartfish', count: 6 },
    ],
    [
      { delay: 0.5, kind: 'jellyfish', count: 5 },
      { delay: 2.8, kind: 'dartfish', count: 7 },
      { delay: 5.4, kind: 'puffer', count: 2 },
      { delay: 7.9, kind: 'jellyfish', count: 6 },
      { delay: 10.6, kind: 'dartfish', count: 7 },
      { delay: 13.2, kind: 'puffer', count: 3 },
    ],
    [
      { delay: 0.5, kind: 'barracuda', count: 3 },
      { delay: 2.5, kind: 'dartfish', count: 7 },
      { delay: 5.0, kind: 'jellyfish', count: 6 },
      { delay: 7.6, kind: 'puffer', count: 3 },
      { delay: 10.4, kind: 'barracuda', count: 3 },
      { delay: 13.0, kind: 'jellyfish', count: 7 },
      { delay: 15.6, kind: 'dartfish', count: 8 },
    ],
    [
      { delay: 0.5, kind: 'dartfish', count: 8 },
      { delay: 2.3, kind: 'puffer', count: 3 },
      { delay: 4.7, kind: 'barracuda', count: 4 },
      { delay: 7.2, kind: 'jellyfish', count: 8 },
      { delay: 10.0, kind: 'puffer', count: 4 },
      { delay: 12.4, kind: 'barracuda', count: 4 },
      { delay: 15.0, kind: 'dartfish', count: 9 },
      { delay: 17.4, kind: 'jellyfish', count: 7 },
    ],
    [
      { delay: 0.8, kind: 'jellyfish', count: 5 },
      { delay: 4.0, kind: 'dartfish', count: 6 },
    ],
  ],
  2: [
    [
      { delay: 0.4, kind: 'jellyfish', count: 6 },
      { delay: 2.8, kind: 'dartfish', count: 7 },
      { delay: 5.2, kind: 'barracuda', count: 3 },
      { delay: 7.8, kind: 'jellyfish', count: 6 },
      { delay: 10.4, kind: 'puffer', count: 3 },
    ],
    [
      { delay: 0.5, kind: 'barracuda', count: 4 },
      { delay: 2.6, kind: 'jellyfish', count: 6 },
      { delay: 5.0, kind: 'puffer', count: 3 },
      { delay: 7.6, kind: 'dartfish', count: 8 },
      { delay: 10.2, kind: 'barracuda', count: 4 },
      { delay: 12.8, kind: 'puffer', count: 3 },
    ],
    [
      { delay: 0.5, kind: 'puffer', count: 3 },
      { delay: 2.5, kind: 'barracuda', count: 4 },
      { delay: 4.8, kind: 'jellyfish', count: 7 },
      { delay: 7.2, kind: 'dartfish', count: 9 },
      { delay: 9.8, kind: 'barracuda', count: 5 },
      { delay: 12.4, kind: 'puffer', count: 4 },
      { delay: 15.0, kind: 'jellyfish', count: 7 },
    ],
    [
      { delay: 0.4, kind: 'barracuda', count: 5 },
      { delay: 2.3, kind: 'puffer', count: 4 },
      { delay: 4.6, kind: 'dartfish', count: 9 },
      { delay: 7.0, kind: 'jellyfish', count: 9 },
      { delay: 9.6, kind: 'barracuda', count: 5 },
      { delay: 12.2, kind: 'puffer', count: 4 },
      { delay: 14.8, kind: 'dartfish', count: 10 },
    ],
    [
      { delay: 0.8, kind: 'barracuda', count: 4 },
      { delay: 3.8, kind: 'jellyfish', count: 6 },
    ],
  ],
  3: [
    [
      { delay: 0.4, kind: 'barracuda', count: 4 },
      { delay: 2.6, kind: 'dartfish', count: 8 },
      { delay: 5.0, kind: 'puffer', count: 3 },
      { delay: 7.5, kind: 'jellyfish', count: 7 },
      { delay: 10.0, kind: 'barracuda', count: 5 },
    ],
    [
      { delay: 0.4, kind: 'puffer', count: 4 },
      { delay: 2.5, kind: 'barracuda', count: 5 },
      { delay: 4.9, kind: 'dartfish', count: 9 },
      { delay: 7.4, kind: 'jellyfish', count: 8 },
      { delay: 9.8, kind: 'puffer', count: 4 },
      { delay: 12.4, kind: 'barracuda', count: 5 },
    ],
    [
      { delay: 0.4, kind: 'barracuda', count: 5 },
      { delay: 2.4, kind: 'puffer', count: 4 },
      { delay: 4.6, kind: 'jellyfish', count: 8 },
      { delay: 7.0, kind: 'dartfish', count: 10 },
      { delay: 9.4, kind: 'barracuda', count: 6 },
      { delay: 12.0, kind: 'puffer', count: 5 },
      { delay: 14.6, kind: 'jellyfish', count: 8 },
    ],
    [
      { delay: 0.4, kind: 'puffer', count: 4 },
      { delay: 2.2, kind: 'barracuda', count: 6 },
      { delay: 4.5, kind: 'dartfish', count: 10 },
      { delay: 6.9, kind: 'jellyfish', count: 9 },
      { delay: 9.3, kind: 'puffer', count: 5 },
      { delay: 11.8, kind: 'barracuda', count: 6 },
      { delay: 14.3, kind: 'dartfish', count: 11 },
    ],
    [
      { delay: 0.8, kind: 'barracuda', count: 5 },
      { delay: 3.6, kind: 'puffer', count: 3 },
    ],
  ],
  // Stage 4: Finding Dory — Kelp Forest (Giant Shipwreck Squid)
  4: [
    [
      { delay: 0.4, kind: 'stingray', count: 5 },
      { delay: 2.9, kind: 'crab', count: 4 },
      { delay: 5.5, kind: 'stingray', count: 6 },
      { delay: 8.2, kind: 'angler', count: 3 },
      { delay: 11.0, kind: 'jellyfish', count: 5 },
    ],
    [
      { delay: 0.4, kind: 'angler', count: 4 },
      { delay: 2.7, kind: 'stingray', count: 6 },
      { delay: 5.2, kind: 'crab', count: 4 },
      { delay: 7.8, kind: 'angler', count: 4 },
      { delay: 10.4, kind: 'stingray', count: 7 },
      { delay: 13.0, kind: 'crab', count: 4 },
    ],
    [
      { delay: 0.4, kind: 'crab', count: 5 },
      { delay: 2.5, kind: 'angler', count: 4 },
      { delay: 5.0, kind: 'stingray', count: 7 },
      { delay: 7.6, kind: 'jellyfish', count: 6 },
      { delay: 10.2, kind: 'angler', count: 5 },
      { delay: 12.8, kind: 'crab', count: 5 },
    ],
    [
      { delay: 0.4, kind: 'stingray', count: 7 },
      { delay: 2.4, kind: 'angler', count: 5 },
      { delay: 4.8, kind: 'crab', count: 5 },
      { delay: 7.2, kind: 'stingray', count: 8 },
      { delay: 9.8, kind: 'angler', count: 5 },
      { delay: 12.4, kind: 'puffer', count: 3 },
      { delay: 15.0, kind: 'crab', count: 5 },
    ],
    [
      { delay: 0.8, kind: 'stingray', count: 5 },
      { delay: 3.8, kind: 'angler', count: 4 },
    ],
  ],
  // Stage 5: Finding Dory — Sea Lion Rock (Sea Lion Baron)
  5: [
    [
      { delay: 0.4, kind: 'seagull', count: 5 },
      { delay: 2.8, kind: 'crab', count: 5 },
      { delay: 5.4, kind: 'seagull', count: 6 },
      { delay: 8.0, kind: 'stingray', count: 5 },
      { delay: 10.6, kind: 'crab', count: 5 },
    ],
    [
      { delay: 0.4, kind: 'crab', count: 5 },
      { delay: 2.6, kind: 'seagull', count: 6 },
      { delay: 5.0, kind: 'puffer', count: 3 },
      { delay: 7.6, kind: 'stingray', count: 6 },
      { delay: 10.2, kind: 'seagull', count: 6 },
      { delay: 12.8, kind: 'crab', count: 5 },
    ],
    [
      { delay: 0.4, kind: 'seagull', count: 6 },
      { delay: 2.4, kind: 'crab', count: 5 },
      { delay: 4.8, kind: 'stingray', count: 7 },
      { delay: 7.4, kind: 'seagull', count: 7 },
      { delay: 10.0, kind: 'puffer', count: 4 },
      { delay: 12.6, kind: 'crab', count: 6 },
    ],
    [
      { delay: 0.4, kind: 'seagull', count: 7 },
      { delay: 2.3, kind: 'crab', count: 6 },
      { delay: 4.6, kind: 'stingray', count: 7 },
      { delay: 7.0, kind: 'seagull', count: 8 },
      { delay: 9.6, kind: 'angler', count: 4 },
      { delay: 12.2, kind: 'crab', count: 6 },
      { delay: 14.8, kind: 'seagull', count: 7 },
    ],
    [
      { delay: 0.8, kind: 'seagull', count: 5 },
      { delay: 3.6, kind: 'crab', count: 5 },
    ],
  ],
  // Stage 6: Finding Dory — Marine Life Institute (Camouflage Octopus)
  6: [
    [
      { delay: 0.4, kind: 'seagull', count: 5 },
      { delay: 2.6, kind: 'angler', count: 5 },
      { delay: 5.0, kind: 'stingray', count: 6 },
      { delay: 7.5, kind: 'crab', count: 5 },
      { delay: 10.0, kind: 'seagull', count: 6 },
    ],
    [
      { delay: 0.4, kind: 'angler', count: 5 },
      { delay: 2.5, kind: 'seagull', count: 6 },
      { delay: 4.9, kind: 'crab', count: 5 },
      { delay: 7.4, kind: 'stingray', count: 7 },
      { delay: 9.8, kind: 'barracuda', count: 4 },
      { delay: 12.4, kind: 'angler', count: 5 },
    ],
    [
      { delay: 0.4, kind: 'crab', count: 6 },
      { delay: 2.4, kind: 'seagull', count: 7 },
      { delay: 4.6, kind: 'angler', count: 5 },
      { delay: 7.0, kind: 'stingray', count: 8 },
      { delay: 9.4, kind: 'seagull', count: 7 },
      { delay: 12.0, kind: 'crab', count: 6 },
      { delay: 14.6, kind: 'angler', count: 5 },
    ],
    [
      { delay: 0.4, kind: 'seagull', count: 7 },
      { delay: 2.2, kind: 'angler', count: 6 },
      { delay: 4.5, kind: 'crab', count: 6 },
      { delay: 6.9, kind: 'stingray', count: 8 },
      { delay: 9.3, kind: 'barracuda', count: 5 },
      { delay: 11.8, kind: 'seagull', count: 8 },
      { delay: 14.3, kind: 'crab', count: 6 },
    ],
    [
      { delay: 0.8, kind: 'seagull', count: 6 },
      { delay: 3.6, kind: 'angler', count: 5 },
    ],
  ],
  // Stages 7, 8, 9 are high-speed Frantic Chase arcade stages; Stage 10 is Hybrid Chase + Combat Finale
  7: [],
  8: [],
  9: [],
  10: [],
  // CHAPTER 2 — CRAZY DOLPHINS (10 intense waves each, significantly tougher!)
  12: [
    [
      { delay: 0.4, kind: 'crazy_dolphin', count: 5 },
      { delay: 2.8, kind: 'barracuda', count: 5 },
      { delay: 5.2, kind: 'crazy_dolphin', count: 6 },
      { delay: 8.0, kind: 'stingray', count: 5 },
    ],
    [
      { delay: 0.4, kind: 'crazy_dolphin', count: 6 },
      { delay: 2.6, kind: 'cyber_dolphin', count: 2 },
      { delay: 5.2, kind: 'crazy_dolphin', count: 7 },
      { delay: 8.2, kind: 'crab', count: 5 },
    ],
    [
      { delay: 0.4, kind: 'cyber_dolphin', count: 3 },
      { delay: 2.6, kind: 'crazy_dolphin', count: 7 },
      { delay: 5.4, kind: 'angler', count: 5 },
      { delay: 8.0, kind: 'crazy_dolphin', count: 7 },
    ],
    [
      { delay: 0.4, kind: 'crazy_dolphin', count: 8 },
      { delay: 2.5, kind: 'cyber_dolphin', count: 4 },
      { delay: 5.2, kind: 'puffer', count: 5 },
      { delay: 8.0, kind: 'crazy_dolphin', count: 8 },
    ],
    [
      { delay: 0.4, kind: 'cyber_dolphin', count: 4 },
      { delay: 2.4, kind: 'crazy_dolphin', count: 9 },
      { delay: 5.0, kind: 'cyber_dolphin', count: 4 },
      { delay: 7.8, kind: 'barracuda', count: 7 },
      { delay: 10.4, kind: 'crazy_dolphin', count: 8 },
    ],
    [
      { delay: 0.4, kind: 'crazy_dolphin', count: 9 },
      { delay: 2.4, kind: 'cyber_dolphin', count: 5 },
      { delay: 5.0, kind: 'angler', count: 6 },
      { delay: 7.8, kind: 'crazy_dolphin', count: 9 },
    ],
    [
      { delay: 0.4, kind: 'cyber_dolphin', count: 5 },
      { delay: 2.3, kind: 'crazy_dolphin', count: 10 },
      { delay: 5.0, kind: 'cyber_dolphin', count: 5 },
      { delay: 7.8, kind: 'crab', count: 6 },
      { delay: 10.5, kind: 'crazy_dolphin', count: 9 },
    ],
    [
      { delay: 0.4, kind: 'crazy_dolphin', count: 10 },
      { delay: 2.2, kind: 'cyber_dolphin', count: 6 },
      { delay: 4.8, kind: 'crazy_dolphin', count: 10 },
      { delay: 7.6, kind: 'cyber_dolphin', count: 5 },
      { delay: 10.4, kind: 'puffer', count: 5 },
    ],
    [
      { delay: 0.4, kind: 'cyber_dolphin', count: 6 },
      { delay: 2.2, kind: 'crazy_dolphin', count: 11 },
      { delay: 4.8, kind: 'cyber_dolphin', count: 6 },
      { delay: 7.6, kind: 'crazy_dolphin', count: 11 },
      { delay: 10.6, kind: 'cyber_dolphin', count: 5 },
    ],
    [
      { delay: 0.8, kind: 'crazy_dolphin', count: 6 },
      { delay: 3.8, kind: 'cyber_dolphin', count: 4 },
    ],
  ],
  13: [
    [
      { delay: 0.4, kind: 'crazy_dolphin', count: 7 },
      { delay: 2.6, kind: 'cyber_dolphin', count: 3 },
      { delay: 5.2, kind: 'crazy_dolphin', count: 7 },
      { delay: 8.0, kind: 'angler', count: 5 },
    ],
    [
      { delay: 0.4, kind: 'cyber_dolphin', count: 4 },
      { delay: 2.5, kind: 'crazy_dolphin', count: 8 },
      { delay: 5.0, kind: 'cyber_dolphin', count: 4 },
      { delay: 7.8, kind: 'crazy_dolphin', count: 8 },
    ],
    [
      { delay: 0.4, kind: 'crazy_dolphin', count: 9 },
      { delay: 2.4, kind: 'cyber_dolphin', count: 5 },
      { delay: 5.0, kind: 'barracuda', count: 7 },
      { delay: 7.8, kind: 'crazy_dolphin', count: 9 },
    ],
    [
      { delay: 0.4, kind: 'cyber_dolphin', count: 5 },
      { delay: 2.3, kind: 'crazy_dolphin', count: 10 },
      { delay: 4.9, kind: 'puffer', count: 6 },
      { delay: 7.6, kind: 'cyber_dolphin', count: 5 },
    ],
    [
      { delay: 0.4, kind: 'crazy_dolphin', count: 10 },
      { delay: 2.2, kind: 'cyber_dolphin', count: 6 },
      { delay: 4.8, kind: 'crazy_dolphin', count: 10 },
      { delay: 7.6, kind: 'cyber_dolphin', count: 5 },
      { delay: 10.2, kind: 'angler', count: 6 },
    ],
    [
      { delay: 0.4, kind: 'cyber_dolphin', count: 6 },
      { delay: 2.2, kind: 'crazy_dolphin', count: 11 },
      { delay: 4.8, kind: 'cyber_dolphin', count: 6 },
      { delay: 7.5, kind: 'crazy_dolphin', count: 10 },
    ],
    [
      { delay: 0.4, kind: 'crazy_dolphin', count: 11 },
      { delay: 2.1, kind: 'cyber_dolphin', count: 6 },
      { delay: 4.6, kind: 'crazy_dolphin', count: 11 },
      { delay: 7.4, kind: 'cyber_dolphin', count: 6 },
      { delay: 10.2, kind: 'crab', count: 7 },
    ],
    [
      { delay: 0.4, kind: 'cyber_dolphin', count: 7 },
      { delay: 2.1, kind: 'crazy_dolphin', count: 12 },
      { delay: 4.6, kind: 'cyber_dolphin', count: 7 },
      { delay: 7.4, kind: 'crazy_dolphin', count: 12 },
    ],
    [
      { delay: 0.4, kind: 'cyber_dolphin', count: 8 },
      { delay: 2.0, kind: 'crazy_dolphin', count: 12 },
      { delay: 4.5, kind: 'cyber_dolphin', count: 8 },
      { delay: 7.2, kind: 'crazy_dolphin', count: 12 },
      { delay: 10.0, kind: 'cyber_dolphin', count: 6 },
    ],
    [
      { delay: 0.8, kind: 'crazy_dolphin', count: 7 },
      { delay: 3.6, kind: 'cyber_dolphin', count: 5 },
    ],
  ],
  14: [
    [
      { delay: 0.4, kind: 'crazy_dolphin', count: 8 },
      { delay: 2.4, kind: 'cyber_dolphin', count: 4 },
      { delay: 4.8, kind: 'crazy_dolphin', count: 9 },
      { delay: 7.4, kind: 'cyber_dolphin', count: 4 },
    ],
    [
      { delay: 0.4, kind: 'cyber_dolphin', count: 5 },
      { delay: 2.3, kind: 'crazy_dolphin', count: 10 },
      { delay: 4.8, kind: 'cyber_dolphin', count: 5 },
      { delay: 7.4, kind: 'crazy_dolphin', count: 9 },
    ],
    [
      { delay: 0.4, kind: 'crazy_dolphin', count: 10 },
      { delay: 2.2, kind: 'cyber_dolphin', count: 6 },
      { delay: 4.7, kind: 'angler', count: 7 },
      { delay: 7.3, kind: 'crazy_dolphin', count: 10 },
    ],
    [
      { delay: 0.4, kind: 'cyber_dolphin', count: 6 },
      { delay: 2.2, kind: 'crazy_dolphin', count: 11 },
      { delay: 4.6, kind: 'cyber_dolphin', count: 6 },
      { delay: 7.2, kind: 'puffer', count: 6 },
      { delay: 9.8, kind: 'crazy_dolphin', count: 10 },
    ],
    [
      { delay: 0.4, kind: 'crazy_dolphin', count: 12 },
      { delay: 2.1, kind: 'cyber_dolphin', count: 7 },
      { delay: 4.6, kind: 'crazy_dolphin', count: 11 },
      { delay: 7.2, kind: 'cyber_dolphin', count: 7 },
    ],
    [
      { delay: 0.4, kind: 'cyber_dolphin', count: 7 },
      { delay: 2.0, kind: 'crazy_dolphin', count: 12 },
      { delay: 4.5, kind: 'cyber_dolphin', count: 7 },
      { delay: 7.0, kind: 'crazy_dolphin', count: 12 },
    ],
    [
      { delay: 0.4, kind: 'crazy_dolphin', count: 13 },
      { delay: 2.0, kind: 'cyber_dolphin', count: 8 },
      { delay: 4.4, kind: 'crazy_dolphin', count: 12 },
      { delay: 7.0, kind: 'cyber_dolphin', count: 8 },
      { delay: 9.8, kind: 'barracuda', count: 8 },
    ],
    [
      { delay: 0.4, kind: 'cyber_dolphin', count: 8 },
      { delay: 1.9, kind: 'crazy_dolphin', count: 13 },
      { delay: 4.4, kind: 'cyber_dolphin', count: 8 },
      { delay: 6.9, kind: 'crazy_dolphin', count: 13 },
    ],
    [
      { delay: 0.4, kind: 'cyber_dolphin', count: 9 },
      { delay: 1.9, kind: 'crazy_dolphin', count: 14 },
      { delay: 4.3, kind: 'cyber_dolphin', count: 9 },
      { delay: 6.8, kind: 'crazy_dolphin', count: 14 },
      { delay: 9.5, kind: 'cyber_dolphin', count: 7 },
    ],
    [
      { delay: 0.8, kind: 'crazy_dolphin', count: 8 },
      { delay: 3.5, kind: 'cyber_dolphin', count: 6 },
    ],
  ],
};

function getStageBossStyle(stage: StageNumber): BossStyle {
  if (stage >= 12) return 'dolphin_warlord';
  if (stage === 2 || stage === 7 || stage === 10) return 'pirate_kraken';
  if (stage === 3 || stage === 9) return 'magma_leviathan';
  if (stage === 4 || stage === 8) return 'giant_squid';
  if (stage === 5) return 'sea_lion_king';
  if (stage === 6) return 'camo_octopus';
  return 'octopus';
}

function getStageCaptiveKind(stage: StageNumber): CaptiveKind {
  if (stage >= 12) return 'reef_flag';
  return stage === 1 ? 'princess' : 'wife';
}

const SCORE_UPGRADE_MILESTONES = [850, 1850, 3000, 4400, 6000, 7900, 10000];

export class CoralDefenseEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onHudUpdate: (snapshot: HudSnapshot) => void;

  private metrics: ArenaMetrics;
  private options: GameOptions = { ...DEFAULT_OPTIONS };

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private hudEmitAccum = 0;

  private phase: GamePhase = 'TITLE';
  private time = 0;
  private elapsedSeconds = 0;

  private fortressHp = 100;
  private fortressMaxHp = 100;
  private fortressHitFlash = 0;
  private fortressHealFlash = 0;
  private screenShake = 0;

  private stage: StageNumber = 1;
  private isEndlessMode = false;
  private isWinterEventMode = false;
  private winterSnowflakesEarned = 0;
  private endlessBossesDefeated = 0;
  private endlessBossSpawnedForWave = 0;
  private endlessWaveScript: Array<{ delay: number; kind: EnemyKind; count: number }> = [];
  private level = 1;
  private xp = 0;
  private xpToNext = 42;
  private score = 0;
  private defeatedCount = 0;
  private maxMultikill = 0;

  // Recurring Mario-style kidnapping intro cutscene state (Stage 1 Princess, Stages 2 & 3 Wife!)
  private intro: IntroCutsceneState = {
    active: false,
    stage: 1,
    captiveKind: 'princess',
    bossStyle: 'octopus',
    elapsed: 0,
    duration: 5.8,
    princessX: 0,
    princessY: 0,
    princessScared: false,
    princessGrabbed: false,
    bossX: 0,
    bossY: -180,
    bossVisible: false,
    speechSpeaker: null,
    speechText: null,
  };
  private introCaption: string | null = null;
  private introDangerPlayed = false;
  private introGaspPlayed = false;
  private introLaunchPlayed = false;

  // Post-boss Victory Treasure Chest cutscene state
  private chest: ChestCutsceneState = {
    active: false,
    stage: 1,
    captiveKind: 'princess',
    phase: 'SWIMMING',
    elapsed: 0,
    openElapsed: 0,
    chestX: 0,
    chestY: 0,
    captiveX: 0,
    captiveY: 0,
    playerStartX: 0,
    playerStartY: 0,
    captiveStartX: 0,
    captiveStartY: 0,
    lidAngle: 0,
    shakeIntensity: 0,
    glowIntensity: 0,
  };
  private chestBurstTriggered = false;

  // Permanent Combat Upgrades won from boss chests (3% drop)
  private permanentUpgrades: PermanentCombatUpgrades = {
    ...DEFAULT_PERMANENT_UPGRADES,
  };

  // Kill-Currency Shop permanent modifiers & active 1-stage Super Boosts
  private shopExtraDrone = 0; // 0 or 1 — strictly independent of chest drones!
  private shopDamageRank = 0;
  private activeStageBoosts: StageBoostId[] = [];

  // Coral Reef Base Hub progression bonuses & deployed Tavern combat allies (1-3 slots)
  private baseState: BaseState = createInitialBaseState();
  private baseSummary: BaseComputedSummary = computeBaseSummary(this.baseState);
  private battleAllies: ActiveBattleAlly[] = [];
  private allyEffects: AllyVisualEffect[] = [];

  // Persistent Fish Profile Level & Skill Tree (replaces random in-game upgrades)
  private fishProfile: FishProfileState = createInitialFishProfile();
  private runXpEarned = 0;
  private repairRegenTimer = 0;

  // High-Speed Frantic Chase mode state (Stages 7-9 & Hybrid Stage 10)
  private chase: ChaseState = this.createEmptyChaseState(7);

  // Stage 10 Chapter Finale (Hybrid Chase + Combat + 3 Shark Mid-Bosses + Kraken)
  private hybridSwarmTimer = 0;
  private hybridSharksSpawned = false;
  private hybridSharksDefeated = 0;
  private hybridKrakenSpawned = false;

  // Open-World Free-Roam Map state (2800x2000 360° ocean exploration & XP farming)
  private freeRoam: FreeRoamState = this.createEmptyFreeRoamState();
  private freeRoamSpawnTimer = 0;
  private freeRoamEliteTimer = 26;
  private freeRoamHealTimer = 10;
  private freeRoamMoveX = 0;
  private freeRoamMoveY = 0;
  private freeRoamFireHeld = false;
  private freeRoamLastSwimAngle = -Math.PI / 2;
  private freeRoamLastPointerAimTime = -10;
  private freeRoamBossName: string | null = null;
  private freeRoamExitSoundPlayed = false;
  private freeRoamSwarmTier = 0;
  private pointerNormX = 0.5;
  private pointerNormY = 0.5;
  private puzzleBonuses: MythicPuzzleBonuses = { ...DEFAULT_MYTHIC_PUZZLE_BONUSES };
  private puzzleRegenTimer = 0;

  // Active skill modifiers (driven by Fish Profile skills + 1-stage boosts)
  private scoreUpgradeIndex = 0;
  private lastRolledUpgrade: string | null = null;
  private bonusStreams = 0;
  private rapidFireRank = 0;
  private upgradeNotice: RealtimeUpgradeNotice | null = null;
  private upgradeNoticeTimer = 0;

  // League of Legends style First Blood & Multikill announcer state
  private firstBloodTriggered = false;
  private multiKillCount = 0;
  private multiKillTimer = 0;
  private lastTopMultikillIndex = -1;
  private multikillNotice: MultikillNotice | null = null;
  private multikillNoticeTimer = 0;

  private wave = 1;
  private waveElapsed = 0;
  private nextSpawnIndex = 0;
  private waveClearDelay = 0;
  private waveTookDamage = false;
  private flawlessWavesInRun = 0;
  private waveBanner: string | null = null;
  private waveBannerTimer = 0;

  private powers: PowerRanks = {
    repair: 0,
    shell: 0,
    whirlpool: 0,
  };

  private shellCooldown = 0;
  private shellMaxCooldown = 4.5;
  private whirlpoolCooldown = 0;
  private whirlpoolMaxCooldown = 7.0;

  private nextEntityId = 1;
  private pointerDown = false;
  private pointerInside = false;
  private keysPressed = new Set<string>();

  private player: PlayerFish;
  private companionDrones: CompanionDrone[] = [];
  private projectiles: Projectile[] = [];
  private shells: BouncingShell[] = [];
  private whirlpools: Whirlpool[] = [];
  private enemies: Enemy[] = [];
  private boss: OctopusBoss;
  private xpPearls: XpPearl[] = [];
  private particles: Particle[] = [];
  private enemyFragments: EnemyFragment[] = [];
  private bloodClouds: BloodCloud[] = [];
  private iceBloodSmears: IceBloodSmear[] = [];
  private waterBloodTint = 0;
  private floatingTexts: FloatingText[] = [];
  private ambientBubbles: AmbientBubble[];
  private coralProps: CoralProp[];
  private onBossDefeatedCallback:
    | ((mode: 'endless' | 'free_roam' | 'winter_event', x: number, y: number) => void)
    | null = null;

  constructor(
    canvas: HTMLCanvasElement,
    viewportWidth: number,
    viewportHeight: number,
    initialOptions: GameOptions,
    onHudUpdate: (snapshot: HudSnapshot) => void
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context.');
    }
    this.ctx = context;
    this.onHudUpdate = onHudUpdate;
    this.options = { ...initialOptions };
    soundEngine.applyOptions(this.options);

    this.metrics = computeArenaMetrics(viewportWidth, viewportHeight);
    this.ambientBubbles = createAmbientBubbles(this.metrics);
    this.coralProps = createCoralProps(this.metrics);
    this.player = this.createInitialPlayer();
    this.boss = this.createInitialBoss();

    this.seedTitleAmbientLife();
    this.emitHud();
  }

  /** Populate gentle drifting jellyfish & reef fish on the Title Screen so the translucent menu reveals a vivid reef */
  private seedTitleAmbientLife(): void {
    this.enemies = [];
    const span = this.metrics.corridorRight - this.metrics.corridorLeft - 100;
    for (let i = 0; i < 6; i++) {
      const x = this.metrics.corridorLeft + 50 + ((i + 0.5) / 6) * span;
      const y = 110 + (i % 3) * (this.metrics.fortressWallY * 0.24);
      const kind: EnemyKind = i % 2 === 0 ? 'jellyfish' : 'dartfish';
      this.enemies.push(this.createEnemy(kind, x, y));
    }
  }

  public applyOptions(opts: GameOptions): void {
    this.options = { ...opts };
    soundEngine.applyOptions(this.options);
    this.emitHud();
  }

  public setOnBossDefeated(
    cb:
      | ((mode: 'endless' | 'free_roam' | 'winter_event', x: number, y: number) => void)
      | null
  ): void {
    this.onBossDefeatedCallback = cb;
  }

  /**
   * Quick, vivid transient fireworks burst triggered when a collectible card drops
   * from a defeated boss (no persistent timers, self-expiring particles).
   */
  public triggerCardDropFireworks(
    worldX?: number,
    worldY?: number,
    isHoliday = false
  ): void {
    const cx =
      typeof worldX === 'number'
        ? worldX
        : this.freeRoam.active
        ? this.player.x
        : this.metrics.width * 0.5;
    const cy =
      typeof worldY === 'number'
        ? worldY
        : this.freeRoam.active
        ? this.player.y - 70
        : this.metrics.height * 0.34;

    const palettes = isHoliday
      ? [
          ['#bae6fd', '#f43f5e', '#fef08a', '#ffffff'],
          ['#38bdf8', '#fb7185', '#fde047', '#e0f2fe'],
          ['#fde047', '#f43f5e', '#7dd3fc', '#ffffff'],
        ]
      : [
          ['#fde047', '#38bdf8', '#f472b6', '#ffffff'],
          ['#34d399', '#fbbf24', '#c084fc', '#e0f2fe'],
          ['#fb7185', '#fde047', '#22d3ee', '#ffffff'],
        ];

    const clusters = [
      { x: cx, y: cy - 28, ringR: 92, count: 22 },
      { x: cx - 82, y: cy - 64, ringR: 72, count: 16 },
      { x: cx + 82, y: cy - 58, ringR: 72, count: 16 },
    ];

    const mult = Math.max(0.6, this.getParticleMultiplier());

    clusters.forEach((cluster, idx) => {
      const colors = palettes[idx % palettes.length];
      this.spawnRingParticle(cluster.x, cluster.y, cluster.ringR, colors[0]);
      this.spawnRingParticle(cluster.x, cluster.y, cluster.ringR * 0.62, colors[1]);

      const total = Math.max(10, Math.round(cluster.count * mult));
      for (let i = 0; i < total; i++) {
        const ang = (i / total) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        const outer = i % 2 === 0;
        const spd = outer ? 165 + Math.random() * 160 : 85 + Math.random() * 95;
        const life = outer
          ? 0.58 + Math.random() * 0.36
          : 0.42 + Math.random() * 0.26;
        this.pushParticle({
          x: cluster.x,
          y: cluster.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 24,
          size: outer ? 3.8 + Math.random() * 3.6 : 2.4 + Math.random() * 2.6,
          color: colors[i % colors.length],
          alpha: 0.98,
          life,
          maxLife: life,
          kind: outer ? 'star' : i % 3 === 0 ? 'streak' : 'spark',
          drag: 0.92,
          rotation: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 14,
        });
      }
    });

    this.addShake(6);
    soundEngine.playAchievementUnlock();
  }

  public applyPermanentUpgrades(upgrades: PermanentCombatUpgrades): void {
    this.permanentUpgrades = { ...upgrades };
    this.syncCompanionDrones();
    if (this.phase === 'TITLE') {
      this.fortressMaxHp =
        100 +
        this.permanentUpgrades.fortressHp * 20 +
        this.fishProfile.skills.repair * 25;
      this.fortressHp = this.fortressMaxHp;
      this.emitHud();
    }
  }

  public applyFishProfile(profile: FishProfileState): void {
    const prevRepair = this.fishProfile.skills.repair;
    this.fishProfile = {
      ...profile,
      skills: { ...profile.skills },
    };
    this.level = profile.level;
    this.xp = profile.xp;
    this.xpToNext = getXpToNextProfileLevel(profile.level);

    const twinBonus = this.phase !== 'TITLE' && this.hasActiveBoost('twin_barrage');
    this.rapidFireRank = profile.skills.rapid + (twinBonus ? 1 : 0);
    this.bonusStreams = profile.skills.multistream + (twinBonus ? 2 : 0);

    const prevShell = this.powers.shell;
    const prevWhirl = this.powers.whirlpool;
    this.powers = {
      repair: profile.skills.repair,
      shell: profile.skills.shell,
      whirlpool: profile.skills.whirlpool,
    };

    if (this.powers.shell > 0) {
      this.shellMaxCooldown = Math.max(2.6, 6.2 - (this.powers.shell - 1) * 0.65);
      if (prevShell === 0) {
        this.shellCooldown = 1.2;
      } else {
        this.shellCooldown = Math.min(this.shellCooldown, this.shellMaxCooldown);
      }
    }
    if (this.powers.whirlpool > 0) {
      this.whirlpoolMaxCooldown = Math.max(
        4.4,
        8.8 - (this.powers.whirlpool - 1) * 0.8
      );
      if (prevWhirl === 0) {
        this.whirlpoolCooldown = 1.8;
      } else {
        this.whirlpoolCooldown = Math.min(
          this.whirlpoolCooldown,
          this.whirlpoolMaxCooldown
        );
      }
    }

    const expectedMaxHp =
      100 +
      this.permanentUpgrades.fortressHp * 20 +
      profile.skills.repair * 25 +
      this.baseSummary.fortressHpBonus +
      (this.phase !== 'TITLE' && this.hasActiveBoost('titan_shield') ? 100 : 0);
    const repairDelta = (profile.skills.repair - prevRepair) * 25;
    this.fortressMaxHp = expectedMaxHp;
    if (this.phase === 'TITLE') {
      this.fortressHp = expectedMaxHp;
    } else if (repairDelta > 0) {
      this.fortressHp = Math.min(expectedMaxHp, this.fortressHp + repairDelta);
    } else {
      this.fortressHp = Math.min(expectedMaxHp, this.fortressHp);
    }

    this.emitHud();
  }

  public applyShopUpgrades(shop: ShopState): void {
    this.shopExtraDrone = shop.shopDroneOwned ? 1 : 0;
    this.shopDamageRank = shop.damageRank;
    this.syncCompanionDrones();
    this.emitHud();
  }

  public applyBaseState(base: BaseState): void {
    const prevBonusHp = this.baseSummary.fortressHpBonus;
    this.baseState = base;
    this.baseSummary = computeBaseSummary(base);

    const hpDelta = this.baseSummary.fortressHpBonus - prevBonusHp;
    const expectedMaxHp =
      100 +
      this.permanentUpgrades.fortressHp * 20 +
      this.fishProfile.skills.repair * 25 +
      this.baseSummary.fortressHpBonus +
      this.puzzleBonuses.hpBonus +
      (this.phase !== 'TITLE' && this.hasActiveBoost('titan_shield') ? 100 : 0);
    this.fortressMaxHp = expectedMaxHp;
    if (this.phase === 'TITLE') {
      this.fortressHp = expectedMaxHp;
    } else if (hpDelta > 0) {
      this.fortressHp = Math.min(expectedMaxHp, this.fortressHp + hpDelta);
    } else {
      this.fortressHp = Math.min(expectedMaxHp, this.fortressHp);
    }

    this.syncBattleAllies();
    this.emitHud();
  }

  public applyPuzzleBonuses(bonuses: MythicPuzzleBonuses): void {
    const prevHpBonus = this.puzzleBonuses.hpBonus;
    this.puzzleBonuses = { ...bonuses };
    const hpDelta = bonuses.hpBonus - prevHpBonus;
    const expectedMaxHp =
      100 +
      this.permanentUpgrades.fortressHp * 20 +
      this.fishProfile.skills.repair * 25 +
      this.baseSummary.fortressHpBonus +
      this.puzzleBonuses.hpBonus +
      (this.phase !== 'TITLE' && this.hasActiveBoost('titan_shield') ? 100 : 0);
    this.fortressMaxHp = expectedMaxHp;
    if (this.phase === 'TITLE') {
      this.fortressHp = expectedMaxHp;
    } else if (hpDelta > 0) {
      this.fortressHp = Math.min(expectedMaxHp, this.fortressHp + hpDelta);
    }
    this.bonusStreams =
      this.fishProfile.skills.multistream +
      this.puzzleBonuses.bonusStreams +
      (this.phase !== 'TITLE' && this.hasActiveBoost('twin_barrage') ? 2 : 0);
    this.emitHud();
  }

  public exitFreeRoamSafely(): void {
    if (!this.freeRoam.active || this.phase === 'TITLE') return;
    if (this.phase === 'VICTORY' || this.phase === 'GAME_OVER') return;
    this.freeRoam.exitHoldProgress = 1;
    this.phase = 'VICTORY';
    soundEngine.playAchievementUnlock();
    this.spawnRingParticle(this.player.x, this.player.y, 120, '#34d399');
    this.spawnStarBurst(this.player.x, this.player.y, '#fde047', 16);
    this.emitHud();
  }

  private syncBattleAllies(): void {
    const isPureChase =
      isChaseStage(this.stage) && this.phase !== 'TITLE' && !this.freeRoam.active;
    if (isPureChase) {
      this.battleAllies = [];
      return;
    }

    const equipped = this.baseState.equippedAllies.slice(
      0,
      this.baseSummary.maxAllySlots
    );
    const next: ActiveBattleAlly[] = [];
    for (let i = 0; i < equipped.length; i++) {
      const kind = equipped[i];
      const rank = Math.max(1, this.baseState.recruitedAllies[kind] ?? 1);
      const existing = this.battleAllies.find((a) => a.kind === kind);
      const offsetX = (i - (equipped.length - 1) / 2) * 92;
      const offsetY = kind === 'shield_crab' ? -84 : -34;
      const maxShield = kind === 'shield_crab' ? 140 + rank * 65 : 60 + rank * 25;
      next.push(
        existing
          ? { ...existing, slotIndex: i, rank, maxShieldHp: maxShield }
          : {
              id: this.nextEntityId++,
              kind,
              slotIndex: i,
              rank,
              x: this.player.x + offsetX,
              y: this.player.y + offsetY,
              vx: 0,
              vy: 0,
              angle: -Math.PI / 2,
              cooldown: 0.4 + i * 0.25,
              swimPhase: i * 2.1,
              actionFlash: 0,
              shieldHp: maxShield,
              maxShieldHp: maxShield,
            }
      );
    }
    this.battleAllies = next;
  }

  private hasActiveBoost(id: StageBoostId): boolean {
    return this.activeStageBoosts.includes(id);
  }

  private getScoreMultiplier(): number {
    return this.hasActiveBoost('golden_bounty') ? 1.75 : 1;
  }

  private getDesiredDroneCount(): number {
    const rank = this.permanentUpgrades.droneFish;
    const chestDrones =
      rank <= 0 ? 0 : rank === 1 ? 1 : rank <= 3 ? 2 : rank === 4 ? 3 : 4;
    const furyDrones =
      this.phase !== 'TITLE' && this.hasActiveBoost('poseidon_fury') ? 2 : 0;
    // Shop drone is strictly independent of chest drones (+1 on top of 0..4 chest drones!)
    return chestDrones + this.shopExtraDrone + furyDrones;
  }

  private syncCompanionDrones(): void {
    const desired =
      isChaseStage(this.stage) && this.phase !== 'TITLE' && !this.freeRoam.active
        ? 0
        : this.getDesiredDroneCount();
    if (this.companionDrones.length === desired) return;

    const next: CompanionDrone[] = [];
    for (let i = 0; i < desired; i++) {
      const existing = this.companionDrones[i];
      const side: -1 | 1 = i % 2 === 0 ? -1 : 1;
      const tier = Math.floor(i / 2);
      const offsetX = side * (48 + tier * 34);
      const offsetY = 6 + tier * 14;
      next.push(
        existing
          ? { ...existing, slotIndex: i, side }
          : {
              id: this.nextEntityId++,
              slotIndex: i,
              side,
              x: this.player.x + offsetX,
              y: this.player.y + offsetY,
              angle: -Math.PI / 2,
              fireCooldown: 0.35 + i * 0.22,
              recoil: 0,
              muzzleFlash: 0,
              swimPhase: i * 1.7,
            }
      );
    }
    this.companionDrones = next;
  }

  public resize(viewportWidth: number, viewportHeight: number): void {
    const prev = this.metrics;
    const next = computeArenaMetrics(viewportWidth, viewportHeight);
    if (next.width === prev.width && next.height === prev.height) return;

    const rx = next.width / Math.max(1, prev.width);
    const ry = next.height / Math.max(1, prev.height);

    this.metrics = next;
    this.coralProps = createCoralProps(next);
    this.ambientBubbles = createAmbientBubbles(next);

    this.player.x = Math.max(
      next.corridorLeft + 36,
      Math.min(next.corridorRight - 36, this.player.x * rx)
    );
    this.player.targetX = Math.max(
      next.corridorLeft + 36,
      Math.min(next.corridorRight - 36, this.player.targetX * rx)
    );
    if (this.phase === 'CHEST' || this.chase.active) {
      this.player.y = Math.max(110, Math.min(next.height - 54, this.player.y * ry));
      this.player.targetY = Math.max(
        110,
        Math.min(next.height - 54, this.player.targetY * ry)
      );
    } else {
      this.player.y = next.playerY;
      this.player.targetY = next.playerY;
    }
    this.player.aimX = Math.max(
      next.corridorLeft + 12,
      Math.min(next.corridorRight - 12, this.player.aimX * rx)
    );
    this.player.aimY = Math.max(
      20,
      Math.min(next.fortressWallY - 24, this.player.aimY * ry)
    );

    for (const e of this.enemies) {
      e.x = Math.max(
        next.corridorLeft + e.radius,
        Math.min(next.corridorRight - e.radius, e.x * rx)
      );
      e.y = Math.min(next.fortressWallY - e.radius - 10, e.y * ry);
    }

    if (this.boss.active) {
      this.boss.x = Math.max(
        next.corridorLeft + this.boss.radius,
        Math.min(next.corridorRight - this.boss.radius, this.boss.x * rx)
      );
    }

    if (this.chest.active) {
      this.chest.chestX = next.width / 2;
      this.chest.chestY = next.height * 0.43;
      this.chest.captiveX *= rx;
      this.chest.captiveY *= ry;
      this.chest.playerStartX *= rx;
      this.chest.playerStartY *= ry;
      this.chest.captiveStartX *= rx;
      this.chest.captiveStartY *= ry;
    }
  }

  private getParticleMultiplier(): number {
    if (this.options.particleQuality === 'low') return 0.45;
    if (this.options.particleQuality === 'medium') return 0.8;
    return 1.35;
  }

  private addShake(amount: number): void {
    if (!this.options.screenShake) return;
    this.screenShake = Math.max(this.screenShake, amount);
  }

  private getNextUpgradeScore(): number {
    if (this.scoreUpgradeIndex < SCORE_UPGRADE_MILESTONES.length) {
      return SCORE_UPGRADE_MILESTONES[this.scoreUpgradeIndex];
    }
    const extra = this.scoreUpgradeIndex - SCORE_UPGRADE_MILESTONES.length + 1;
    return SCORE_UPGRADE_MILESTONES[SCORE_UPGRADE_MILESTONES.length - 1] + extra * 2400;
  }

  private createInitialPlayer(): PlayerFish {
    return {
      x: this.metrics.width / 2,
      y: this.metrics.playerY,
      targetX: this.metrics.width / 2,
      targetY: this.metrics.playerY,
      aimX: this.metrics.width / 2,
      aimY: this.metrics.height * 0.35,
      angle: -Math.PI / 2,
      fireCooldown: 0,
      recoil: 0,
      swimPhase: 0,
      muzzleFlash: 0,
    };
  }

  private createEmptyChaseState(stage: StageNumber): ChaseState {
    const isHybrid = isHybridFinalStage(stage);
    const baseSpeed = isHybrid
      ? 315
      : stage === 9
      ? 530
      : stage === 8
      ? 465
      : 400;
    const targetDistance = isHybrid
      ? 2600
      : stage === 9
      ? 2650
      : stage === 8
      ? 2250
      : 1850;
    const bonusHeart =
      (this.permanentUpgrades.fortressHp >= 2 ? 1 : 0) +
      (this.hasActiveBoost('titan_shield') ? 2 : 0) +
      (this.hasActiveBoost('poseidon_fury') ? 1 : 0);
    const maxHearts = (stage === 7 ? 5 : 4) + bonusHeart;
    return {
      active: false,
      scrollOffset: 0,
      speed: baseSpeed,
      baseSpeed,
      boostTimer: 0,
      distance: 0,
      targetDistance,
      sector: 1,
      hearts: maxHearts,
      maxHearts,
      hasShield:
        this.permanentUpgrades.fortressHp >= 1 ||
        this.hasActiveBoost('titan_shield') ||
        this.hasActiveBoost('poseidon_fury'),
      invulnTimer: 0,
      turboEnergy: 100,
      turboActive: false,
      turboManualHeld: false,
      combo: 0,
      nearMissCount: 0,
      ringsCollected: 0,
      hitFlash: 0,
      kidnapperX: this.metrics ? this.metrics.width / 2 : 400,
      kidnapperY: 96,
      kidnapperStyle: getStageBossStyle(stage),
      obstacles: [],
      pickups: [],
      afterimages: [],
      spawnTimer: isHybrid ? 1.8 : 0.75,
      ringTimer: isHybrid ? 3.4 : 1.6,
      patternCount: 0,
      caught: false,
      caughtTimer: 0,
    };
  }

  private createInitialBoss(stage: StageNumber = this.stage): OctopusBoss {
    const bossHpByStage: Record<StageNumber, number> = {
      1: 1950,
      2: 2600,
      3: 3350,
      4: 2450,
      5: 3100,
      6: 3900,
      7: 2600,
      8: 3100,
      9: 3900,
      10: 6400,
      12: 7800,
      13: 10200,
      14: 13200,
    };
    const maxHp = bossHpByStage[stage] ?? 1950;
    return {
      active: false,
      style: getStageBossStyle(stage),
      captiveKind: getStageCaptiveKind(stage),
      x: this.metrics.width / 2,
      y: -150,
      targetX: this.metrics.width / 2,
      targetY: Math.max(175, this.metrics.height * 0.19),
      radius: 76,
      hp: maxHp,
      maxHp,
      hitFlash: 0,
      phase: 0,
      inkCooldown: 2.2,
      summonThresholdIndex: 0,
      tentacleSwipeTimer: 0,
      enraged: false,
      defeated: false,
      defeatTimer: 0,
    };
  }

  public startLoop(): void {
    if (this.rafId !== null) return;
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.min(rawDt, 0.05);

      this.update(dt);
      this.render();

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public returnToTitle(): void {
    this.phase = 'TITLE';
    this.stage = 1;
    this.isEndlessMode = false;
    this.isWinterEventMode = false;
    this.winterSnowflakesEarned = 0;
    this.endlessBossesDefeated = 0;
    this.endlessWaveScript = [];
    this.activeStageBoosts = [];
    this.intro.active = false;
    this.introCaption = null;
    this.chest.active = false;
    this.chase = this.createEmptyChaseState(7);
    this.freeRoam = this.createEmptyFreeRoamState();
    this.projectiles = [];
    this.shells = [];
    this.whirlpools = [];
    this.xpPearls = [];
    this.particles = [];
    this.enemyFragments = [];
    this.bloodClouds = [];
    this.iceBloodSmears = [];
    this.allyEffects = [];
    this.waterBloodTint = 0;
    this.boss = this.createInitialBoss(1);
    this.player = this.createInitialPlayer();
    this.syncCompanionDrones();
    this.syncBattleAllies();
    this.upgradeNotice = null;
    this.multikillNotice = null;
    this.seedTitleAmbientLife();
    this.emitHud();
  }

  public startNewGame(
    stage: StageNumber = 1,
    withIntro = true,
    activeBoosts: StageBoostId[] = []
  ): void {
    soundEngine.startAmbience();
    soundEngine.playUiClick();

    this.stage = stage;
    this.isEndlessMode = false;
    this.isWinterEventMode = false;
    this.winterSnowflakesEarned = 0;
    this.endlessBossesDefeated = 0;
    this.endlessWaveScript = [];
    this.activeStageBoosts = [...activeBoosts];
    this.elapsedSeconds = 0;
    this.fortressMaxHp =
      100 +
      this.permanentUpgrades.fortressHp * 20 +
      this.fishProfile.skills.repair * 25 +
      this.baseSummary.fortressHpBonus +
      this.puzzleBonuses.hpBonus +
      (this.hasActiveBoost('titan_shield') ? 100 : 0);
    this.fortressHp = this.fortressMaxHp;
    this.fortressHitFlash = 0;
    this.fortressHealFlash = 0;
    this.screenShake = 0;
    this.chest.active = false;
    this.chestBurstTriggered = false;
    this.chase = this.createEmptyChaseState(stage);
    this.freeRoam = this.createEmptyFreeRoamState();

    this.level = this.fishProfile.level;
    this.xp = this.fishProfile.xp;
    this.xpToNext = getXpToNextProfileLevel(this.fishProfile.level);
    this.runXpEarned = 0;
    this.repairRegenTimer = 0;
    this.puzzleRegenTimer = 0;
    this.hybridSwarmTimer = 0;
    this.hybridSharksSpawned = false;
    this.hybridSharksDefeated = 0;
    this.hybridKrakenSpawned = false;

    this.score = 0;
    this.defeatedCount = 0;
    this.maxMultikill = 0;

    this.scoreUpgradeIndex = 0;
    this.lastRolledUpgrade = null;
    this.bonusStreams =
      this.fishProfile.skills.multistream +
      this.puzzleBonuses.bonusStreams +
      (this.hasActiveBoost('twin_barrage') ? 2 : 0);
    this.rapidFireRank =
      this.fishProfile.skills.rapid +
      (this.hasActiveBoost('twin_barrage') ? 1 : 0);
    this.upgradeNotice = null;
    this.upgradeNoticeTimer = 0;

    this.firstBloodTriggered = false;
    this.multiKillCount = 0;
    this.multiKillTimer = 0;
    this.multikillNotice = null;
    this.multikillNoticeTimer = 0;

    this.wave = 1;
    this.waveElapsed = 0;
    this.nextSpawnIndex = 0;
    this.waveClearDelay = 0;
    this.waveTookDamage = false;
    this.flawlessWavesInRun = 0;

    this.powers = {
      repair: this.fishProfile.skills.repair,
      shell: this.fishProfile.skills.shell,
      whirlpool: this.fishProfile.skills.whirlpool,
    };
    this.shellMaxCooldown =
      this.powers.shell > 0
        ? Math.max(2.6, 6.2 - (this.powers.shell - 1) * 0.65)
        : 4.5;
    this.shellCooldown = this.powers.shell > 0 ? 1.4 : 0;
    this.whirlpoolMaxCooldown =
      this.powers.whirlpool > 0
        ? Math.max(4.4, 8.8 - (this.powers.whirlpool - 1) * 0.8)
        : 7.0;
    this.whirlpoolCooldown = this.powers.whirlpool > 0 ? 2.2 : 0;

    this.player = this.createInitialPlayer();
    this.companionDrones = [];
    this.syncCompanionDrones();
    this.battleAllies = [];
    this.syncBattleAllies();
    this.allyEffects = [];
    this.projectiles = [];
    this.shells = [];
    this.whirlpools = [];
    this.enemies = [];
    this.boss = this.createInitialBoss(stage);
    this.xpPearls = [];
    this.particles = [];
    this.enemyFragments = [];
    this.bloodClouds = [];
    this.iceBloodSmears = [];
    this.waterBloodTint = 0;
    this.floatingTexts = [];

    if (withIntro) {
      const cx = this.metrics.width / 2;
      const py = this.metrics.playerY;
      this.phase = 'INTRO';
      this.waveBanner = null;
      this.waveBannerTimer = 0;
      this.introDangerPlayed = false;
      this.introGaspPlayed = false;
      this.introLaunchPlayed = false;
      this.player.x = cx - 44;
      this.player.targetX = cx - 44;
      this.player.y = py;
      this.player.angle = -0.18;
      this.intro = {
        active: true,
        stage,
        captiveKind: getStageCaptiveKind(stage),
        bossStyle: getStageBossStyle(stage),
        elapsed: 0,
        duration: 5.8,
        princessX: cx + 48,
        princessY: py - 14,
        princessScared: false,
        princessGrabbed: false,
        bossX: cx + 36,
        bossY: -180,
        bossVisible: false,
        speechSpeaker: null,
        speechText: null,
      };
      this.introCaption =
        getTranslations(this.options.language).stages[stage].introCaptions.peaceful;
    } else {
      this.beginStagePlay();
    }

    this.emitHud();
  }

  public skipIntro(): void {
    if (this.phase !== 'INTRO') return;
    soundEngine.playUiClick();
    this.beginStagePlay();
    this.emitHud();
  }

  private beginStagePlay(): void {
    this.phase = 'PLAYING';
    this.intro.active = false;
    this.introCaption = null;
    if (!this.introLaunchPlayed) {
      this.introLaunchPlayed = true;
      soundEngine.playHeroLaunch();
    }
    this.player.x = this.metrics.width / 2;
    this.player.targetX = this.metrics.width / 2;
    this.player.angle = -Math.PI / 2;
    this.wave = 1;
    this.waveElapsed = 0;
    this.nextSpawnIndex = 0;
    this.waveClearDelay = 0;
    this.waveTookDamage = false;
    this.flawlessWavesInRun = 0;

    if (isChaseStage(this.stage)) {
      this.chase = this.createEmptyChaseState(this.stage);
      this.chase.active = true;
      const startY = this.metrics.height * 0.72;
      this.player.y = startY;
      this.player.targetY = startY;
      this.showWaveBanner(
        getTranslations(this.options.language).chaseSectorBanner(this.stage, 1)
      );
      return;
    }

    if (isHybridFinalStage(this.stage)) {
      this.chase = this.createEmptyChaseState(this.stage);
      this.chase.active = true;
      const startY = this.metrics.height * 0.78;
      this.player.y = startY;
      this.player.targetY = startY;
      this.hybridSwarmTimer = 0.55;
      this.hybridSharksSpawned = false;
      this.hybridSharksDefeated = 0;
      this.hybridKrakenSpawned = false;
      this.syncCompanionDrones();
      this.showWaveBanner(
        getTranslations(this.options.language).stages[this.stage].waveTitles[0]
      );
      return;
    }

    this.player.y = this.metrics.playerY;
    this.player.targetY = this.metrics.playerY;
    this.syncCompanionDrones();
    this.showWaveBanner(
      getTranslations(this.options.language).stages[this.stage].waveTitles[0]
    );
  }

  public togglePause(): void {
    if (this.phase === 'PLAYING') {
      this.phase = 'PAUSED';
      soundEngine.playUiClick();
      this.emitHud();
    } else if (this.phase === 'PAUSED') {
      this.phase = 'PLAYING';
      soundEngine.playUiClick();
      this.emitHud();
    }
  }

  public startEndlessWaves(activeBoosts: StageBoostId[] = []): void {
    this.startNewGame(1, false, activeBoosts);
    this.isEndlessMode = true;
    this.isWinterEventMode = false;
    this.winterSnowflakesEarned = 0;
    this.endlessBossesDefeated = 0;
    this.endlessBossSpawnedForWave = 0;
    this.wave = 1;
    this.waveElapsed = 0;
    this.nextSpawnIndex = 0;
    this.waveClearDelay = 0;
    this.endlessWaveScript = this.buildEndlessWaveScript(1);
    this.showWaveBanner(
      this.options.language === 'pl'
        ? 'NIESKOŃCZONE FALE · FALA 1 — BROŃ BAZY!'
        : 'ENDLESS WAVES · WAVE 1 — DEFEND THE BASE!'
    );
    this.emitHud();
  }

  public startWinterEvent(activeBoosts: StageBoostId[] = []): void {
    this.startEndlessWaves(activeBoosts);
    this.isWinterEventMode = true;
    this.winterSnowflakesEarned = 0;
    this.player.iceVx = 0;
    this.player.iceFlopPhase = 0;
    this.player.iceFlopIntensity = 0.25;
    this.player.iceTilt = 0;
    this.showWaveBanner(
      this.options.language === 'pl'
        ? '❄️ LODOWA JAZDA · FALA 1 — ŚLIZGAJ SIĘ I BROŃ BAZY!'
        : '❄️ ICE RIDE EVENT · WAVE 1 — SLIDE & DEFEND!'
    );
    this.emitHud();
  }

  private buildEndlessWaveScript(
    wave: number
  ): Array<{ delay: number; kind: EnemyKind; count: number }> {
    const groups: Array<{ delay: number; kind: EnemyKind; count: number }> = [];
    const pool: EnemyKind[] =
      wave <= 2
        ? ['dartfish', 'jellyfish', 'puffer']
        : wave <= 4
        ? ['dartfish', 'jellyfish', 'puffer', 'barracuda', 'crab']
        : wave <= 7
        ? ['dartfish', 'jellyfish', 'puffer', 'barracuda', 'seagull', 'crab', 'stingray']
        : ['dartfish', 'jellyfish', 'puffer', 'barracuda', 'seagull', 'crab', 'stingray', 'angler'];

    const isBossWave = wave % 5 === 0;
    const totalGroups = Math.min(14, (isBossWave ? 4 : 5) + Math.floor(wave * 0.65));
    const cadence = Math.max(1.05, 2.35 - Math.min(1.2, (wave - 1) * 0.08));
    let delay = 0.55;

    for (let i = 0; i < totalGroups; i++) {
      const kind = pool[(wave * 3 + i * 2 + Math.floor(Math.random() * pool.length)) % pool.length];
      const baseCount =
        kind === 'puffer' || kind === 'crab' || kind === 'angler'
          ? 2 + Math.floor(wave / 4)
          : 3 + Math.floor(wave / 3);
      const count = Math.min(11, baseCount + (i % 2));
      groups.push({ delay, kind, count });
      delay += cadence * (0.8 + Math.random() * 0.45);
    }

    return groups;
  }

  private spawnEndlessBoss(wave: number): void {
    this.endlessBossSpawnedForWave = wave;
    const bossStages: StageNumber[] = [1, 2, 3, 4, 5, 6];
    const bossIndex = Math.max(0, Math.floor(wave / 5) - 1);
    const pickStage = bossStages[bossIndex % bossStages.length];
    const boss = this.createInitialBoss(pickStage);
    const cycleScale = 1 + bossIndex * 0.42 + Math.floor(wave / 15) * 0.35;
    boss.maxHp = Math.round(2300 * cycleScale);
    boss.hp = boss.maxHp;
    boss.active = true;
    boss.defeated = false;
    boss.defeatTimer = 0;
    boss.x = this.metrics.width / 2;
    this.boss = boss;
    this.addShake(11);
    soundEngine.playBossArrival();
    this.showWaveBanner(
      this.isWinterEventMode
        ? this.options.language === 'pl'
          ? `❄️ FALA ${wave} · ŚWIĄTECZNY BOSS LODOWY NADCIĄGA!`
          : `❄️ WAVE ${wave} · HOLIDAY ICE BOSS APPROACHING!`
        : this.options.language === 'pl'
        ? `FALA ${wave} · BOSS OBLĘŻENIA NADCIĄGA!`
        : `WAVE ${wave} · SIEGE BOSS APPROACHING!`
    );
    this.emitHud();
  }

  public startFreeRoam(activeBoosts: StageBoostId[] = []): void {
    soundEngine.startAmbience();
    soundEngine.playUiClick();
    soundEngine.playHeroLaunch();

    this.stage = 1;
    this.isEndlessMode = false;
    this.isWinterEventMode = false;
    this.winterSnowflakesEarned = 0;
    this.endlessBossesDefeated = 0;
    this.endlessWaveScript = [];
    this.phase = 'PLAYING';
    this.activeStageBoosts = [...activeBoosts];
    this.elapsedSeconds = 0;
    this.fortressMaxHp =
      100 +
      this.permanentUpgrades.fortressHp * 20 +
      this.fishProfile.skills.repair * 25 +
      this.baseSummary.fortressHpBonus +
      this.puzzleBonuses.hpBonus +
      (this.hasActiveBoost('titan_shield') ? 100 : 0);
    this.fortressHp = this.fortressMaxHp;
    this.fortressHitFlash = 0;
    this.fortressHealFlash = 0;
    this.screenShake = 0;
    this.intro.active = false;
    this.introCaption = null;
    this.chest.active = false;
    this.chestBurstTriggered = false;

    this.chase = this.createEmptyChaseState(10);
    this.chase.active = false;
    this.chase.turboEnergy = 100;
    this.chase.hasShield =
      this.hasActiveBoost('titan_shield') || this.hasActiveBoost('poseidon_fury');

    this.level = this.fishProfile.level;
    this.xp = this.fishProfile.xp;
    this.xpToNext = getXpToNextProfileLevel(this.fishProfile.level);
    this.runXpEarned = 0;
    this.repairRegenTimer = 0;
    this.puzzleRegenTimer = 0;
    this.score = 0;
    this.defeatedCount = 0;
    this.maxMultikill = 0;
    this.firstBloodTriggered = false;
    this.multiKillCount = 0;
    this.multiKillTimer = 0;
    this.multikillNotice = null;
    this.multikillNoticeTimer = 0;
    this.upgradeNotice = null;
    this.upgradeNoticeTimer = 0;
    this.wave = 1;

    this.bonusStreams =
      this.fishProfile.skills.multistream +
      this.puzzleBonuses.bonusStreams +
      (this.hasActiveBoost('twin_barrage') ? 2 : 0);
    this.rapidFireRank =
      this.fishProfile.skills.rapid +
      (this.hasActiveBoost('twin_barrage') ? 1 : 0);
    this.powers = {
      repair: this.fishProfile.skills.repair,
      shell: this.fishProfile.skills.shell,
      whirlpool: this.fishProfile.skills.whirlpool,
    };
    this.shellMaxCooldown =
      this.powers.shell > 0
        ? Math.max(2.6, 6.2 - (this.powers.shell - 1) * 0.65)
        : 4.5;
    this.shellCooldown = this.powers.shell > 0 ? 1.5 : 0;
    this.whirlpoolMaxCooldown =
      this.powers.whirlpool > 0
        ? Math.max(4.4, 8.8 - (this.powers.whirlpool - 1) * 0.8)
        : 7.0;
    this.whirlpoolCooldown = this.powers.whirlpool > 0 ? 2.4 : 0;

    const worldWidth = 2800;
    const worldHeight = 2000;
    this.freeRoam = {
      active: true,
      worldWidth,
      worldHeight,
      cameraX: Math.max(0, Math.min(worldWidth - this.metrics.width, worldWidth / 2 - this.metrics.width / 2)),
      cameraY: Math.max(0, Math.min(worldHeight - this.metrics.height, worldHeight / 2 - this.metrics.height / 2)),
      zone: 'center',
      eliteKills: 0,
      bossTimer: 60,
      bossCount: 0,
      exitPortalX: worldWidth * 0.5,
      exitPortalY: worldHeight * 0.5 - 255,
      exitPortalRadius: 84,
      exitHoldProgress: 0,
      props: this.generateFreeRoamProps(worldWidth, worldHeight),
      healOrbs: [],
    };
    this.freeRoamSpawnTimer = 0.8;
    this.freeRoamEliteTimer = 60;
    this.freeRoamHealTimer = 10;
    this.freeRoamMoveX = 0;
    this.freeRoamMoveY = 0;
    this.freeRoamFireHeld = false;
    this.freeRoamLastSwimAngle = -Math.PI / 2;
    this.freeRoamLastPointerAimTime = -10;
    this.freeRoamBossName = null;
    this.freeRoamExitSoundPlayed = false;
    this.freeRoamSwarmTier = 0;

    this.player = this.createInitialPlayer();
    this.player.x = worldWidth / 2;
    this.player.y = worldHeight / 2;
    this.player.targetX = worldWidth / 2;
    this.player.targetY = worldHeight / 2;
    this.player.aimX = worldWidth / 2;
    this.player.aimY = worldHeight / 2 - 140;
    this.player.angle = -Math.PI / 2;

    this.companionDrones = [];
    this.syncCompanionDrones();
    for (const d of this.companionDrones) {
      d.x = this.player.x + d.side * 52;
      d.y = this.player.y + 8;
    }

    this.battleAllies = [];
    this.syncBattleAllies();
    this.allyEffects = [];
    for (let i = 0; i < this.battleAllies.length; i++) {
      const a = this.battleAllies[i];
      a.x = this.player.x + (i - 1) * 76;
      a.y = this.player.y - 44;
    }

    this.projectiles = [];
    this.shells = [];
    this.whirlpools = [];
    this.enemies = [];
    this.boss = this.createInitialBoss(1);
    this.xpPearls = [];
    this.particles = [];
    this.enemyFragments = [];
    this.bloodClouds = [];
    this.iceBloodSmears = [];
    this.waterBloodTint = 0;
    this.floatingTexts = [];

    // Seed 4 initial healing coral orbs in the outer zones
    const orbSpots = [
      { x: worldWidth * 0.22, y: worldHeight * 0.26 },
      { x: worldWidth * 0.78, y: worldHeight * 0.26 },
      { x: worldWidth * 0.22, y: worldHeight * 0.76 },
      { x: worldWidth * 0.78, y: worldHeight * 0.76 },
    ];
    for (const spot of orbSpots) {
      this.freeRoam.healOrbs.push({
        id: this.nextEntityId++,
        x: spot.x + (Math.random() - 0.5) * 180,
        y: spot.y + (Math.random() - 0.5) * 140,
        radius: 16,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Spawn 12 roaming enemies across the ocean outside a safe radius
    for (let i = 0; i < 12; i++) {
      this.spawnFreeRoamEnemyPack(1);
    }

    this.showWaveBanner(getTranslations(this.options.language).freeRoamWelcomeBanner);
    this.emitHud();
  }

  private createEmptyFreeRoamState(): FreeRoamState {
    return {
      active: false,
      worldWidth: 2800,
      worldHeight: 2000,
      cameraX: 0,
      cameraY: 0,
      zone: 'center',
      eliteKills: 0,
      bossTimer: 60,
      bossCount: 0,
      exitPortalX: 1400,
      exitPortalY: 745,
      exitPortalRadius: 84,
      exitHoldProgress: 0,
      props: [],
      healOrbs: [],
    };
  }

  private generateFreeRoamProps(worldWidth: number, worldHeight: number): FreeRoamProp[] {
    const props: FreeRoamProp[] = [];
    const coralPalettes = [
      { color: '#fb7185', accent: '#fda4af' },
      { color: '#f97316', accent: '#fdba74' },
      { color: '#ec4899', accent: '#f9a8d4' },
      { color: '#14b8a6', accent: '#5eead4' },
      { color: '#eab308', accent: '#fde047' },
    ];

    for (let i = 0; i < 68; i++) {
      const x = 90 + ((i * 397 + 173) % (worldWidth - 180));
      const y = 90 + ((i * 541 + 211) % (worldHeight - 180));
      // Keep the very center plaza open for spawn clarity
      if (Math.hypot(x - worldWidth / 2, y - worldHeight / 2) < 170) continue;

      const zone = this.getFreeRoamZoneAt(x, y, worldWidth, worldHeight);
      const phase = ((i * 1.37) % (Math.PI * 2));
      if (zone === 'kelp') {
        props.push({
          x,
          y,
          radius: 26 + (i % 18),
          kind: i % 3 === 0 ? 'rock' : 'kelp',
          color: i % 3 === 0 ? '#1e3a5f' : '#10b981',
          accent: i % 3 === 0 ? '#38bdf8' : '#6ee7b7',
          phase,
        });
      } else if (zone === 'wreck') {
        props.push({
          x,
          y,
          radius: 28 + (i % 20),
          kind: i % 2 === 0 ? 'wreck' : 'rock',
          color: i % 2 === 0 ? '#78350f' : '#334155',
          accent: i % 2 === 0 ? '#d97706' : '#818cf8',
          phase,
        });
      } else if (zone === 'volcano') {
        props.push({
          x,
          y,
          radius: 24 + (i % 18),
          kind: i % 2 === 0 ? 'vent' : 'rock',
          color: '#3f3f46',
          accent: '#f97316',
          phase,
        });
      } else if (zone === 'abyss') {
        props.push({
          x,
          y,
          radius: 26 + (i % 20),
          kind: i % 3 === 0 ? 'coral' : 'rock',
          color: i % 3 === 0 ? '#9333ea' : '#1e1b4b',
          accent: i % 3 === 0 ? '#d8b4fe' : '#a855f7',
          phase,
        });
      } else {
        const pal = coralPalettes[i % coralPalettes.length];
        props.push({
          x,
          y,
          radius: 22 + (i % 16),
          kind: i % 4 === 0 ? 'rock' : 'coral',
          color: i % 4 === 0 ? '#0f4c75' : pal.color,
          accent: i % 4 === 0 ? '#7dd3fc' : pal.accent,
          phase,
        });
      }
    }
    return props;
  }

  private getFreeRoamZoneAt(
    x: number,
    y: number,
    worldWidth: number,
    worldHeight: number
  ): FreeRoamZone {
    const cx = worldWidth / 2;
    const cy = worldHeight / 2;
    if (Math.hypot(x - cx, y - cy) < 430) return 'center';
    if (x < cx && y < cy) return 'kelp';
    if (x >= cx && y < cy) return 'wreck';
    if (x < cx && y >= cy) return 'volcano';
    return 'abyss';
  }

  /** Accepts normalized [0..1] viewport coordinates and maps cleanly into zoomed-out logical arena */
  public setPointerNormalized(normX: number, normY: number): void {
    this.pointerNormX = Math.max(0, Math.min(1, normX));
    this.pointerNormY = Math.max(0, Math.min(1, normY));
    this.pointerInside = true;

    if (this.freeRoam.active) {
      this.freeRoamLastPointerAimTime = this.time;
      const worldX = this.freeRoam.cameraX + this.pointerNormX * this.metrics.width;
      const worldY = this.freeRoam.cameraY + this.pointerNormY * this.metrics.height;
      this.player.aimX = Math.max(24, Math.min(this.freeRoam.worldWidth - 24, worldX));
      this.player.aimY = Math.max(24, Math.min(this.freeRoam.worldHeight - 24, worldY));
      this.player.targetX = this.player.aimX;
      this.player.targetY = this.player.aimY;
      return;
    }

    const arenaX = normX * this.metrics.width;
    const arenaY = normY * this.metrics.height;
    this.player.aimX = Math.max(
      this.metrics.corridorLeft + 12,
      Math.min(this.metrics.corridorRight - 12, arenaX)
    );
    this.player.aimY = Math.max(
      20,
      Math.min(this.metrics.fortressWallY - 24, arenaY)
    );
    this.player.targetX = Math.max(
      this.metrics.corridorLeft + 38,
      Math.min(this.metrics.corridorRight - 38, arenaX)
    );
    this.player.targetY = Math.max(
      148,
      Math.min(this.metrics.height - 64, arenaY)
    );
  }

  public setPointerDown(down: boolean): void {
    this.pointerDown = down;
  }

  public setPointerLeave(): void {
    this.pointerInside = false;
    this.pointerDown = false;
  }

  public setKeyState(key: string, pressed: boolean): void {
    const k = key.toLowerCase();
    if (pressed) {
      this.keysPressed.add(k);
    } else {
      this.keysPressed.delete(k);
    }
  }

  public setChaseTurboHeld(held: boolean): void {
    if (!this.chase.active && !this.freeRoam.active) {
      this.chase.turboManualHeld = false;
      return;
    }
    this.chase.turboManualHeld = held;
  }

  public setFreeRoamMoveInput(dx: number, dy: number): void {
    const len = Math.hypot(dx, dy);
    if (len > 1) {
      this.freeRoamMoveX = dx / len;
      this.freeRoamMoveY = dy / len;
    } else {
      this.freeRoamMoveX = dx;
      this.freeRoamMoveY = dy;
    }
  }

  public setFreeRoamFireHeld(held: boolean): void {
    this.freeRoamFireHeld = held;
  }

  private applyPowerUpgrade(power: PowerId): void {
    this.powers[power] += 1;
    const t = getTranslations(this.options.language);

    if (power === 'repair') {
      const bonusMax = 15;
      this.fortressMaxHp += bonusMax;
      const healAmount = Math.round(this.fortressMaxHp * 0.35);
      const before = this.fortressHp;
      this.fortressHp = Math.min(this.fortressMaxHp, this.fortressHp + healAmount);
      const actualHeal = Math.max(bonusMax, this.fortressHp - before);
      this.fortressHealFlash = 1;
      soundEngine.playRepair();
      this.spawnHealParticles();
      this.addFloatingText(
        this.metrics.width / 2,
        this.metrics.fortressWallY - 36,
        `+${actualHeal} HP`,
        '#6ee7b7',
        1.28
      );
    } else if (power === 'shell') {
      this.shellMaxCooldown = Math.max(2.9, 6.2 - (this.powers.shell - 1) * 0.6);
      this.shellCooldown = this.shellMaxCooldown;
      this.launchSpinningShells();
      this.addFloatingText(
        this.player.x,
        this.player.y - 44,
        `${t.spinningShell} ${t.level} ${this.powers.shell}`,
        '#fdba74',
        1.15
      );
    } else if (power === 'whirlpool') {
      this.whirlpoolMaxCooldown = Math.max(
        4.6,
        8.8 - (this.powers.whirlpool - 1) * 0.75
      );
      this.whirlpoolCooldown = this.whirlpoolMaxCooldown;
      this.spawnWhirlpool();
      this.addFloatingText(
        this.player.x,
        this.player.y - 44,
        `${t.whirlpool} ${t.level} ${this.powers.whirlpool}`,
        '#5eead4',
        1.15
      );
    }
  }

  private rollRandomUpgradeChoice():
    | 'rapid'
    | 'shell'
    | 'whirlpool'
    | 'multistream'
    | 'repair' {
    const hpRatio = this.fortressHp / Math.max(1, this.fortressMaxHp);
    const candidates: {
      id: 'rapid' | 'shell' | 'whirlpool' | 'multistream' | 'repair';
      weight: number;
    }[] = [
      { id: 'shell', weight: this.powers.shell === 0 ? 2.8 : 2.0 },
      { id: 'whirlpool', weight: this.powers.whirlpool === 0 ? 2.8 : 2.0 },
      { id: 'rapid', weight: 2.1 },
      { id: 'multistream', weight: this.bonusStreams < 2 ? 2.0 : 0 },
      { id: 'repair', weight: hpRatio < 0.7 ? 3.2 : hpRatio < 0.95 ? 1.8 : 0.9 },
    ];

    // Reduce repeat probability so each random draw feels fresh
    const filtered = candidates
      .filter((c) => c.weight > 0)
      .map((c) => ({
        ...c,
        weight: c.id === this.lastRolledUpgrade ? c.weight * 0.25 : c.weight,
      }));

    const total = filtered.reduce((acc, item) => acc + item.weight, 0);
    let roll = Math.random() * total;
    for (const item of filtered) {
      roll -= item.weight;
      if (roll <= 0) {
        return item.id;
      }
    }
    return filtered[0]?.id ?? 'rapid';
  }

  private checkScoreMilestones(): void {
    // Random mid-battle upgrades have been replaced by persistent Fish Profile leveling & Skill Points.
    void this.lastRolledUpgrade;
    void this.applyPowerUpgrade;
    void this.rollRandomUpgradeChoice;
  }

  private registerKillForMultikill(): void {
    this.multiKillCount += 1;
    this.maxMultikill = Math.max(this.maxMultikill, this.multiKillCount);
    this.multiKillTimer = 3.1;

    // Iconic League of Legends "FIRST BLOOD!" on the very first kill of the match
    if (!this.firstBloodTriggered) {
      this.firstBloodTriggered = true;
      this.multikillNotice = {
        id: this.nextEntityId++,
        label: 'FIRST BLOOD!',
        count: 1,
        tier: 2,
      };
      this.multikillNoticeTimer = 2.2;
      soundEngine.playFirstBlood();
      this.addShake(4.5);
      this.emitHud();
      return;
    }

    let label: string | null = null;
    let tier = 0;

    if (this.multiKillCount === 2) {
      label = 'DOUBLE KILL!';
      tier = 1;
    } else if (this.multiKillCount === 3) {
      label = 'TRIPLE KILL!';
      tier = 2;
    } else if (this.multiKillCount === 4) {
      label = 'MULTI KILL!';
      tier = 3;
    } else if (this.multiKillCount === 5) {
      label = 'ULTRA KILL!';
      tier = 4;
    } else if (this.multiKillCount === 6) {
      label = 'MONSTER KILL!';
      tier = 5;
    } else if (this.multiKillCount === 8) {
      label = 'KILLING SPREE!';
      tier = 5;
    } else if (this.multiKillCount === 10) {
      label = 'DOMINATING!';
      tier = 6;
    } else if (this.multiKillCount === 12) {
      label = 'RAMPAGE!';
      tier = 6;
    } else if (this.multiKillCount === 14) {
      label = 'UNSTOPPABLE!';
      tier = 7;
    } else if (this.multiKillCount === 16) {
      label = 'WICKED SICK!';
      tier = 7;
    } else if (this.multiKillCount === 18) {
      label = 'GODLIKE!';
      tier = 8;
    } else if (this.multiKillCount >= 20 && (this.multiKillCount - 20) % 3 === 0) {
      const topPool = ['HOLY SHIT!', 'GODLIKE!', 'UNSTOPPABLE!'];
      const candidates = [0, 1, 2].filter((idx) => idx !== this.lastTopMultikillIndex);
      const pickedIdx =
        candidates[Math.floor(Math.random() * candidates.length)] ?? 0;
      this.lastTopMultikillIndex = pickedIdx;
      label = topPool[pickedIdx];
      tier = 8;
    }

    if (label) {
      // Never stack or overlap announcer voice clips if one is still playing
      if (soundEngine.isAnnouncerPlaying()) {
        return;
      }
      this.multikillNotice = {
        id: this.nextEntityId++,
        label,
        count: this.multiKillCount,
        tier,
      };
      this.multikillNoticeTimer = 2.2;
      soundEngine.playMultikill(tier, label.replace('!', ''));
      this.addShake(Math.min(9.5, 2.8 + tier * 0.9));
      this.emitHud();
    }
  }

  private showWaveBanner(text: string): void {
    this.waveBanner = text;
    this.waveBannerTimer = 2.9;
  }

  private update(dt: number): void {
    this.time += dt;

    for (const b of this.ambientBubbles) {
      b.y -= b.speed * dt;
      if (b.y < -12) {
        b.y = this.metrics.height + 12;
        b.x = Math.random() * this.metrics.width;
      }
    }

    if (this.phase === 'TITLE') {
      this.player.swimPhase += dt * 7;
      const swayRange = Math.min(
        220,
        (this.metrics.corridorRight - this.metrics.corridorLeft) * 0.28
      );
      this.player.x = this.metrics.width / 2 + Math.sin(this.time * 1.1) * swayRange;
      this.player.y = this.metrics.playerY;
      this.player.angle = -Math.PI / 2 + Math.cos(this.time * 1.1) * 0.16;

      // Gently animate scenic reef fish & jellyfish behind the translucent Start Menu
      for (const e of this.enemies) {
        e.y += e.baseSpeed * 0.28 * dt;
        e.x += Math.sin(this.time * 1.8 + e.phase) * 32 * dt;
        e.x = Math.max(
          this.metrics.corridorLeft + e.radius + 12,
          Math.min(this.metrics.corridorRight - e.radius - 12, e.x)
        );
        if (e.y > this.metrics.fortressWallY - 120) {
          e.y = -40;
          e.x =
            this.metrics.corridorLeft +
            60 +
            Math.random() * (this.metrics.corridorRight - this.metrics.corridorLeft - 120);
        }
      }

      if (Math.random() < dt * 8 * this.getParticleMultiplier()) {
        this.pushParticle({
          x: this.player.x + (Math.random() - 0.5) * 14,
          y: this.player.y + 22,
          vx: (Math.random() - 0.5) * 24,
          vy: 18 + Math.random() * 24,
          size: 2.2 + Math.random() * 2.4,
          color: '#a5f3fc',
          alpha: 0.6,
          life: 0.65,
          maxLife: 0.65,
          kind: 'bubble',
          drag: 0.96,
        });
      }
      this.updateParticles(dt);
      return;
    }

    if (this.phase === 'INTRO') {
      this.updateIntroCutscene(dt);
      return;
    }

    if (this.phase === 'CHEST') {
      this.updateChestCutscene(dt);
      return;
    }

    if (this.phase !== 'PLAYING') {
      return;
    }

    this.elapsedSeconds += dt;
    this.fortressHitFlash = Math.max(0, this.fortressHitFlash - dt * 2.8);
    this.fortressHealFlash = Math.max(0, this.fortressHealFlash - dt * 1.5);
    this.screenShake = Math.max(0, this.screenShake - dt * 28);

    if (this.waveBannerTimer > 0) {
      this.waveBannerTimer -= dt;
      if (this.waveBannerTimer <= 0) this.waveBanner = null;
    }

    if (this.upgradeNoticeTimer > 0) {
      this.upgradeNoticeTimer -= dt;
      if (this.upgradeNoticeTimer <= 0) this.upgradeNotice = null;
    }

    if (this.multiKillTimer > 0) {
      this.multiKillTimer -= dt;
      if (this.multiKillTimer <= 0) {
        this.multiKillCount = 0;
      }
    }

    if (this.multikillNoticeTimer > 0) {
      this.multikillNoticeTimer -= dt;
      if (this.multikillNoticeTimer <= 0) {
        this.multikillNotice = null;
      }
    }

    if (this.freeRoam.active) {
      this.updateFreeRoamMode(dt);
      this.hudEmitAccum += dt;
      if (this.hudEmitAccum >= 0.05) {
        this.hudEmitAccum = 0;
        this.emitHud();
      }
      return;
    }

    if (this.chase.active && !isHybridFinalStage(this.stage)) {
      this.updateChaseMode(dt);
      this.hudEmitAccum += dt;
      if (this.hudEmitAccum >= 0.05) {
        this.hudEmitAccum = 0;
        this.emitHud();
      }
      return;
    }

    this.updatePlayer(dt);
    this.updateCompanionDrones(dt);
    this.updateBattleAllies(dt);
    if (isHybridFinalStage(this.stage)) {
      this.updateHybridFinalDirector(dt);
    } else {
      this.updateWaveDirector(dt);
    }
    this.updatePowers(dt);
    this.updateProjectiles(dt);
    this.updateShells(dt);
    this.updateWhirlpools(dt);
    this.updateEnemies(dt);
    this.updateBoss(dt);
    this.updateXpPearls(dt);
    this.updateParticles(dt);
    this.updateFloatingTexts(dt);

    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.05) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  }

  /**
   * High-Speed Arcade Chase Engine (Stages 7, 8, 9):
   * 2D agile dodging, sonic dash & mine-smashing, curated obstacle gauntlets,
   * near-miss combo multipliers, turbo rings, shields, and pursuit finale!
   */
  private updateChaseMode(dt: number): void {
    const c = this.chase;
    const p = this.player;
    const t = getTranslations(this.options.language);
    const left = this.metrics.corridorLeft + 26;
    const right = this.metrics.corridorRight - 26;
    const span = right - left;

    c.hitFlash = Math.max(0, c.hitFlash - dt * 2.6);
    c.invulnTimer = Math.max(0, c.invulnTimer - dt);
    c.boostTimer = Math.max(0, c.boostTimer - dt);

    // Handle victory catch celebration -> transitions cleanly into Treasure Chest!
    if (c.caught) {
      c.turboActive = false;
      c.turboManualHeld = false;
      c.caughtTimer += dt;
      c.scrollOffset += c.baseSpeed * 0.4 * dt;
      p.swimPhase += dt * 16;
      const frac = Math.min(1, c.caughtTimer / 1.35);
      p.x += (c.kidnapperX - p.x) * Math.min(1, dt * 6);
      p.y += (c.kidnapperY + 56 - p.y) * Math.min(1, dt * 6);
      p.angle = -Math.PI / 2;

      if (Math.random() < dt * 20 * this.getParticleMultiplier()) {
        this.pushParticle({
          x: c.kidnapperX + (Math.random() - 0.5) * 90,
          y: c.kidnapperY + (Math.random() - 0.5) * 70,
          vx: (Math.random() - 0.5) * 160,
          vy: -60 - Math.random() * 120,
          size: 7.5,
          color: Math.random() > 0.45 ? '#fde047' : '#f472b6',
          alpha: 0.96,
          life: 0.85,
          maxLife: 0.85,
          kind: Math.random() > 0.45 ? 'star' : 'heart',
          drag: 0.96,
        });
      }

      this.updateParticles(dt);
      this.updateFloatingTexts(dt);

      if (frac >= 1) {
        this.boss.x = c.kidnapperX;
        this.boss.y = c.kidnapperY;
        this.boss.captiveKind = getStageCaptiveKind(this.stage);
        this.chase.active = false;
        this.startVictoryChestSequence();
      }
      return;
    }

    // Pure Turbo Control: Hold Space / Shift / LPM / Turbo button to burn Turbo fuel for speed & score!
    // NO invulnerability and NO smashing obstacles — pure agile dodging!
    const wantsTurbo =
      this.pointerDown ||
      this.keysPressed.has(' ') ||
      this.keysPressed.has('shift') ||
      c.turboManualHeld;
    const wasTurbo = c.turboActive;
    const hasRingTurbo = c.boostTimer > 0;
    const canBurnManual = wantsTurbo && c.turboEnergy > (wasTurbo ? 0.5 : 8);

    if (hasRingTurbo || canBurnManual) {
      c.turboActive = true;
      if (!hasRingTurbo) {
        // Permanent fireRate + 1-stage Super Boosts improve Turbo efficiency
        const boostDrainFactor = this.hasActiveBoost('poseidon_fury')
          ? 0.5
          : this.hasActiveBoost('twin_barrage')
          ? 0.68
          : 1;
        const drainRate =
          Math.max(24, 36 - this.permanentUpgrades.fireRate * 2) * boostDrainFactor;
        c.turboEnergy = Math.max(0, c.turboEnergy - drainRate * dt);
      }
      if (!wasTurbo) {
        soundEngine.playChaseDash();
        this.spawnRingParticle(p.x, p.y, 44, '#fde047');
      }
    } else {
      c.turboActive = false;
      const boostRechargeFactor =
        (this.hasActiveBoost('twin_barrage') ? 1.55 : 1) *
        (this.hasActiveBoost('poseidon_fury') ? 1.4 : 1);
      const rechargeRate =
        (16 + this.permanentUpgrades.fireRate * 1.5) * boostRechargeFactor;
      c.turboEnergy = Math.min(100, c.turboEnergy + rechargeRate * dt);
    }

    // Sector intensity scaling
    const pct = Math.min(1, c.distance / Math.max(1, c.targetDistance));
    const nextSector: 1 | 2 | 3 = pct >= 0.72 ? 3 : pct >= 0.35 ? 2 : 1;
    if (nextSector !== c.sector) {
      c.sector = nextSector;
      this.wave = nextSector;
      this.showWaveBanner(t.chaseSectorBanner(this.stage, nextSector));
      soundEngine.playRealtimeUpgrade();
      this.addShake(5.5);
    }

    const sectorMult = c.sector === 3 ? 1.34 : c.sector === 2 ? 1.17 : 1.0;
    const turboMult = hasRingTurbo ? 1.48 : c.turboActive ? 1.38 : 1.0;
    const slowDip = c.hitFlash > 0.2 ? 0.78 : 1.0;
    c.speed = c.baseSpeed * sectorMult * turboMult * slowDip;
    c.scrollOffset += c.speed * dt;
    c.distance = Math.min(c.targetDistance, c.distance + (c.speed / 10.6) * dt);

    // Steady arcade velocity score + combo & Turbo multiplier + Golden Bounty boost
    const comboMult = 1 + Math.min(2.5, c.combo * 0.14);
    const turboScoreMult = c.turboActive ? 1.65 : 1.0;
    this.score +=
      c.speed * 0.14 * comboMult * turboScoreMult * this.getScoreMultiplier() * dt;

    // Fleeing Kidnapper darts playfully near top of viewport, closing in as pct -> 1
    c.kidnapperX =
      this.metrics.width / 2 +
      Math.sin(this.time * (1.85 + c.sector * 0.35)) * Math.min(span * 0.34, 210);
    c.kidnapperY = 82 + Math.pow(pct, 2.2) * 95 + Math.sin(this.time * 4.5) * 9;

    // 2D Agile Player Steering (Keyboard WASD/Arrows + Smooth Mouse/Touch)
    p.swimPhase += dt * (14 + c.speed / 72);
    p.recoil = 0;
    p.muzzleFlash = 0;

    let kx = 0;
    let ky = 0;
    if (this.keysPressed.has('a') || this.keysPressed.has('arrowleft')) kx -= 1;
    if (this.keysPressed.has('d') || this.keysPressed.has('arrowright')) kx += 1;
    if (this.keysPressed.has('w') || this.keysPressed.has('arrowup')) ky -= 1;
    if (this.keysPressed.has('s') || this.keysPressed.has('arrowdown')) ky += 1;

    if (kx !== 0 || ky !== 0) {
      const kLen = Math.hypot(kx, ky);
      const steerSpeed = c.turboActive ? 820 : 720;
      p.targetX = Math.max(
        left + 12,
        Math.min(right - 12, p.targetX + (kx / kLen) * steerSpeed * dt)
      );
      p.targetY = Math.max(
        155,
        Math.min(this.metrics.height - 62, p.targetY + (ky / kLen) * steerSpeed * dt)
      );
    }

    const prevX = p.x;
    const followRate = Math.min(1, dt * (c.turboActive ? 18.5 : 15.5));
    p.x += (p.targetX - p.x) * followRate;
    p.y += (p.targetY - p.y) * followRate;
    p.x = Math.max(left + 10, Math.min(right - 10, p.x));
    p.y = Math.max(150, Math.min(this.metrics.height - 60, p.y));

    const vx = (p.x - prevX) / Math.max(0.001, dt);
    p.angle = -Math.PI / 2 + Math.max(-0.56, Math.min(0.56, vx * 0.00115));

    // Spawn sleek Turbo speed afterimages when Turbo is blazing
    if (c.turboActive && Math.random() < dt * 26) {
      c.afterimages.push({ x: p.x, y: p.y, angle: p.angle, alpha: 0.62 });
      if (c.afterimages.length > 8) c.afterimages.shift();
    }

    // Fade Turbo afterimages
    for (let i = c.afterimages.length - 1; i >= 0; i--) {
      c.afterimages[i].alpha -= dt * 4.2;
      c.afterimages[i].y += c.speed * 0.55 * dt;
      if (c.afterimages[i].alpha <= 0) c.afterimages.splice(i, 1);
    }

    // High-speed wake bubbles & Turbo sparks behind fish
    if (Math.random() < dt * (20 + c.speed * 0.035) * this.getParticleMultiplier()) {
      this.pushParticle({
        x: p.x + (Math.random() - 0.5) * 16,
        y: p.y + 22,
        vx: (Math.random() - 0.5) * 45,
        vy: c.speed * 0.6 + Math.random() * 100,
        size: c.turboActive ? 3.2 + Math.random() * 3.0 : 2.2 + Math.random() * 2.8,
        color: c.turboActive
          ? Math.random() > 0.4
            ? '#fde047'
            : '#fb923c'
          : '#a5f3fc',
        alpha: 0.8,
        life: 0.42,
        maxLife: 0.42,
        kind: c.turboActive ? 'streak' : 'bubble',
        drag: 0.96,
      });
    }

    // Spawn curated obstacle patterns
    c.spawnTimer -= dt;
    if (c.spawnTimer <= 0 && pct < 0.96) {
      this.spawnChasePattern();
      const stageTight = this.stage === 9 ? 0.78 : this.stage === 8 ? 0.88 : 1.0;
      const sectorTight = c.sector === 3 ? 0.76 : c.sector === 2 ? 0.88 : 1.0;
      c.spawnTimer = (1.16 + Math.random() * 0.32) * stageTight * sectorTight;
    }

    // Spawn bonus Turbo Rings / Bubble Shields
    c.ringTimer -= dt;
    if (c.ringTimer <= 0 && pct < 0.95) {
      const wantShield = !c.hasShield && (c.hearts < c.maxHearts || Math.random() < 0.22);
      const rx = left + 54 + Math.random() * Math.max(40, span - 108);
      c.pickups.push({
        id: this.nextEntityId++,
        kind: wantShield && Math.random() < 0.34 ? 'shield_bubble' : 'turbo_ring',
        x: rx,
        y: -48,
        radius: 26,
        vy: c.speed * 0.94,
        phase: Math.random() * Math.PI * 2,
        collected: false,
      });
      c.ringTimer = 2.0 + Math.random() * 1.05;
    }

    // Update Pickups
    const playerHitR = 16;
    for (let i = c.pickups.length - 1; i >= 0; i--) {
      const pk = c.pickups[i];
      pk.phase += dt * 5;
      pk.y += c.speed * 0.92 * dt;
      if (pk.y > this.metrics.height + 60) {
        c.pickups.splice(i, 1);
        continue;
      }
      const d = Math.hypot(pk.x - p.x, pk.y - p.y);
      if (d <= pk.radius + playerHitR + 10) {
        if (pk.kind === 'turbo_ring') {
          c.ringsCollected += 1;
          c.combo += 1;
          c.boostTimer = Math.max(c.boostTimer, 1.55);
          c.turboEnergy = Math.min(100, c.turboEnergy + 45);
          const pts = Math.round(250 * comboMult);
          this.score += pts;
          this.gainXp(12);
          soundEngine.playChaseRing();
          this.spawnRingParticle(pk.x, pk.y, 64, '#fde047');
          this.spawnStarBurst(pk.x, pk.y, '#fde047', 12);
          this.addFloatingText(pk.x, pk.y - 18, `${t.chaseTurboBoost} +${pts}`, '#fde047', 1.15);
        } else {
          c.hasShield = true;
          this.score += 180;
          soundEngine.playRepair();
          this.spawnRingParticle(p.x, p.y, 56, '#38bdf8');
          this.addFloatingText(p.x, p.y - 26, t.chaseShieldUp, '#67e8f9', 1.2);
        }
        c.pickups.splice(i, 1);
      }
    }

    // Update Obstacles & Check Collisions / Near-Miss (Pure Agile Dodging — no dash smashing!)
    for (let i = c.obstacles.length - 1; i >= 0; i--) {
      const ob = c.obstacles[i];
      ob.phase += dt * 4.2;

      if (ob.kind === 'geyser_jet') {
        if (ob.warnTimer > 0) {
          ob.warnTimer -= dt;
          ob.y += c.speed * 0.25 * dt;
        } else {
          ob.activeTimer -= dt;
          ob.y += c.speed * 0.62 * dt;
          if (ob.activeTimer <= 0) {
            c.obstacles.splice(i, 1);
            continue;
          }
        }
      } else {
        ob.y += (ob.vy > 0 ? ob.vy : c.speed) * dt;
        if (ob.kind === 'sea_mine') {
          ob.x += Math.sin(ob.phase * 0.9) * ob.speed * dt;
          ob.x = Math.max(left + ob.radius, Math.min(right - ob.radius, ob.x));
        } else if (ob.kind === 'sweeping_beam') {
          ob.x += ob.vx * dt;
          if (ob.x - ob.width / 2 < left - 6) {
            ob.x = left - 6 + ob.width / 2;
            ob.vx = Math.abs(ob.vx);
          } else if (ob.x + ob.width / 2 > right + 6) {
            ob.x = right + 6 - ob.width / 2;
            ob.vx = -Math.abs(ob.vx);
          }
        } else if (ob.kind === 'boulder') {
          ob.x += ob.vx * dt;
        } else if (ob.kind === 'coral_gate' && ob.gapX !== undefined && ob.speed !== 0) {
          ob.gapX += Math.sin(ob.phase * 0.65) * ob.speed * dt;
          const halfGap = (ob.gapWidth ?? 160) * 0.5;
          ob.gapX = Math.max(left + halfGap + 18, Math.min(right - halfGap - 18, ob.gapX));
        }
      }

      if (ob.y > this.metrics.height + 140) {
        c.obstacles.splice(i, 1);
        continue;
      }

      // Whirlpool pulls the player sideways toward its center!
      if (ob.kind === 'whirlpool_hazard') {
        const wdx = ob.x - p.x;
        const wdy = ob.y - p.y;
        const wd = Math.hypot(wdx, wdy);
        if (wd > 6 && wd < ob.radius * 2.15) {
          const pull = (1 - wd / (ob.radius * 2.15)) * 270;
          p.x += (wdx / wd) * pull * dt;
          p.targetX += (wdx / wd) * pull * 0.45 * dt;
        }
      }

      // Compute exact hit & near-miss distance for each obstacle geometry
      const { hit, nearDist } = this.testChaseObstacleHit(ob, p.x, p.y, playerHitR);

      if (hit) {
        // Every obstacle hurts on impact (unless post-hit recovery invulnTimer is active)
        if (c.invulnTimer <= 0) {
          this.applyChaseHit(ob);
          if (ob.kind === 'sea_mine' || ob.kind === 'boulder') {
            c.obstacles.splice(i, 1);
          }
          if (this.phase === 'GAME_OVER') return;
        }
      } else if (
        !ob.nearMissed &&
        nearDist > 0 &&
        nearDist <= 34 &&
        ob.y >= p.y - 14
      ) {
        // Exciting Near-Miss dodge bonus! Refills Turbo fuel & stacks combo!
        ob.nearMissed = true;
        c.nearMissCount += 1;
        c.combo += 1;
        c.turboEnergy = Math.min(100, c.turboEnergy + 18);
        this.maxMultikill = Math.max(this.maxMultikill, c.combo);
        const nmPts = Math.round(140 * comboMult * turboScoreMult);
        this.score += nmPts;
        soundEngine.playChaseNearMiss();
        this.spawnRingParticle(p.x, p.y, 34, '#67e8f9');
        this.addFloatingText(
          p.x,
          p.y - 26,
          `${t.chaseNearMiss} +${nmPts}`,
          '#67e8f9',
          1.12
        );
      }
    }

    this.updateParticles(dt);
    this.updateFloatingTexts(dt);

    // Check Catch Victory!
    if (c.distance >= c.targetDistance) {
      c.caught = true;
      c.caughtTimer = 0;
      c.obstacles = [];
      c.pickups = [];
      this.score += 1200 + c.hearts * 350;
      this.gainXp(80);
      this.wave = 3;
      this.flawlessWavesInRun += c.hearts === c.maxHearts ? 1 : 0;
      soundEngine.playVictory();
      this.addShake(12);
      this.showWaveBanner(t.chaseCaughtBanner);
      this.spawnRingParticle(c.kidnapperX, c.kidnapperY, 120, '#fde047');
      this.spawnStarBurst(c.kidnapperX, c.kidnapperY, '#f472b6', 26);
      this.emitHud();
    }
  }

  /**
   * Stage 10 Chapter Finale — Hybrid High-Speed Chase + Full Combat:
   * Scrolling storm trench with mines/boulders/turbo rings, massive swarms of enemies,
   * 3 Shark Mid-Bosses in the middle, and the Final Kraken Boss at the end!
   */
  private updateHybridFinalDirector(dt: number): void {
    const c = this.chase;
    const p = this.player;
    const t = getTranslations(this.options.language);
    const left = this.metrics.corridorLeft + 26;
    const right = this.metrics.corridorRight - 26;
    const span = Math.max(200, right - left);

    c.hitFlash = Math.max(0, c.hitFlash - dt * 2.6);
    c.invulnTimer = Math.max(0, c.invulnTimer - dt);
    c.boostTimer = Math.max(0, c.boostTimer - dt);

    // Hold Shift or Turbo button for high-speed burst (without interfering with mouse shooting!)
    const wantsTurbo = this.keysPressed.has('shift') || c.turboManualHeld;
    const wasTurbo = c.turboActive;
    const hasRingTurbo = c.boostTimer > 0;
    const canBurnManual = wantsTurbo && c.turboEnergy > (wasTurbo ? 0.5 : 8);

    if (hasRingTurbo || canBurnManual) {
      c.turboActive = true;
      if (!hasRingTurbo) {
        const drainRate = Math.max(22, 34 - this.permanentUpgrades.fireRate * 2);
        c.turboEnergy = Math.max(0, c.turboEnergy - drainRate * dt);
      }
      if (!wasTurbo) {
        soundEngine.playChaseDash();
        this.spawnRingParticle(p.x, p.y, 44, '#67e8f9');
      }
    } else {
      c.turboActive = false;
      const rechargeRate = 18 + this.permanentUpgrades.fireRate * 1.5;
      c.turboEnergy = Math.min(100, c.turboEnergy + rechargeRate * dt);
    }

    // Distance progression pauses while fighting the 3 Shark Mid-Bosses (~60%) or Final Kraken (~95%)
    const turboMult = hasRingTurbo ? 1.44 : c.turboActive ? 1.32 : 1.0;
    c.speed = c.baseSpeed * turboMult;
    c.scrollOffset += c.speed * dt;

    const waitingOnSharks =
      this.hybridSharksSpawned && this.hybridSharksDefeated < 3;
    const waitingOnKraken = this.boss.active && !this.boss.defeated;
    const rawPct = c.distance / Math.max(1, c.targetDistance);
    const maxAllowedPct = waitingOnSharks
      ? 0.62
      : waitingOnKraken
      ? 0.96
      : 1.0;
    if (rawPct < maxAllowedPct) {
      c.distance = Math.min(
        c.targetDistance * maxAllowedPct,
        c.distance + (c.speed / 12.2) * dt
      );
    }
    const pct = Math.min(1, c.distance / Math.max(1, c.targetDistance));

    // Steady pursuit score
    this.score += c.speed * 0.07 * (c.turboActive ? 1.45 : 1) * this.getScoreMultiplier() * dt;

    // Turbo afterimages & storm wake
    if (c.turboActive && Math.random() < dt * 22) {
      c.afterimages.push({ x: p.x, y: p.y, angle: p.angle, alpha: 0.55 });
      if (c.afterimages.length > 7) c.afterimages.shift();
    }
    for (let i = c.afterimages.length - 1; i >= 0; i--) {
      c.afterimages[i].alpha -= dt * 4.2;
      c.afterimages[i].y += c.speed * 0.5 * dt;
      if (c.afterimages[i].alpha <= 0) c.afterimages.splice(i, 1);
    }

    // Phase progression & Wave banners
    if (pct >= 0.18 && this.wave === 1 && !this.hybridSharksSpawned) {
      this.wave = 2;
      this.showWaveBanner(t.stages[10].waveTitles[1]);
    }

    // MID-STAGE EVENT: 3 Shark Bosses ambush in the middle (~38% progress)!
    if (!this.hybridSharksSpawned && pct >= 0.38) {
      this.hybridSharksSpawned = true;
      this.wave = 3;
      this.showWaveBanner(t.sharksIncomingBanner);
      soundEngine.playBossArrival();
      this.addShake(11);
      this.spawnHybridSharkMidBosses();
      this.emitHud();
    }

    // FINALE EVENT: Final Kraken arrives at ~82% after all 3 Sharks are defeated!
    if (
      !this.hybridKrakenSpawned &&
      this.hybridSharksDefeated >= 3 &&
      pct >= 0.82
    ) {
      this.hybridKrakenSpawned = true;
      this.wave = 5;
      this.boss.active = true;
      this.boss.radius = 86;
      this.boss.x = this.metrics.width / 2;
      this.addShake(13);
      soundEngine.playBossArrival();
      this.showWaveBanner(t.stages[10].bossApproaches);
      this.emitHud();
    }

    // MASSIVE ENEMY SWARM DIRECTOR — relentless waves across the entire trench!
    this.hybridSwarmTimer -= dt;
    if (this.hybridSwarmTimer <= 0 && !this.boss.defeated) {
      const heavyBossActive = waitingOnSharks || waitingOnKraken;
      const pool: EnemyKind[] =
        pct < 0.35
          ? ['dartfish', 'barracuda', 'jellyfish', 'stingray', 'seagull']
          : pct < 0.72
          ? ['barracuda', 'stingray', 'seagull', 'angler', 'crab', 'puffer']
          : ['barracuda', 'angler', 'crab', 'seagull', 'puffer', 'stingray'];
      const kindA = pool[Math.floor(Math.random() * pool.length)];
      const kindB = pool[Math.floor(Math.random() * pool.length)];

      if (heavyBossActive) {
        this.spawnEnemyGroup(kindA, 4 + Math.floor(Math.random() * 3));
        this.hybridSwarmTimer = 2.45 + Math.random() * 0.55;
      } else {
        this.spawnEnemyGroup(kindA, 5 + Math.floor(Math.random() * 4));
        if (Math.random() < 0.65) {
          this.spawnEnemyGroup(kindB, 3 + Math.floor(Math.random() * 3));
        }
        this.hybridSwarmTimer = 1.32 + Math.random() * 0.4;
      }
    }

    // Scrolling Chase Hazards (Mines, Boulders, Vortexes) — spaced cleanly so combat stays fun!
    c.spawnTimer -= dt;
    if (c.spawnTimer <= 0 && !this.boss.defeated) {
      this.spawnHybridChaseHazard();
      c.spawnTimer = waitingOnSharks || waitingOnKraken ? 2.8 : 1.95;
    }

    // Turbo Rings & Shield Bubbles
    c.ringTimer -= dt;
    if (c.ringTimer <= 0 && !this.boss.defeated) {
      const rx = left + 56 + Math.random() * Math.max(40, span - 112);
      c.pickups.push({
        id: this.nextEntityId++,
        kind: Math.random() < 0.28 ? 'shield_bubble' : 'turbo_ring',
        x: rx,
        y: -44,
        radius: 25,
        vy: c.speed * 0.9,
        phase: Math.random() * Math.PI * 2,
        collected: false,
      });
      c.ringTimer = 3.2 + Math.random() * 1.4;
    }

    // Update Pickups
    const playerHitR = 17;
    for (let i = c.pickups.length - 1; i >= 0; i--) {
      const pk = c.pickups[i];
      pk.phase += dt * 5;
      pk.y += c.speed * 0.88 * dt;
      if (pk.y > this.metrics.height + 60) {
        c.pickups.splice(i, 1);
        continue;
      }
      if (Math.hypot(pk.x - p.x, pk.y - p.y) <= pk.radius + playerHitR + 10) {
        if (pk.kind === 'turbo_ring') {
          c.ringsCollected += 1;
          c.boostTimer = Math.max(c.boostTimer, 1.45);
          c.turboEnergy = Math.min(100, c.turboEnergy + 45);
          this.score += Math.round(220 * this.getScoreMultiplier());
          this.gainXp(10);
          soundEngine.playChaseRing();
          this.spawnRingParticle(pk.x, pk.y, 58, '#fde047');
          this.addFloatingText(pk.x, pk.y - 18, t.chaseTurboBoost, '#fde047', 1.1);
        } else {
          const heal = Math.min(this.fortressMaxHp - this.fortressHp, 20);
          this.fortressHp = Math.min(this.fortressMaxHp, this.fortressHp + 20);
          this.fortressHealFlash = 0.8;
          soundEngine.playRepair();
          this.spawnRingParticle(p.x, p.y, 52, '#34d399');
          this.addFloatingText(
            p.x,
            p.y - 24,
            heal > 0 ? `+${Math.round(heal)} HP` : t.chaseShieldUp,
            '#6ee7b7',
            1.15
          );
        }
        c.pickups.splice(i, 1);
      }
    }

    // Update Chase Obstacles
    for (let i = c.obstacles.length - 1; i >= 0; i--) {
      const ob = c.obstacles[i];
      ob.phase += dt * 4;
      ob.y += (ob.vy > 0 ? ob.vy : c.speed) * dt;
      if (ob.kind === 'sea_mine') {
        ob.x += Math.sin(ob.phase * 0.9) * ob.speed * dt;
        ob.x = Math.max(left + ob.radius, Math.min(right - ob.radius, ob.x));
      } else if (ob.kind === 'boulder') {
        ob.x += ob.vx * dt;
      }
      if (ob.y > this.metrics.height + 120) {
        c.obstacles.splice(i, 1);
        continue;
      }
      const { hit } = this.testChaseObstacleHit(ob, p.x, p.y, playerHitR);
      if (hit && c.invulnTimer <= 0) {
        c.invulnTimer = 0.9;
        c.hitFlash = 1;
        this.damageFortress(16, p.x);
        this.spawnSplash(ob.x, ob.y, '#fb7185', 14);
        c.obstacles.splice(i, 1);
        if (this.phase === 'GAME_OVER') return;
      }
    }
  }

  private spawnHybridChaseHazard(): void {
    const c = this.chase;
    const left = this.metrics.corridorLeft + 44;
    const right = this.metrics.corridorRight - 44;
    const span = Math.max(160, right - left);
    const roll = Math.random();

    if (roll < 0.55) {
      // 2 spiky sea mines drifting sideways
      const count = 2;
      for (let i = 0; i < count; i++) {
        const mx = left + ((i + 0.5) / count) * span + (Math.random() - 0.5) * 65;
        c.obstacles.push({
          id: this.nextEntityId++,
          kind: 'sea_mine',
          x: Math.max(left, Math.min(right, mx)),
          y: -45 - i * 85,
          width: 44,
          height: 44,
          radius: 22,
          vx: 0,
          vy: 0,
          phase: i * 1.4,
          speed: 52,
          warnTimer: 0,
          activeTimer: 0,
          nearMissed: false,
        });
      }
    } else {
      // Fast tumbling volcanic boulder
      const bx = left + Math.random() * span;
      c.obstacles.push({
        id: this.nextEntityId++,
        kind: 'boulder',
        x: bx,
        y: -50,
        width: 50,
        height: 50,
        radius: 25,
        vx: (Math.random() - 0.5) * 55,
        vy: c.speed * 1.28,
        phase: Math.random() * Math.PI * 2,
        speed: 0,
        warnTimer: 0,
        activeTimer: 0,
        nearMissed: false,
      });
    }
  }

  private spawnHybridSharkMidBosses(): void {
    const left = this.metrics.corridorLeft + 76;
    const right = this.metrics.corridorRight - 76;
    const span = Math.max(180, right - left);
    const styles: { tint: string; accent: string; hp: number }[] = [
      { tint: '#334155', accent: '#38bdf8', hp: 1250 },
      { tint: '#991b1b', accent: '#f97316', hp: 1450 },
      { tint: '#1e3a8a', accent: '#22d3ee', hp: 1300 },
    ];

    for (let i = 0; i < 3; i++) {
      const sx = left + ((i + 0.5) / 3) * span;
      const sy = -70 - i * 65;
      const shark = this.createEnemy('shark_boss', sx, sy);
      shark.tint = styles[i].tint;
      shark.accent = styles[i].accent;
      shark.hp = styles[i].hp;
      shark.maxHp = styles[i].hp;
      shark.phase = i * 2.1;
      shark.chargeTimer = 2.4 + i * 1.3;
      shark.attackCooldown = 1.8 + i * 0.9;
      this.enemies.push(shark);
    }
  }

  private testChaseObstacleHit(
    ob: ChaseObstacle,
    px: number,
    py: number,
    playerR: number
  ): { hit: boolean; nearDist: number } {
    const left = this.metrics.corridorLeft;
    const right = this.metrics.corridorRight;

    if (ob.kind === 'coral_gate') {
      const halfH = ob.height * 0.5;
      const dy = Math.abs(py - ob.y);
      if (dy > halfH + playerR + 34) return { hit: false, nearDist: 999 };
      const gapX = ob.gapX ?? this.metrics.width / 2;
      const halfGap = (ob.gapWidth ?? 160) * 0.5;
      const inLeftWall = px - playerR < gapX - halfGap;
      const inRightWall = px + playerR > gapX + halfGap;
      if (dy <= halfH + playerR && (inLeftWall || inRightWall)) {
        return { hit: true, nearDist: 0 };
      }
      // Near miss if player threads tightly through the gate gap
      const gapClearance = Math.min(
        Math.abs((px - playerR) - (gapX - halfGap)),
        Math.abs((gapX + halfGap) - (px + playerR))
      );
      if (dy <= halfH + 14) {
        return { hit: false, nearDist: gapClearance };
      }
      return { hit: false, nearDist: 999 };
    }

    if (ob.kind === 'geyser_jet') {
      if (ob.warnTimer > 0) return { hit: false, nearDist: 999 };
      const jetX0 = ob.side === 'right' ? right - ob.width : left;
      const jetX1 = ob.side === 'right' ? right : left + ob.width;
      const cx = Math.max(jetX0, Math.min(jetX1, px));
      const cy = Math.max(ob.y - ob.height / 2, Math.min(ob.y + ob.height / 2, py));
      const dist = Math.hypot(px - cx, py - cy);
      return { hit: dist <= playerR, nearDist: Math.max(0, dist - playerR) };
    }

    if (ob.kind === 'sweeping_beam') {
      const cx = Math.max(ob.x - ob.width / 2, Math.min(ob.x + ob.width / 2, px));
      const cy = Math.max(ob.y - ob.height / 2, Math.min(ob.y + ob.height / 2, py));
      const dist = Math.hypot(px - cx, py - cy);
      return { hit: dist <= playerR, nearDist: Math.max(0, dist - playerR) };
    }

    // Circle obstacles: sea_mine, boulder, whirlpool_hazard
    const coreR = ob.kind === 'whirlpool_hazard' ? ob.radius * 0.55 : ob.radius;
    const dist = Math.hypot(px - ob.x, py - ob.y);
    return {
      hit: dist <= coreR + playerR,
      nearDist: Math.max(0, dist - (coreR + playerR)),
    };
  }

  private applyChaseHit(ob: ChaseObstacle): void {
    const c = this.chase;
    if (c.hasShield) {
      c.hasShield = false;
      c.invulnTimer = 1.15;
      soundEngine.playChaseHit(true);
      this.addShake(7);
      this.spawnRingParticle(this.player.x, this.player.y, 68, '#38bdf8');
      this.addFloatingText(
        this.player.x,
        this.player.y - 24,
        this.options.language === 'pl' ? 'TARCZA OSŁONIŁA!' : 'SHIELD BLOCK!',
        '#67e8f9',
        1.15
      );
      this.emitHud();
      return;
    }

    c.hearts = Math.max(0, c.hearts - 1);
    c.combo = 0;
    c.hitFlash = 1;
    c.invulnTimer = 1.4;
    this.addShake(12);
    soundEngine.playChaseHit(false);
    this.spawnRingParticle(ob.x || this.player.x, this.player.y, 58, '#f43f5e');
    this.spawnStarBurst(this.player.x, this.player.y, '#fb7185', 14);
    this.addFloatingText(
      this.player.x,
      this.player.y - 24,
      '-1 ❤',
      '#fb7185',
      1.35
    );

    if (c.hearts <= 0) {
      this.phase = 'GAME_OVER';
      soundEngine.playGameOver();
    }
    this.emitHud();
  }

  private spawnChasePattern(): void {
    const c = this.chase;
    const left = this.metrics.corridorLeft + 24;
    const right = this.metrics.corridorRight - 24;
    const span = Math.max(240, right - left);
    const stageIdx = this.stage - 7; // 0 (Stage 7), 1 (Stage 8), 2 (Stage 9)
    c.patternCount += 1;

    // Weight patterns by stage theme & sector intensity
    const pool =
      stageIdx === 0
        ? [0, 1, 2, 1, 5, 0, 4]
        : stageIdx === 1
        ? [0, 2, 3, 1, 5, 6, 4]
        : [3, 4, 0, 1, 6, 2, 5];
    const pattern = pool[(c.patternCount + Math.floor(Math.random() * 2)) % pool.length];

    if (pattern === 0) {
      // Coral / Wreck / Obsidian Slalom Gate with optional moving gap & Turbo Ring inside!
      const gapWidth = Math.max(138, 192 - stageIdx * 16 - (c.sector - 1) * 10);
      const gapX = left + gapWidth * 0.6 + Math.random() * Math.max(40, span - gapWidth * 1.2);
      c.obstacles.push({
        id: this.nextEntityId++,
        kind: 'coral_gate',
        x: this.metrics.width / 2,
        y: -44,
        width: span,
        height: 36,
        radius: 20,
        vx: 0,
        vy: 0,
        phase: Math.random() * Math.PI * 2,
        speed: c.sector >= 2 || stageIdx >= 1 ? 58 + stageIdx * 18 : 0,
        warnTimer: 0,
        activeTimer: 0,
        gapX,
        gapWidth,
        nearMissed: false,
      });
      if (Math.random() < 0.65) {
        c.pickups.push({
          id: this.nextEntityId++,
          kind: 'turbo_ring',
          x: gapX,
          y: -44,
          radius: 25,
          vy: c.speed,
          phase: 0,
          collected: false,
        });
      }
    } else if (pattern === 1) {
      // Spiky Sea Mine Cluster (weave or Dash-Smash for kills & points!)
      const count = 3 + stageIdx + (c.sector === 3 ? 1 : 0);
      const diagonal = Math.random() > 0.45;
      const startLeft = Math.random() > 0.5;
      for (let i = 0; i < count; i++) {
        const frac = (i + 0.5) / count;
        const mx = diagonal
          ? left + 40 + (startLeft ? frac : 1 - frac) * (span - 80)
          : left + 46 + Math.random() * (span - 92);
        const my = -40 - i * (diagonal ? 68 : 82);
        c.obstacles.push({
          id: this.nextEntityId++,
          kind: 'sea_mine',
          x: mx,
          y: my,
          width: 44,
          height: 44,
          radius: 23,
          vx: 0,
          vy: 0,
          phase: i * 1.1,
          speed: 45 + stageIdx * 22,
          warnTimer: 0,
          activeTimer: 0,
          nearMissed: false,
        });
      }
    } else if (pattern === 2) {
      // Swinging Wreck Beam / Anchor moving laterally across the corridor
      const beamW = Math.min(span * 0.44, 175 + stageIdx * 22);
      const dir = Math.random() > 0.5 ? 1 : -1;
      c.obstacles.push({
        id: this.nextEntityId++,
        kind: 'sweeping_beam',
        x: dir > 0 ? left + beamW / 2 : right - beamW / 2,
        y: -50,
        width: beamW,
        height: 30,
        radius: 18,
        vx: dir * (165 + stageIdx * 42 + c.sector * 25),
        vy: 0,
        phase: 0,
        speed: 0,
        warnTimer: 0,
        activeTimer: 0,
        nearMissed: false,
      });
    } else if (pattern === 3) {
      // Telegraphed Side Thermal / Electric Geyser Jet!
      const side: 'left' | 'right' = Math.random() > 0.5 ? 'left' : 'right';
      const jetY = 230 + Math.random() * Math.max(120, this.metrics.height - 420);
      c.obstacles.push({
        id: this.nextEntityId++,
        kind: 'geyser_jet',
        x: side === 'left' ? left : right,
        y: jetY,
        width: span * (0.56 + stageIdx * 0.04),
        height: 42,
        radius: 21,
        vx: 0,
        vy: 0,
        phase: 0,
        speed: 0,
        warnTimer: Math.max(0.55, 0.78 - stageIdx * 0.08),
        activeTimer: 1.05,
        side,
        nearMissed: false,
      });
    } else if (pattern === 4) {
      // Kidnapper Hurls Fast Tumbling Magma / Reef Boulders!
      const count = 2 + (c.sector >= 2 ? 1 : 0);
      for (let i = 0; i < count; i++) {
        const bx = Math.max(
          left + 44,
          Math.min(right - 44, c.kidnapperX + (i - (count - 1) / 2) * 125)
        );
        c.obstacles.push({
          id: this.nextEntityId++,
          kind: 'boulder',
          x: bx,
          y: c.kidnapperY + 26 - i * 42,
          width: 52,
          height: 52,
          radius: 26,
          vx: (Math.random() - 0.5) * 48,
          vy: c.speed * 1.32,
          phase: i * 0.9,
          speed: 0,
          warnTimer: 0,
          activeTimer: 0,
          nearMissed: false,
        });
      }
      this.addShake(3.2);
    } else if (pattern === 5) {
      // Abyssal Pulling Vortex + Flanking Sea Mine
      const vxPos = left + span * (0.28 + Math.random() * 0.44);
      c.obstacles.push({
        id: this.nextEntityId++,
        kind: 'whirlpool_hazard',
        x: vxPos,
        y: -74,
        width: 112,
        height: 112,
        radius: 56,
        vx: 0,
        vy: 0,
        phase: 0,
        speed: 0,
        warnTimer: 0,
        activeTimer: 0,
        nearMissed: false,
      });
      const mineX = vxPos > this.metrics.width / 2 ? left + 64 : right - 64;
      c.obstacles.push({
        id: this.nextEntityId++,
        kind: 'sea_mine',
        x: mineX,
        y: -140,
        width: 44,
        height: 44,
        radius: 23,
        vx: 0,
        vy: 0,
        phase: 0.7,
        speed: 35,
        warnTimer: 0,
        activeTimer: 0,
        nearMissed: false,
      });
    } else {
      // Rapid Double-Chicane Gates (Left then Right!)
      const gapW = Math.max(150, 200 - stageIdx * 14);
      const firstLeft = Math.random() > 0.5;
      const g1 = firstLeft ? left + gapW * 0.65 : right - gapW * 0.65;
      const g2 = firstLeft ? right - gapW * 0.65 : left + gapW * 0.65;
      c.obstacles.push(
        {
          id: this.nextEntityId++,
          kind: 'coral_gate',
          x: this.metrics.width / 2,
          y: -40,
          width: span,
          height: 34,
          radius: 18,
          vx: 0,
          vy: 0,
          phase: 0,
          speed: 0,
          warnTimer: 0,
          activeTimer: 0,
          gapX: g1,
          gapWidth: gapW,
          nearMissed: false,
        },
        {
          id: this.nextEntityId++,
          kind: 'coral_gate',
          x: this.metrics.width / 2,
          y: -255,
          width: span,
          height: 34,
          radius: 18,
          vx: 0,
          vy: 0,
          phase: 0,
          speed: 0,
          warnTimer: 0,
          activeTimer: 0,
          gapX: g2,
          gapWidth: gapW,
          nearMissed: false,
        }
      );
      c.pickups.push({
        id: this.nextEntityId++,
        kind: 'turbo_ring',
        x: (g1 + g2) * 0.5,
        y: -148,
        radius: 25,
        vy: c.speed,
        phase: 0,
        collected: false,
      });
    }
  }

  private pushParticle(p: Particle): void {
    const cap =
      this.options.particleQuality === 'high'
        ? 440
        : this.options.particleQuality === 'medium'
        ? 260
        : 120;
    if (this.particles.length >= cap) {
      this.particles.shift();
    }
    this.particles.push(p);
  }

  private updatePlayer(dt: number): void {
    const p = this.player;
    const isHybrid = isHybridFinalStage(this.stage);
    p.swimPhase += dt * (isHybrid ? 14 : 10);
    p.recoil = Math.max(0, p.recoil - dt * 7);
    p.muzzleFlash = Math.max(0, p.muzzleFlash - dt * 12);

    let keyX = 0;
    let keyY = 0;
    if (this.keysPressed.has('a') || this.keysPressed.has('arrowleft')) keyX -= 1;
    if (this.keysPressed.has('d') || this.keysPressed.has('arrowright')) keyX += 1;
    if (isHybrid) {
      if (this.keysPressed.has('w') || this.keysPressed.has('arrowup')) keyY -= 1;
      if (this.keysPressed.has('s') || this.keysPressed.has('arrowdown')) keyY += 1;
    }

    if (keyX !== 0 || keyY !== 0) {
      const speed = isHybrid && this.chase.turboActive ? 740 : 580;
      p.targetX = Math.max(
        this.metrics.corridorLeft + 38,
        Math.min(this.metrics.corridorRight - 38, p.targetX + keyX * speed * dt)
      );
      p.aimX = Math.max(
        this.metrics.corridorLeft + 18,
        Math.min(this.metrics.corridorRight - 18, p.aimX + keyX * speed * dt)
      );
      if (isHybrid && keyY !== 0) {
        p.targetY = Math.max(
          155,
          Math.min(this.metrics.height - 62, p.targetY + keyY * speed * dt)
        );
      }
    }

    const prevX = p.x;
    if (this.isWinterEventMode && !isHybrid) {
      // Comical slippery ice physics: fish lies flat on the ice, slides with inertia & flops wildly when moving!
      const dxTarget = p.targetX - p.x;
      const prevVx = p.iceVx ?? 0;
      let vx = prevVx + dxTarget * 28 * dt;
      // Low ice friction so the fish visibly glides and slightly overshoots!
      vx *= Math.pow(0.065, dt);
      vx = Math.max(-760, Math.min(760, vx));
      p.x += vx * dt;

      const minX = this.metrics.corridorLeft + 38;
      const maxX = this.metrics.corridorRight - 38;
      if (p.x < minX) {
        p.x = minX;
        vx = Math.abs(vx) * 0.45;
      } else if (p.x > maxX) {
        p.x = maxX;
        vx = -Math.abs(vx) * 0.45;
      }

      const absVx = Math.abs(vx);
      const directionReversal =
        Math.abs(prevVx) > 85 && Math.sign(vx) !== Math.sign(prevVx) ? 0.5 : 0;
      const targetIntensity = Math.min(1.4, absVx / 260 + directionReversal);
      p.iceVx = vx;
      p.iceFlopIntensity = Math.max(
        0.14,
        (p.iceFlopIntensity ?? 0.2) + (targetIntensity - (p.iceFlopIntensity ?? 0.2)) * Math.min(1, dt * 8)
      );
      // Rapid comical fish-out-of-water tail flopping when gliding on ice
      p.iceFlopPhase = (p.iceFlopPhase ?? 0) + dt * (6.5 + absVx * 0.045);
      p.iceTilt = Math.max(-0.52, Math.min(0.52, vx / 540));
      p.y = this.metrics.playerY;

      // Kick up sparkling white ice shavings & snow puffs as the fish slides!
      if (absVx > 45 && Math.random() < dt * (10 + absVx * 0.04) * this.getParticleMultiplier()) {
        this.pushParticle({
          x: p.x + (Math.random() - 0.5) * 26,
          y: p.y + 8 + (Math.random() - 0.5) * 10,
          vx: -vx * 0.28 + (Math.random() - 0.5) * 55,
          vy: 18 + Math.random() * 44,
          size: 2.2 + Math.random() * 3.0,
          color: Math.random() < 0.5 ? '#ffffff' : '#bae6fd',
          alpha: 0.85,
          life: 0.42,
          maxLife: 0.42,
          kind: 'spark',
          drag: 0.92,
        });
      }
    } else {
      const follow = Math.min(1, dt * (isHybrid ? 14 : 10));
      p.x += (p.targetX - p.x) * follow;
      if (isHybrid) {
        p.y += (p.targetY - p.y) * follow;
        p.y = Math.max(150, Math.min(this.metrics.height - 60, p.y));
      } else {
        p.y = this.metrics.playerY;
      }

      const speedX = Math.abs(p.x - prevX) / Math.max(0.001, dt);
      if (Math.random() < dt * (6 + speedX * 0.03) * this.getParticleMultiplier()) {
        this.pushParticle({
          x: p.x - Math.cos(p.angle) * 22 + (Math.random() - 0.5) * 8,
          y: p.y - Math.sin(p.angle) * 22 + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 28,
          vy: (isHybrid ? this.chase.speed * 0.45 : 16) + Math.random() * 24,
          size: 1.8 + Math.random() * 2.4,
          color: isHybrid && this.chase.turboActive ? '#fde047' : '#bae6fd',
          alpha: 0.65,
          life: 0.5,
          maxLife: 0.5,
          kind: isHybrid && this.chase.turboActive ? 'streak' : 'bubble',
          drag: 0.95,
        });
      }
    }

    if (isHybrid) {
      // On Stage 10, fire steadily upward with slight horizontal aim lead so moving & shooting feels effortless!
      const dx = this.pointerInside ? (p.aimX - p.x) * 0.35 : 0;
      const dy = -260;
      p.angle = Math.atan2(dy, dx);
    } else {
      const dx = p.aimX - p.x;
      const dy = Math.min(-45, p.aimY - p.y);
      p.angle = Math.atan2(dy, dx);
    }

    p.fireCooldown -= dt;
    const wantsFire =
      this.pointerDown || this.options.autoFire || this.keysPressed.has(' ');
    if (wantsFire && p.fireCooldown <= 0) {
      this.fireProjectileStream();
    }
  }

  private fireProjectileStream(): void {
    const p = this.player;
    const boostFireScale = this.hasActiveBoost('twin_barrage') ? 0.78 : 1;
    const permFireScale =
      Math.max(0.52, 1 - this.permanentUpgrades.fireRate * 0.08) *
      boostFireScale *
      this.baseSummary.fireRateScale *
      this.puzzleBonuses.fireRateScale;
    const levelBonus = Math.min(12, Math.max(0, this.level - 1));
    const fireInterval = Math.max(
      0.082,
      (0.31 - levelBonus * 0.004 - this.rapidFireRank * 0.024) * permFireScale
    );
    p.fireCooldown = fireInterval;
    p.recoil = 1;
    p.muzzleFlash = 1;

    const isSpongeHero = this.options.fish.species === 'sponge_hero';
    const permDamageMult =
      (1 +
        this.permanentUpgrades.damage * 0.1 +
        (this.shopDamageRank * SHOP_DAMAGE_PCT_PER_RANK) / 100) *
      this.baseSummary.damageMult *
      this.puzzleBonuses.damageMult *
      (isSpongeHero ? 1.12 : 1);
    const boostDamageMult = this.hasActiveBoost('poseidon_fury') ? 2.0 : 1.0;
    const baseDamage =
      (20 +
        levelBonus * 1.4 +
        this.powers.repair * 1.5 +
        this.rapidFireRank * 4.2) *
      permDamageMult *
      boostDamageMult;
    const critChance = Math.min(
      0.92,
      this.permanentUpgrades.critChance * 0.08 +
        this.puzzleBonuses.critBonus +
        this.baseSummary.critChanceBonus +
        (isSpongeHero ? 0.15 : 0) +
        (this.hasActiveBoost('poseidon_fury') ? 0.35 : 0)
    );
    // Deliberate, clearly visible projectile speed boosted by Scout Dolphin / Base Lab
    const speed =
      Math.max(360, Math.min(440, this.metrics.height * 0.35)) *
      this.baseSummary.projectileRangeMult;
    const maxStreams =
      (this.hasActiveBoost('twin_barrage') ? 6 : 4) +
      this.puzzleBonuses.bonusStreams;
    const streamCount = Math.min(maxStreams, 1 + this.bonusStreams);
    const spreadStep = streamCount >= 4 ? 0.085 : streamCount === 3 ? 0.092 : 0.07;

    for (let i = 0; i < streamCount; i++) {
      const offsetIdx = i - (streamCount - 1) / 2;
      const jitter = (Math.random() - 0.5) * 0.016;
      const ang = p.angle + offsetIdx * spreadStep + jitter;
      const spawnX = p.x + Math.cos(ang) * 16;
      const spawnY = p.y + Math.sin(ang) * 16;
      const isCrit = critChance > 0 && Math.random() < critChance;
      const boltDmg =
        (streamCount === 1 ? baseDamage : baseDamage * 0.8) * (isCrit ? 2 : 1);

      this.projectiles.push({
        id: this.nextEntityId++,
        x: spawnX,
        y: spawnY,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed,
        radius: isCrit ? 8.2 : isSpongeHero ? 7.5 : 6.8,
        damage: boltDmg,
        color: isCrit
          ? '#fef08a'
          : isSpongeHero
          ? '#fde047'
          : i % 2 === 0
          ? '#67e8f9'
          : '#5eead4',
        glowColor: isCrit
          ? '#f59e0b'
          : isSpongeHero
          ? '#facc15'
          : i % 2 === 0
          ? '#22d3ee'
          : '#2dd4bf',
        life: 0,
        maxLife: 4.2 * this.baseSummary.projectileRangeMult,
        trail: [{ x: spawnX, y: spawnY }],
      });
    }

    const muzzleCount = Math.round(2 * this.getParticleMultiplier());
    for (let m = 0; m < muzzleCount; m++) {
      const a = p.angle + (Math.random() - 0.5) * 0.8;
      const spd = 75 + Math.random() * 95;
      this.pushParticle({
        x: p.x + Math.cos(p.angle) * 20,
        y: p.y + Math.sin(p.angle) * 20,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 1.8 + Math.random() * 2,
        color: '#a5f3fc',
        alpha: 0.75,
        life: 0.25,
        maxLife: 0.25,
        kind: 'spark',
        drag: 0.9,
      });
    }

    soundEngine.playShoot();
  }

  private updateCompanionDrones(dt: number): void {
    if (this.companionDrones.length === 0) return;

    const rank = Math.max(1, this.permanentUpgrades.droneFish + this.shopExtraDrone);
    const permDamageMult =
      (1 +
        this.permanentUpgrades.damage * 0.1 +
        (this.shopDamageRank * SHOP_DAMAGE_PCT_PER_RANK) / 100) *
      (this.hasActiveBoost('poseidon_fury') ? 1.75 : 1);
    const droneCooldown = Math.max(0.4, 1.02 - (rank - 1) * 0.12);
    const droneDamage = (12 + (this.level - 1) * 1.6 + rank * 3.5) * permDamageMult;
    const boltSpeed = Math.max(380, Math.min(460, this.metrics.height * 0.37));

    for (const drone of this.companionDrones) {
      drone.swimPhase += dt * 13;
      drone.recoil = Math.max(0, drone.recoil - dt * 8);
      drone.muzzleFlash = Math.max(0, drone.muzzleFlash - dt * 14);

      const tier = Math.floor(drone.slotIndex / 2);
      const bobY = Math.sin(this.time * 4.2 + drone.slotIndex * 1.9) * 6;
      const minX = this.freeRoam.active ? 24 : this.metrics.corridorLeft + 24;
      const maxX = this.freeRoam.active
        ? this.freeRoam.worldWidth - 24
        : this.metrics.corridorRight - 24;
      const targetX = Math.max(
        minX,
        Math.min(maxX, this.player.x + drone.side * (50 + tier * 34))
      );
      const targetY = this.freeRoam.active
        ? Math.max(
            24,
            Math.min(
              this.freeRoam.worldHeight - 24,
              this.player.y + 4 + tier * 14 + bobY
            )
          )
        : this.player.y + 4 + tier * 14 + bobY;

      drone.x += (targetX - drone.x) * Math.min(1, dt * 8.5);
      drone.y += (targetY - drone.y) * Math.min(1, dt * 8.5);

      // Acquire closest threat (enemy or active boss)
      let aimX = this.player.aimX;
      let aimY = this.player.aimY;
      let hasTarget = false;
      let bestDist = this.freeRoam.active ? 560 : Infinity;

      for (const e of this.enemies) {
        if (!this.freeRoam.active && (e.y < -20 || e.y > this.metrics.fortressWallY)) {
          continue;
        }
        const d = Math.hypot(e.x - drone.x, e.y - drone.y);
        if (d < bestDist) {
          bestDist = d;
          aimX = e.x;
          aimY = e.y;
          hasTarget = true;
        }
      }

      if (this.boss.active && !this.boss.defeated) {
        const bd = Math.hypot(this.boss.x - drone.x, this.boss.y - drone.y);
        const maxBossRange = this.freeRoam.active ? 640 : Infinity;
        if (bd < maxBossRange && (!hasTarget || bd < bestDist * 1.25)) {
          aimX = this.boss.x;
          aimY = this.boss.y;
          hasTarget = true;
        }
      }

      const targetAngle = this.freeRoam.active
        ? Math.atan2(aimY - drone.y, aimX - drone.x)
        : Math.atan2(Math.min(-35, aimY - drone.y), aimX - drone.x);
      drone.angle = targetAngle;

      drone.fireCooldown -= dt;
      if (hasTarget && drone.fireCooldown <= 0) {
        drone.fireCooldown = droneCooldown;
        drone.recoil = 1;
        drone.muzzleFlash = 1;

        const spawnX = drone.x + Math.cos(drone.angle) * 14;
        const spawnY = drone.y + Math.sin(drone.angle) * 14;
        this.projectiles.push({
          id: this.nextEntityId++,
          x: spawnX,
          y: spawnY,
          vx: Math.cos(drone.angle) * boltSpeed,
          vy: Math.sin(drone.angle) * boltSpeed,
          radius: 5.4,
          damage: droneDamage,
          color: '#fde047',
          glowColor: '#38bdf8',
          life: 0,
          maxLife: 3.4,
          trail: [{ x: spawnX, y: spawnY }],
        });

        if (Math.random() < 0.7 * this.getParticleMultiplier()) {
          this.pushParticle({
            x: spawnX,
            y: spawnY,
            vx: Math.cos(drone.angle) * 70 + (Math.random() - 0.5) * 35,
            vy: Math.sin(drone.angle) * 70 + (Math.random() - 0.5) * 35,
            size: 2.2,
            color: '#fef08a',
            alpha: 0.85,
            life: 0.22,
            maxLife: 0.22,
            kind: 'spark',
            drag: 0.9,
          });
        }
      }
    }
  }

  private updateBattleAllies(dt: number): void {
    // Decay visual effects (tongue pulls, chain lightning, repair beams, sonar rings)
    for (let i = this.allyEffects.length - 1; i >= 0; i--) {
      this.allyEffects[i].life -= dt;
      if (this.allyEffects[i].life <= 0) {
        this.allyEffects.splice(i, 1);
      }
    }

    if (this.battleAllies.length === 0) return;

    const haste = this.baseSummary.allySpeedMult;
    const powerScale = this.baseSummary.damageMult * this.baseSummary.allyDamageMult;
    const minX = this.freeRoam.active ? 32 : this.metrics.corridorLeft + 32;
    const maxX = this.freeRoam.active
      ? this.freeRoam.worldWidth - 32
      : this.metrics.corridorRight - 32;
    const minY = this.freeRoam.active ? 32 : 70;
    const maxY = this.freeRoam.active
      ? this.freeRoam.worldHeight - 32
      : this.metrics.fortressWallY - 24;

    for (let idx = 0; idx < this.battleAllies.length; idx++) {
      const ally = this.battleAllies[idx];
      ally.swimPhase += dt * (7.5 * haste);
      ally.actionFlash = Math.max(0, ally.actionFlash - dt * 3.5);
      ally.cooldown -= dt * haste;

      // Compute tactical patrol/escort anchor position
      const count = this.battleAllies.length;
      const spreadX = (idx - (count - 1) / 2) * 110;
      const bobX = Math.sin(this.time * 1.9 + idx * 2.3) * 18;
      const bobY = Math.cos(this.time * 2.4 + idx * 1.7) * 10;

      let anchorX = this.player.x + spreadX + bobX;
      let anchorY =
        ally.kind === 'shield_crab'
          ? this.player.y - 95 + bobY * 0.6
          : ally.kind === 'yellow_frog'
          ? this.player.y - 68 + bobY
          : this.player.y - 38 + bobY;

      // Shield Crab actively intercepts closest threat near the lower lane
      if (ally.kind === 'shield_crab') {
        ally.shieldHp = Math.min(ally.maxShieldHp, ally.shieldHp + dt * (10 + ally.rank * 4));
        let interceptTarget: Enemy | null = null;
        let closestThreatDist = this.freeRoam.active ? 340 : 280;
        for (const e of this.enemies) {
          if (e.kind === 'ink_orb') continue;
          const d = Math.hypot(e.x - this.player.x, e.y - (this.player.y - 80));
          if (d < closestThreatDist) {
            closestThreatDist = d;
            interceptTarget = e;
          }
        }
        if (interceptTarget) {
          anchorX = interceptTarget.x;
          anchorY = Math.max(minY, Math.min(maxY - 22, interceptTarget.y + 18));
        }
      }

      anchorX = Math.max(minX, Math.min(maxX, anchorX));
      anchorY = Math.max(minY, Math.min(maxY, anchorY));

      const prevX = ally.x;
      const prevY = ally.y;
      const followRate = Math.min(1, dt * (5.2 * haste));
      ally.x += (anchorX - ally.x) * followRate;
      ally.y += (anchorY - ally.y) * followRate;

      const safeDt = Math.max(0.001, dt);
      ally.vx = (ally.x - prevX) / safeDt;
      ally.vy = (ally.y - prevY) / safeDt;
      const moveSpeed = Math.hypot(ally.vx, ally.vy);

      // Smoothly orient ally along swimming direction when not locked onto an attack flash
      if (ally.actionFlash <= 0.15) {
        const desiredAngle =
          moveSpeed > 18
            ? Math.atan2(ally.vy, ally.vx)
            : this.freeRoam.active
            ? this.player.angle
            : -Math.PI / 2;
        const diff = Math.atan2(
          Math.sin(desiredAngle - ally.angle),
          Math.cos(desiredAngle - ally.angle)
        );
        ally.angle += diff * Math.min(1, dt * 8.5);
      }

      // Shield Crab physical body-block & bash!
      if (ally.kind === 'shield_crab') {
        for (let j = this.enemies.length - 1; j >= 0; j--) {
          const e = this.enemies[j];
          if (e.kind === 'ink_orb') continue;
          const dist = Math.hypot(e.x - ally.x, e.y - ally.y);
          if (dist < e.radius + 32 && ally.cooldown <= 0) {
            ally.cooldown = 0.65;
            ally.actionFlash = 1;
            // Push enemy strongly away from fortress / hero!
            const pushAng = Math.atan2(e.y - ally.y, e.x - ally.x);
            ally.angle = pushAng;
            e.x += Math.cos(pushAng) * 34;
            e.y += Math.sin(pushAng) * 34 - 20;
            const bashDmg = (26 + ally.rank * 14) * powerScale;
            this.damageEnemy(e, j, bashDmg, -80);
            this.allyEffects.push({
              kind: 'sonar',
              points: [{ x: ally.x, y: ally.y }],
              life: 0.35,
              maxLife: 0.35,
              color: '#fde047',
              radius: 56,
            });
            break;
          }
        }
        continue;
      }

      if (ally.cooldown > 0) continue;

      // Acquire visible enemies in range
      const maxRange =
        ally.kind === 'sniper_seahorse'
          ? 760
          : ally.kind === 'yellow_frog'
          ? 360 * this.baseSummary.projectileRangeMult
          : 460 * this.baseSummary.projectileRangeMult;

      let targetIndex = -1;
      let targetDist = maxRange;
      let highestHp = -1;

      for (let j = 0; j < this.enemies.length; j++) {
        const e = this.enemies[j];
        if (!this.freeRoam.active && (e.y < -15 || e.y > this.metrics.fortressWallY)) {
          continue;
        }
        const d = Math.hypot(e.x - ally.x, e.y - ally.y);
        if (d > maxRange) continue;
        if (ally.kind === 'sniper_seahorse') {
          if (e.hp > highestHp) {
            highestHp = e.hp;
            targetIndex = j;
            targetDist = d;
          }
        } else if (d < targetDist) {
          targetDist = d;
          targetIndex = j;
        }
      }

      const bossInRange =
        this.boss.active &&
        !this.boss.defeated &&
        Math.hypot(this.boss.x - ally.x, this.boss.y - ally.y) < maxRange + 120;

      // Builder Octopus heals Fortress/Player even without enemies!
      if (ally.kind === 'builder_octopus') {
        if (this.fortressHp < this.fortressMaxHp) {
          const healAmt = Math.round((7 + ally.rank * 4) * powerScale);
          this.fortressHp = Math.min(this.fortressMaxHp, this.fortressHp + healAmt);
          this.fortressHealFlash = 0.45;
          const beamEndX = this.freeRoam.active ? this.player.x : this.metrics.width * 0.5;
          const beamEndY = this.freeRoam.active
            ? this.player.y
            : this.metrics.fortressWallY + 12;
          this.allyEffects.push({
            kind: 'repair',
            points: [
              { x: ally.x, y: ally.y },
              { x: beamEndX, y: beamEndY },
            ],
            life: 0.55,
            maxLife: 0.55,
            color: '#4ade80',
          });
          this.addFloatingText(ally.x, ally.y - 26, `+${healAmt} HP`, '#6ee7b7', 0.85);
        }
        if (targetIndex >= 0 || bossInRange) {
          const tx = targetIndex >= 0 ? this.enemies[targetIndex].x : this.boss.x;
          const ty = targetIndex >= 0 ? this.enemies[targetIndex].y : this.boss.y;
          const ang = Math.atan2(ty - ally.y, tx - ally.x);
          ally.angle = ang;
          const spd = 430;
          this.projectiles.push({
            id: this.nextEntityId++,
            x: ally.x,
            y: ally.y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            radius: 6.2,
            damage: (20 + ally.rank * 10) * powerScale,
            color: '#facc15',
            glowColor: '#a855f7',
            life: 0,
            maxLife: 2.5,
            trail: [{ x: ally.x, y: ally.y }],
          });
        }
        ally.cooldown = 2.4;
        ally.actionFlash = 1;
        continue;
      }

      if (targetIndex < 0 && !bossInRange) continue;

      // 1) Żółta Żaba (Rzulta Rzaba) — stretches sticky pink tongue to yank enemies & bite!
      if (ally.kind === 'yellow_frog') {
        ally.cooldown = Math.max(1.0, 1.85 - ally.rank * 0.22);
        ally.actionFlash = 1;
        if (targetIndex >= 0) {
          const e = this.enemies[targetIndex];
          ally.angle = Math.atan2(e.y - ally.y, e.x - ally.x);
          this.allyEffects.push({
            kind: 'tongue',
            points: [
              { x: ally.x, y: ally.y },
              { x: e.x, y: e.y },
            ],
            life: 0.36,
            maxLife: 0.36,
            color: '#f472b6',
          });
          // Pull non-boss enemy toward the Yellow Frog!
          if (e.kind !== 'shark_boss') {
            const pullDx = ally.x - e.x;
            const pullDy = ally.y - e.y;
            const dist = Math.max(1, Math.hypot(pullDx, pullDy));
            const pullAmount = Math.min(dist * 0.55, 88);
            e.x += (pullDx / dist) * pullAmount;
            e.y += (pullDy / dist) * pullAmount;
            e.vy *= 0.35;
          }
          const biteDmg = (38 + ally.rank * 18) * powerScale;
          this.damageEnemy(e, targetIndex, biteDmg, 0);
        } else if (bossInRange) {
          ally.angle = Math.atan2(this.boss.y - ally.y, this.boss.x - ally.x);
          this.allyEffects.push({
            kind: 'tongue',
            points: [
              { x: ally.x, y: ally.y },
              { x: this.boss.x, y: this.boss.y },
            ],
            life: 0.36,
            maxLife: 0.36,
            color: '#f472b6',
          });
          this.damageBoss((34 + ally.rank * 16) * powerScale);
        }
        continue;
      }

      // 2) Meduza Błyskawica — crackling chain lightning across up to 3–4 enemies!
      if (ally.kind === 'lightning_jelly') {
        ally.cooldown = Math.max(1.15, 2.05 - ally.rank * 0.22);
        ally.actionFlash = 1;
        const maxChains = 2 + ally.rank; // 3..5 targets
        const chainPoints: { x: number; y: number }[] = [{ x: ally.x, y: ally.y }];
        const hitIds = new Set<number>();
        let curX = ally.x;
        let curY = ally.y;
        const dmgList: { enemy: Enemy; dmg: number }[] = [];

        for (let hop = 0; hop < maxChains; hop++) {
          let bestEnemy: Enemy | null = null;
          let bestDist = hop === 0 ? maxRange : 220;
          for (const e of this.enemies) {
            if (hitIds.has(e.id)) continue;
            if (!this.freeRoam.active && (e.y < -15 || e.y > this.metrics.fortressWallY)) {
              continue;
            }
            const d = Math.hypot(e.x - curX, e.y - curY);
            if (d < bestDist) {
              bestDist = d;
              bestEnemy = e;
            }
          }
          if (!bestEnemy) break;
          hitIds.add(bestEnemy.id);
          chainPoints.push({ x: bestEnemy.x, y: bestEnemy.y });
          dmgList.push({
            enemy: bestEnemy,
            dmg: (28 + ally.rank * 14) * Math.pow(0.86, hop) * powerScale,
          });
          curX = bestEnemy.x;
          curY = bestEnemy.y;
        }

        if (chainPoints.length === 1 && bossInRange) {
          chainPoints.push({ x: this.boss.x, y: this.boss.y });
          this.damageBoss((36 + ally.rank * 16) * powerScale);
        }

        if (chainPoints.length > 1) {
          ally.angle = Math.atan2(
            chainPoints[1].y - ally.y,
            chainPoints[1].x - ally.x
          );
          this.allyEffects.push({
            kind: 'lightning',
            points: chainPoints,
            life: 0.34,
            maxLife: 0.34,
            color: '#22d3ee',
          });
          for (const entry of dmgList) {
            const idxNow = this.enemies.findIndex((e) => e.id === entry.enemy.id);
            if (idxNow >= 0) {
              this.damageEnemy(this.enemies[idxNow], idxNow, entry.dmg, 0);
            }
          }
        }
        continue;
      }

      // 3) Mały Delfin Zwiadowca — fast sonar twin bolts + range/speed pulse!
      if (ally.kind === 'scout_dolphin') {
        ally.cooldown = Math.max(0.55, 1.05 - ally.rank * 0.14);
        ally.actionFlash = 1;
        const tx = targetIndex >= 0 ? this.enemies[targetIndex].x : this.boss.x;
        const ty = targetIndex >= 0 ? this.enemies[targetIndex].y : this.boss.y;
        const ang = Math.atan2(ty - ally.y, tx - ally.x);
        ally.angle = ang;
        const spd = 540 * this.baseSummary.projectileRangeMult;
        for (const spread of [-0.07, 0.07]) {
          this.projectiles.push({
            id: this.nextEntityId++,
            x: ally.x,
            y: ally.y,
            vx: Math.cos(ang + spread) * spd,
            vy: Math.sin(ang + spread) * spd,
            radius: 5.5,
            damage: (16 + ally.rank * 8) * powerScale,
            color: '#7dd3fc',
            glowColor: '#38bdf8',
            life: 0,
            maxLife: 3.4,
            trail: [{ x: ally.x, y: ally.y }],
          });
        }
        this.allyEffects.push({
          kind: 'sonar',
          points: [{ x: ally.x, y: ally.y }],
          life: 0.42,
          maxLife: 0.42,
          color: '#38bdf8',
          radius: 74,
        });
        continue;
      }

      // 4) Konik Morski Snajper — piercing high-crit pearl beam against elites & bosses!
      if (ally.kind === 'sniper_seahorse') {
        ally.cooldown = Math.max(1.25, 2.2 - ally.rank * 0.28);
        ally.actionFlash = 1;
        const crit = Math.random() < 0.45 ? 1.85 : 1;
        const dmg = (58 + ally.rank * 28) * crit * powerScale;
        if (bossInRange && (targetIndex < 0 || this.boss.hp > 200)) {
          ally.angle = Math.atan2(this.boss.y - ally.y, this.boss.x - ally.x);
          this.allyEffects.push({
            kind: 'sniper',
            points: [
              { x: ally.x, y: ally.y },
              { x: this.boss.x, y: this.boss.y },
            ],
            life: 0.34,
            maxLife: 0.34,
            color: crit > 1 ? '#fde047' : '#34d399',
          });
          this.damageBoss(dmg);
        } else if (targetIndex >= 0) {
          const e = this.enemies[targetIndex];
          ally.angle = Math.atan2(e.y - ally.y, e.x - ally.x);
          this.allyEffects.push({
            kind: 'sniper',
            points: [
              { x: ally.x, y: ally.y },
              { x: e.x, y: e.y },
            ],
            life: 0.34,
            maxLife: 0.34,
            color: crit > 1 ? '#fde047' : '#34d399',
          });
          this.damageEnemy(e, targetIndex, dmg, -40);
        }
        continue;
      }

      // 5) Żółw Morski Bastion — heavy splash coral mortar slowing whole swarms!
      if (ally.kind === 'turtle_artillery') {
        ally.cooldown = Math.max(1.65, 2.75 - ally.rank * 0.3);
        ally.actionFlash = 1;
        const impactX = targetIndex >= 0 ? this.enemies[targetIndex].x : this.boss.x;
        const impactY = targetIndex >= 0 ? this.enemies[targetIndex].y : this.boss.y;
        ally.angle = Math.atan2(impactY - ally.y, impactX - ally.x);
        const blastR = 96 + ally.rank * 16;
        const splashDmg = (34 + ally.rank * 18) * powerScale;
        this.allyEffects.push({
          kind: 'mortar',
          points: [
            { x: ally.x, y: ally.y },
            { x: impactX, y: impactY },
          ],
          life: 0.48,
          maxLife: 0.48,
          color: '#fb923c',
          radius: blastR,
        });
        for (let j = this.enemies.length - 1; j >= 0; j--) {
          const e = this.enemies[j];
          if (Math.hypot(e.x - impactX, e.y - impactY) <= blastR + e.radius) {
            e.vy *= 0.55;
            this.damageEnemy(e, j, splashDmg, -25);
          }
        }
        if (bossInRange && Math.hypot(this.boss.x - impactX, this.boss.y - impactY) <= blastR + this.boss.radius) {
          this.damageBoss(splashDmg * 1.15);
        }
      }
    }
  }

  private updateWaveDirector(dt: number): void {
    if (this.isEndlessMode) {
      if (this.endlessWaveScript.length === 0) {
        this.endlessWaveScript = this.buildEndlessWaveScript(this.wave);
      }
      const spawns = this.endlessWaveScript;
      this.waveElapsed += dt;

      while (
        this.nextSpawnIndex < spawns.length &&
        this.waveElapsed >= spawns[this.nextSpawnIndex].delay
      ) {
        const entry = spawns[this.nextSpawnIndex];
        this.spawnEnemyGroup(entry.kind, entry.count);
        this.nextSpawnIndex += 1;
      }

      const isBossWave = this.wave % 5 === 0;
      if (
        isBossWave &&
        this.endlessBossSpawnedForWave !== this.wave &&
        !this.boss.active &&
        !this.boss.defeated &&
        this.waveElapsed >= 2.2
      ) {
        this.spawnEndlessBoss(this.wave);
      }

      const allSpawned = this.nextSpawnIndex >= spawns.length;
      const bossWaveCleared =
        !isBossWave ||
        (this.endlessBossSpawnedForWave === this.wave &&
          !this.boss.active &&
          this.boss.defeated);
      if (allSpawned && this.enemies.length === 0 && !this.boss.active && bossWaveCleared) {
        this.waveClearDelay += dt;
        if (this.waveClearDelay >= 1.55) {
          if (!this.waveTookDamage) {
            this.flawlessWavesInRun += 1;
          }
          // Gentle fortress fortification between endless waves (+8% Max HP)
          const healAmt = Math.min(
            this.fortressMaxHp - this.fortressHp,
            Math.round(this.fortressMaxHp * 0.08)
          );
          if (healAmt > 0) {
            this.fortressHp = Math.min(this.fortressMaxHp, this.fortressHp + healAmt);
            this.fortressHealFlash = 0.7;
            this.addFloatingText(
              this.metrics.width / 2,
              this.metrics.fortressWallY - 26,
              `+${healAmt} HP`,
              '#4ade80',
              1.05
            );
          }
          if (this.isWinterEventMode) {
            const waveSnowflakes = 15 + Math.min(20, this.wave * 2);
            this.winterSnowflakesEarned += waveSnowflakes;
            this.addFloatingText(
              this.metrics.width / 2,
              this.metrics.fortressWallY - 54,
              `+${waveSnowflakes} ❄`,
              '#e0f2fe',
              1.2
            );
          }
          this.wave += 1;
          this.waveElapsed = 0;
          this.nextSpawnIndex = 0;
          this.waveClearDelay = 0;
          this.waveTookDamage = false;
          this.boss.defeated = false;
          this.boss.defeatTimer = 0;
          this.endlessWaveScript = this.buildEndlessWaveScript(this.wave);
          this.showWaveBanner(
            this.isWinterEventMode
              ? this.options.language === 'pl'
                ? this.wave % 5 === 0
                  ? `❄️ LODOWA JAZDA · FALA ${this.wave} (ŚWIĄTECZNY BOSS!)`
                  : `❄️ LODOWA JAZDA · FALA ${this.wave}`
                : this.wave % 5 === 0
                ? `❄️ ICE RIDE · WAVE ${this.wave} (HOLIDAY BOSS!)`
                : `❄️ ICE RIDE · WAVE ${this.wave}`
              : this.options.language === 'pl'
              ? this.wave % 5 === 0
                ? `NIESKOŃCZONE FALE · FALA ${this.wave} (BOSS!)`
                : `NIESKOŃCZONE FALE · FALA ${this.wave}`
              : this.wave % 5 === 0
              ? `ENDLESS WAVES · WAVE ${this.wave} (BOSS!)`
              : `ENDLESS WAVES · WAVE ${this.wave}`
          );
          this.emitHud();
        }
      }
      return;
    }

    const spawns = STAGE_WAVE_SPAWNS[this.stage]?.[this.wave - 1];
    if (!spawns) return;
    const stageText = getTranslations(this.options.language).stages[this.stage];

    this.waveElapsed += dt;

    while (
      this.nextSpawnIndex < spawns.length &&
      this.waveElapsed >= spawns[this.nextSpawnIndex].delay
    ) {
      const entry = spawns[this.nextSpawnIndex];
      this.spawnEnemyGroup(entry.kind, entry.count);
      this.nextSpawnIndex += 1;
    }

    const totalWaves = getTotalWavesForStage(this.stage);

    if (
      this.wave === totalWaves &&
      !this.boss.active &&
      !this.boss.defeated &&
      this.waveElapsed >= 2.6
    ) {
      this.boss.active = true;
      this.boss.x = this.metrics.width / 2;
      this.addShake(10);
      soundEngine.playBossArrival();
      this.showWaveBanner(stageText.bossApproaches);
      this.emitHud();
    }

    const allSpawned = this.nextSpawnIndex >= spawns.length;
    if (this.wave < totalWaves && allSpawned && this.enemies.length === 0) {
      this.waveClearDelay += dt;
      if (this.waveClearDelay >= 1.8) {
        if (!this.waveTookDamage) {
          this.flawlessWavesInRun += 1;
        }
        this.wave += 1;
        this.waveElapsed = 0;
        this.nextSpawnIndex = 0;
        this.waveClearDelay = 0;
        this.waveTookDamage = false;
        this.showWaveBanner(stageText.waveTitles[this.wave - 1] ?? `Wave ${this.wave}`);
        this.emitHud();
      }
    }
  }

  private spawnEnemyGroup(kind: EnemyKind, count: number): void {
    const usableWidth = Math.max(
      140,
      this.metrics.corridorRight - this.metrics.corridorLeft - 100
    );
    const clusterCenterX =
      this.metrics.corridorLeft + 50 + Math.random() * usableWidth;

    for (let i = 0; i < count; i++) {
      const offsetX =
        (i - (count - 1) / 2) * (kind === 'puffer' || kind === 'cyber_dolphin' ? 76 : 52) +
        (Math.random() - 0.5) * 34;
      const x = Math.max(
        this.metrics.corridorLeft + 34,
        Math.min(this.metrics.corridorRight - 34, clusterCenterX + offsetX)
      );
      const y = -34 - i * 44 - Math.random() * 28;
      this.enemies.push(this.createEnemy(kind, x, y));
    }
  }

  private createEnemy(kind: EnemyKind, x: number, y: number): Enemy {
    const isCh2 = isChapter2Stage(this.stage);
    const ch2Tier = isCh2 ? this.stage - 11 : 0; // 1, 2, 3
    const effectiveTier = isCh2
      ? 4 + ch2Tier
      : this.stage === 10
      ? 3
      : this.stage >= 4
      ? this.stage - 3
      : this.stage;
    // Chapter 2 stages are significantly harder than Chapter 1!
    const latePressure = isCh2
      ? 1.15 + ch2Tier * 0.45
      : this.stage === 10
      ? 0.42
      : this.stage >= 5
      ? 0.26
      : this.stage >= 4
      ? 0.16
      : 0;
    const stageHpScale = this.isEndlessMode
      ? 1 + Math.floor((this.wave - 1) / 5) * 0.28
      : 1 + (effectiveTier - 1) * 0.24 + (this.stage >= 4 ? 0.14 : 0) + latePressure;
    const stageSpeedScale = this.isEndlessMode
      ? Math.min(1.85, 1 + (this.wave - 1) * 0.035)
      : isCh2
      ? 1.28 + ch2Tier * 0.09
      : 1 + (effectiveTier - 1) * 0.08 + (this.stage >= 4 ? 0.05 : 0);
    const waveScale = this.isEndlessMode
      ? (1 + (this.wave - 1) * 0.22) * stageHpScale
      : isCh2
      ? (1 + (this.wave - 1) * 0.2) * stageHpScale
      : (1 + (this.wave - 1) * 0.16) * stageHpScale;
    const heightSpeedScale =
      Math.max(0.85, Math.min(1.45, this.metrics.height / 1080)) * stageSpeedScale;

    if (kind === 'crazy_dolphin') {
      const hp = Math.round(78 * waveScale);
      return {
        id: this.nextEntityId++,
        kind,
        x,
        y,
        vx: 0,
        vy: 125,
        baseSpeed: (116 + Math.random() * 26) * heightSpeedScale,
        radius: 25,
        hp,
        maxHp: hp,
        damage: 18 + ch2Tier * 3,
        xpValue: 26,
        scoreValue: 280,
        phase: Math.random() * Math.PI * 2,
        hitFlash: 0,
        puffed: false,
        chargeTimer: 1.5 + Math.random() * 1.1,
        isCharging: false,
        tint: '#0284c7',
        accent: '#38bdf8',
        attackCooldown: 0,
      };
    }

    if (kind === 'cyber_dolphin') {
      const hp = Math.round(145 * waveScale);
      return {
        id: this.nextEntityId++,
        kind,
        x,
        y,
        vx: 0,
        vy: 86,
        baseSpeed: (82 + Math.random() * 16) * heightSpeedScale,
        radius: 30,
        hp,
        maxHp: hp,
        damage: 25 + ch2Tier * 4,
        xpValue: 38,
        scoreValue: 420,
        phase: Math.random() * Math.PI * 2,
        hitFlash: 0,
        puffed: false,
        chargeTimer: 0,
        isCharging: false,
        tint: '#312e81',
        accent: '#22d3ee',
        attackCooldown: 2.1 + Math.random() * 0.9,
      };
    }

    if (kind === 'shark_boss') {
      return {
        id: this.nextEntityId++,
        kind,
        x,
        y,
        vx: 0,
        vy: 120,
        baseSpeed: 125 * heightSpeedScale,
        radius: 44,
        hp: 1300,
        maxHp: 1300,
        damage: 22,
        xpValue: 95,
        scoreValue: 950,
        phase: Math.random() * Math.PI * 2,
        hitFlash: 0,
        puffed: false,
        chargeTimer: 2.8,
        isCharging: false,
        tint: '#334155',
        accent: '#38bdf8',
        attackCooldown: 2.2,
      };
    }

    if (kind === 'seagull') {
      return {
        id: this.nextEntityId++,
        kind,
        x,
        y,
        vx: 0,
        vy: 112,
        baseSpeed: (110 + Math.random() * 20) * heightSpeedScale,
        radius: 21,
        hp: Math.round(34 * waveScale),
        maxHp: Math.round(34 * waveScale),
        damage: 11,
        xpValue: 16,
        scoreValue: 165,
        phase: Math.random() * Math.PI * 2,
        hitFlash: 0,
        puffed: false,
        chargeTimer: 1.4 + Math.random() * 1.1,
        isCharging: false,
        tint: '#f8fafc',
        accent: '#fbbf24',
        attackCooldown: 0,
      };
    }

    if (kind === 'crab') {
      return {
        id: this.nextEntityId++,
        kind,
        x,
        y,
        vx: 0,
        vy: 62,
        baseSpeed: (60 + Math.random() * 14) * heightSpeedScale,
        radius: 24,
        hp: Math.round(74 * waveScale),
        maxHp: Math.round(74 * waveScale),
        damage: 15,
        xpValue: 21,
        scoreValue: 225,
        phase: Math.random() * Math.PI * 2,
        hitFlash: 0,
        puffed: false,
        chargeTimer: 0,
        isCharging: false,
        tint: '#ef4444',
        accent: '#fca5a5',
        attackCooldown: 0,
      };
    }

    if (kind === 'stingray') {
      return {
        id: this.nextEntityId++,
        kind,
        x,
        y,
        vx: 0,
        vy: 82,
        baseSpeed: (80 + Math.random() * 18) * heightSpeedScale,
        radius: 22,
        hp: Math.round(42 * waveScale),
        maxHp: Math.round(42 * waveScale),
        damage: 11,
        xpValue: 15,
        scoreValue: 145,
        phase: Math.random() * Math.PI * 2,
        hitFlash: 0,
        puffed: false,
        chargeTimer: 0,
        isCharging: false,
        tint: '#3b82f6',
        accent: '#93c5fd',
        attackCooldown: 0,
      };
    }

    if (kind === 'angler') {
      return {
        id: this.nextEntityId++,
        kind,
        x,
        y,
        vx: 0,
        vy: 74,
        baseSpeed: (72 + Math.random() * 16) * heightSpeedScale,
        radius: 23,
        hp: Math.round(58 * waveScale),
        maxHp: Math.round(58 * waveScale),
        damage: 14,
        xpValue: 19,
        scoreValue: 205,
        phase: Math.random() * Math.PI * 2,
        hitFlash: 0,
        puffed: false,
        chargeTimer: 0,
        isCharging: false,
        tint: '#4338ca',
        accent: '#fde047',
        attackCooldown: 0,
      };
    }

    if (kind === 'jellyfish') {
      return {
        id: this.nextEntityId++,
        kind,
        x,
        y,
        vx: 0,
        vy: 74,
        baseSpeed: (74 + Math.random() * 18) * heightSpeedScale,
        radius: 21,
        hp: Math.round(34 * waveScale),
        maxHp: Math.round(34 * waveScale),
        damage: 9,
        xpValue: 13,
        scoreValue: 120,
        phase: Math.random() * Math.PI * 2,
        hitFlash: 0,
        puffed: false,
        chargeTimer: 0,
        isCharging: false,
        tint:
          this.stage === 2
            ? '#14b8a6'
            : this.stage === 3
            ? '#f97316'
            : this.stage === 4
            ? '#10b981'
            : '#c084fc',
        accent:
          this.stage === 2
            ? '#5eead4'
            : this.stage === 3
            ? '#fed7aa'
            : this.stage === 4
            ? '#a7f3d0'
            : '#f0abfc',
        attackCooldown: 0,
      };
    }

    if (kind === 'puffer') {
      return {
        id: this.nextEntityId++,
        kind,
        x,
        y,
        vx: 0,
        vy: 56,
        baseSpeed: (55 + Math.random() * 12) * heightSpeedScale,
        radius: 25,
        hp: Math.round(78 * waveScale),
        maxHp: Math.round(78 * waveScale),
        damage: 16,
        xpValue: 22,
        scoreValue: 240,
        phase: Math.random() * Math.PI * 2,
        hitFlash: 0,
        puffed: false,
        chargeTimer: 0,
        isCharging: false,
        tint: this.stage === 3 ? '#ea580c' : '#eab308',
        accent: this.stage === 3 ? '#fde047' : '#fef08a',
        attackCooldown: 0,
      };
    }

    if (kind === 'barracuda') {
      return {
        id: this.nextEntityId++,
        kind,
        x,
        y,
        vx: 0,
        vy: 118,
        baseSpeed: (114 + Math.random() * 18) * heightSpeedScale,
        radius: 19,
        hp: Math.round(46 * waveScale),
        maxHp: Math.round(46 * waveScale),
        damage: 13,
        xpValue: 18,
        scoreValue: 190,
        phase: Math.random() * Math.PI * 2,
        hitFlash: 0,
        puffed: false,
        chargeTimer: 1.5 + Math.random() * 1.1,
        isCharging: false,
        tint: '#06b6d4',
        accent: '#67e8f9',
        attackCooldown: 0,
      };
    }

    if (kind === 'ink_orb') {
      const orbTint =
        this.stage === 2
          ? '#047857'
          : this.stage === 3
          ? '#c2410c'
          : this.stage === 4
          ? '#b91c1c'
          : this.stage === 5
          ? '#b45309'
          : this.stage === 6
          ? '#0f766e'
          : '#581c87';
      const orbAccent =
        this.stage === 2
          ? '#5eead4'
          : this.stage === 3
          ? '#fde047'
          : this.stage === 4
          ? '#fca5a5'
          : this.stage === 5
          ? '#fde68a'
          : this.stage === 6
          ? '#67e8f9'
          : '#d8b4fe';
      return {
        id: this.nextEntityId++,
        kind,
        x,
        y,
        vx: 0,
        vy: 245 * heightSpeedScale,
        baseSpeed: 245 * heightSpeedScale,
        radius: 15,
        hp: Math.round(24 * stageHpScale),
        maxHp: Math.round(24 * stageHpScale),
        damage: 10,
        xpValue: 8,
        scoreValue: 75,
        phase: Math.random() * Math.PI * 2,
        hitFlash: 0,
        puffed: false,
        chargeTimer: 0,
        isCharging: false,
        tint: orbTint,
        accent: orbAccent,
        attackCooldown: 0,
      };
    }

    const palette =
      Math.random() > 0.5
        ? { tint: '#ef4444', accent: '#fca5a5' }
        : { tint: '#f43f5e', accent: '#fda4af' };
    return {
      id: this.nextEntityId++,
      kind: 'dartfish',
      x,
      y,
      vx: 0,
      vy: 98,
      baseSpeed: (96 + Math.random() * 24) * heightSpeedScale,
      radius: 16,
      hp: Math.round(24 * waveScale),
      maxHp: Math.round(24 * waveScale),
      damage: 7,
      xpValue: 10,
      scoreValue: 90,
      phase: Math.random() * Math.PI * 2,
      hitFlash: 0,
      puffed: false,
      chargeTimer: 0,
      isCharging: false,
      tint: palette.tint,
      accent: palette.accent,
      attackCooldown: 0,
    };
  }

  private updatePowers(dt: number): void {
    if (this.powers.shell > 0) {
      this.shellCooldown -= dt;
      if (this.shellCooldown <= 0) {
        this.shellCooldown = this.shellMaxCooldown;
        this.launchSpinningShells();
      }
    }

    if (this.powers.whirlpool > 0) {
      this.whirlpoolCooldown -= dt;
      if (this.whirlpoolCooldown <= 0) {
        this.whirlpoolCooldown = this.whirlpoolMaxCooldown;
        this.spawnWhirlpool();
      }
    }

    // Passive Coral Mend regeneration from Fish Profile Repair skill
    if (this.powers.repair > 0 && this.fortressHp < this.fortressMaxHp) {
      this.repairRegenTimer += dt;
      if (this.repairRegenTimer >= 12) {
        this.repairRegenTimer = 0;
        const healAmt = Math.min(
          this.fortressMaxHp - this.fortressHp,
          4 + this.powers.repair * 3
        );
        if (healAmt > 0) {
          this.fortressHp += healAmt;
          this.fortressHealFlash = 0.7;
          this.spawnHealParticles();
          this.addFloatingText(
            this.player.x,
            this.player.y - 34,
            `+${Math.round(healAmt)} HP`,
            '#6ee7b7',
            1.05
          );
        }
      }
    }

    // Mythic Solar Clownfish Puzzle 5x5 passive regeneration (+3 HP every 4s)
    if (
      this.puzzleBonuses.regenPer4s > 0 &&
      this.fortressHp < this.fortressMaxHp
    ) {
      this.puzzleRegenTimer += dt;
      if (this.puzzleRegenTimer >= 4) {
        this.puzzleRegenTimer = 0;
        const healAmt = Math.min(
          this.fortressMaxHp - this.fortressHp,
          this.puzzleBonuses.regenPer4s
        );
        if (healAmt > 0) {
          this.fortressHp += healAmt;
          this.fortressHealFlash = 0.55;
          this.spawnHealParticles();
          this.addFloatingText(
            this.player.x,
            this.player.y - 30,
            `+${Math.round(healAmt)} HP`,
            '#fb923c',
            0.95
          );
        }
      }
    }
  }

  private launchSpinningShells(): void {
    const rank = Math.max(1, this.powers.shell);
    const count = rank >= 3 ? 2 : 1;
    const speed = 340 + rank * 24;
    const bounces = 4 + rank;
    const damage = 32 + rank * 11;
    const radius = 15 + Math.min(6, rank * 1.5);

    const deltaFromUp = this.player.angle + Math.PI / 2;
    const adjustedAngle =
      Math.abs(deltaFromUp) < 0.14
        ? -Math.PI / 2 + (Math.random() > 0.5 ? 1 : -1) * 0.24
        : this.player.angle;

    for (let i = 0; i < count; i++) {
      const spread = (i - (count - 1) / 2) * 0.34;
      const ang = adjustedAngle + spread;
      const sx = this.player.x;
      const sy = this.player.y - 22;
      this.shells.push({
        id: this.nextEntityId++,
        x: sx,
        y: sy,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed,
        radius,
        rotation: 0,
        spinSpeed: 10 + rank * 1.2,
        damage,
        bouncesLeft: bounces,
        maxBounces: bounces,
        hitCooldowns: new Map<number, number>(),
        trail: [{ x: sx, y: sy }],
      });
    }

    soundEngine.playShellBounce();
    this.spawnRingParticle(this.player.x, this.player.y - 18, 22, '#fdba74');
  }

  private spawnWhirlpool(): void {
    const rank = Math.max(1, this.powers.whirlpool);
    const radius = 115 + rank * 20;
    const pullStrength = 250 + rank * 48;
    const dps = 26 + rank * 10;
    const duration = 3.8 + rank * 0.55;

    // Spawn whirlpool where the player is actively aiming instead of auto-locking clusters
    const tx = this.freeRoam.active
      ? Math.max(100, Math.min(this.freeRoam.worldWidth - 100, this.player.aimX))
      : Math.max(
          this.metrics.corridorLeft + 85,
          Math.min(this.metrics.corridorRight - 85, this.player.aimX)
        );
    const ty = this.freeRoam.active
      ? Math.max(100, Math.min(this.freeRoam.worldHeight - 100, this.player.aimY))
      : Math.max(
          120,
          Math.min(this.metrics.fortressWallY - 150, this.player.aimY)
        );

    this.whirlpools.push({
      id: this.nextEntityId++,
      x: tx,
      y: ty,
      radius,
      pullStrength,
      dps,
      life: 0,
      maxLife: duration,
      rotation: 0,
    });

    soundEngine.playWhirlpool();
    this.spawnRingParticle(tx, ty, radius * 0.45, '#5eead4');
    this.spawnStarBurst(tx, ty, '#99f6e4', 10);
  }

  private updateProjectiles(dt: number): void {
    const mult = this.getParticleMultiplier();
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 8) p.trail.shift();

      if (Math.random() < dt * 11 * mult) {
        this.pushParticle({
          x: p.x + (Math.random() - 0.5) * 4,
          y: p.y + (Math.random() - 0.5) * 4,
          vx: (Math.random() - 0.5) * 26,
          vy: (Math.random() - 0.5) * 26,
          size: 1.8 + Math.random() * 1.6,
          color: p.color,
          alpha: 0.72,
          life: 0.25,
          maxLife: 0.25,
          kind: 'spark',
          drag: 0.92,
        });
      }

      const leftBound = this.freeRoam.active ? 16 : this.metrics.corridorLeft;
      const rightBound = this.freeRoam.active
        ? this.freeRoam.worldWidth - 16
        : this.metrics.corridorRight;
      const topBound = this.freeRoam.active ? 16 : -30;
      const bottomBound = this.freeRoam.active
        ? this.freeRoam.worldHeight - 16
        : isHybridFinalStage(this.stage)
        ? this.metrics.height + 20
        : this.metrics.fortressWallY + 20;
      if (
        p.life >= p.maxLife ||
        p.y < topBound ||
        p.y > bottomBound ||
        p.x < leftBound ||
        p.x > rightBound
      ) {
        if (p.x < leftBound || p.x > rightBound) {
          this.spawnSplash(
            Math.max(leftBound, Math.min(rightBound, p.x)),
            p.y,
            '#67e8f9',
            5
          );
        }
        this.projectiles.splice(i, 1);
        continue;
      }

      let hit = false;
      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const e = this.enemies[j];
        const dist = Math.hypot(p.x - e.x, p.y - e.y);
        if (dist <= p.radius + e.radius) {
          this.damageEnemy(e, j, p.damage, p.vy * 0.04);
          this.spawnSplash(p.x, p.y, p.color, 7);
          hit = true;
          break;
        }
      }

      if (hit) {
        this.projectiles.splice(i, 1);
        continue;
      }

      if (this.boss.active && !this.boss.defeated) {
        const dist = Math.hypot(p.x - this.boss.x, p.y - this.boss.y);
        if (dist <= p.radius + this.boss.radius + 14) {
          this.damageBoss(p.damage);
          this.spawnSplash(p.x, p.y, '#67e8f9', 8);
          this.projectiles.splice(i, 1);
        }
      }
    }
  }

  private updateShells(dt: number): void {
    const mult = this.getParticleMultiplier();
    for (let i = this.shells.length - 1; i >= 0; i--) {
      const s = this.shells[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.rotation += s.spinSpeed * dt;

      s.trail.push({ x: s.x, y: s.y });
      if (s.trail.length > 14) s.trail.shift();

      if (Math.random() < dt * 28 * mult) {
        this.pushParticle({
          x: s.x + (Math.random() - 0.5) * s.radius,
          y: s.y + (Math.random() - 0.5) * s.radius,
          vx: -s.vx * 0.12 + (Math.random() - 0.5) * 60,
          vy: -s.vy * 0.12 + (Math.random() - 0.5) * 60,
          size: 2.6 + Math.random() * 2.5,
          color: Math.random() > 0.4 ? '#67e8f9' : '#fed7aa',
          alpha: 0.85,
          life: 0.35,
          maxLife: 0.35,
          kind: Math.random() > 0.5 ? 'bubble' : 'star',
          drag: 0.94,
          rotation: Math.random() * Math.PI,
          spin: (Math.random() - 0.5) * 8,
        });
      }

      for (const [eid, cd] of s.hitCooldowns.entries()) {
        if (cd - dt <= 0) s.hitCooldowns.delete(eid);
        else s.hitCooldowns.set(eid, cd - dt);
      }

      let bounced = false;
      const shellLeft = this.freeRoam.active ? 26 : this.metrics.corridorLeft;
      const shellRight = this.freeRoam.active
        ? this.freeRoam.worldWidth - 26
        : this.metrics.corridorRight;
      const shellTop = this.freeRoam.active ? 26 : 14;
      if (s.x - s.radius <= shellLeft) {
        s.x = shellLeft + s.radius;
        s.vx = Math.abs(s.vx);
        bounced = true;
      } else if (s.x + s.radius >= shellRight) {
        s.x = shellRight - s.radius;
        s.vx = -Math.abs(s.vx);
        bounced = true;
      }

      const shellBottomBound = this.freeRoam.active
        ? this.freeRoam.worldHeight - 26
        : isHybridFinalStage(this.stage)
        ? this.metrics.height - 24
        : this.metrics.fortressWallY - 8;
      if (s.y - s.radius <= shellTop) {
        s.y = shellTop + s.radius;
        s.vy = Math.abs(s.vy);
        bounced = true;
      } else if (s.y + s.radius >= shellBottomBound && s.vy > 0) {
        s.y = shellBottomBound - s.radius;
        s.vy = -Math.abs(s.vy);
        bounced = true;
      }

      if (bounced) {
        s.bouncesLeft -= 1;
        s.spinSpeed = -s.spinSpeed;
        soundEngine.playShellBounce();
        this.addShake(3.0);
        this.spawnRingParticle(s.x, s.y, s.radius * 1.25, '#67e8f9');
        this.spawnSplash(s.x, s.y, '#fed7aa', 10);
        this.spawnStarBurst(s.x, s.y, '#67e8f9', 6);

        if (s.bouncesLeft < 0) {
          this.spawnSplash(s.x, s.y, '#67e8f9', 16);
          this.spawnStarBurst(s.x, s.y, '#fed7aa', 8);
          this.shells.splice(i, 1);
          continue;
        }
      }

      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const e = this.enemies[j];
        if (s.hitCooldowns.has(e.id)) continue;
        const dist = Math.hypot(s.x - e.x, s.y - e.y);
        if (dist <= s.radius + e.radius + 4) {
          s.hitCooldowns.set(e.id, 0.34);
          this.damageEnemy(e, j, s.damage, s.vy * 0.08);
          this.spawnSplash(e.x, e.y, '#fdba74', 10);
          this.spawnRingParticle(e.x, e.y, 18, '#fdba74');
        }
      }

      if (this.boss.active && !this.boss.defeated && !s.hitCooldowns.has(-999)) {
        const dist = Math.hypot(s.x - this.boss.x, s.y - this.boss.y);
        if (dist <= s.radius + this.boss.radius + 10) {
          s.hitCooldowns.set(-999, 0.36);
          this.damageBoss(s.damage * 1.1);
          this.spawnRingParticle(s.x, s.y, 26, '#fdba74');
          this.spawnStarBurst(s.x, s.y, '#fde047', 8);
          const nx = (s.x - this.boss.x) / Math.max(1, dist);
          const ny = (s.y - this.boss.y) / Math.max(1, dist);
          const speed = Math.hypot(s.vx, s.vy);
          s.vx = nx * speed;
          s.vy = ny * speed;
          s.bouncesLeft -= 1;
          soundEngine.playShellBounce();
        }
      }
    }
  }

  private updateWhirlpools(dt: number): void {
    const mult = this.getParticleMultiplier();
    for (let i = this.whirlpools.length - 1; i >= 0; i--) {
      const wp = this.whirlpools[i];
      wp.life += dt;
      wp.rotation += dt * 4.6;

      if (wp.life >= wp.maxLife) {
        this.spawnRingParticle(wp.x, wp.y, wp.radius * 0.5, '#5eead4');
        this.whirlpools.splice(i, 1);
        continue;
      }

      if (Math.random() < dt * 32 * mult) {
        const ang = Math.random() * Math.PI * 2;
        const dist = wp.radius * (0.28 + Math.random() * 0.68);
        this.pushParticle({
          x: wp.x + Math.cos(ang) * dist,
          y: wp.y + Math.sin(ang) * dist,
          vx: -Math.cos(ang) * 65 - Math.sin(ang) * 95,
          vy: -Math.sin(ang) * 65 + Math.cos(ang) * 95,
          size: 2.4 + Math.random() * 2.8,
          color: Math.random() > 0.45 ? '#99f6e4' : '#7dd3fc',
          alpha: 0.85,
          life: 0.48,
          maxLife: 0.48,
          kind: Math.random() > 0.35 ? 'streak' : 'bubble',
          drag: 0.95,
        });
      }

      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const e = this.enemies[j];
        const dx = wp.x - e.x;
        const dy = wp.y - e.y;
        const dist = Math.hypot(dx, dy);

        if (dist <= wp.radius + e.radius) {
          const strength = 1 - Math.min(1, dist / (wp.radius + e.radius)) * 0.35;
          if (dist > 6) {
            const nx = dx / dist;
            const ny = dy / dist;
            const swirlScale =
              e.kind === 'puffer' || e.kind === 'crab' ? 0.65 : 1;
            e.x += (nx * wp.pullStrength - ny * 95) * strength * swirlScale * dt;
            e.y += (ny * wp.pullStrength + nx * 95) * strength * swirlScale * dt;
          }
          e.x = Math.max(
            this.metrics.corridorLeft + e.radius,
            Math.min(this.metrics.corridorRight - e.radius, e.x)
          );

          this.damageEnemy(e, j, wp.dps * dt, 0, true);
        }
      }

      if (this.boss.active && !this.boss.defeated) {
        const dist = Math.hypot(wp.x - this.boss.x, wp.y - this.boss.y);
        if (dist <= wp.radius + this.boss.radius) {
          this.damageBoss(wp.dps * dt * 0.9, true);
        }
      }
    }
  }

  private updateEnemies(dt: number): void {
    const mult = this.getParticleMultiplier();
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.hitFlash = Math.max(0, e.hitFlash - dt * 7);
      e.attackCooldown = Math.max(0, e.attackCooldown - dt);

      if (e.kind === 'jellyfish') {
        const pulseSpeed =
          0.65 + Math.max(0, Math.sin(this.time * 5.2 + e.phase)) * 0.85;
        e.y += e.baseSpeed * pulseSpeed * dt;
        e.x += Math.sin(this.time * 2.4 + e.phase) * 58 * dt;
        if (Math.random() < dt * 4 * mult) {
          this.pushParticle({
            x: e.x + (Math.random() - 0.5) * 18,
            y: e.y - e.radius,
            vx: (Math.random() - 0.5) * 18,
            vy: -15 - Math.random() * 15,
            size: 2.2,
            color: '#f0abfc',
            alpha: 0.65,
            life: 0.4,
            maxLife: 0.4,
            kind: 'spark',
            drag: 0.96,
          });
        }
      } else if (e.kind === 'barracuda') {
        e.chargeTimer -= dt;
        if (!e.isCharging && e.chargeTimer <= 0 && e.y > 90) {
          e.isCharging = true;
          this.spawnSplash(e.x, e.y - 20, '#fde047', 8);
        }
        const speedMult = e.isCharging ? 2.15 : 0.85;
        e.y += e.baseSpeed * speedMult * dt;
        e.x += Math.sin(this.time * 4 + e.phase) * 18 * dt;
      } else if (e.kind === 'seagull') {
        e.chargeTimer -= dt;
        if (!e.isCharging && e.chargeTimer <= 0 && e.y > 75) {
          e.isCharging = true;
          this.spawnSplash(e.x, e.y - 18, '#fef08a', 6);
        }
        const speedMult = e.isCharging ? 1.85 : 0.92;
        e.y += e.baseSpeed * speedMult * dt;
        e.x += Math.sin(this.time * 4.8 + e.phase) * (e.isCharging ? 46 : 74) * dt;
      } else if (e.kind === 'stingray') {
        e.y += e.baseSpeed * (0.86 + Math.sin(this.time * 3.1 + e.phase) * 0.24) * dt;
        e.x += Math.sin(this.time * 2.1 + e.phase) * 112 * dt;
      } else if (e.kind === 'crab') {
        e.y += e.baseSpeed * dt;
        const scuttleDir = Math.sin(this.time * 2.9 + e.phase) >= 0 ? 1 : -1;
        e.x += scuttleDir * 68 * dt;
      } else if (e.kind === 'angler') {
        e.y += e.baseSpeed * dt;
        e.x += Math.sin(this.time * 2.6 + e.phase) * 34 * dt;
        if (Math.random() < dt * 5 * mult) {
          this.pushParticle({
            x: e.x + (Math.random() - 0.5) * 10,
            y: e.y + e.radius * 0.9,
            vx: (Math.random() - 0.5) * 18,
            vy: -12 - Math.random() * 14,
            size: 2.6,
            color: '#fde047',
            alpha: 0.78,
            life: 0.42,
            maxLife: 0.42,
            kind: 'spark',
            drag: 0.96,
          });
        }
      } else if (e.kind === 'puffer') {
        const speedMult = e.puffed ? 0.82 : 1;
        e.y += e.baseSpeed * speedMult * dt;
        e.x += Math.sin(this.time * 1.8 + e.phase) * 26 * dt;
      } else if (e.kind === 'ink_orb') {
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        if (Math.random() < dt * 16 * mult) {
          this.pushParticle({
            x: e.x + (Math.random() - 0.5) * 10,
            y: e.y - 8,
            vx: (Math.random() - 0.5) * 24,
            vy: -25,
            size: 3.6,
            color: '#9333ea',
            alpha: 0.72,
            life: 0.4,
            maxLife: 0.4,
            kind: 'ink',
            drag: 0.94,
          });
        }
      } else if (e.kind === 'shark_boss') {
        const hoverY = Math.max(150, this.metrics.height * 0.25) + Math.sin(this.time * 1.9 + e.phase) * 44;
        e.chargeTimer -= dt;
        if (!e.isCharging && e.chargeTimer <= 0 && e.y > 110) {
          e.isCharging = true;
          e.chargeTimer = 1.05;
          this.spawnRingParticle(e.x, e.y, e.radius * 1.2, '#fb923c');
        }
        if (e.isCharging) {
          e.y += 330 * dt;
          e.x += (this.player.x - e.x) * Math.min(1, dt * 2.2);
          if (e.chargeTimer <= 0 || e.y > this.metrics.height * 0.68) {
            e.isCharging = false;
            e.chargeTimer = 3.2 + Math.random() * 1.4;
          }
        } else {
          e.y += (hoverY - e.y) * Math.min(1, dt * 2.4);
          e.x += Math.sin(this.time * 2.2 + e.phase) * 145 * dt;
        }
        if (e.attackCooldown <= 0 && e.y > 70) {
          e.attackCooldown = 2.75 + Math.random() * 0.7;
          for (let k = -1; k <= 1; k += 2) {
            const orb = this.createEnemy('ink_orb', e.x + k * 24, e.y + e.radius * 0.7);
            const ang = Math.atan2(this.player.y - orb.y, this.player.x - orb.x) + k * 0.16;
            const spd = 250 * Math.max(0.85, this.metrics.height / 1080);
            orb.vx = Math.cos(ang) * spd;
            orb.vy = Math.sin(ang) * spd;
            this.enemies.push(orb);
          }
        }
      } else if (e.kind === 'crazy_dolphin') {
        e.chargeTimer -= dt;
        if (e.chargeTimer <= 0 && !e.isCharging && e.y > 70) {
          e.isCharging = true;
          e.chargeTimer = 0.75;
        } else if (e.isCharging && e.chargeTimer <= 0) {
          e.isCharging = false;
          e.chargeTimer = 1.6 + Math.random() * 0.9;
        }
        const burst = e.isCharging ? 1.78 : 1;
        e.y += e.baseSpeed * burst * dt;
        e.x += Math.sin(this.time * (e.isCharging ? 7.5 : 4.8) + e.phase) * 125 * dt;
      } else if (e.kind === 'cyber_dolphin') {
        e.y += e.baseSpeed * dt;
        e.x += Math.sin(this.time * 2.6 + e.phase) * 78 * dt;
        e.attackCooldown -= dt;
        if (e.attackCooldown <= 0 && e.y > 60 && e.y < this.metrics.fortressWallY - 120) {
          e.attackCooldown = 2.6 + Math.random() * 0.8;
          const orb = this.createEnemy('ink_orb', e.x, e.y + e.radius * 0.8);
          const ang = Math.atan2(this.metrics.fortressWallY - orb.y, this.player.x - orb.x);
          const spd = 255 * Math.max(0.85, this.metrics.height / 1080);
          orb.vx = Math.cos(ang) * spd;
          orb.vy = Math.sin(ang) * spd;
          orb.tint = '#22d3ee';
          orb.accent = '#67e8f9';
          this.enemies.push(orb);
        }
      } else {
        e.y += e.baseSpeed * dt;
        e.x += Math.sin(this.time * 3.8 + e.phase) * 48 * dt;
      }

      if (this.isWinterEventMode && e.kind !== 'ink_orb') {
        // Attacking fish skid and glide across the slippery ice rink!
        if (e.iceSlideVx === undefined) {
          e.iceSlideVx = (Math.random() < 0.5 ? -1 : 1) * (55 + Math.random() * 65);
          e.iceSpin = 0;
          e.iceWobble = Math.random() * Math.PI * 2;
        }
        e.iceSlideVx += Math.sin(this.time * 2.1 + e.phase) * 95 * dt;
        e.iceSlideVx *= Math.pow(0.58, dt);
        e.iceSlideVx = Math.max(-145, Math.min(145, e.iceSlideVx));
        e.x += e.iceSlideVx * dt;
        e.iceWobble = (e.iceWobble ?? 0) + dt * (5.5 + Math.abs(e.iceSlideVx) * 0.04);

        // Bounce comically off frozen corridor walls!
        const minEx = this.metrics.corridorLeft + e.radius + 4;
        const maxEx = this.metrics.corridorRight - e.radius - 4;
        if (e.x <= minEx) {
          e.x = minEx;
          e.iceSlideVx = Math.abs(e.iceSlideVx) * 0.85 + 24;
        } else if (e.x >= maxEx) {
          e.x = maxEx;
          e.iceSlideVx = -Math.abs(e.iceSlideVx) * 0.85 - 24;
        }

        // Spin out hilariously on the ice when struck by a shot!
        if (e.hitFlash > 0.65) {
          e.iceSpin = (e.iceSpin ?? 0) + dt * 11;
        } else if (e.iceSpin) {
          e.iceSpin *= Math.pow(0.08, dt);
        }

        // Ice-skid frost particles trailing behind sliding enemies
        if (Math.random() < dt * 4.5 * mult) {
          this.pushParticle({
            x: e.x + (Math.random() - 0.5) * e.radius,
            y: e.y - e.radius * 0.5,
            vx: -(e.iceSlideVx ?? 0) * 0.25 + (Math.random() - 0.5) * 24,
            vy: -22 - Math.random() * 20,
            size: 1.8 + Math.random() * 2.0,
            color: '#e0f2fe',
            alpha: 0.72,
            life: 0.38,
            maxLife: 0.38,
            kind: 'spark',
            drag: 0.94,
          });
        }

        // Blood smearing on ice: sliding fish pick up blood from pools and drag crimson streaks across the rink!
        if (this.iceBloodSmears.length > 0) {
          const slideVx = e.iceSlideVx ?? 0;
          const slideVy = Math.max(20, e.baseSpeed);
          const slideAng = Math.atan2(slideVy, slideVx);

          // Check if the sliding fish glides over a blood pool or thick smear
          for (let sIdx = this.iceBloodSmears.length - 1; sIdx >= 0; sIdx--) {
            const stain = this.iceBloodSmears[sIdx];
            if (stain.alpha < 0.24) continue;
            const hitR = e.radius * 0.9 + Math.max(stain.radiusX, stain.radiusY) * 0.75;
            const dx = e.x - stain.x;
            const dy = e.y - stain.y;
            if (dx * dx + dy * dy <= hitR * hitR) {
              const pickup = stain.kind === 'pool' ? 0.85 : 0.42;
              e.bloodSmearCoat = Math.min(1, Math.max(e.bloodSmearCoat ?? 0, pickup));
              // Slightly stretch the underlying blood pool along the fish's sliding direction
              if (stain.kind === 'pool' && stain.radiusX < e.radius * 2.4) {
                stain.radiusX = Math.min(e.radius * 2.4, stain.radiusX + 4.5 * dt * 10);
                stain.angle = slideAng;
              }
              break;
            }
          }

          if ((e.bloodSmearCoat ?? 0) > 0.08) {
            e.bloodSmearTimer = (e.bloodSmearTimer ?? 0) - dt;
            if (e.bloodSmearTimer <= 0) {
              e.bloodSmearTimer = 0.048;
              const coat = e.bloodSmearCoat ?? 0;
              this.pushIceBloodSmear({
                x: e.x - Math.cos(slideAng) * (e.radius * 0.35) + (Math.random() - 0.5) * 6,
                y: e.y - Math.sin(slideAng) * (e.radius * 0.35) + (Math.random() - 0.5) * 4,
                radiusX: e.radius * (0.72 + coat * 0.65),
                radiusY: Math.max(4, e.radius * (0.22 + coat * 0.2)),
                angle: slideAng + (Math.random() - 0.5) * 0.14,
                alpha: Math.min(0.76, 0.22 + coat * 0.52),
                kind: 'streak',
                seed: Math.random() * 100,
              });
              e.bloodSmearCoat = Math.max(0, coat - 0.11);
            }
          }
        }
      }

      e.x = Math.max(
        this.metrics.corridorLeft + e.radius + 4,
        Math.min(this.metrics.corridorRight - e.radius - 4, e.x)
      );

      if (isHybridFinalStage(this.stage)) {
        // Hybrid Stage 10: no coral wall — enemies collide directly with the player's fish!
        const distToPlayer = Math.hypot(e.x - this.player.x, e.y - this.player.y);
        if (distToPlayer <= e.radius + 17) {
          if (this.chase.invulnTimer <= 0) {
            this.chase.invulnTimer = 0.85;
            this.chase.hitFlash = 1;
            this.damageFortress(e.damage, this.player.x);
          }
          if (e.kind === 'shark_boss') {
            e.isCharging = false;
            e.chargeTimer = 2.8;
            e.y = Math.max(120, e.y - 95);
          } else {
            this.spawnSplash(e.x, e.y, e.tint, 10);
            this.enemies.splice(i, 1);
          }
          continue;
        }
        if (e.kind !== 'shark_boss' && e.y - e.radius > this.metrics.height + 50) {
          this.enemies.splice(i, 1);
        }
      } else if (e.y + e.radius >= this.metrics.fortressWallY - 6) {
        this.damageFortress(e.damage, e.x);
        this.spawnCoralDebris(e.x, this.metrics.fortressWallY - 8);
        this.enemies.splice(i, 1);
      }
    }
  }

  private updateBoss(dt: number): void {
    const b = this.boss;
    if (!b.active) return;
    const t = getTranslations(this.options.language);

    b.hitFlash = Math.max(0, b.hitFlash - dt * 8);
    b.tentacleSwipeTimer = Math.max(0, b.tentacleSwipeTimer - dt);

    if (b.defeated) {
      b.defeatTimer += dt;
      if (Math.random() < dt * 42 * this.getParticleMultiplier()) {
        const px = b.x + (Math.random() - 0.5) * 200;
        const py = b.y + (Math.random() - 0.5) * 180;
        const col = Math.random() > 0.5 ? '#fde047' : '#67e8f9';
        this.spawnSplash(px, py, col, 8);
        this.spawnStarBurst(px, py, col, 4);
      }
      if (Math.random() < dt * 10 * this.getParticleMultiplier()) {
        const freedProgress = Math.min(1, b.defeatTimer / 1.4);
        const hx = b.x + (this.player.x - b.x) * freedProgress * 0.45;
        const hy =
          b.y + (this.metrics.fortressWallY - 120 - b.y) * freedProgress;
        this.pushParticle({
          x: hx + (Math.random() - 0.5) * 32,
          y: hy - 14,
          vx: (Math.random() - 0.5) * 35,
          vy: -45 - Math.random() * 45,
          size: 7.5,
          color: '#f472b6',
          alpha: 0.95,
          life: 0.85,
          maxLife: 0.85,
          kind: 'heart',
          drag: 0.96,
        });
      }
      if (b.defeatTimer >= 1.55) {
        if (this.isEndlessMode) {
          b.active = false;
          // Keep b.defeated = true until updateWaveDirector advances to the next wave!
          b.defeatTimer = 0;
          this.emitHud();
        } else {
          this.startVictoryChestSequence();
        }
      }
      return;
    }

    b.phase += dt;
    b.enraged = b.hp / b.maxHp <= 0.42;

    const desiredY = b.enraged
      ? Math.max(210, this.metrics.height * 0.24)
      : Math.max(165, this.metrics.height * 0.18);
    b.y += (desiredY - b.y) * Math.min(1, dt * 1.4);

    const isDolphinBoss = b.style === 'dolphin_warlord';
    const horizontalRange =
      (this.metrics.corridorRight - this.metrics.corridorLeft) *
      (isDolphinBoss ? 0.36 : 0.31);
    const centerX = this.metrics.width / 2;
    const desiredX =
      centerX +
      Math.sin(b.phase * (b.enraged ? (isDolphinBoss ? 1.65 : 1.25) : isDolphinBoss ? 1.15 : 0.85)) *
        horizontalRange;
    b.x += (desiredX - b.x) * Math.min(1, dt * (isDolphinBoss ? 3.2 : 2.5));

    b.inkCooldown -= dt;
    if (b.inkCooldown <= 0) {
      b.inkCooldown = isDolphinBoss
        ? b.enraged
          ? 1.55
          : 2.25
        : b.enraged
        ? 2.1
        : 3.0;
      b.tentacleSwipeTimer = 0.65;
      const orbCount = isDolphinBoss
        ? b.enraged
          ? 5
          : 3
        : b.enraged
        ? 3
        : 2;
      for (let i = 0; i < orbCount; i++) {
        const offset = (i - (orbCount - 1) / 2) * (isDolphinBoss ? 68 : 92);
        const startX = Math.max(
          this.metrics.corridorLeft + 45,
          Math.min(this.metrics.corridorRight - 45, b.x + offset)
        );
        const orb = this.createEnemy('ink_orb', startX, b.y + b.radius + 16);
        const targetWallX = Math.max(
          this.metrics.corridorLeft + 60,
          Math.min(
            this.metrics.corridorRight - 60,
            this.player.x + (Math.random() - 0.5) * 220
          )
        );
        const angle = Math.atan2(
          this.metrics.fortressWallY - orb.y,
          targetWallX - startX
        );
        const speed =
          (b.enraged ? (isDolphinBoss ? 320 : 275) : isDolphinBoss ? 265 : 225) *
          Math.max(0.85, this.metrics.height / 1080);
        orb.vx = Math.cos(angle) * speed;
        orb.vy = Math.sin(angle) * speed;
        if (isDolphinBoss) {
          orb.tint = '#06b6d4';
          orb.accent = '#fef08a';
        }
        this.enemies.push(orb);
      }
      this.spawnRingParticle(
        b.x,
        b.y + b.radius,
        isDolphinBoss ? 44 : 30,
        isDolphinBoss ? '#22d3ee' : '#c084fc'
      );
    }

    const thresholds = [0.75, 0.5, 0.25];
    const hpRatio = b.hp / b.maxHp;
    if (
      b.summonThresholdIndex < thresholds.length &&
      hpRatio <= thresholds[b.summonThresholdIndex]
    ) {
      b.summonThresholdIndex += 1;
      if (isDolphinBoss) {
        this.spawnEnemyGroup('crazy_dolphin', 5);
        this.spawnEnemyGroup('cyber_dolphin', 3);
      } else if (this.stage === 4) {
        this.spawnEnemyGroup('stingray', 4);
        this.spawnEnemyGroup('angler', 3);
      } else if (this.stage === 5) {
        this.spawnEnemyGroup('seagull', 4);
        this.spawnEnemyGroup('crab', 3);
      } else if (this.stage === 6) {
        this.spawnEnemyGroup('seagull', 4);
        this.spawnEnemyGroup('angler', 4);
      } else {
        this.spawnEnemyGroup('jellyfish', 4);
        this.spawnEnemyGroup('dartfish', 5);
      }
      for (let k = 0; k < 5; k++) {
        this.spawnXpPearl(
          b.x + (Math.random() - 0.5) * 95,
          b.y + 40 + (Math.random() - 0.5) * 60,
          12
        );
      }
      this.addFloatingText(b.x, b.y + 105, t.bossSummons, '#f0abfc', 1.15);
    }
  }

  private damageEnemy(
    e: Enemy,
    index: number,
    amount: number,
    knockbackY: number,
    silent = false
  ): void {
    e.hp -= amount;
    e.hitFlash = 1;
    if (knockbackY < 0 && e.kind !== 'ink_orb') {
      e.y = Math.max(-20, e.y + knockbackY);
    }
    if (e.kind === 'puffer' && !e.puffed && e.hp < e.maxHp * 0.72) {
      e.puffed = true;
      this.spawnRingParticle(e.x, e.y, e.radius * 1.15, '#fde047');
      this.spawnStarBurst(e.x, e.y, '#fef08a', 6);
    }

    if (!silent) {
      soundEngine.playHit();
    }

    if (e.hp > 0 && e.kind !== 'ink_orb') {
      this.spawnHitBloodSpray(e.x, e.y, e.radius * 0.4, 3);
    }

    if (e.hp <= 0) {
      this.defeatedCount += 1;
      this.score += Math.round(e.scoreValue * this.getScoreMultiplier());
      if (this.isWinterEventMode && e.kind !== 'ink_orb') {
        const sfGain = e.kind === 'puffer' || e.kind === 'crab' || e.kind === 'angler' ? 3 : 2;
        this.winterSnowflakesEarned += sfGain;
      }
      this.spawnEnemyBurst(e);
      if (e.kind === 'shark_boss') {
        const pearlCount = this.freeRoam.active ? 6 : 5;
        for (let k = 0; k < pearlCount; k++) {
          this.spawnXpPearl(
            e.x + (Math.random() - 0.5) * 60,
            e.y + (Math.random() - 0.5) * 45,
            26
          );
        }
        this.addShake(11);
        this.spawnRingParticle(e.x, e.y, 85, '#fde047');
        this.spawnStarBurst(e.x, e.y, '#fb923c', 22);
        const t = getTranslations(this.options.language);
        if (this.freeRoam.active) {
          this.freeRoam.eliteKills += 1;
          this.showWaveBanner(t.freeRoamEliteDefeated);
          soundEngine.playVictory();
        } else {
          this.hybridSharksDefeated = Math.min(3, this.hybridSharksDefeated + 1);
          if (this.hybridSharksDefeated >= 3) {
            this.wave = 4;
            this.showWaveBanner(t.allSharksClearedBanner);
            soundEngine.playVictory();
          } else {
            this.showWaveBanner(t.sharkDefeatedBanner(this.hybridSharksDefeated, 3));
            soundEngine.playEnemyDefeat(true);
          }
        }
      } else {
        this.spawnXpPearl(e.x, e.y, e.xpValue);
        soundEngine.playEnemyDefeat(e.kind === 'puffer' || e.kind === 'crab');
      }
      this.enemies.splice(index, 1);

      // Register for Quake/LoL Multikill announcer
      if (e.kind !== 'ink_orb') {
        this.registerKillForMultikill();
      }
      this.checkScoreMilestones();
    }
  }

  private damageBoss(amount: number, silent = false): void {
    const b = this.boss;
    if (!b.active || b.defeated) return;

    b.hp = Math.max(0, b.hp - amount);
    b.hitFlash = 1;
    if (!silent) soundEngine.playHit();
    if (b.hp > 0) {
      this.spawnHitBloodSpray(
        b.x + (Math.random() - 0.5) * b.radius * 0.7,
        b.y + (Math.random() - 0.5) * b.radius * 0.5,
        b.radius * 0.3,
        4
      );
    }

    if (b.hp <= 0) {
      b.defeated = true;
      b.defeatTimer = 0;

      // Dramatic giant boss break-apart & crimson plume burst
      this.spawnBossDeathShatter(b);

      if (this.freeRoam.active) {
        // Free-Roam 1-Minute Boss defeated: big XP burst + 1 Gold Coin + Heal Orb, keep exploring!
        this.freeRoam.eliteKills += 1;
        this.defeatedCount += 1;
        this.score += Math.round(
          (2500 + this.freeRoam.bossCount * 650) * this.getScoreMultiplier()
        );
        for (let k = 0; k < 10; k++) {
          this.spawnXpPearl(
            b.x + (Math.random() - 0.5) * 95,
            b.y + (Math.random() - 0.5) * 75,
            28
          );
        }
        // Drop a guaranteed Healing Coral Orb right where the boss fell!
        this.freeRoam.healOrbs.push({
          id: this.nextEntityId++,
          x: Math.max(100, Math.min(this.freeRoam.worldWidth - 100, b.x)),
          y: Math.max(100, Math.min(this.freeRoam.worldHeight - 100, b.y)),
          radius: 17,
          phase: 0,
        });
        this.addShake(16);
        soundEngine.playVictory();
        this.spawnRingParticle(b.x, b.y, 110, '#fde047');
        this.spawnStarBurst(b.x, b.y, '#fde047', 28);
        const bannerText =
          this.options.language === 'pl'
            ? `BOSS POKONANY! +1 ZŁOTA MONETA & XP!`
            : `BOSS DEFEATED! +1 GOLD COIN & XP!`;
        this.showWaveBanner(bannerText);
        this.addFloatingText(b.x, b.y + 36, bannerText, '#fde047', 1.38);
        this.onBossDefeatedCallback?.('free_roam', b.x, b.y);
        this.emitHud();
        return;
      }

      if (this.isEndlessMode) {
        this.endlessBossesDefeated += 1;
        this.defeatedCount += 1;
        if (!this.waveTookDamage) {
          this.flawlessWavesInRun += 1;
        }
        this.score += Math.round(
          (2200 + this.wave * 450) * this.getScoreMultiplier()
        );
        for (let k = 0; k < 8; k++) {
          this.spawnXpPearl(
            b.x + (Math.random() - 0.5) * 90,
            b.y + (Math.random() - 0.5) * 70,
            26
          );
        }
        const healAmt = Math.min(
          this.fortressMaxHp - this.fortressHp,
          Math.round(this.fortressMaxHp * 0.2)
        );
        if (healAmt > 0) {
          this.fortressHp = Math.min(this.fortressMaxHp, this.fortressHp + healAmt);
          this.fortressHealFlash = 1;
        }
        this.addShake(16);
        soundEngine.playVictory();
        this.spawnRingParticle(b.x, b.y, 110, '#fde047');
        this.spawnStarBurst(b.x, b.y, '#fde047', 26);
        if (this.isWinterEventMode) {
          this.winterSnowflakesEarned += 35;
        }
        const bannerText = this.isWinterEventMode
          ? this.options.language === 'pl'
            ? `❄️ ŚWIĄTECZNY BOSS POKONANY! +35 ❄ & +20% HP`
            : `❄️ HOLIDAY BOSS DEFEATED! +35 ❄ & +20% HP`
          : this.options.language === 'pl'
          ? `BOSS FALI ${this.wave} POKONANY! +20% HP TWIERDZY`
          : `WAVE ${this.wave} BOSS DEFEATED! +20% FORTRESS HP`;
        this.showWaveBanner(bannerText);
        this.addFloatingText(b.x, b.y + 38, bannerText, '#fde047', 1.35);
        this.onBossDefeatedCallback?.(
          this.isWinterEventMode ? 'winter_event' : 'endless',
          b.x,
          b.y
        );
        this.emitHud();
        return;
      }

      if (!this.waveTookDamage) {
        this.flawlessWavesInRun += 1;
      }
      this.score += Math.round(2500 * this.stage * this.getScoreMultiplier());
      this.gainXp(90);
      this.addShake(16);
      for (const e of this.enemies) {
        this.spawnEnemyBurst(e);
      }
      this.enemies = [];
      soundEngine.playVictory();
      this.spawnRingParticle(b.x, b.y, 95, '#fde047');
      this.spawnStarBurst(b.x, b.y, '#fde047', 24);
      this.addFloatingText(
        b.x,
        b.y + 40,
        getTranslations(this.options.language).stages[this.stage].bossDefeated,
        '#fde047',
        1.45
      );
      this.emitHud();
    }
  }

  private damageFortress(amount: number, impactX: number): void {
    this.waveTookDamage = true;
    this.fortressHp = Math.max(0, this.fortressHp - amount);
    this.fortressHitFlash = 1;
    this.addShake(10);
    soundEngine.playFortressHit();
    this.addFloatingText(
      impactX,
      this.metrics.fortressWallY - 26,
      `-${amount}`,
      '#fb7185',
      1.18
    );

    if (this.fortressHp <= 0) {
      this.phase = 'GAME_OVER';
      soundEngine.playGameOver();
      this.emitHud();
    }
  }

  private spawnXpPearl(x: number, y: number, value: number): void {
    this.xpPearls.push({
      id: this.nextEntityId++,
      x,
      y,
      vx: (Math.random() - 0.5) * 95,
      vy: (Math.random() - 0.5) * 95,
      value,
      age: 0,
      collected: false,
    });
  }

  private updateXpPearls(dt: number): void {
    for (let i = this.xpPearls.length - 1; i >= 0; i--) {
      const pearl = this.xpPearls[i];
      pearl.age += dt;

      const dx = this.player.x - pearl.x;
      const dy = this.player.y - pearl.y;
      const dist = Math.hypot(dx, dy);

      if (pearl.age > 0.22) {
        const pull = 460 + pearl.age * 580;
        pearl.vx += (dx / Math.max(1, dist)) * pull * dt * 4;
        pearl.vy += (dy / Math.max(1, dist)) * pull * dt * 4;
        const maxSpeed = 860;
        const speed = Math.hypot(pearl.vx, pearl.vy);
        if (speed > maxSpeed) {
          pearl.vx = (pearl.vx / speed) * maxSpeed;
          pearl.vy = (pearl.vy / speed) * maxSpeed;
        }
      } else {
        pearl.vx *= 0.92;
        pearl.vy *= 0.92;
      }

      pearl.x += pearl.vx * dt;
      pearl.y += pearl.vy * dt;

      if (dist <= 34) {
        this.gainXp(pearl.value);
        this.spawnStarBurst(this.player.x, this.player.y, '#fef08a', 4);
        soundEngine.playXpCollect();
        this.xpPearls.splice(i, 1);
      }
    }
  }

  private gainXp(amount: number): void {
    // Persistent Fish Profile XP progression (boosted by Mythic Puzzle & Bubble Kitchen)
    const slowed = Math.max(
      1,
      Math.round(amount * 0.28 * this.puzzleBonuses.xpMult * this.baseSummary.xpGainMult)
    );
    this.runXpEarned += slowed;
  }

  private triggerLevelUp(): void {
    // Profile level-ups are handled persistently in App.tsx via fishProfile.ts
    void this.xpToNext;
  }

  private spawnHitBloodSpray(
    x: number,
    y: number,
    spreadRadius: number,
    baseCount: number
  ): void {
    const count = Math.max(1, Math.round(baseCount * this.getParticleMultiplier()));
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 115;
      this.pushParticle({
        x: x + (Math.random() - 0.5) * spreadRadius,
        y: y + (Math.random() - 0.5) * spreadRadius,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 2.2 + Math.random() * 2.8,
        color: i % 2 === 0 ? '#dc2626' : '#991b1b',
        alpha: 0.88,
        life: 0.45 + Math.random() * 0.45,
        maxLife: 0.9,
        kind: 'blood_drop',
        drag: 0.91,
      });
    }
    if (this.isWinterEventMode && Math.random() < 0.72) {
      this.pushIceBloodSmear({
        x: x + (Math.random() - 0.5) * spreadRadius * 1.1,
        y: y + (Math.random() - 0.5) * spreadRadius * 1.1,
        radiusX: 5 + Math.random() * Math.max(5, spreadRadius * 0.55),
        radiusY: 4 + Math.random() * Math.max(4, spreadRadius * 0.42),
        angle: Math.random() * Math.PI * 2,
        alpha: 0.48 + Math.random() * 0.24,
        kind: 'pool',
        seed: Math.random() * 100,
      });
    }
  }

  private pushIceBloodSmear(smear: IceBloodSmear): void {
    this.iceBloodSmears.push(smear);
    if (this.iceBloodSmears.length > 360) {
      this.iceBloodSmears.splice(0, this.iceBloodSmears.length - 360);
    }
  }

  private spawnEnemyBurst(e: Enemy): void {
    const mult = this.getParticleMultiplier();
    const isLarge = e.kind === 'shark_boss' || e.kind === 'puffer' || e.kind === 'crab';
    const baseCount =
      e.kind === 'shark_boss'
        ? 26
        : e.kind === 'puffer' || e.kind === 'crab'
        ? 18
        : e.kind === 'jellyfish' || e.kind === 'angler'
        ? 14
        : 12;
    const count = Math.max(5, Math.round(baseCount * mult));

    this.spawnRingParticle(
      e.x,
      e.y,
      e.radius * 1.05,
      e.kind === 'ink_orb' ? e.accent : '#ef4444'
    );

    if (e.kind !== 'ink_orb') {
      // 1. Tumbling dismembered body fragments (chunks, fins, tentacles, shell plates, eye)
      const fragCount =
        e.kind === 'shark_boss'
          ? 15
          : isLarge
          ? 9
          : 6;
      const shapesByKind: EnemyFragment['shape'][] =
        e.kind === 'jellyfish'
          ? ['tentacle', 'tentacle', 'chunk', 'chunk', 'eye']
          : e.kind === 'crab' || e.kind === 'puffer'
          ? ['shell', 'shell', 'chunk', 'chunk', 'eye']
          : ['chunk', 'chunk', 'fin', 'fin', 'eye'];

      for (let f = 0; f < fragCount; f++) {
        const ang = (f / fragCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.65;
        const spd = (isLarge ? 115 : 85) + Math.random() * (isLarge ? 190 : 145);
        const shape =
          f === 0
            ? 'eye'
            : shapesByKind[f % shapesByKind.length];
        const fragSize =
          shape === 'eye'
            ? Math.max(4.5, e.radius * 0.24)
            : e.radius * (0.28 + Math.random() * 0.28);
        const life = 1.55 + Math.random() * 1.25;
        this.enemyFragments.push({
          x: e.x + Math.cos(ang) * (e.radius * 0.25),
          y: e.y + Math.sin(ang) * (e.radius * 0.25),
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 16,
          size: fragSize,
          aspect: shape === 'fin' || shape === 'tentacle' ? 1.85 : 0.95 + Math.random() * 0.45,
          rotation: Math.random() * Math.PI * 2,
          spin: (Math.random() > 0.5 ? 1 : -1) * (3.2 + Math.random() * 6.5),
          life,
          maxLife: life,
          color: f % 3 === 0 ? e.accent : e.tint,
          accent: e.accent,
          innerColor: f % 2 === 0 ? '#b91c1c' : '#7f1d1d',
          shape,
        });
      }
      if (this.enemyFragments.length > 150) {
        this.enemyFragments.splice(0, this.enemyFragments.length - 150);
      }

      // 2. High-velocity underwater crimson blood splatter droplets & fluid ribbons
      const bloodDrops = Math.max(8, Math.round((e.kind === 'shark_boss' ? 32 : isLarge ? 22 : 16) * mult));
      const bloodPalette = ['#ef4444', '#dc2626', '#b91c1c', '#991b1b', '#e11d48'];
      for (let b = 0; b < bloodDrops; b++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 60 + Math.random() * (isLarge ? 250 : 195);
        const isRibbon = b % 3 === 0;
        const life = isRibbon
          ? 0.55 + Math.random() * 0.55
          : 1.1 + Math.random() * 1.25;
        this.pushParticle({
          x: e.x + (Math.random() - 0.5) * e.radius * 0.45,
          y: e.y + (Math.random() - 0.5) * e.radius * 0.45,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: isRibbon ? 2.6 + Math.random() * 3.0 : 2.8 + Math.random() * 4.4,
          color: bloodPalette[b % bloodPalette.length],
          alpha: isRibbon ? 0.9 : 0.92,
          life,
          maxLife: life,
          kind: isRibbon ? 'blood_streak' : 'blood_drop',
          drag: isRibbon ? 0.89 : 0.925,
        });
      }

      // 3. Expanding underwater blood plumes that slowly diffuse & linger in the current
      const cloudCount = e.kind === 'shark_boss' ? 6 : isLarge ? 4 : 3;
      for (let c = 0; c < cloudCount; c++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = Math.random() * e.radius * 0.65;
        const life = (e.kind === 'shark_boss' ? 11.5 : 7.5) + Math.random() * 4.5;
        this.bloodClouds.push({
          x: e.x + Math.cos(ang) * dist,
          y: e.y + Math.sin(ang) * dist,
          vx: Math.cos(ang) * (10 + Math.random() * 18),
          vy: Math.sin(ang) * (8 + Math.random() * 14) + 4,
          radius: e.radius * (0.45 + Math.random() * 0.35),
          maxRadius:
            (e.kind === 'shark_boss' ? 125 : isLarge ? 86 : 62) +
            Math.random() * 36,
          life,
          maxLife: life,
          alpha: e.kind === 'shark_boss' ? 0.52 : isLarge ? 0.44 : 0.38,
          hueShift: (Math.random() - 0.5) * 14,
          wobblePhase: Math.random() * Math.PI * 2,
        });
      }
      if (this.bloodClouds.length > 78) {
        this.bloodClouds.splice(0, this.bloodClouds.length - 78);
      }

      // 4. Gradually stain/tint the ambient ocean water crimson!
      const tintGain =
        e.kind === 'shark_boss' ? 0.16 : isLarge ? 0.065 : 0.036;
      this.waterBloodTint = Math.min(0.82, this.waterBloodTint + tintGain);

      // 5. On the Winter Ice Rink, leave rich persistent blood pools & skid splatters on the ice!
      if (this.isWinterEventMode) {
        const poolCount = e.kind === 'shark_boss' ? 6 : isLarge ? 4 : 3;
        const slideAng = Math.atan2(Math.max(25, e.baseSpeed), e.iceSlideVx ?? 0);
        for (let pIdx = 0; pIdx < poolCount; pIdx++) {
          const ang = pIdx === 0 ? slideAng : Math.random() * Math.PI * 2;
          const dist = pIdx === 0 ? 0 : (0.25 + Math.random() * 0.85) * e.radius;
          const baseR =
            pIdx === 0
              ? e.radius * (0.82 + Math.random() * 0.35)
              : e.radius * (0.32 + Math.random() * 0.42);
          this.pushIceBloodSmear({
            x: e.x + Math.cos(ang) * dist,
            y: e.y + Math.sin(ang) * dist,
            radiusX: baseR * (pIdx === 0 ? 1.25 : 1.05 + Math.random() * 0.45),
            radiusY: baseR * (0.72 + Math.random() * 0.25),
            angle: ang,
            alpha: pIdx === 0 ? 0.84 : 0.56 + Math.random() * 0.26,
            kind: 'pool',
            seed: Math.random() * 100,
          });
        }
      }
    }

    // Remaining bright Pixar sparkle/bubble impact particles
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 65 + Math.random() * 210;
      const kind: Particle['kind'] =
        e.kind === 'ink_orb'
          ? 'ink'
          : i % 3 === 0
          ? 'bubble'
          : i % 2 === 0
          ? 'spark'
          : 'streak';
      this.pushParticle({
        x: e.x,
        y: e.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 2.5 + Math.random() * 3.8,
        color: i % 2 === 0 ? e.tint : e.accent,
        alpha: 0.86,
        life: 0.38 + Math.random() * 0.35,
        maxLife: 0.73,
        kind,
        drag: 0.92,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 9,
      });
    }
  }

  private spawnBossDeathShatter(b: OctopusBoss): void {
    const mult = this.getParticleMultiplier();
    const fragCount = 22;
    const bossColors =
      b.style === 'magma_leviathan'
        ? { main: '#ea580c', accent: '#fde047' }
        : b.style === 'pirate_kraken'
        ? { main: '#0f766e', accent: '#5eead4' }
        : b.style === 'sea_lion_king'
        ? { main: '#92400e', accent: '#fde68a' }
        : { main: '#7e22ce', accent: '#e879f9' };

    for (let f = 0; f < fragCount; f++) {
      const ang = (f / fragCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const spd = 110 + Math.random() * 240;
      const shape: EnemyFragment['shape'] =
        f < 2 ? 'eye' : f % 2 === 0 ? 'tentacle' : 'chunk';
      const life = 2.0 + Math.random() * 1.4;
      this.enemyFragments.push({
        x: b.x + Math.cos(ang) * (b.radius * 0.4),
        y: b.y + Math.sin(ang) * (b.radius * 0.4),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        size: shape === 'eye' ? 11 : 14 + Math.random() * 16,
        aspect: shape === 'tentacle' ? 2.1 : 1.15,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() > 0.5 ? 1 : -1) * (3 + Math.random() * 6),
        life,
        maxLife: life,
        color: f % 3 === 0 ? bossColors.accent : bossColors.main,
        accent: bossColors.accent,
        innerColor: '#991b1b',
        shape,
      });
    }

    const drops = Math.max(16, Math.round(42 * mult));
    for (let i = 0; i < drops; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 85 + Math.random() * 280;
      const isRibbon = i % 3 === 0;
      const life = isRibbon ? 0.75 + Math.random() * 0.6 : 1.4 + Math.random() * 1.4;
      this.pushParticle({
        x: b.x + (Math.random() - 0.5) * b.radius * 0.7,
        y: b.y + (Math.random() - 0.5) * b.radius * 0.7,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 3.4 + Math.random() * 5.2,
        color: i % 2 === 0 ? '#dc2626' : '#991b1b',
        alpha: 0.94,
        life,
        maxLife: life,
        kind: isRibbon ? 'blood_streak' : 'blood_drop',
        drag: 0.915,
      });
    }

    for (let c = 0; c < 9; c++) {
      const ang = (c / 9) * Math.PI * 2;
      const dist = 20 + Math.random() * b.radius * 0.6;
      const life = 12 + Math.random() * 5;
      this.bloodClouds.push({
        x: b.x + Math.cos(ang) * dist,
        y: b.y + Math.sin(ang) * dist,
        vx: Math.cos(ang) * (16 + Math.random() * 22),
        vy: Math.sin(ang) * (14 + Math.random() * 18),
        radius: 36 + Math.random() * 24,
        maxRadius: 150 + Math.random() * 65,
        life,
        maxLife: life,
        alpha: 0.56,
        hueShift: (Math.random() - 0.5) * 14,
        wobblePhase: Math.random() * Math.PI * 2,
      });
    }

    this.waterBloodTint = Math.min(0.84, this.waterBloodTint + 0.3);

    if (this.isWinterEventMode) {
      for (let s = 0; s < 10; s++) {
        const ang = (s / 10) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
        const dist = s === 0 ? 0 : 18 + Math.random() * b.radius * 0.95;
        const r = s === 0 ? b.radius * 0.95 : 18 + Math.random() * 28;
        this.pushIceBloodSmear({
          x: b.x + Math.cos(ang) * dist,
          y: b.y + Math.sin(ang) * dist,
          radiusX: r * (1.1 + Math.random() * 0.45),
          radiusY: r * (0.72 + Math.random() * 0.25),
          angle: ang,
          alpha: s === 0 ? 0.9 : 0.62 + Math.random() * 0.24,
          kind: 'pool',
          seed: Math.random() * 100,
        });
      }
    }
  }

  private spawnSplash(x: number, y: number, color: string, count: number): void {
    const scaled = Math.max(2, Math.round(count * this.getParticleMultiplier()));
    for (let i = 0; i < scaled; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 55 + Math.random() * 185;
      this.pushParticle({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 2.4 + Math.random() * 3.6,
        color,
        alpha: 0.92,
        life: 0.32 + Math.random() * 0.28,
        maxLife: 0.6,
        kind: i % 3 === 0 ? 'streak' : i % 2 === 0 ? 'bubble' : 'spark',
        drag: 0.92,
      });
    }
  }

  private spawnStarBurst(x: number, y: number, color: string, count: number): void {
    const scaled = Math.max(2, Math.round(count * this.getParticleMultiplier()));
    for (let i = 0; i < scaled; i++) {
      const ang = (i / scaled) * Math.PI * 2 + Math.random() * 0.35;
      const spd = 80 + Math.random() * 170;
      this.pushParticle({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 3.2 + Math.random() * 3.5,
        color,
        alpha: 0.95,
        life: 0.42 + Math.random() * 0.3,
        maxLife: 0.72,
        kind: 'star',
        drag: 0.93,
        rotation: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 10,
      });
    }
  }

  private spawnCoralDebris(x: number, y: number): void {
    const scaled = Math.max(4, Math.round(14 * this.getParticleMultiplier()));
    this.spawnRingParticle(x, y, 22, '#fb7185');
    for (let i = 0; i < scaled; i++) {
      const ang = -Math.PI * (0.1 + Math.random() * 0.8);
      const spd = 75 + Math.random() * 190;
      this.pushParticle({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 3.5 + Math.random() * 4.5,
        color: i % 2 === 0 ? '#fb7185' : '#fda4af',
        alpha: 0.95,
        life: 0.48 + Math.random() * 0.35,
        maxLife: 0.83,
        kind: i % 3 === 0 ? 'bubble' : 'coral',
        drag: 0.93,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 12,
      });
    }
  }

  private spawnRingParticle(x: number, y: number, size: number, color: string): void {
    this.pushParticle({
      x,
      y,
      vx: 0,
      vy: 0,
      size,
      color,
      alpha: 0.88,
      life: 0.38,
      maxLife: 0.38,
      kind: 'ring',
      drag: 1,
    });
  }

  private spawnHealParticles(): void {
    const count = Math.max(12, Math.round(32 * this.getParticleMultiplier()));
    for (let i = 0; i < count; i++) {
      const x =
        this.metrics.corridorLeft +
        Math.random() * (this.metrics.corridorRight - this.metrics.corridorLeft);
      this.pushParticle({
        x,
        y: this.metrics.fortressWallY - 10 + Math.random() * 28,
        vx: (Math.random() - 0.5) * 36,
        vy: -50 - Math.random() * 85,
        size: 5 + Math.random() * 4.5,
        color: i % 3 === 0 ? '#fde047' : i % 2 === 0 ? '#6ee7b7' : '#67e8f9',
        alpha: 0.96,
        life: 0.95 + Math.random() * 0.5,
        maxLife: 1.45,
        kind: i % 3 === 0 ? 'star' : 'heal',
        drag: 0.98,
        rotation: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 5,
      });
    }
  }

  private addFloatingText(
    x: number,
    y: number,
    text: string,
    color: string,
    scale = 1
  ): void {
    this.floatingTexts.push({
      x,
      y,
      vy: -40,
      text,
      color,
      life: 1.15,
      maxLife: 1.15,
      scale,
    });
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vx *= p.drag;
      p.vy *= p.drag;
      if (p.kind === 'blood_drop') {
        // Gentle underwater buoyancy drift after initial splash burst
        p.vy += 6 * dt;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.rotation !== undefined && p.spin !== undefined) {
        p.rotation += p.spin * dt;
      }
    }

    // Update tumbling dismembered enemy fragments
    for (let i = this.enemyFragments.length - 1; i >= 0; i--) {
      const f = this.enemyFragments[i];
      f.life -= dt;
      if (f.life <= 0) {
        this.enemyFragments.splice(i, 1);
        continue;
      }
      f.vx *= 0.945;
      f.vy = f.vy * 0.945 + 16 * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.rotation += f.spin * dt;
      f.spin *= 0.985;
    }

    // Update slowly diffusing underwater crimson blood clouds
    for (let i = this.bloodClouds.length - 1; i >= 0; i--) {
      const c = this.bloodClouds[i];
      c.life -= dt;
      if (c.life <= 0) {
        this.bloodClouds.splice(i, 1);
        continue;
      }
      c.vx *= 0.965;
      c.vy *= 0.965;
      const sway = Math.sin(this.time * 1.4 + c.wobblePhase) * 6;
      c.x += (c.vx + sway) * dt;
      c.y += (c.vy + 4) * dt;
      const progress = 1 - c.life / c.maxLife;
      const targetR = c.radius + (c.maxRadius - c.radius) * Math.min(1, dt * (1.2 + progress * 0.4));
      c.radius = Math.min(c.maxRadius, targetR);
    }

    // Very slowly clear the ambient crimson water tint when combat pauses
    if (this.waterBloodTint > 0) {
      this.waterBloodTint = Math.max(0, this.waterBloodTint - dt * 0.014);
    }
  }

  private updateFloatingTexts(dt: number): void {
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
        continue;
      }
      ft.y += ft.vy * dt;
    }
  }

  private render(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = Math.max(1, this.canvas.clientWidth || window.innerWidth);
    const cssH = Math.max(1, this.canvas.clientHeight || window.innerHeight);
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }

    // Scale zoomed-out logical world cleanly into full-screen canvas backing store
    const scaleX = targetW / this.metrics.width;
    const scaleY = targetH / this.metrics.height;

    this.ctx.save();
    this.ctx.scale(scaleX, scaleY);

    renderScene(this.ctx, {
      metrics: this.metrics,
      stage: this.stage,
      time: this.time,
      fortressHp: this.fortressHp,
      fortressMaxHp: this.fortressMaxHp,
      fortressHitFlash: this.fortressHitFlash,
      fortressHealFlash: this.fortressHealFlash,
      screenShake: this.screenShake,
      player: this.player,
      companionDrones: this.companionDrones,
      battleAllies: this.battleAllies,
      allyEffects: this.allyEffects,
      fishAppearance: this.options.fish,
      intro: this.intro,
      chest: this.chest,
      chase: this.chase,
      freeRoam: this.freeRoam,
      projectiles: this.projectiles,
      shells: this.shells,
      whirlpools: this.whirlpools,
      enemies: this.enemies,
      boss: this.boss,
      xpPearls: this.xpPearls,
      particles: this.particles,
      enemyFragments: this.enemyFragments,
      bloodClouds: this.bloodClouds,
      iceBloodSmears: this.iceBloodSmears,
      waterBloodTint: this.waterBloodTint,
      floatingTexts: this.floatingTexts,
      ambientBubbles: this.ambientBubbles,
      coralProps: this.coralProps,
      showCrosshair: this.pointerInside && (!this.chase.active || this.freeRoam.active),
      isPlaying: this.phase === 'PLAYING',
      isWinterEventMode: this.isWinterEventMode && this.phase !== 'TITLE',
      language: this.options.language,
    });

    this.ctx.restore();
  }

  private startVictoryChestSequence(): void {
    const b = this.boss;
    const freedX = b.x + (this.player.x - b.x) * 0.45;
    const freedY = this.metrics.fortressWallY - 120;

    b.active = false;
    this.chase.active = false;
    this.projectiles = [];
    this.shells = [];
    this.whirlpools = [];
    this.waveBanner = null;
    this.upgradeNotice = null;
    this.multikillNotice = null;

    const chestX = this.metrics.width / 2;
    const chestY = this.metrics.height * 0.43;

    this.phase = 'CHEST';
    this.chestBurstTriggered = false;
    this.chest = {
      active: true,
      stage: this.stage,
      captiveKind: b.captiveKind,
      phase: 'SWIMMING',
      elapsed: 0,
      openElapsed: 0,
      chestX,
      chestY,
      captiveX: freedX,
      captiveY: freedY,
      playerStartX: this.player.x,
      playerStartY: this.player.y,
      captiveStartX: freedX,
      captiveStartY: freedY,
      lidAngle: 0,
      shakeIntensity: 0,
      glowIntensity: 0.35,
    };

    soundEngine.playChestAppear();
    this.spawnRingParticle(chestX, chestY, 72, '#fde047');
    this.spawnStarBurst(chestX, chestY, '#fde047', 18);
    this.emitHud();
  }

  public openVictoryChest(): void {
    if (this.phase !== 'CHEST' || !this.chest.active) return;
    if (this.chest.phase !== 'READY') return;

    this.chest.phase = 'OPENING';
    this.chest.openElapsed = 0;
    this.chestBurstTriggered = false;
    soundEngine.playChestOpenStart();
    this.addShake(5);
    this.spawnRingParticle(this.chest.chestX, this.chest.chestY, 54, '#fde047');
    this.emitHud();
  }

  public finishChestToVictory(): void {
    if (this.phase !== 'CHEST') return;
    this.chest.active = false;
    this.phase = 'VICTORY';
    this.emitHud();
  }

  private updateChestCutscene(dt: number): void {
    const c = this.chest;
    c.elapsed += dt;
    this.screenShake = Math.max(0, this.screenShake - dt * 22);
    this.player.swimPhase += dt * 9.5;
    this.player.recoil = 0;
    this.player.muzzleFlash = 0;

    const targetPlayerX = c.chestX - 112;
    const targetPlayerY = c.chestY + 26;
    const targetCaptiveX = c.chestX + 112;
    const targetCaptiveY = c.chestY + 26;

    if (c.phase === 'SWIMMING') {
      const swimDuration = 1.5;
      const frac = Math.min(1, c.elapsed / swimDuration);
      const ease = 1 - Math.pow(1 - frac, 3);

      const prevPx = this.player.x;
      const prevPy = this.player.y;
      this.player.x = c.playerStartX + (targetPlayerX - c.playerStartX) * ease;
      this.player.y =
        c.playerStartY +
        (targetPlayerY - c.playerStartY) * ease -
        Math.sin(frac * Math.PI) * 28;
      this.player.angle = Math.atan2(
        this.player.y - prevPy || -1,
        this.player.x - prevPx || 1
      );

      c.captiveX = c.captiveStartX + (targetCaptiveX - c.captiveStartX) * ease;
      c.captiveY =
        c.captiveStartY +
        (targetCaptiveY - c.captiveStartY) * ease -
        Math.sin(frac * Math.PI) * 24;

      c.glowIntensity = 0.35 + ease * 0.25;

      if (Math.random() < dt * 7 * this.getParticleMultiplier()) {
        this.pushParticle({
          x: (this.player.x + c.captiveX) * 0.5 + (Math.random() - 0.5) * 90,
          y: (this.player.y + c.captiveY) * 0.5 - 12,
          vx: (Math.random() - 0.5) * 28,
          vy: -42 - Math.random() * 28,
          size: 7,
          color: Math.random() > 0.45 ? '#f472b6' : '#fde047',
          alpha: 0.92,
          life: 0.85,
          maxLife: 0.85,
          kind: Math.random() > 0.45 ? 'heart' : 'star',
          drag: 0.97,
        });
      }

      if (frac >= 1) {
        c.phase = 'READY';
        this.player.angle = -0.14;
        this.spawnRingParticle(c.chestX, c.chestY, 84, '#fde047');
        this.spawnStarBurst(c.chestX, c.chestY, '#fde047', 16);
        this.emitHud();
      }
    } else if (c.phase === 'READY') {
      this.player.x = targetPlayerX + Math.sin(this.time * 2.8) * 5;
      this.player.y = targetPlayerY + Math.cos(this.time * 3.4) * 5;
      this.player.angle = Math.atan2(
        c.chestY - this.player.y,
        c.chestX - this.player.x
      );
      c.captiveX = targetCaptiveX + Math.cos(this.time * 2.6) * 5;
      c.captiveY = targetCaptiveY + Math.sin(this.time * 3.2) * 5;
      c.glowIntensity = 0.55 + Math.sin(this.time * 4.5) * 0.16;

      if (Math.random() < dt * 5.5 * this.getParticleMultiplier()) {
        const ang = Math.random() * Math.PI * 2;
        this.pushParticle({
          x: c.chestX + Math.cos(ang) * (34 + Math.random() * 28),
          y: c.chestY + Math.sin(ang) * (20 + Math.random() * 18),
          vx: Math.cos(ang) * 18,
          vy: -36 - Math.random() * 24,
          size: 3 + Math.random() * 3.2,
          color: Math.random() > 0.35 ? '#fde047' : '#67e8f9',
          alpha: 0.9,
          life: 0.65,
          maxLife: 0.65,
          kind: 'star',
          drag: 0.96,
          rotation: Math.random() * Math.PI,
          spin: (Math.random() - 0.5) * 8,
        });
      }
    } else if (c.phase === 'OPENING') {
      c.openElapsed += dt;
      this.player.x = targetPlayerX - Math.min(18, c.openElapsed * 14);
      this.player.y = targetPlayerY + Math.sin(this.time * 8) * 3;
      this.player.angle = Math.atan2(
        c.chestY - this.player.y,
        c.chestX - this.player.x
      );
      c.captiveX = targetCaptiveX + Math.min(18, c.openElapsed * 14);
      c.captiveY = targetCaptiveY + Math.cos(this.time * 8) * 3;

      if (c.openElapsed < 0.72) {
        const build = c.openElapsed / 0.72;
        c.shakeIntensity = 2.5 + build * 9.5;
        c.glowIntensity = 0.65 + build * 0.6;
        c.lidAngle = build * 0.12;
        if (Math.random() < dt * 26 * this.getParticleMultiplier()) {
          this.pushParticle({
            x: c.chestX + (Math.random() - 0.5) * 76,
            y: c.chestY - 8,
            vx: (Math.random() - 0.5) * 150,
            vy: -90 - Math.random() * 140,
            size: 3.4 + Math.random() * 3.5,
            color: Math.random() > 0.4 ? '#fef08a' : '#38bdf8',
            alpha: 0.95,
            life: 0.55,
            maxLife: 0.55,
            kind: 'spark',
            drag: 0.94,
          });
        }
      } else {
        if (!this.chestBurstTriggered) {
          this.chestBurstTriggered = true;
          this.addShake(15);
          this.spawnRingParticle(c.chestX, c.chestY - 12, 130, '#fde047');
          this.spawnRingParticle(c.chestX, c.chestY - 12, 92, '#38bdf8');
          this.spawnStarBurst(c.chestX, c.chestY - 14, '#fde047', 30);
          this.spawnStarBurst(c.chestX, c.chestY - 14, '#f472b6', 18);
          for (let h = 0; h < 10; h++) {
            const ang = -Math.PI * (0.15 + (h / 9) * 0.7);
            const spd = 120 + Math.random() * 130;
            this.pushParticle({
              x: c.chestX,
              y: c.chestY - 10,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              size: 8.5,
              color: h % 2 === 0 ? '#f472b6' : '#fde047',
              alpha: 0.98,
              life: 1.05,
              maxLife: 1.05,
              kind: h % 2 === 0 ? 'heart' : 'star',
              drag: 0.95,
              rotation: Math.random() * Math.PI,
              spin: (Math.random() - 0.5) * 8,
            });
          }
        }
        const popFrac = Math.min(1, (c.openElapsed - 0.72) / 0.55);
        const popEase = 1 - Math.pow(1 - popFrac, 3);
        c.shakeIntensity = Math.max(0, (1 - popFrac) * 8);
        c.lidAngle = 0.12 + popEase * 0.88;
        c.glowIntensity = 1.35;

        if (c.openElapsed >= 1.38) {
          c.phase = 'OPENED';
          c.lidAngle = 1;
          c.shakeIntensity = 0;
          this.emitHud();
        }
      }
    } else if (c.phase === 'OPENED') {
      c.lidAngle = 1;
      c.glowIntensity = 1.1 + Math.sin(this.time * 4) * 0.15;
    }

    this.updateParticles(dt);
    this.updateFloatingTexts(dt);

    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.08) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  }

  private updateIntroCutscene(dt: number): void {
    const stageText = getTranslations(this.options.language).stages[this.stage];
    const intro = this.intro;
    intro.elapsed += dt;
    this.screenShake = Math.max(0, this.screenShake - dt * 24);
    this.player.swimPhase += dt * 9;

    const cx = this.metrics.width / 2;
    const py = this.metrics.playerY;
    const e = intro.elapsed;

    // Act 1 (0 - 1.5s): Peaceful moment with Princess / Fish Wife & floating hearts
    if (e < 1.5) {
      this.introCaption = stageText.introCaptions.peaceful;
      this.player.x = cx - 44 + Math.sin(e * 3.5) * 6;
      this.player.y = py;
      this.player.angle = -0.15;
      intro.princessX = cx + 48 + Math.cos(e * 3.2) * 5;
      intro.princessY = py - 12 + Math.sin(e * 4) * 4;
      intro.princessScared = false;
      intro.princessGrabbed = false;
      intro.bossVisible = false;
      intro.speechSpeaker = null;
      intro.speechText = null;

      if (Math.random() < dt * 4.5) {
        this.pushParticle({
          x: cx + (Math.random() - 0.5) * 32,
          y: py - 24,
          vx: (Math.random() - 0.5) * 18,
          vy: -36 - Math.random() * 24,
          size: 7,
          color: '#f472b6',
          alpha: 0.9,
          life: 0.9,
          maxLife: 0.9,
          kind: 'heart',
          drag: 0.98,
        });
      }
    }
    // Act 2 (1.5 - 3.0s): Stage Boss swoops down from above!
    else if (e < 3.0) {
      if (!this.introDangerPlayed) {
        this.introDangerPlayed = true;
        soundEngine.playIntroDanger();
        this.addShake(8);
      }
      this.introCaption = stageText.introCaptions.ambush;
      const frac = Math.min(1, (e - 1.5) / 1.15);
      const easeOut = 1 - Math.pow(1 - frac, 3);
      intro.bossVisible = true;
      intro.bossX = cx + 38;
      intro.bossY = -160 + (py - 115 - -160) * easeOut;
      intro.princessScared = true;
      intro.princessGrabbed = false;
      intro.princessX = cx + 52 + Math.sin(e * 28) * 3;
      intro.princessY = py - 14;
      this.player.x = cx - 44 - easeOut * 42;
      this.player.angle = Math.atan2(intro.bossY - py, intro.bossX - this.player.x);
      intro.speechSpeaker = 'princess';
      intro.speechText = stageText.introSpeech.captiveHelp;
    }
    // Act 3 (3.0 - 4.7s): Boss grabs Princess / Wife and flies upward laughing!
    else if (e < 4.7) {
      if (!this.introGaspPlayed) {
        this.introGaspPlayed = true;
        soundEngine.playPrincessGasp();
        this.addShake(11);
        this.spawnRingParticle(intro.princessX, intro.princessY, 44, '#f472b6');
      }
      this.introCaption = stageText.introCaptions.kidnap;
      const frac = Math.min(1, (e - 3.0) / 1.65);
      const easeIn = frac * frac;
      intro.bossVisible = true;
      intro.princessScared = true;
      intro.princessGrabbed = true;
      intro.bossX = cx + 38 + Math.sin(e * 4) * 26;
      intro.bossY = py - 115 - easeIn * (py + 210);
      intro.princessX = intro.bossX + 44;
      intro.princessY = intro.bossY + 62;
      this.player.x = cx - 86 + frac * 42;
      this.player.angle = -Math.PI / 2 + 0.14;
      intro.speechSpeaker = e < 3.8 ? 'boss' : 'princess';
      intro.speechText =
        e < 3.8 ? stageText.introSpeech.bossLaugh : stageText.introSpeech.captiveHelp;

      const trailColor =
        this.stage === 2
          ? '#10b981'
          : this.stage === 3
          ? '#f97316'
          : this.stage === 4
          ? '#ef4444'
          : this.stage === 5
          ? '#f59e0b'
          : this.stage === 6
          ? '#2dd4bf'
          : '#7e22ce';
      if (Math.random() < dt * 20) {
        this.pushParticle({
          x: intro.bossX + (Math.random() - 0.5) * 65,
          y: intro.bossY + 40,
          vx: (Math.random() - 0.5) * 45,
          vy: 35 + Math.random() * 45,
          size: 5 + Math.random() * 4,
          color: trailColor,
          alpha: 0.72,
          life: 0.6,
          maxLife: 0.6,
          kind: 'ink',
          drag: 0.94,
        });
      }
    }
    // Act 4 (4.7 - 5.8s): Hero rallies & launches into Stage!
    else if (e < intro.duration) {
      if (!this.introLaunchPlayed) {
        this.introLaunchPlayed = true;
        soundEngine.playHeroLaunch();
        this.spawnRingParticle(cx, py, 56, '#67e8f9');
        this.spawnStarBurst(cx, py, '#fde047', 14);
      }
      this.introCaption = stageText.introCaptions.chase;
      intro.bossVisible = false;
      intro.princessY = -200;
      const frac = Math.min(1, (e - 4.7) / 0.6);
      this.player.x = cx - 44 * (1 - frac);
      this.player.y = py - Math.sin(frac * Math.PI) * 16;
      this.player.angle = -Math.PI / 2;
      intro.speechSpeaker = 'hero';
      intro.speechText = stageText.introSpeech.heroCharge;
    } else {
      this.beginStagePlay();
      this.emitHud();
      return;
    }

    this.updateParticles(dt);

    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.08) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  }

  private emitHud(): void {
    this.onHudUpdate({
      phase: this.phase,
      stage: this.stage,
      fortressHp: Math.round(this.fortressHp),
      fortressMaxHp: Math.round(this.fortressMaxHp),
      level: this.fishProfile.level,
      xp: Math.round(this.fishProfile.xp),
      xpToNext: getXpToNextProfileLevel(this.fishProfile.level),
      score: Math.round(this.score),
      nextUpgradeScore: this.getNextUpgradeScore(),
      wave: this.wave,
      totalWaves: getTotalWavesForStage(this.stage),
      waveBanner: this.waveBanner,
      upgradeNotice: this.upgradeNotice,
      multikillNotice: this.multikillNotice,
      introCaption: this.introCaption,
      chestPhase: this.phase === 'CHEST' ? this.chest.phase : null,
      defeatedCount: this.defeatedCount,
      maxMultikill: this.maxMultikill,
      bossActive: this.boss.active,
      bossHp: Math.round(this.boss.hp),
      bossMaxHp: Math.round(this.boss.maxHp),
      bossEnraged: this.boss.enraged,
      powers: { ...this.powers },
      bonusStreams: this.bonusStreams,
      rapidFireRank: this.rapidFireRank,
      shellCooldownRatio:
        this.powers.shell > 0
          ? Math.max(0, Math.min(1, 1 - this.shellCooldown / this.shellMaxCooldown))
          : 0,
      whirlpoolCooldownRatio:
        this.powers.whirlpool > 0
          ? Math.max(
              0,
              Math.min(1, 1 - this.whirlpoolCooldown / this.whirlpoolMaxCooldown)
            )
          : 0,
      autoFire: this.options.autoFire,
      elapsedSeconds: Math.floor(this.elapsedSeconds),
      flawlessWavesInRun: this.flawlessWavesInRun,
      isChaseMode:
        isChaseStage(this.stage) &&
        this.phase !== 'TITLE' &&
        !this.freeRoam.active &&
        !this.isEndlessMode,
      isHybridFinalMode:
        isHybridFinalStage(this.stage) &&
        this.phase !== 'TITLE' &&
        !this.freeRoam.active &&
        !this.isEndlessMode,
      isFreeRoamMode: this.freeRoam.active && this.phase !== 'TITLE',
      isEndlessMode: this.isEndlessMode && this.phase !== 'TITLE',
      isWinterEventMode: this.isWinterEventMode && this.phase !== 'TITLE',
      winterSnowflakesEarned: this.winterSnowflakesEarned,
      endlessBossCount: this.endlessBossesDefeated,
      freeRoamZone: this.freeRoam.zone,
      freeRoamEliteKills: this.freeRoam.eliteKills,
      freeRoamBossCountdown:
        this.freeRoam.active && !this.boss.active
          ? Math.max(0, Math.ceil(this.freeRoam.bossTimer))
          : 0,
      freeRoamBossName:
        this.freeRoam.active && this.boss.active ? this.freeRoamBossName : null,
      freeRoamExitProgress: this.freeRoam.active ? this.freeRoam.exitHoldProgress : 0,
      sharksDefeated: this.hybridSharksDefeated,
      sharksTotal: 3,
      runXpEarned: this.runXpEarned,
      chaseProgress: this.chase.targetDistance > 0
        ? Math.max(0, Math.min(1, this.chase.distance / this.chase.targetDistance))
        : 0,
      chaseDistance: Math.round(this.chase.distance),
      chaseTargetDistance: Math.round(this.chase.targetDistance),
      chaseSpeedKmh: Math.round(this.chase.speed * 0.24),
      chaseHearts: this.chase.hearts,
      chaseMaxHearts: this.chase.maxHearts,
      chaseHasShield: this.chase.hasShield,
      chaseTurboEnergy: Math.max(0, Math.min(1, this.chase.turboEnergy / 100)),
      chaseTurboActive: this.chase.turboActive,
      chaseCombo: this.chase.combo,
      chaseSector: this.chase.sector,
      chaseRings: this.chase.ringsCollected,
      droneCount: this.companionDrones.length,
      activeBoosts: [...this.activeStageBoosts],
    });
  }

  private updateFreeRoamMode(dt: number): void {
    const fr = this.freeRoam;
    const ch = this.chase;

    ch.invulnTimer = Math.max(0, ch.invulnTimer - dt);
    ch.hitFlash = Math.max(0, ch.hitFlash - dt * 2.6);

    for (let i = ch.afterimages.length - 1; i >= 0; i--) {
      ch.afterimages[i].alpha -= dt * 3.8;
      if (ch.afterimages[i].alpha <= 0) ch.afterimages.splice(i, 1);
    }

    // Turbo dash controls (Shift or bottom TURBO button)
    const turboInput = this.keysPressed.has('shift') || ch.turboManualHeld;
    if (turboInput && ch.turboEnergy > 6) {
      if (!ch.turboActive) {
        soundEngine.playChaseDash();
      }
      ch.turboActive = true;
      ch.turboEnergy = Math.max(0, ch.turboEnergy - 32 * dt);
    } else {
      ch.turboActive = false;
      ch.turboEnergy = Math.min(100, ch.turboEnergy + 18 * dt);
    }

    const moveSpeed = ch.turboActive ? 470 : 295;
    let keyX = 0;
    let keyY = 0;
    if (this.keysPressed.has('a') || this.keysPressed.has('arrowleft')) keyX -= 1;
    if (this.keysPressed.has('d') || this.keysPressed.has('arrowright')) keyX += 1;
    if (this.keysPressed.has('w') || this.keysPressed.has('arrowup')) keyY -= 1;
    if (this.keysPressed.has('s') || this.keysPressed.has('arrowdown')) keyY += 1;

    // Combine Virtual Joystick + Keyboard inputs smoothly
    let moveX = this.freeRoamMoveX + keyX;
    let moveY = this.freeRoamMoveY + keyY;
    const moveMag = Math.hypot(moveX, moveY);
    const isMoving = moveMag > 0.08;
    if (isMoving) {
      const clampedMag = Math.min(1, moveMag);
      const nx = moveX / moveMag;
      const ny = moveY / moveMag;
      this.player.x += nx * moveSpeed * clampedMag * dt;
      this.player.y += ny * moveSpeed * clampedMag * dt;
      this.freeRoamLastSwimAngle = Math.atan2(ny, nx);
    }

    this.player.x = Math.max(46, Math.min(fr.worldWidth - 46, this.player.x));
    this.player.y = Math.max(46, Math.min(fr.worldHeight - 46, this.player.y));

    // Smooth camera follow centered on player, clamped cleanly to world boundaries
    const maxCamX = Math.max(0, fr.worldWidth - this.metrics.width);
    const maxCamY = Math.max(0, fr.worldHeight - this.metrics.height);
    const targetCamX = Math.max(
      0,
      Math.min(maxCamX, this.player.x - this.metrics.width / 2)
    );
    const targetCamY = Math.max(
      0,
      Math.min(maxCamY, this.player.y - this.metrics.height / 2)
    );
    const camBlend = 1 - Math.exp(-8.5 * dt);
    fr.cameraX += (targetCamX - fr.cameraX) * camBlend;
    fr.cameraY += (targetCamY - fr.cameraY) * camBlend;

    // Update biome zone
    fr.zone = this.getFreeRoamZoneAt(
      this.player.x,
      this.player.y,
      fr.worldWidth,
      fr.worldHeight
    );

    // Smart 360° Aiming:
    // - If using Fire button / Joystick / Space / AutoFire, auto-lock onto nearest enemy or Boss within 640px;
    //   if none are close, aim cleanly in the swimming direction!
    // - If actively aiming with desktop mouse cursor (and not holding Fire button), aim at cursor!
    const usingManualMouseAim =
      this.pointerInside &&
      !this.freeRoamFireHeld &&
      Math.hypot(this.freeRoamMoveX, this.freeRoamMoveY) < 0.08 &&
      this.time - this.freeRoamLastPointerAimTime < 1.2;

    let aimX = this.player.x + Math.cos(this.freeRoamLastSwimAngle) * 220;
    let aimY = this.player.y + Math.sin(this.freeRoamLastSwimAngle) * 220;

    if (usingManualMouseAim) {
      aimX = Math.max(
        24,
        Math.min(fr.worldWidth - 24, fr.cameraX + this.pointerNormX * this.metrics.width)
      );
      aimY = Math.max(
        24,
        Math.min(fr.worldHeight - 24, fr.cameraY + this.pointerNormY * this.metrics.height)
      );
    } else {
      let nearestDist = 640;
      let foundTarget = false;
      for (const e of this.enemies) {
        if (e.kind === 'ink_orb') continue;
        const d = Math.hypot(e.x - this.player.x, e.y - this.player.y);
        if (d < nearestDist) {
          nearestDist = d;
          aimX = e.x;
          aimY = e.y;
          foundTarget = true;
        }
      }
      if (this.boss.active && !this.boss.defeated) {
        const bd = Math.hypot(this.boss.x - this.player.x, this.boss.y - this.player.y);
        if (bd < 720 && (!foundTarget || bd < nearestDist * 1.35)) {
          aimX = this.boss.x;
          aimY = this.boss.y;
        }
      }
    }

    this.player.aimX = Math.max(24, Math.min(fr.worldWidth - 24, aimX));
    this.player.aimY = Math.max(24, Math.min(fr.worldHeight - 24, aimY));
    const adx = this.player.aimX - this.player.x;
    const ady = this.player.aimY - this.player.y;
    if (Math.hypot(adx, ady) > 8) {
      this.player.angle = Math.atan2(ady, adx);
    }

    this.player.swimPhase += dt * (ch.turboActive ? 22 : isMoving ? 15 : 8);
    this.player.recoil = Math.max(0, this.player.recoil - dt * 8);
    this.player.muzzleFlash = Math.max(0, this.player.muzzleFlash - dt * 14);

    if (ch.turboActive && Math.random() < dt * 28) {
      ch.afterimages.push({
        x: this.player.x,
        y: this.player.y,
        angle: this.player.angle,
        alpha: 0.9,
      });
      if (ch.afterimages.length > 7) ch.afterimages.shift();
    }

    // Primary weapon firing (Dedicated Fire Button, Space, Auto-Fire, or desktop mouse click)
    this.player.fireCooldown -= dt;
    const wantsFire =
      this.freeRoamFireHeld ||
      this.pointerDown ||
      this.keysPressed.has(' ') ||
      this.options.autoFire;
    if (wantsFire && this.player.fireCooldown <= 0) {
      this.fireProjectileStream();
    }

    // Companion drones, Tavern combat allies, profile skills, projectiles, shells, whirlpools
    this.updateCompanionDrones(dt);
    this.updateBattleAllies(dt);
    this.updatePowers(dt);
    this.updateProjectiles(dt);
    this.updateShells(dt);
    this.updateWhirlpools(dt);

    // Director: keep ocean lively with enemies, 1-Minute Ocean Bosses & healing orbs
    this.updateFreeRoamDirector(dt);
    this.updateFreeRoamBoss(dt);
    this.updateFreeRoamEnemies(dt);
    this.updateXpPearls(dt);
    this.updateParticles(dt);
    this.updateFloatingTexts(dt);

    // Sanctuary Return Portal (In-World Free-Roam Exit Zone)
    const distToExit = Math.hypot(
      this.player.x - fr.exitPortalX,
      this.player.y - fr.exitPortalY
    );
    if (distToExit <= fr.exitPortalRadius) {
      if (!this.freeRoamExitSoundPlayed) {
        this.freeRoamExitSoundPlayed = true;
        soundEngine.playUiClick();
      }
      fr.exitHoldProgress = Math.min(1, fr.exitHoldProgress + dt / 1.8);
      if (fr.exitHoldProgress >= 1) {
        this.exitFreeRoamSafely();
      }
    } else {
      this.freeRoamExitSoundPlayed = false;
      fr.exitHoldProgress = Math.max(0, fr.exitHoldProgress - dt * 1.4);
    }
  }

  private updateFreeRoamDirector(dt: number): void {
    const fr = this.freeRoam;

    // Every 30 seconds on the Free-Roam map, enemy count scales up by +10% and strength by +5% (compounding)
    const swarmTier = Math.floor(this.elapsedSeconds / 30);
    const enemyCountMult = Math.pow(1.1, swarmTier);
    const enemyStrengthMult = Math.pow(1.05, swarmTier);
    const targetMaxEnemies = Math.min(110, Math.round(20 * enemyCountMult));

    if (swarmTier > this.freeRoamSwarmTier) {
      const tiersGained = swarmTier - this.freeRoamSwarmTier;
      this.freeRoamSwarmTier = swarmTier;
      const stepStrengthBoost = Math.pow(1.05, tiersGained);
      // Immediately strengthen active roaming enemies by +5% per elapsed 30s tier
      for (const e of this.enemies) {
        if (e.kind === 'ink_orb') continue;
        e.maxHp = Math.max(1, Math.round(e.maxHp * stepStrengthBoost));
        e.hp = Math.max(1, Math.round(e.hp * stepStrengthBoost));
        e.damage = Math.max(1, Math.round(e.damage * stepStrengthBoost));
      }
      const countPctLabel = Math.round(enemyCountMult * 100);
      const strengthPctLabel = Math.round(enemyStrengthMult * 100);
      if (!this.boss.active) {
        this.showWaveBanner(
          this.options.language === 'pl'
            ? `ŁAWICA ROŚNIE! +10% ILOŚCI (${countPctLabel}%) · +5% SIŁY (${strengthPctLabel}%)`
            : `SWARM SURGE! +10% COUNT (${countPctLabel}%) · +5% POWER (${strengthPctLabel}%)`
        );
      }
      // Spawn an immediate reinforcement pack when the 30s escalation hits
      const currentNormal = this.enemies.filter(
        (e) => e.kind !== 'shark_boss' && e.kind !== 'ink_orb'
      ).length;
      const deficit = targetMaxEnemies - currentNormal;
      if (deficit > 0) {
        this.spawnFreeRoamEnemyPack(Math.min(deficit, Math.max(2, Math.round(2 * enemyCountMult))));
      }
    }

    // Keep roaming enemies populated up to the dynamic +10%/30s cap
    this.freeRoamSpawnTimer -= dt;
    if (this.freeRoamSpawnTimer <= 0) {
      const normalCount = this.enemies.filter(
        (e) => e.kind !== 'shark_boss' && e.kind !== 'ink_orb'
      ).length;
      if (normalCount < targetMaxEnemies) {
        const basePack = normalCount < targetMaxEnemies * 0.55 ? 3 : 2;
        const scaledPack = Math.min(
          8,
          Math.max(basePack, Math.round(basePack * enemyCountMult))
        );
        const toSpawn = Math.min(scaledPack, targetMaxEnemies - normalCount);
        if (toSpawn > 0) {
          this.spawnFreeRoamEnemyPack(toSpawn);
        }
      }
      this.freeRoamSpawnTimer = Math.max(0.85, 2.5 / Math.sqrt(enemyCountMult));
    }

    // Full Rotating Ocean Boss every 60 seconds!
    if (!this.boss.active) {
      fr.bossTimer = Math.max(0, fr.bossTimer - dt);
      if (fr.bossTimer <= 0) {
        this.spawnFreeRoamBoss();
      }
    }

    // Spawn & collect Healing Coral Orbs
    this.freeRoamHealTimer -= dt;
    if (this.freeRoamHealTimer <= 0 && fr.healOrbs.length < 5) {
      this.freeRoamHealTimer = 14;
      const ox = 160 + Math.random() * (fr.worldWidth - 320);
      const oy = 160 + Math.random() * (fr.worldHeight - 320);
      fr.healOrbs.push({
        id: this.nextEntityId++,
        x: ox,
        y: oy,
        radius: 16,
        phase: Math.random() * Math.PI * 2,
      });
    }

    for (let i = fr.healOrbs.length - 1; i >= 0; i--) {
      const orb = fr.healOrbs[i];
      if (Math.hypot(orb.x - this.player.x, orb.y - this.player.y) <= orb.radius + 26) {
        const before = this.fortressHp;
        this.fortressHp = Math.min(this.fortressMaxHp, this.fortressHp + 45);
        const healed = Math.round(this.fortressHp - before);
        if (healed <= 0) {
          this.chase.hasShield = true;
        }
        soundEngine.playRepair();
        this.spawnRingParticle(orb.x, orb.y, 44, '#4ade80');
        this.spawnStarBurst(orb.x, orb.y, '#86efac', 10);
        this.addFloatingText(
          this.player.x,
          this.player.y - 34,
          healed > 0
            ? getTranslations(this.options.language).freeRoamHealPickup
            : 'SHIELD!',
          '#4ade80',
          1.12
        );
        fr.healOrbs.splice(i, 1);
      }
    }
  }

  private spawnFreeRoamEnemyPack(count: number): void {
    const fr = this.freeRoam;
    const angle = Math.random() * Math.PI * 2;
    const dist = 460 + Math.random() * 440;
    const baseX = Math.max(
      110,
      Math.min(fr.worldWidth - 110, this.player.x + Math.cos(angle) * dist)
    );
    const baseY = Math.max(
      110,
      Math.min(fr.worldHeight - 110, this.player.y + Math.sin(angle) * dist)
    );
    // Avoid spawning right on top of the player if clamped near a corner
    if (Math.hypot(baseX - this.player.x, baseY - this.player.y) < 340) return;

    const zone = this.getFreeRoamZoneAt(baseX, baseY, fr.worldWidth, fr.worldHeight);
    const pools: Record<FreeRoamZone, EnemyKind[]> = {
      center: ['dartfish', 'jellyfish', 'stingray', 'puffer'],
      kelp: ['stingray', 'crab', 'angler', 'jellyfish'],
      wreck: ['barracuda', 'seagull', 'jellyfish', 'crab'],
      volcano: ['puffer', 'barracuda', 'dartfish', 'crab'],
      abyss: ['angler', 'jellyfish', 'puffer', 'barracuda'],
    };
    const pool = pools[zone];

    for (let i = 0; i < count; i++) {
      const kind = pool[Math.floor(Math.random() * pool.length)];
      const ex = Math.max(
        70,
        Math.min(fr.worldWidth - 70, baseX + (Math.random() - 0.5) * 140)
      );
      const ey = Math.max(
        70,
        Math.min(fr.worldHeight - 70, baseY + (Math.random() - 0.5) * 140)
      );
      const enemy = this.createEnemy(kind, ex, ey);
      // Scale Free-Roam enemies by player level + compounding +5% strength every 30s
      const swarmTier = Math.floor(this.elapsedSeconds / 30);
      const strengthMult = Math.pow(1.05, swarmTier);
      const scale = 1 + Math.min(1.4, (this.fishProfile.level - 1) * 0.08);
      enemy.hp = Math.max(1, Math.round(enemy.hp * scale * strengthMult));
      enemy.maxHp = enemy.hp;
      enemy.damage = Math.max(1, Math.round(enemy.damage * strengthMult));
      enemy.xpValue = Math.round(enemy.xpValue * 1.25);
      this.enemies.push(enemy);
    }
  }

  private spawnFreeRoamBoss(): void {
    const fr = this.freeRoam;
    fr.bossCount += 1;

    const rotation: { style: BossStyle; stageNum: StageNumber }[] = [
      { style: 'octopus', stageNum: 1 },
      { style: 'pirate_kraken', stageNum: 2 },
      { style: 'magma_leviathan', stageNum: 3 },
      { style: 'giant_squid', stageNum: 4 },
      { style: 'sea_lion_king', stageNum: 5 },
      { style: 'camo_octopus', stageNum: 6 },
    ];
    const pick = rotation[(fr.bossCount - 1) % rotation.length];
    const t = getTranslations(this.options.language);
    this.freeRoamBossName = `${t.stages[pick.stageNum].bossName} #${fr.bossCount}`;

    const angle = Math.random() * Math.PI * 2;
    const sx = Math.max(
      200,
      Math.min(fr.worldWidth - 200, this.player.x + Math.cos(angle) * 560)
    );
    const sy = Math.max(
      200,
      Math.min(fr.worldHeight - 200, this.player.y + Math.sin(angle) * 560)
    );

    const boss = this.createInitialBoss(pick.stageNum);
    boss.active = true;
    boss.defeated = false;
    boss.defeatTimer = 0;
    boss.style = pick.style;
    boss.x = sx;
    boss.y = sy;
    boss.targetY = sy;
    boss.radius = 68;
    const swarmTier = Math.floor(this.elapsedSeconds / 30);
    const strengthMult = Math.pow(1.05, swarmTier);
    const levelScale = 1 + Math.min(1.8, (this.fishProfile.level - 1) * 0.09);
    const bossHp = Math.round((860 + (fr.bossCount - 1) * 320) * levelScale * strengthMult);
    boss.hp = bossHp;
    boss.maxHp = bossHp;
    boss.inkCooldown = 2.2;
    boss.tentacleSwipeTimer = 7.5;
    boss.enraged = false;
    this.boss = boss;

    const warnBanner =
      this.options.language === 'pl'
        ? `NADPŁYWA BOSS: ${this.freeRoamBossName}! (+1 ZŁOTA MONETA)`
        : `BOSS INCOMING: ${this.freeRoamBossName}! (+1 GOLD COIN)`;
    this.showWaveBanner(warnBanner);
    soundEngine.playBossArrival();
    this.addShake(10);
    this.spawnRingParticle(sx, sy, 110, '#e879f9');
    this.emitHud();
  }

  private updateFreeRoamBoss(dt: number): void {
    const b = this.boss;
    if (!b.active) return;

    b.hitFlash = Math.max(0, b.hitFlash - dt * 6);
    b.phase += dt * (b.enraged ? 3.1 : 2.1);

    if (b.defeated) {
      b.defeatTimer += dt;
      if (Math.random() < dt * 16) {
        this.spawnStarBurst(
          b.x + (Math.random() - 0.5) * 90,
          b.y + (Math.random() - 0.5) * 90,
          '#fde047',
          5
        );
      }
      if (b.defeatTimer >= 1.35) {
        b.active = false;
        b.defeated = false;
        this.freeRoamBossName = null;
        this.freeRoam.bossTimer = 60;
        this.emitHud();
      }
      return;
    }

    if (!b.enraged && b.hp <= b.maxHp * 0.5) {
      b.enraged = true;
      this.addShake(10);
      this.spawnRingParticle(b.x, b.y, 100, '#fb7185');
      this.addFloatingText(
        b.x,
        b.y - 60,
        `${getTranslations(this.options.language).enraged}!`,
        '#fb7185',
        1.3
      );
    }

    const fr = this.freeRoam;
    const dx = this.player.x - b.x;
    const dy = this.player.y - b.y;
    const dist = Math.hypot(dx, dy) || 1;

    // Smooth open-ocean pursuit with menacing figure-8 weaving
    const chaseSpeed = b.enraged ? 132 : 98;
    const perpX = -dy / dist;
    const perpY = dx / dist;
    const weave = Math.sin(b.phase * 1.2) * 0.35;
    if (dist > 155) {
      b.x += ((dx / dist) + perpX * weave) * chaseSpeed * dt;
      b.y += ((dy / dist) + perpY * weave) * chaseSpeed * dt;
    } else {
      b.x += perpX * chaseSpeed * 0.85 * dt;
      b.y += perpY * chaseSpeed * 0.85 * dt;
    }
    b.x = Math.max(96, Math.min(fr.worldWidth - 96, b.x));
    b.y = Math.max(96, Math.min(fr.worldHeight - 96, b.y));

    // Contact collision with player
    if (dist <= b.radius + 22 && this.chase.invulnTimer <= 0) {
      if (this.chase.hasShield) {
        this.chase.hasShield = false;
        this.chase.invulnTimer = 0.85;
        this.spawnRingParticle(this.player.x, this.player.y, 48, '#67e8f9');
        soundEngine.playShellBounce();
      } else {
        const strengthMult = Math.pow(1.05, Math.floor(this.elapsedSeconds / 30));
        const dmg = Math.max(1, Math.round((b.enraged ? 24 : 18) * strengthMult));
        this.fortressHp = Math.max(0, this.fortressHp - dmg);
        this.chase.invulnTimer = 0.9;
        this.chase.hitFlash = 0.95;
        this.addShake(11);
        soundEngine.playFortressHit();
        this.addFloatingText(this.player.x, this.player.y - 32, `-${dmg}`, '#fb7185', 1.22);
        if (this.fortressHp <= 0) {
          this.phase = 'GAME_OVER';
          soundEngine.playGameOver();
          this.emitHud();
          return;
        }
      }
    }

    // Radial ink orb barrage when within engagement distance
    b.inkCooldown -= dt;
    if (b.inkCooldown <= 0 && dist < 760) {
      b.inkCooldown = b.enraged ? 2.1 : 2.9;
      const orbCount = b.enraged ? 5 : 3;
      const baseAngle = Math.atan2(dy, dx);
      const spread = b.enraged ? 0.28 : 0.24;
      const strengthMult = Math.pow(1.05, Math.floor(this.elapsedSeconds / 30));
      for (let k = 0; k < orbCount; k++) {
        const offset = (k - (orbCount - 1) / 2) * spread;
        const a = baseAngle + offset;
        const orb = this.createEnemy('ink_orb', b.x, b.y);
        const speed = b.enraged ? 275 : 230;
        orb.vx = Math.cos(a) * speed;
        orb.vy = Math.sin(a) * speed;
        orb.damage = Math.max(1, Math.round(14 * strengthMult));
        this.enemies.push(orb);
      }
      soundEngine.playHit();
    }

    // Occasionally summon 2 minions near the Boss
    b.tentacleSwipeTimer -= dt;
    if (b.tentacleSwipeTimer <= 0 && this.enemies.length < 28) {
      b.tentacleSwipeTimer = b.enraged ? 7.5 : 10;
      const minionKinds: EnemyKind[] = ['dartfish', 'jellyfish', 'puffer'];
      const strengthMult = Math.pow(1.05, Math.floor(this.elapsedSeconds / 30));
      const levelScale = 1 + Math.min(1.4, (this.fishProfile.level - 1) * 0.08);
      for (let m = 0; m < 2; m++) {
        const ang = Math.random() * Math.PI * 2;
        const mx = Math.max(70, Math.min(fr.worldWidth - 70, b.x + Math.cos(ang) * 110));
        const my = Math.max(70, Math.min(fr.worldHeight - 70, b.y + Math.sin(ang) * 110));
        const minion = this.createEnemy(
          minionKinds[Math.floor(Math.random() * minionKinds.length)],
          mx,
          my
        );
        minion.hp = Math.max(1, Math.round(minion.hp * levelScale * strengthMult));
        minion.maxHp = minion.hp;
        minion.damage = Math.max(1, Math.round(minion.damage * strengthMult));
        this.enemies.push(minion);
      }
    }
  }

  private updateFreeRoamEnemies(dt: number): void {
    const fr = this.freeRoam;
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.hitFlash = Math.max(0, e.hitFlash - dt * 6);
      e.phase += dt * 2.6;

      if (e.kind === 'ink_orb') {
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        if (
          e.x < 10 ||
          e.x > fr.worldWidth - 10 ||
          e.y < 10 ||
          e.y > fr.worldHeight - 10
        ) {
          this.enemies.splice(i, 1);
          continue;
        }
      } else {
        const dx = this.player.x - e.x;
        const dy = this.player.y - e.y;
        const dist = Math.hypot(dx, dy) || 1;
        const aggroRange = e.kind === 'shark_boss' ? 980 : 620;

        if (dist < aggroRange) {
          const speed =
            e.kind === 'shark_boss'
              ? 135
              : Math.min(185, Math.max(78, e.baseSpeed * 0.92));
          const perpX = -dy / dist;
          const perpY = dx / dist;
          const weave = Math.sin(e.phase) * (e.kind === 'shark_boss' ? 0.22 : 0.35);
          e.vx = ((dx / dist) + perpX * weave) * speed;
          e.vy = ((dy / dist) + perpY * weave) * speed;

          // Elite Shark periodically launches a dark ink orb toward player
          if (e.kind === 'shark_boss') {
            e.attackCooldown -= dt;
            if (e.attackCooldown <= 0 && dist < 560) {
              e.attackCooldown = 2.6;
              const orb = this.createEnemy('ink_orb', e.x, e.y);
              orb.vx = (dx / dist) * 260;
              orb.vy = (dy / dist) * 260;
              const strengthMult = Math.pow(1.05, Math.floor(this.elapsedSeconds / 30));
              orb.damage = Math.max(1, Math.round(12 * strengthMult));
              this.enemies.push(orb);
            }
          }
        } else {
          // Relaxed open-ocean patrol
          const patrolSpeed = e.kind === 'shark_boss' ? 95 : 54;
          e.vx = Math.cos(e.phase * 0.5 + e.id) * patrolSpeed;
          e.vy = Math.sin(e.phase * 0.4 + e.id * 0.7) * patrolSpeed;
        }

        e.x = Math.max(42, Math.min(fr.worldWidth - 42, e.x + e.vx * dt));
        e.y = Math.max(42, Math.min(fr.worldHeight - 42, e.y + e.vy * dt));
      }

      // Check collision with player fish
      const pdx = this.player.x - e.x;
      const pdy = this.player.y - e.y;
      const pDist = Math.hypot(pdx, pdy);
      if (pDist <= e.radius + 24) {
        if (this.chase.invulnTimer <= 0) {
          if (this.chase.hasShield) {
            this.chase.hasShield = false;
            this.chase.invulnTimer = 0.8;
            this.spawnRingParticle(this.player.x, this.player.y, 44, '#67e8f9');
            soundEngine.playShellBounce();
          } else {
            this.fortressHp = Math.max(0, this.fortressHp - e.damage);
            this.chase.invulnTimer = 0.85;
            this.chase.hitFlash = 0.9;
            this.addShake(9);
            soundEngine.playFortressHit();
            this.addFloatingText(
              this.player.x,
              this.player.y - 30,
              `-${e.damage}`,
              '#fb7185',
              1.18
            );
            if (this.fortressHp <= 0) {
              this.phase = 'GAME_OVER';
              soundEngine.playGameOver();
              this.emitHud();
              return;
            }
          }
        }

        if (e.kind === 'ink_orb') {
          this.spawnSplash(e.x, e.y, e.accent, 8);
          this.enemies.splice(i, 1);
        } else if (e.kind !== 'shark_boss') {
          // Gentle bounce-back so enemy doesn't stick to player
          const nx = (e.x - this.player.x) / Math.max(1, pDist);
          const ny = (e.y - this.player.y) / Math.max(1, pDist);
          e.x = Math.max(42, Math.min(fr.worldWidth - 42, e.x + nx * 46));
          e.y = Math.max(42, Math.min(fr.worldHeight - 42, e.y + ny * 46));
        }
      }
    }
  }
}
