export type GamePhase =
  | 'TITLE'
  | 'INTRO'
  | 'PLAYING'
  | 'PAUSED'
  | 'CHEST'
  | 'VICTORY'
  | 'GAME_OVER';

export type PowerId = 'repair' | 'shell' | 'whirlpool';

export type ParticleQuality = 'low' | 'medium' | 'high';

export type Language = 'pl' | 'en';

export type StageNumber =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 12
  | 13
  | 14;

export const ALL_STAGES: StageNumber[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14,
];

export const CHAPTER_2_STAGES: StageNumber[] = [12, 13, 14];

export const ENDLESS_STAGE_ID = 11;

export function isChaseStage(stage: StageNumber): boolean {
  return stage >= 7 && stage <= 9;
}

export function isHybridFinalStage(stage: StageNumber): boolean {
  return stage === 10;
}

export function isChapter2Stage(stage: StageNumber): boolean {
  return stage >= 12;
}

export function getTotalWavesForStage(stage: StageNumber): number {
  return isChapter2Stage(stage) ? 10 : TOTAL_WAVES;
}

export function getNextStageNumber(stage: StageNumber): StageNumber | null {
  const idx = ALL_STAGES.indexOf(stage);
  if (idx < 0 || idx >= ALL_STAGES.length - 1) return null;
  return ALL_STAGES[idx + 1];
}

export function getStageDisplayLabel(stage: StageNumber): string {
  if (stage === 12) return '2-1';
  if (stage === 13) return '2-2';
  if (stage === 14) return '2-3';
  return String(stage);
}

export type BossStyle =
  | 'octopus'
  | 'pirate_kraken'
  | 'magma_leviathan'
  | 'giant_squid'
  | 'sea_lion_king'
  | 'camo_octopus'
  | 'dolphin_warlord';

export type CaptiveKind = 'princess' | 'wife' | 'reef_flag';

export type FishColorId =
  | 'coral'
  | 'aqua'
  | 'royal'
  | 'sakura'
  | 'emerald'
  | 'obsidian'
  | 'dory'
  | 'clownfish'
  | 'golden'
  | 'prism';

export type FishPatternId = 'stripes' | 'spots' | 'gradient' | 'scales';

export type FishOutfitId =
  | 'none'
  | 'cape'
  | 'armor'
  | 'tuxedo'
  | 'diver'
  | 'royal_robe'
  | 'santa_suit'
  | 'elf_tunic'
  | 'winter_scarf';

export type FishHatId =
  | 'none'
  | 'crown'
  | 'pirate'
  | 'helmet'
  | 'shades'
  | 'halo'
  | 'trident_crown'
  | 'santa_hat'
  | 'reindeer_antlers'
  | 'snowman_tophat';

export type FishSpeciesId =
  | 'guardian'
  | 'carp'
  | 'catfish'
  | 'dolphin'
  | 'sponge_hero';

export interface FishAppearance {
  species?: FishSpeciesId;
  bodyColor: FishColorId;
  pattern: FishPatternId;
  outfit: FishOutfitId;
  hat: FishHatId;
}

export interface FishColorPalette {
  id: FishColorId;
  bodyStart: string;
  bodyMid: string;
  bodyEnd: string;
  fin: string;
  tail: string;
  outline: string;
  patternColor: string;
  aura: string;
  swatch: string;
}

export const FISH_COLOR_PALETTES: Record<FishColorId, FishColorPalette> = {
  coral: {
    id: 'coral',
    bodyStart: '#ff7849',
    bodyMid: '#fb923c',
    bodyEnd: '#fbbf24',
    fin: '#f59e0b',
    tail: '#fb923c',
    outline: '#fff7ed',
    patternColor: '#fffbeb',
    aura: 'rgba(103, 232, 249, 0.30)',
    swatch: '#fb923c',
  },
  aqua: {
    id: 'aqua',
    bodyStart: '#0284c7',
    bodyMid: '#06b6d4',
    bodyEnd: '#67e8f9',
    fin: '#22d3ee',
    tail: '#0ea5e9',
    outline: '#ecfeff',
    patternColor: '#cffafe',
    aura: 'rgba(34, 211, 238, 0.34)',
    swatch: '#06b6d4',
  },
  royal: {
    id: 'royal',
    bodyStart: '#1d4ed8',
    bodyMid: '#3b82f6',
    bodyEnd: '#93c5fd',
    fin: '#fbbf24',
    tail: '#2563eb',
    outline: '#eff6ff',
    patternColor: '#fde68a',
    aura: 'rgba(96, 165, 250, 0.34)',
    swatch: '#3b82f6',
  },
  sakura: {
    id: 'sakura',
    bodyStart: '#db2777',
    bodyMid: '#f472b6',
    bodyEnd: '#fbcfe8',
    fin: '#f43f5e',
    tail: '#ec4899',
    outline: '#fdf2f8',
    patternColor: '#fff1f2',
    aura: 'rgba(244, 114, 182, 0.34)',
    swatch: '#f472b6',
  },
  emerald: {
    id: 'emerald',
    bodyStart: '#047857',
    bodyMid: '#10b981',
    bodyEnd: '#6ee7b7',
    fin: '#34d399',
    tail: '#059669',
    outline: '#ecfdf5',
    patternColor: '#fef08a',
    aura: 'rgba(52, 211, 153, 0.32)',
    swatch: '#10b981',
  },
  obsidian: {
    id: 'obsidian',
    bodyStart: '#1e1b4b',
    bodyMid: '#4c1d95',
    bodyEnd: '#7c3aed',
    fin: '#f59e0b',
    tail: '#5b21b6',
    outline: '#fde68a',
    patternColor: '#fbbf24',
    aura: 'rgba(251, 191, 36, 0.30)',
    swatch: '#6d28d9',
  },
  dory: {
    id: 'dory',
    bodyStart: '#1e3a8a',
    bodyMid: '#2563eb',
    bodyEnd: '#60a5fa',
    fin: '#facc15',
    tail: '#fde047',
    outline: '#fef08a',
    patternColor: '#0f172a',
    aura: 'rgba(250, 204, 21, 0.38)',
    swatch: '#2563eb',
  },
  clownfish: {
    id: 'clownfish',
    bodyStart: '#ea580c',
    bodyMid: '#f97316',
    bodyEnd: '#fb923c',
    fin: '#ffffff',
    tail: '#fb923c',
    outline: '#0f172a',
    patternColor: '#ffffff',
    aura: 'rgba(251, 146, 60, 0.42)',
    swatch: '#f97316',
  },
  golden: {
    id: 'golden',
    bodyStart: '#b45309',
    bodyMid: '#f59e0b',
    bodyEnd: '#fef08a',
    fin: '#fde047',
    tail: '#fbbf24',
    outline: '#fffbeb',
    patternColor: '#ffffff',
    aura: 'rgba(253, 224, 71, 0.56)',
    swatch: '#facc15',
  },
  prism: {
    id: 'prism',
    bodyStart: '#9333ea',
    bodyMid: '#ec4899',
    bodyEnd: '#38bdf8',
    fin: '#67e8f9',
    tail: '#f472b6',
    outline: '#ffffff',
    patternColor: '#fef08a',
    aura: 'rgba(232, 121, 249, 0.54)',
    swatch: '#ec4899',
  },
};

export const DEFAULT_FISH_APPEARANCE: FishAppearance = {
  species: 'guardian',
  bodyColor: 'coral',
  pattern: 'stripes',
  outfit: 'none',
  hat: 'none',
};

export interface GameOptions {
  sfxVolume: number; // 0..1
  ambienceVolume: number; // 0..1
  muted: boolean;
  particleQuality: ParticleQuality;
  screenShake: boolean;
  autoFire: boolean;
  language: Language;
  playerName: string;
  fish: FishAppearance;
}

export const DEFAULT_OPTIONS: GameOptions = {
  sfxVolume: 0.85,
  ambienceVolume: 0.5,
  muted: false,
  particleQuality: 'high',
  screenShake: true,
  autoFire: false,
  language: 'pl',
  playerName: 'Strażnik',
  fish: { ...DEFAULT_FISH_APPEARANCE },
};

export interface RankingEntry {
  id: string;
  name: string;
  score: number;
  stage: number;
  wave: number;
  victory: boolean;
  defeatedCount: number;
  survivalSeconds?: number;
  careerKills?: number;
  stagesPlayedCount?: number;
  maxMultikill: number;
  puzzlesOwned?: number;
  fishSpecies?: FishSpeciesId;
  fishColor: FishColorId;
  fishPattern?: FishPatternId;
  fishOutfit?: FishOutfitId;
  fishHat: FishHatId;
  isPlayer: boolean;
  isCloud?: boolean;
  dateKey?: string;
  ownerUid?: string;
  createdAt: number;
}

export interface ArenaMetrics {
  width: number;
  height: number;
  corridorLeft: number;
  corridorRight: number;
  fortressWallY: number;
  playerY: number;
}

// Zoom-out factor (>1 means smaller entities and much more visible battlefield)
export const WORLD_ZOOM_OUT = 1.48;

export function computeArenaMetrics(
  viewportWidth: number,
  viewportHeight: number
): ArenaMetrics {
  const safeVw = Math.max(300, viewportWidth);
  const safeVh = Math.max(360, viewportHeight);
  const isMobilePortrait = safeVw < 600 && safeVh >= safeVw;
  const zoom = isMobilePortrait ? 1.32 : WORLD_ZOOM_OUT;
  // Preserve EXACT viewport aspect ratio so mobile browsers never stretch or clip!
  const w = Math.max(400, Math.round(safeVw * zoom));
  const h = Math.max(480, Math.round(safeVh * zoom));
  const wallThickness = Math.max(20, Math.min(54, Math.round(w * 0.04)));
  const fortressHeight = Math.max(72, Math.min(108, Math.round(h * 0.1)));
  const fortressWallY = h - fortressHeight;
  return {
    width: w,
    height: h,
    corridorLeft: wallThickness,
    corridorRight: w - wallThickness,
    fortressWallY,
    playerY: fortressWallY - 36,
  };
}

export type EnemyKind =
  | 'dartfish'
  | 'jellyfish'
  | 'puffer'
  | 'barracuda'
  | 'ink_orb'
  | 'seagull'
  | 'crab'
  | 'stingray'
  | 'angler'
  | 'shark_boss'
  | 'crazy_dolphin'
  | 'cyber_dolphin';

export interface Vec2 {
  x: number;
  y: number;
}

export interface PlayerFish {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  aimX: number;
  aimY: number;
  angle: number;
  fireCooldown: number;
  recoil: number;
  swimPhase: number;
  muzzleFlash: number;
  iceVx?: number;
  iceFlopPhase?: number;
  iceFlopIntensity?: number;
  iceTilt?: number;
}

export interface CompanionDrone {
  id: number;
  slotIndex: number;
  side: -1 | 1;
  x: number;
  y: number;
  angle: number;
  fireCooldown: number;
  recoil: number;
  muzzleFlash: number;
  swimPhase: number;
}

export type BattleAllyKind =
  | 'yellow_frog'
  | 'shield_crab'
  | 'lightning_jelly'
  | 'builder_octopus'
  | 'scout_dolphin'
  | 'sniper_seahorse'
  | 'turtle_artillery';

export interface ActiveBattleAlly {
  id: number;
  kind: BattleAllyKind;
  slotIndex: number;
  rank: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  cooldown: number;
  swimPhase: number;
  actionFlash: number;
  shieldHp: number;
  maxShieldHp: number;
}

export interface AllyVisualEffect {
  kind: 'tongue' | 'lightning' | 'repair' | 'sonar' | 'sniper' | 'mortar';
  points: Vec2[];
  life: number;
  maxLife: number;
  color: string;
  radius?: number;
}

export interface IntroCutsceneState {
  active: boolean;
  stage: StageNumber;
  captiveKind: CaptiveKind;
  bossStyle: BossStyle;
  elapsed: number;
  duration: number;
  princessX: number;
  princessY: number;
  princessScared: boolean;
  princessGrabbed: boolean;
  bossX: number;
  bossY: number;
  bossVisible: boolean;
  speechSpeaker: 'princess' | 'boss' | 'hero' | null;
  speechText: string | null;
}

export interface Projectile {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  color: string;
  glowColor: string;
  life: number;
  maxLife: number;
  trail: Vec2[];
}

export interface BouncingShell {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  rotation: number;
  spinSpeed: number;
  damage: number;
  bouncesLeft: number;
  maxBounces: number;
  hitCooldowns: Map<number, number>;
  trail: Vec2[];
}

export interface Whirlpool {
  id: number;
  x: number;
  y: number;
  radius: number;
  pullStrength: number;
  dps: number;
  life: number;
  maxLife: number;
  rotation: number;
}

export interface Enemy {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseSpeed: number;
  radius: number;
  hp: number;
  maxHp: number;
  damage: number;
  xpValue: number;
  scoreValue: number;
  phase: number;
  hitFlash: number;
  puffed: boolean;
  chargeTimer: number;
  isCharging: boolean;
  tint: string;
  accent: string;
  attackCooldown: number;
  iceSlideVx?: number;
  iceSpin?: number;
  iceWobble?: number;
  bloodSmearCoat?: number;
  bloodSmearTimer?: number;
}

export interface OctopusBoss {
  active: boolean;
  style: BossStyle;
  captiveKind: CaptiveKind;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  radius: number;
  hp: number;
  maxHp: number;
  hitFlash: number;
  phase: number;
  inkCooldown: number;
  summonThresholdIndex: number;
  tentacleSwipeTimer: number;
  enraged: boolean;
  defeated: boolean;
  defeatTimer: number;
}

export interface XpPearl {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  value: number;
  age: number;
  collected: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  kind:
    | 'bubble'
    | 'spark'
    | 'ring'
    | 'heal'
    | 'ink'
    | 'coral'
    | 'star'
    | 'streak'
    | 'heart'
    | 'blood_drop'
    | 'blood_streak';
  drag: number;
  rotation?: number;
  spin?: number;
}

export interface EnemyFragment {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  aspect: number;
  rotation: number;
  spin: number;
  life: number;
  maxLife: number;
  color: string;
  accent: string;
  innerColor: string;
  shape: 'chunk' | 'fin' | 'tentacle' | 'shell' | 'eye';
}

export interface BloodCloud {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  alpha: number;
  hueShift: number;
  wobblePhase: number;
}

export interface IceBloodSmear {
  x: number;
  y: number;
  radiusX: number;
  radiusY: number;
  angle: number;
  alpha: number;
  kind: 'pool' | 'streak';
  seed: number;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface AmbientBubble {
  x: number;
  y: number;
  r: number;
  speed: number;
  wobble: number;
  alpha: number;
  glow: boolean;
}

export interface CoralProp {
  x: number;
  y: number;
  scale: number;
  kind: 'staghorn' | 'fan' | 'anemone' | 'kelp' | 'brain';
  color: string;
  accent: string;
  side: 'left' | 'right';
  phase: number;
}

export interface PowerRanks {
  repair: number;
  shell: number;
  whirlpool: number;
}

export interface RealtimeUpgradeNotice {
  id: number;
  title: string;
  subtitle: string;
  accent: 'emerald' | 'amber' | 'cyan';
}

export interface MultikillNotice {
  id: number;
  label: string;
  count: number;
  tier: number;
}

export interface PermanentCombatUpgrades {
  damage: number;
  fireRate: number;
  fortressHp: number;
  critChance: number;
  droneFish: number;
}

export type ChestPhase = 'SWIMMING' | 'READY' | 'OPENING' | 'OPENED';

export interface ChestCutsceneState {
  active: boolean;
  stage: StageNumber;
  captiveKind: CaptiveKind;
  phase: ChestPhase;
  elapsed: number;
  openElapsed: number;
  chestX: number;
  chestY: number;
  captiveX: number;
  captiveY: number;
  playerStartX: number;
  playerStartY: number;
  captiveStartX: number;
  captiveStartY: number;
  lidAngle: number; // 0 = closed, 1 = fully opened
  shakeIntensity: number;
  glowIntensity: number;
}

export type ChaseObstacleKind =
  | 'coral_gate'
  | 'sea_mine'
  | 'sweeping_beam'
  | 'geyser_jet'
  | 'whirlpool_hazard'
  | 'boulder';

export interface ChaseObstacle {
  id: number;
  kind: ChaseObstacleKind;
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
  vx: number;
  vy: number;
  phase: number;
  speed: number;
  warnTimer: number;
  activeTimer: number;
  side?: 'left' | 'right';
  gapX?: number;
  gapWidth?: number;
  nearMissed: boolean;
  smashed?: boolean;
}

export type ChasePickupKind = 'turbo_ring' | 'shield_bubble';

export interface ChasePickup {
  id: number;
  kind: ChasePickupKind;
  x: number;
  y: number;
  radius: number;
  vy: number;
  phase: number;
  collected: boolean;
}

export interface ChaseAfterimage {
  x: number;
  y: number;
  angle: number;
  alpha: number;
}

export interface ChaseState {
  active: boolean;
  scrollOffset: number;
  speed: number;
  baseSpeed: number;
  boostTimer: number;
  distance: number;
  targetDistance: number;
  sector: 1 | 2 | 3;
  hearts: number;
  maxHearts: number;
  hasShield: boolean;
  invulnTimer: number;
  turboEnergy: number; // 0..100
  turboActive: boolean;
  turboManualHeld: boolean;
  combo: number;
  nearMissCount: number;
  ringsCollected: number;
  hitFlash: number;
  kidnapperX: number;
  kidnapperY: number;
  kidnapperStyle: BossStyle;
  obstacles: ChaseObstacle[];
  pickups: ChasePickup[];
  afterimages: ChaseAfterimage[];
  spawnTimer: number;
  ringTimer: number;
  patternCount: number;
  caught: boolean;
  caughtTimer: number;
}

export type FreeRoamZone = 'center' | 'kelp' | 'wreck' | 'abyss' | 'volcano';

export interface FreeRoamProp {
  x: number;
  y: number;
  radius: number;
  kind: 'coral' | 'rock' | 'kelp' | 'wreck' | 'vent';
  color: string;
  accent: string;
  phase: number;
}

export interface FreeRoamHealOrb {
  id: number;
  x: number;
  y: number;
  radius: number;
  phase: number;
}

export interface FreeRoamState {
  active: boolean;
  worldWidth: number;
  worldHeight: number;
  cameraX: number;
  cameraY: number;
  zone: FreeRoamZone;
  eliteKills: number;
  bossTimer: number;
  bossCount: number;
  exitPortalX: number;
  exitPortalY: number;
  exitPortalRadius: number;
  exitHoldProgress: number; // 0..1 while player stands inside the Sanctuary Return Gate
  props: FreeRoamProp[];
  healOrbs: FreeRoamHealOrb[];
}

export interface HudSnapshot {
  phase: GamePhase;
  stage: StageNumber;
  fortressHp: number;
  fortressMaxHp: number;
  level: number;
  xp: number;
  xpToNext: number;
  score: number;
  nextUpgradeScore: number;
  wave: number;
  totalWaves: number;
  waveBanner: string | null;
  upgradeNotice: RealtimeUpgradeNotice | null;
  multikillNotice: MultikillNotice | null;
  introCaption: string | null;
  chestPhase: ChestPhase | null;
  defeatedCount: number;
  maxMultikill: number;
  bossActive: boolean;
  bossHp: number;
  bossMaxHp: number;
  bossEnraged: boolean;
  powers: PowerRanks;
  bonusStreams: number;
  rapidFireRank: number;
  shellCooldownRatio: number;
  whirlpoolCooldownRatio: number;
  autoFire: boolean;
  elapsedSeconds: number;
  flawlessWavesInRun: number;
  // High-Speed Arcade Chase HUD fields (Stages 7-9) + Hybrid Finale (Stage 10)
  isChaseMode: boolean;
  isHybridFinalMode: boolean;
  isFreeRoamMode: boolean;
  isEndlessMode: boolean;
  isWinterEventMode: boolean;
  winterSnowflakesEarned: number;
  endlessBossCount: number;
  freeRoamZone: FreeRoamZone;
  freeRoamEliteKills: number;
  freeRoamBossCountdown: number;
  freeRoamBossName: string | null;
  freeRoamExitProgress: number; // 0..1 while extracting via Sanctuary Return Portal
  sharksDefeated: number;
  sharksTotal: number;
  runXpEarned: number;
  chaseProgress: number;
  chaseDistance: number;
  chaseTargetDistance: number;
  chaseSpeedKmh: number;
  chaseHearts: number;
  chaseMaxHearts: number;
  chaseHasShield: boolean;
  chaseTurboEnergy: number; // 0..1
  chaseTurboActive: boolean;
  chaseCombo: number;
  chaseSector: 1 | 2 | 3;
  chaseRings: number;
  droneCount: number;
  activeBoosts: string[];
}

export const TOTAL_WAVES = 5;
