import { applyBasePrice } from './priceOverrides';
import { StageNumber } from './types';

const BASE_STORAGE_KEY = 'coral_bastion_base_v1';

export type BaseBuildingId =
  | 'tavern'
  | 'algae_farm'
  | 'workshop'
  | 'expedition_board'
  | 'laboratory'
  | 'crit_forge'
  | 'sonar_beacon'
  | 'bubble_kitchen';

export type BaseAllyId =
  | 'yellow_frog'
  | 'shield_crab'
  | 'lightning_jelly'
  | 'builder_octopus'
  | 'scout_dolphin'
  | 'sniper_seahorse'
  | 'turtle_artillery';

export type BaseDecorId =
  | 'pearl_fountain'
  | 'coral_lantern'
  | 'golden_anchor'
  | 'anemone_garden';

export type BaseArtifactId =
  | 'coral_crystal'
  | 'abyssal_gear'
  | 'volcanic_core'
  | 'leviathan_scale';

export type ArtifactCostMap = Partial<Record<BaseArtifactId, number>>;

export type GridEntityKind = 'building' | 'ally' | 'decor';

export interface BaseGridCell {
  row: number;
  col: number;
  kind: GridEntityKind;
  refId: string;
  /** Currently active level (0 while initial L1 construction is in progress) */
  level: number;
  /** Unix ms timestamp when current construction/upgrade completes */
  constructingUntil?: number;
  /** Total duration in ms for progress bar calculation */
  constructionDurationMs?: number;
  /** Level the structure will reach upon completion */
  targetLevel?: number;
}

export interface BaseState {
  baseLevel: number; // 1..5
  shells: number; // Muszle
  pearls: number; // Perły
  lastCollectAt: number;
  /** Keyed by `${row}_${col}` on 5x4 grid (cols 0..4, rows 0..3) */
  cells: Record<string, BaseGridCell>;
  /** Recruited allies and their rank (1..3) */
  recruitedAllies: Partial<Record<BaseAllyId, number>>;
  /** Allies taken into combat missions (up to maxAllySlots: 1..3) */
  equippedAllies: BaseAllyId[];
  /** Owned decorative structures stored in inventory (can be placed on grid) */
  decorInventory: Partial<Record<BaseDecorId, number>>;
  /** Purchased extra blueprints from shop */
  ownedBlueprints: BaseBuildingId[];
  /** Rare reef artifacts found during combat missions & bosses (required for L2+ upgrades) */
  artifacts: Record<BaseArtifactId, number>;
  /** Unix ms timestamp when Base Hub upgrade finishes (if currently upgrading) */
  baseUpgradeUntil?: number | null;
  /** Total duration in ms of active Base Hub upgrade */
  baseUpgradeDurationMs?: number;
}

export const BASE_GRID_ROWS = 4;
export const BASE_GRID_COLS = 5;
export const BASE_MAX_LEVEL = 20;

export const ALL_ARTIFACT_IDS: BaseArtifactId[] = [
  'coral_crystal',
  'abyssal_gear',
  'volcanic_core',
  'leviathan_scale',
];

export interface BaseArtifactDef {
  id: BaseArtifactId;
  namePl: string;
  nameEn: string;
  shortPl: string;
  shortEn: string;
  wherePl: string;
  whereEn: string;
  color: string;
  bgClass: string;
  symbol: string;
}

export const BASE_ARTIFACT_DEFS: Record<BaseArtifactId, BaseArtifactDef> = {
  coral_crystal: {
    id: 'coral_crystal',
    namePl: 'Kryształ Koralowy',
    nameEn: 'Coral Crystal',
    shortPl: 'Kryształ',
    shortEn: 'Crystal',
    wherePl: 'Etapy 1–10 i Swobodne Pływanie (fale i bossowie)',
    whereEn: 'Stages 1–10 & Free-Roam (waves & bosses)',
    color: '#38bdf8',
    bgClass: 'from-cyan-400 to-sky-500',
    symbol: '◆',
  },
  abyssal_gear: {
    id: 'abyssal_gear',
    namePl: 'Zębatka Wraku',
    nameEn: 'Abyssal Gear',
    shortPl: 'Zębatka',
    shortEn: 'Gear',
    wherePl: 'Etapy 2, 5, 6, 8 oraz Elity w Swobodnym Pływaniu',
    whereEn: 'Stages 2, 5, 6, 8 & Free-Roam Elites',
    color: '#fbbf24',
    bgClass: 'from-amber-400 to-orange-500',
    symbol: '⚙',
  },
  volcanic_core: {
    id: 'volcanic_core',
    namePl: 'Rdzeń Wulkaniczny',
    nameEn: 'Volcanic Core',
    shortPl: 'Rdzeń',
    shortEn: 'Core',
    wherePl: 'Etapy 3, 7, 9, 10 oraz Bossowie Rafy',
    whereEn: 'Stages 3, 7, 9, 10 & Reef Bosses',
    color: '#fb7185',
    bgClass: 'from-rose-500 to-orange-500',
    symbol: '◈',
  },
  leviathan_scale: {
    id: 'leviathan_scale',
    namePl: 'Łuska Lewiatana',
    nameEn: 'Leviathan Scale',
    shortPl: 'Łuska',
    shortEn: 'Scale',
    wherePl: 'Bossowie Etapów 4–10 oraz Lewiatany w Swobodnym Pływaniu',
    whereEn: 'Stage 4–10 Bosses & Free-Roam Leviathans',
    color: '#c084fc',
    bgClass: 'from-fuchsia-500 to-indigo-500',
    symbol: '❖',
  },
};

export const PIXAR_MODELS = {
  heroFish: '/src/assets/images/pixar_hero_fish_1796129764022.jpg',
  baseHubBg: '/src/assets/images/pixar_base_hub_1796129765631.jpg',
  baseSanctuaryMap: '/src/assets/images/base_sanctuary_diorama_1796155473788.jpg',
  allies: {
    yellow_frog: '/src/assets/images/pixar_ally_frog_1796129762634.jpg',
    shield_crab: '/src/assets/images/pixar_ally_crab_1796129763886.jpg',
    lightning_jelly: '/src/assets/images/pixar_ally_jellyfish_1796129765000.jpg',
    builder_octopus: '/src/assets/images/pixar_ally_octopus_1796129766328.jpg',
    scout_dolphin: '/src/assets/images/pixar_ally_dolphin_1796129763723.jpg',
    sniper_seahorse: '/src/assets/images/pixar_ally_seahorse_1796129765032.jpg',
    turtle_artillery: '/src/assets/images/pixar_ally_turtle_1796149932941.jpg',
  } as Record<BaseAllyId, string>,
  buildings: {
    tavern: '/src/assets/images/pixar_bldg_tavern_1796149931149.jpg',
    algae_farm: '/src/assets/images/pixar_bldg_algae_farm_1796149931553.jpg',
    workshop: '/src/assets/images/pixar_bldg_workshop_1796149933409.jpg',
    expedition_board: '/src/assets/images/pixar_stage2_shipwreck_1796124243291.jpg',
    laboratory: '/src/assets/images/pixar_bldg_lab_1796149933123.jpg',
    crit_forge: '/src/assets/images/bldg_crit_forge_1796385194466.jpg',
    sonar_beacon: '/src/assets/images/bldg_sonar_beacon_1796385194873.jpg',
    bubble_kitchen: '/src/assets/images/bldg_bubble_kitchen_1796385196479.jpg',
  } as Record<BaseBuildingId, string>,
  decorations: {
    coral_lantern: '/src/assets/images/decor_coral_lantern_1796374625856.jpg',
    anemone_garden: '/src/assets/images/decor_anemone_garden_1796374626238.jpg',
    pearl_fountain: '/src/assets/images/decor_pearl_fountain_1796374628055.jpg',
    golden_anchor: '/src/assets/images/decor_golden_anchor_1796374626287.jpg',
  } as Record<BaseDecorId, string>,
};

export type BaseVisualTier = 1 | 2 | 3 | 4 | 5;

export type BaseSkinId =
  | 'default'
  | 'poseidon_palace'
  | 'winter_citadel'
  | 'pineapple_reef';
export type PurchasableBaseSkinId = 'poseidon_palace' | 'winter_citadel';

export const VALID_BASE_SKIN_IDS: readonly BaseSkinId[] = [
  'default',
  'poseidon_palace',
  'winter_citadel',
  'pineapple_reef',
];

export const PURCHASABLE_BASE_SKIN_IDS: readonly PurchasableBaseSkinId[] = [
  'poseidon_palace',
  'winter_citadel',
];

export interface BaseTierVisualDef {
  tier: BaseVisualTier;
  minLevel: number;
  maxLevel: number;
  imageSrc: string;
  titlePl: string;
  titleEn: string;
}

export const BASE_TIER_VISUALS: Record<BaseVisualTier, BaseTierVisualDef> = {
  1: {
    tier: 1,
    minLevel: 1,
    maxLevel: 4,
    imageSrc: '/src/assets/images/world_base_tier1_1796213386092.jpg',
    titlePl: 'Koralowa Placówka',
    titleEn: 'Coral Reef Outpost',
  },
  2: {
    tier: 2,
    minLevel: 5,
    maxLevel: 9,
    imageSrc: '/src/assets/images/world_base_tier2_1796213399694.jpg',
    titlePl: 'Perłowy Bastion Rafy',
    titleEn: 'Pearl Reef Bastion',
  },
  3: {
    tier: 3,
    minLevel: 10,
    maxLevel: 14,
    imageSrc: '/src/assets/images/world_base_tier3_1796213390640.jpg',
    titlePl: 'Królewski Zamek Koralowy',
    titleEn: 'Royal Coral Castle',
  },
  4: {
    tier: 4,
    minLevel: 15,
    maxLevel: 19,
    imageSrc: '/src/assets/images/world_base_tier4_1796213389106.jpg',
    titlePl: 'Imperialne Sanktuarium Atlantydy',
    titleEn: 'Imperial Atlantis Sanctuary',
  },
  5: {
    tier: 5,
    minLevel: 20,
    maxLevel: 20,
    imageSrc: '/src/assets/images/world_base_tier5_1796225914329.jpg',
    titlePl: 'Niebiańska Cytadela Lewiatana',
    titleEn: 'Celestial Leviathan Citadel',
  },
};

export interface BaseSkinDef {
  id: Exclude<BaseSkinId, 'default'>;
  category: 'decorations' | 'holiday' | 'puzzle';
  currency: 'gold' | 'snowflakes' | 'puzzle';
  cost: number;
  imageSrc: string;
  namePl: string;
  nameEn: string;
  descPl: string;
  descEn: string;
  badgePl: string;
  badgeEn: string;
}

export const BASE_SKIN_DEFS: Record<Exclude<BaseSkinId, 'default'>, BaseSkinDef> = {
  poseidon_palace: {
    id: 'poseidon_palace',
    category: 'decorations',
    currency: 'gold',
    cost: 500,
    imageSrc: '/src/assets/images/world_base_skin_poseidon_1796225918946.jpg',
    namePl: 'Złoty Pałac Posejdona',
    nameEn: "Poseidon's Golden Palace",
    descPl:
      'Ekskluzywna skórka bazy ze złota i obsydianu. Stały wygląd na mapie — awanse poziomu bazy nie zmieniają tej skórki!',
    descEn:
      'Ultra-rare obsidian & 24k gold citadel skin. Fixed appearance — base level upgrades never override this skin!',
    badgePl: 'Skórka Bazy · Legendarna',
    badgeEn: 'Base Skin · Legendary',
  },
  winter_citadel: {
    id: 'winter_citadel',
    category: 'holiday',
    currency: 'snowflakes',
    cost: 1800,
    imageSrc: '/src/assets/images/world_base_skin_winter_1796225922476.jpg',
    namePl: 'Świąteczna Twierdza Mikołaja',
    nameEn: "Santa's Christmas Citadel",
    descPl:
      'Eventowa skórka bazy z wielką choinką, prezentami i śniegiem. Stały wygląd na mapie — zmiana poziomu bazy jej nie dotyczy!',
    descEn:
      'Holiday event base skin with a glowing Christmas tree & snowy towers. Fixed appearance — unaffected by base level changes!',
    badgePl: 'Skórka Bazy · Event Świąteczny',
    badgeEn: 'Base Skin · Holiday Event',
  },
  pineapple_reef: {
    id: 'pineapple_reef',
    category: 'puzzle',
    currency: 'puzzle',
    cost: 0,
    imageSrc: '/src/assets/images/base_pineapple_reef_1796385193385.jpg',
    namePl: 'Ananasowa Rafa Kanciastoportego',
    nameEn: 'Pineapple Reef Sanctuary',
    descPl:
      'Wyjątkowy wygląd bazy w stylu podwodnego ananasa, kamiennego posągu i bąbelkowej rafy! Nagroda za ułożenie Puzzli 10×10 z Rozdziału 2.',
    descEn:
      'Signature golden pineapple home with stone tiki sanctuary and sunlit sandy floor! Unlocked by completing the Chapter 2 10×10 Puzzle.',
    badgePl: 'Skórka Bazy · Nagroda Puzzli 10×10',
    badgeEn: 'Base Skin · 10×10 Puzzle Reward',
  },
};

export function sanitizeBaseSkin(v: unknown): BaseSkinId {
  return typeof v === 'string' && VALID_BASE_SKIN_IDS.includes(v as BaseSkinId)
    ? (v as BaseSkinId)
    : 'default';
}

/**
 * Default base appearance evolves strictly every 5 levels:
 * Lv 1–4 -> Tier 1, Lv 5–9 -> Tier 2, Lv 10–14 -> Tier 3, Lv 15–19 -> Tier 4, Lv 20 -> Tier 5.
 */
export function getBaseVisualTier(level: number): BaseVisualTier {
  if (level >= 20) return 5;
  if (level >= 15) return 4;
  if (level >= 10) return 3;
  if (level >= 5) return 2;
  return 1;
}

export function getNextBaseVisualEvolutionLevel(level: number): number | null {
  if (level < 5) return 5;
  if (level < 10) return 10;
  if (level < 15) return 15;
  if (level < 20) return 20;
  return null;
}

export interface ResolvedBaseVisual {
  key: string;
  isSkin: boolean;
  skinId: BaseSkinId;
  tier: BaseVisualTier | null;
  imageSrc: string;
  titlePl: string;
  titleEn: string;
  subtitlePl: string;
  subtitleEn: string;
}

/**
 * Resolves the active base graphic. Purchased skins override level-based evolution
 * so changing base level never alters an equipped purchased skin.
 */
export function resolveBaseVisual(
  baseLevel: number,
  baseSkin: BaseSkinId = 'default'
): ResolvedBaseVisual {
  const safeSkin = sanitizeBaseSkin(baseSkin);
  if (safeSkin !== 'default') {
    const def = BASE_SKIN_DEFS[safeSkin];
    return {
      key: `skin_${safeSkin}`,
      isSkin: true,
      skinId: safeSkin,
      tier: null,
      imageSrc: def.imageSrc,
      titlePl: def.namePl,
      titleEn: def.nameEn,
      subtitlePl: 'Skórka stała · niezależna od poziomu bazy',
      subtitleEn: 'Fixed skin · unaffected by base level',
    };
  }

  const tier = getBaseVisualTier(baseLevel);
  const tierDef = BASE_TIER_VISUALS[tier];
  const nextLvl = getNextBaseVisualEvolutionLevel(baseLevel);
  return {
    key: `tier_${tier}`,
    isSkin: false,
    skinId: 'default',
    tier,
    imageSrc: tierDef.imageSrc,
    titlePl: tierDef.titlePl,
    titleEn: tierDef.titleEn,
    subtitlePl: nextLvl
      ? `Wygląd bazy (Etap ${tier}/5) · zmiana na poz. ${nextLvl}`
      : 'Maksymalny wygląd bazy (Poz. 20)',
    subtitleEn: nextLvl
      ? `Base tier ${tier}/5 · evolves at Lv.${nextLvl}`
      : 'Max base citadel appearance (Lv. 20)',
  };
}

export interface BaseBuildingDef {
  id: BaseBuildingId;
  namePl: string;
  nameEn: string;
  shortDescPl: string;
  shortDescEn: string;
  effectPl: (lvl: number) => string;
  effectEn: (lvl: number) => string;
  maxLevel: number;
  minBaseLevel: number;
  baseShellCost: number;
  basePearlCost: number;
  /** Build durations in seconds for target levels [L1, L2, L3, L4] */
  buildTimeSecByLevel: readonly [number, number, number, number];
  /** Found reef artifacts required per target level [L1, L2, L3, L4] */
  artifactsByLevel: readonly [
    ArtifactCostMap,
    ArtifactCostMap,
    ArtifactCostMap,
    ArtifactCostMap,
  ];
  defensePerLevel: number;
  shellsPerMinPerLevel: number;
  pearlsPerMinPerLevel: number;
  accentGradient: string;
  phase: 'early' | 'mid' | 'late';
}

export const BASE_BUILDING_DEFS: Record<BaseBuildingId, BaseBuildingDef> = {
  tavern: {
    id: 'tavern',
    namePl: 'Tawerna (Bar Muszlowy)',
    nameEn: 'Shell Tavern',
    shortDescPl: 'Rekrutuj zwierzęta wspomagające i zwiększ sloty drużyny (1–3).',
    shortDescEn: 'Recruit combat animals & unlock up to 3 mission ally slots.',
    effectPl: (lvl) =>
      `Odblokowuje rekrutację poz. ${lvl} · ${Math.min(3, lvl)} ${
        lvl === 1 ? 'slot' : 'sloty'
      } sojuszników na misję`,
    effectEn: (lvl) =>
      `Tier ${lvl} recruits · ${Math.min(3, lvl)} active mission ally slot(s)`,
    maxLevel: 20,
    minBaseLevel: 1,
    baseShellCost: 280,
    basePearlCost: 8,
    buildTimeSecByLevel: [240, 900, 1800, 3000], // 4m, 15m, 30m, 50m
    artifactsByLevel: [
      {},
      { coral_crystal: 2 },
      { coral_crystal: 3, abyssal_gear: 2 },
      { volcanic_core: 3, leviathan_scale: 2 },
    ],
    defensePerLevel: 28,
    shellsPerMinPerLevel: 3,
    pearlsPerMinPerLevel: 0,
    accentGradient: 'from-amber-400 via-orange-400 to-rose-400',
    phase: 'early',
  },
  algae_farm: {
    id: 'algae_farm',
    namePl: 'Farma Alg i Muszli',
    nameEn: 'Algae & Shell Farm',
    shortDescPl: 'Pasywnie produkuje Muszle i Perły między wyprawami.',
    shortDescEn: 'Passively generates Shells and Pearls between missions.',
    effectPl: (lvl) =>
      `+${lvl * 10} Muszli/min · +${Math.max(1, Math.floor((lvl + 1) / 2))} Pereł/10m · +${lvl * 12}% Muszli z misji`,
    effectEn: (lvl) =>
      `+${lvl * 10} Shells/min · +${Math.max(1, Math.floor((lvl + 1) / 2))} Pearls/10m · +${lvl * 12}% mission Shells`,
    maxLevel: 20,
    minBaseLevel: 1,
    baseShellCost: 220,
    basePearlCost: 5,
    buildTimeSecByLevel: [180, 720, 1620, 2700], // 3m, 12m, 27m, 45m
    artifactsByLevel: [
      {},
      { coral_crystal: 2 },
      { coral_crystal: 3, abyssal_gear: 2 },
      { coral_crystal: 4, volcanic_core: 2, leviathan_scale: 1 },
    ],
    defensePerLevel: 14,
    shellsPerMinPerLevel: 10,
    pearlsPerMinPerLevel: 0.25,
    accentGradient: 'from-emerald-400 via-teal-400 to-cyan-400',
    phase: 'early',
  },
  workshop: {
    id: 'workshop',
    namePl: 'Warsztat Koralowy',
    nameEn: 'Coral Workshop',
    shortDescPl: 'Stałe ulepszenia broni, siły ognia i szybkostrzelności.',
    shortDescEn: 'Permanent weapon damage and rapid-fire upgrades.',
    effectPl: (lvl) => `+${lvl * 11}% obrażeń broni · +${lvl * 6}% szybkostrzelności`,
    effectEn: (lvl) => `+${lvl * 11}% weapon damage · +${lvl * 6}% fire rate`,
    maxLevel: 20,
    minBaseLevel: 1,
    baseShellCost: 360,
    basePearlCost: 12,
    buildTimeSecByLevel: [360, 960, 1980, 3300], // 6m, 16m, 33m, 55m
    artifactsByLevel: [
      {},
      { coral_crystal: 2, abyssal_gear: 1 },
      { abyssal_gear: 3, volcanic_core: 2 },
      { volcanic_core: 4, leviathan_scale: 2 },
    ],
    defensePerLevel: 38,
    shellsPerMinPerLevel: 0,
    pearlsPerMinPerLevel: 0,
    accentGradient: 'from-sky-400 via-blue-500 to-indigo-500',
    phase: 'mid',
  },
  expedition_board: {
    id: 'expedition_board',
    namePl: 'Tablica Wypraw',
    nameEn: 'Expedition Board',
    shortDescPl: 'Odblokowuje trudniejsze lokalizacje i mnoży łupy z misji.',
    shortDescEn: 'Unlocks deep-sea expeditions and boosts mission rewards.',
    effectPl: (lvl) => `Odblokowuje głębokie etapy · +${lvl * 15}% punktów i Pereł z misji`,
    effectEn: (lvl) => `Unlocks deep stages · +${lvl * 15}% mission score & Pearls`,
    maxLevel: 20,
    minBaseLevel: 2,
    baseShellCost: 480,
    basePearlCost: 18,
    buildTimeSecByLevel: [480, 1080, 2100, 3600], // 8m, 18m, 35m, 60m
    artifactsByLevel: [
      { coral_crystal: 1 },
      { abyssal_gear: 2, coral_crystal: 2 },
      { abyssal_gear: 3, volcanic_core: 2 },
      { volcanic_core: 3, leviathan_scale: 3 },
    ],
    defensePerLevel: 34,
    shellsPerMinPerLevel: 4,
    pearlsPerMinPerLevel: 0.25,
    accentGradient: 'from-violet-400 via-fuchsia-500 to-pink-500',
    phase: 'mid',
  },
  laboratory: {
    id: 'laboratory',
    namePl: 'Laboratorium Prądów',
    nameEn: 'Currents Laboratory',
    shortDescPl: 'Nowe umiejętności pływania, uników, Turbo i pancerza Twierdzy.',
    shortDescEn: 'Boosts swim speed, dodge turbo, and Fortress/Hero max HP.',
    effectPl: (lvl) => `+${lvl * 35} max HP · +${lvl * 9}% szybkości pływania i regeneracji Turbo`,
    effectEn: (lvl) => `+${lvl * 35} max HP · +${lvl * 9}% swim speed & Turbo recharge`,
    maxLevel: 20,
    minBaseLevel: 2,
    baseShellCost: 620,
    basePearlCost: 24,
    buildTimeSecByLevel: [600, 1200, 2400, 3900], // 10m, 20m, 40m, 65m
    artifactsByLevel: [
      { abyssal_gear: 1 },
      { abyssal_gear: 2, volcanic_core: 1 },
      { volcanic_core: 3, leviathan_scale: 1 },
      { volcanic_core: 4, leviathan_scale: 4 },
    ],
    defensePerLevel: 46,
    shellsPerMinPerLevel: 0,
    pearlsPerMinPerLevel: 0.35,
    accentGradient: 'from-cyan-300 via-sky-400 to-emerald-400',
    phase: 'late',
  },
  crit_forge: {
    id: 'crit_forge',
    namePl: 'Koralowa Kuźnia Krytyków',
    nameEn: 'Coral Crit Forge',
    shortDescPl: 'Wykuwa krystaliczne groty zwiększające szansę na cios krytyczny i pasywne Perły.',
    shortDescEn: 'Forges crystal bolts boosting Critical Hit chance & passive Pearls.',
    effectPl: (lvl) => `+${lvl * 3}% szansy na krytyk (×2) · +${lvl * 4}% mocy ataku`,
    effectEn: (lvl) => `+${lvl * 3}% Crit Chance (×2) · +${lvl * 4}% attack power`,
    maxLevel: 20,
    minBaseLevel: 2,
    baseShellCost: 540,
    basePearlCost: 16,
    buildTimeSecByLevel: [420, 1080, 2100, 3400],
    artifactsByLevel: [
      { coral_crystal: 2 },
      { abyssal_gear: 2, volcanic_core: 1 },
      { volcanic_core: 3, leviathan_scale: 1 },
      { volcanic_core: 4, leviathan_scale: 3 },
    ],
    defensePerLevel: 42,
    shellsPerMinPerLevel: 2,
    pearlsPerMinPerLevel: 0.3,
    accentGradient: 'from-amber-400 via-orange-500 to-red-500',
    phase: 'mid',
  },
  sonar_beacon: {
    id: 'sonar_beacon',
    namePl: 'Wyrzutnia Sonarowa',
    nameEn: 'Sonar Echo Beacon',
    shortDescPl: 'Wzmacnia obrażenia wszystkich zwerbowanych pomocników i obronę twierdzy.',
    shortDescEn: 'Amplifies recruited ally damage and strengthens sanctuary defense.',
    effectPl: (lvl) => `+${lvl * 10}% obrażeń pomocników · +${lvl * 5}% zasięgu pocisków`,
    effectEn: (lvl) => `+${lvl * 10}% ally damage · +${lvl * 5}% projectile range`,
    maxLevel: 20,
    minBaseLevel: 3,
    baseShellCost: 680,
    basePearlCost: 22,
    buildTimeSecByLevel: [540, 1200, 2280, 3600],
    artifactsByLevel: [
      { coral_crystal: 2, abyssal_gear: 1 },
      { abyssal_gear: 3, volcanic_core: 2 },
      { volcanic_core: 3, leviathan_scale: 2 },
      { volcanic_core: 4, leviathan_scale: 4 },
    ],
    defensePerLevel: 54,
    shellsPerMinPerLevel: 0,
    pearlsPerMinPerLevel: 0.2,
    accentGradient: 'from-cyan-400 via-teal-400 to-indigo-500',
    phase: 'late',
  },
  bubble_kitchen: {
    id: 'bubble_kitchen',
    namePl: 'Bąbelkowa Kuchnia Rafy',
    nameEn: 'Bubble Reef Kitchen',
    shortDescPl: 'Serwuje chrupiące kraboburgery — regeneruje Twierdzę, daje XP i Muszle!',
    shortDescEn: 'Serves crispy reef burgers — regenerates Fortress HP, boosts XP & Shells!',
    effectPl: (lvl) => `+${lvl * 8}% XP bohatera · +${(lvl * 0.9).toFixed(1)} HP/s regeneracji muru`,
    effectEn: (lvl) => `+${lvl * 8}% Hero XP gain · +${(lvl * 0.9).toFixed(1)} Wall HP/s regen`,
    maxLevel: 20,
    minBaseLevel: 1,
    baseShellCost: 340,
    basePearlCost: 10,
    buildTimeSecByLevel: [240, 840, 1800, 3000],
    artifactsByLevel: [
      {},
      { coral_crystal: 2 },
      { coral_crystal: 3, abyssal_gear: 2 },
      { abyssal_gear: 3, volcanic_core: 2, leviathan_scale: 1 },
    ],
    defensePerLevel: 26,
    shellsPerMinPerLevel: 8,
    pearlsPerMinPerLevel: 0.15,
    accentGradient: 'from-yellow-400 via-amber-400 to-emerald-400',
    phase: 'early',
  },
};

export interface BaseAllyDef {
  id: BaseAllyId;
  namePl: string;
  nameEn: string;
  rolePl: string;
  roleEn: string;
  descPl: string;
  descEn: string;
  tavernRequired: number;
  shellCost: number;
  pearlCost: number;
  defensePower: number;
  color: string;
  accent: string;
  isCustom?: boolean;
}

export const BASE_ALLY_DEFS: Record<BaseAllyId, BaseAllyDef> = {
  yellow_frog: {
    id: 'yellow_frog',
    namePl: 'Żółta Żaba (Rzulta Rzaba)',
    nameEn: 'Yellow Frog (Rzulta Rzaba)',
    rolePl: 'Wciąganie językiem',
    roleEn: 'Tongue Puller',
    descPl: 'Długim językiem wciąga przeciwników do siebie, ogłusza i zadaje mocne obrażenia.',
    descEn: 'Snatches enemies with a long sticky tongue, stunning and biting them.',
    tavernRequired: 1,
    shellCost: 240,
    pearlCost: 6,
    defensePower: 34,
    color: '#facc15',
    accent: '#f472b6',
  },
  shield_crab: {
    id: 'shield_crab',
    namePl: 'Krab Tarcza',
    nameEn: 'Shield Crab',
    rolePl: 'Tank / Bariera',
    roleEn: 'Heavy Tank',
    descPl: 'Blokuje drogę wrogom, ma ogromne HP i zwiększa pancerz Twierdzy o +45 HP.',
    descEn: 'Blocks incoming foes with a pearl shield and adds +45 Fortress HP.',
    tavernRequired: 1,
    shellCost: 320,
    pearlCost: 9,
    defensePower: 46,
    color: '#ef4444',
    accent: '#fde047',
  },
  scout_dolphin: {
    id: 'scout_dolphin',
    namePl: 'Mały Delfin Zwiadowca',
    nameEn: 'Baby Scout Dolphin',
    rolePl: 'Zasięg i przyspieszenie',
    roleEn: 'Range & Haste',
    descPl: 'Zwiększa zasięg strzałów, lekko przyspiesza sojuszników (+24%) i strzela sonarem.',
    descEn: 'Extends shot range, speeds up allies (+24%), and fires sonar pulses.',
    tavernRequired: 1,
    shellCost: 360,
    pearlCost: 10,
    defensePower: 38,
    color: '#38bdf8',
    accent: '#bae6fd',
  },
  lightning_jelly: {
    id: 'lightning_jelly',
    namePl: 'Meduza Błyskawica',
    nameEn: 'Lightning Jellyfish',
    rolePl: 'Łańcuchowy prąd',
    roleEn: 'Chain Lightning',
    descPl: 'Poraża prądem łańcuchowym przeskakującym między 3–4 wrogami jednocześnie.',
    descEn: 'Fires crackling chain lightning jumping across 3–4 nearby enemies.',
    tavernRequired: 2,
    shellCost: 580,
    pearlCost: 18,
    defensePower: 58,
    color: '#22d3ee',
    accent: '#fde047',
  },
  builder_octopus: {
    id: 'builder_octopus',
    namePl: 'Ośmiornica Budowlana',
    nameEn: 'Builder Octopus',
    rolePl: 'Naprawa i szybka budowa',
    roleEn: 'Repair & Fast Build',
    descPl: 'Skraca czas budowy o 25%, obniża koszty o 15% i stale naprawia Twierdzę w bitwie.',
    descEn: 'Cuts build time by 25%, build costs by 15%, and repairs Fortress in combat.',
    tavernRequired: 2,
    shellCost: 540,
    pearlCost: 16,
    defensePower: 48,
    color: '#a855f7',
    accent: '#facc15',
  },
  sniper_seahorse: {
    id: 'sniper_seahorse',
    namePl: 'Konik Morski Snajper',
    nameEn: 'Sniper Seahorse',
    rolePl: 'Krytyczny snajper',
    roleEn: 'Boss Sniper',
    descPl: 'Precyzyjny perłowy snajper — namierza bossy i elity z wysoką szansą na trafienie krytyczne.',
    descEn: 'Long-range pearl sniper locking onto bosses and elites with high crit.',
    tavernRequired: 3,
    shellCost: 920,
    pearlCost: 32,
    defensePower: 74,
    color: '#10b981',
    accent: '#fde047',
    isCustom: true,
  },
  turtle_artillery: {
    id: 'turtle_artillery',
    namePl: 'Żółw Morski Bastion',
    nameEn: 'Bastion Sea Turtle',
    rolePl: 'Artyleria obszarowa',
    roleEn: 'AoE Mortar',
    descPl: 'Wystrzeliwuje ciężkie koralowe moździerze obszarowe spowalniające całe fale wrogów.',
    descEn: 'Launches heavy splash coral mortars that slow enemy swarms.',
    tavernRequired: 3,
    shellCost: 1150,
    pearlCost: 40,
    defensePower: 82,
    color: '#14b8a6',
    accent: '#fb923c',
    isCustom: true,
  },
};

export interface BaseDecorDef {
  id: BaseDecorId;
  namePl: string;
  nameEn: string;
  descPl: string;
  descEn: string;
  shellCost: number;
  pearlCost: number;
  defensePower: number;
  shellsPerMin: number;
  pearlsPerMin: number;
  gradient: string;
}

export const BASE_DECOR_DEFS: Record<BaseDecorId, BaseDecorDef> = {
  coral_lantern: {
    id: 'coral_lantern',
    namePl: 'Koralowa Latarnia',
    nameEn: 'Coral Lantern',
    descPl: 'Rozświetla rafę ciepłym światłem. +14 Mocy i +4 Muszle/min.',
    descEn: 'Lights the reef sanctuary. +14 Defense Power & +4 Shells/min.',
    shellCost: 220,
    pearlCost: 4,
    defensePower: 14,
    shellsPerMin: 4,
    pearlsPerMin: 0,
    gradient: 'from-amber-300 to-orange-400',
  },
  anemone_garden: {
    id: 'anemone_garden',
    namePl: 'Ogród Ukwiałów',
    nameEn: 'Anemone Garden',
    descPl: 'Kolorowa rabata ukwiałów wabiąca perłopławy. +20 Mocy i +7 Muszli/min.',
    descEn: 'Vibrant anemone bloom attracting reef life. +20 Power & +7 Shells/min.',
    shellCost: 360,
    pearlCost: 8,
    defensePower: 20,
    shellsPerMin: 7,
    pearlsPerMin: 0,
    gradient: 'from-pink-400 to-rose-500',
  },
  pearl_fountain: {
    id: 'pearl_fountain',
    namePl: 'Fontanna Pereł',
    nameEn: 'Pearl Fountain',
    descPl: 'Królewska fontanna rafy. +34 Mocy Obronnej i pasywne Perły.',
    descEn: 'Royal reef fountain. +34 Defense Power & passive Pearls.',
    shellCost: 640,
    pearlCost: 16,
    defensePower: 34,
    shellsPerMin: 6,
    pearlsPerMin: 0.25,
    gradient: 'from-cyan-300 to-sky-500',
  },
  golden_anchor: {
    id: 'golden_anchor',
    namePl: 'Złota Kotwica Legendy',
    nameEn: 'Golden Legend Anchor',
    descPl: 'Monumentalny pomnik obrońców. +58 Mocy Obronnej i +10 Muszli/min.',
    descEn: 'Monumental defender relic. +58 Defense Power & +10 Shells/min.',
    shellCost: 1100,
    pearlCost: 32,
    defensePower: 58,
    shellsPerMin: 10,
    pearlsPerMin: 0.35,
    gradient: 'from-yellow-300 to-amber-500',
  },
};

export const ALL_BUILDING_IDS: BaseBuildingId[] = [
  'tavern',
  'algae_farm',
  'workshop',
  'expedition_board',
  'laboratory',
  'crit_forge',
  'sonar_beacon',
  'bubble_kitchen',
];

export const ALL_ALLY_IDS: BaseAllyId[] = [
  'yellow_frog',
  'shield_crab',
  'scout_dolphin',
  'lightning_jelly',
  'builder_octopus',
  'sniper_seahorse',
  'turtle_artillery',
];

export const ALL_DECOR_IDS: BaseDecorId[] = [
  'coral_lantern',
  'anemone_garden',
  'pearl_fountain',
  'golden_anchor',
];

export function cellKey(row: number, col: number): string {
  return `${row}_${col}`;
}

export function isTileUnlockedForBaseLevel(
  row: number,
  col: number,
  baseLevel: number
): boolean {
  if (row < 0 || row >= BASE_GRID_ROWS || col < 0 || col >= BASE_GRID_COLS) {
    return false;
  }
  if (baseLevel >= 5) return true;
  if (baseLevel >= 4) {
    return col < 4 || (row >= 1 && row <= 2);
  }
  if (baseLevel >= 3) {
    return col < 4;
  }
  if (baseLevel >= 2) {
    return col < 4 && row < 3;
  }
  // Base Level 1: 8 clear central tiles (rows 1..2, cols 0..3)
  return col < 4 && row >= 1 && row <= 2;
}

export interface UpgradeSpec {
  shells: number;
  pearls: number;
  artifacts: ArtifactCostMap;
  durationSec: number;
}

export function getBaseUpgradeCost(currentLevel: number): {
  shells: number;
  pearls: number;
} | null {
  const spec = getBaseUpgradeSpec(currentLevel, 1, 1);
  if (!spec) return null;
  return { shells: spec.shells, pearls: spec.pearls };
}

export function getBaseUpgradeSpec(
  currentLevel: number,
  costDiscount = 1,
  timeDiscount = 1
): UpgradeSpec | null {
  if (currentLevel >= BASE_MAX_LEVEL) return null;
  const table: Record<
    number,
    { shells: number; pearls: number; artifacts: ArtifactCostMap; durationSec: number }
  > = {
    1: {
      shells: 450,
      pearls: 14,
      artifacts: { coral_crystal: 2 },
      durationSec: 720, // 12 min
    },
    2: {
      shells: 1100,
      pearls: 34,
      artifacts: { coral_crystal: 4, abyssal_gear: 2 },
      durationSec: 1440, // 24 min
    },
    3: {
      shells: 2400,
      pearls: 72,
      artifacts: { abyssal_gear: 4, volcanic_core: 3 },
      durationSec: 2400, // 40 min
    },
    4: {
      shells: 4800,
      pearls: 140,
      artifacts: { volcanic_core: 5, leviathan_scale: 4 },
      durationSec: 3600, // 60 min
    },
  };
  let row = table[currentLevel];
  if (!row) {
    // Levels 5..19 -> upgrading Base Sanctuary to Level 6..20
    const tier = Math.max(1, currentLevel - 4); // 1..15
    const shells = Math.round(4800 * Math.pow(1.24, tier));
    const pearls = Math.round(140 * Math.pow(1.2, tier));
    const durationSec = Math.min(14400, 3600 + tier * 600); // up to 4h
    const artifacts: ArtifactCostMap = {
      coral_crystal: 3 + Math.floor(tier * 0.9),
      abyssal_gear: 3 + Math.floor(tier * 0.85),
      volcanic_core: 4 + Math.floor(tier * 0.8),
      leviathan_scale: 3 + Math.floor(tier * 0.75),
    };
    row = { shells, pearls, artifacts, durationSec };
  }
  return {
    shells: applyBasePrice(Math.max(50, Math.round(row.shells * costDiscount))),
    pearls: applyBasePrice(Math.max(2, Math.round(row.pearls * costDiscount))),
    artifacts: row.artifacts,
    durationSec: Math.max(60, Math.round(row.durationSec * timeDiscount)),
  };
}

export function getBuildingLevelCost(
  buildingId: BaseBuildingId,
  targetLevel: number,
  discount = 1
): { shells: number; pearls: number } {
  const def = BASE_BUILDING_DEFS[buildingId];
  const lvl = Math.max(1, targetLevel);
  const scale =
    lvl <= 4
      ? Math.pow(1.95, lvl - 1)
      : Math.pow(1.95, 3) * Math.pow(1.25, lvl - 4);
  return {
    shells: applyBasePrice(Math.max(60, Math.round(def.baseShellCost * scale * discount))),
    pearls: applyBasePrice(Math.max(2, Math.round(def.basePearlCost * scale * discount))),
  };
}

export function getBuildingUpgradeSpec(
  buildingId: BaseBuildingId,
  targetLevel: number,
  costDiscount = 1,
  timeDiscount = 1
): UpgradeSpec {
  const def = BASE_BUILDING_DEFS[buildingId];
  const lvl = Math.max(1, Math.min(def.maxLevel, targetLevel));
  const cost = getBuildingLevelCost(buildingId, lvl, costDiscount);
  if (lvl <= 4) {
    const idx = lvl - 1;
    return {
      shells: cost.shells,
      pearls: cost.pearls,
      artifacts: def.artifactsByLevel[idx] ?? {},
      durationSec: Math.max(60, Math.round(def.buildTimeSecByLevel[idx] * timeDiscount)),
    };
  }
  const extra = lvl - 4; // 1..16
  const baseL4Dur = def.buildTimeSecByLevel[3];
  const durationSec = Math.min(14400, baseL4Dur + extra * 420);
  const artifacts: ArtifactCostMap =
    buildingId === 'tavern'
      ? {
          coral_crystal: 2 + Math.floor(extra * 0.7),
          volcanic_core: 2 + Math.floor(extra * 0.65),
          leviathan_scale: 1 + Math.floor(extra * 0.6),
        }
      : buildingId === 'algae_farm'
      ? {
          coral_crystal: 3 + Math.floor(extra * 0.8),
          abyssal_gear: 2 + Math.floor(extra * 0.65),
          leviathan_scale: 1 + Math.floor(extra * 0.45),
        }
      : buildingId === 'workshop'
      ? {
          abyssal_gear: 2 + Math.floor(extra * 0.75),
          volcanic_core: 3 + Math.floor(extra * 0.75),
          leviathan_scale: 2 + Math.floor(extra * 0.55),
        }
      : buildingId === 'expedition_board'
      ? {
          coral_crystal: 2 + Math.floor(extra * 0.65),
          abyssal_gear: 2 + Math.floor(extra * 0.7),
          volcanic_core: 2 + Math.floor(extra * 0.65),
          leviathan_scale: 2 + Math.floor(extra * 0.65),
        }
      : {
          abyssal_gear: 2 + Math.floor(extra * 0.7),
          volcanic_core: 3 + Math.floor(extra * 0.75),
          leviathan_scale: 3 + Math.floor(extra * 0.75),
        };
  return {
    shells: cost.shells,
    pearls: cost.pearls,
    artifacts,
    durationSec: Math.max(60, Math.round(durationSec * timeDiscount)),
  };
}

export function getEffectiveAllyRecruitCost(allyId: BaseAllyId): {
  shells: number;
  pearls: number;
} {
  const def = BASE_ALLY_DEFS[allyId];
  return {
    shells: applyBasePrice(def.shellCost),
    pearls: applyBasePrice(def.pearlCost),
  };
}

export function getEffectiveDecorCost(decorId: BaseDecorId): {
  shells: number;
  pearls: number;
} {
  const def = BASE_DECOR_DEFS[decorId];
  return {
    shells: applyBasePrice(def.shellCost),
    pearls: applyBasePrice(def.pearlCost),
  };
}

export function getAllyUpgradeCost(
  allyId: BaseAllyId,
  currentRank: number
): { shells: number; pearls: number } | null {
  if (currentRank >= 3) return null;
  const def = BASE_ALLY_DEFS[allyId];
  const mult = currentRank === 1 ? 1.85 : 2.9;
  return {
    shells: applyBasePrice(Math.round(def.shellCost * mult)),
    pearls: applyBasePrice(Math.max(6, Math.round(def.pearlCost * mult))),
  };
}

export function hasEnoughArtifacts(
  owned: Record<BaseArtifactId, number>,
  required: ArtifactCostMap
): boolean {
  for (const [k, needed] of Object.entries(required)) {
    const req = needed ?? 0;
    if (req <= 0) continue;
    if ((owned[k as BaseArtifactId] ?? 0) < req) return false;
  }
  return true;
}

export function subtractArtifacts(
  owned: Record<BaseArtifactId, number>,
  required: ArtifactCostMap
): Record<BaseArtifactId, number> {
  const next = { ...owned };
  for (const [k, needed] of Object.entries(required)) {
    const req = needed ?? 0;
    if (req <= 0) continue;
    const id = k as BaseArtifactId;
    next[id] = Math.max(0, (next[id] ?? 0) - req);
  }
  return next;
}

export function getSpeedUpPearlCost(remainingMs: number): number {
  const mins = Math.max(1, Math.ceil(remainingMs / 60000));
  return Math.max(2, Math.ceil(mins / 3));
}

export function formatBuildDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0 && secs > 0) return `${mins}m ${secs}s`;
  if (mins > 0) return `${mins} min`;
  return `${secs}s`;
}

export function formatRemainingCountdown(remainingMs: number): string {
  const totalSec = Math.max(0, Math.ceil(remainingMs / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function createEmptyArtifacts(): Record<BaseArtifactId, number> {
  return {
    coral_crystal: 0,
    abyssal_gear: 0,
    volcanic_core: 0,
    leviathan_scale: 0,
  };
}

export function createInitialBaseState(clearedStagesCount = 0): BaseState {
  const bonusShells = clearedStagesCount * 60;
  const bonusPearls = clearedStagesCount * 2;
  const starterBaseLevel =
    clearedStagesCount >= 6 ? 3 : clearedStagesCount >= 3 ? 2 : 1;

  return {
    baseLevel: starterBaseLevel,
    shells: 180 + bonusShells,
    pearls: 5 + bonusPearls,
    lastCollectAt: Date.now(),
    cells: {},
    recruitedAllies: {},
    equippedAllies: [],
    decorInventory: {},
    ownedBlueprints: [],
    artifacts: {
      coral_crystal: clearedStagesCount >= 2 ? 1 : 0,
      abyssal_gear: clearedStagesCount >= 4 ? 1 : 0,
      volcanic_core: clearedStagesCount >= 6 ? 1 : 0,
      leviathan_scale: 0,
    },
    baseUpgradeUntil: null,
    baseUpgradeDurationMs: 0,
  };
}

export function loadBaseState(clearedStagesCount = 0): BaseState {
  try {
    const raw = window.localStorage.getItem(BASE_STORAGE_KEY);
    if (!raw) {
      const fresh = createInitialBaseState(clearedStagesCount);
      saveBaseState(fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw) as Partial<BaseState>;
    const rawArtifacts = (parsed.artifacts ?? {}) as Partial<Record<BaseArtifactId, number>>;
    const loaded: BaseState = {
      baseLevel: Math.max(
        1,
        Math.min(BASE_MAX_LEVEL, Math.floor(parsed.baseLevel ?? 1))
      ),
      shells: Math.max(0, Math.floor(parsed.shells ?? 0)),
      pearls: Math.max(0, Math.floor(parsed.pearls ?? 0)),
      lastCollectAt:
        typeof parsed.lastCollectAt === 'number'
          ? parsed.lastCollectAt
          : Date.now(),
      cells: parsed.cells && typeof parsed.cells === 'object' ? parsed.cells : {},
      recruitedAllies:
        parsed.recruitedAllies && typeof parsed.recruitedAllies === 'object'
          ? parsed.recruitedAllies
          : {},
      equippedAllies: Array.isArray(parsed.equippedAllies)
        ? (parsed.equippedAllies.filter((id) =>
            ALL_ALLY_IDS.includes(id as BaseAllyId)
          ) as BaseAllyId[])
        : [],
      decorInventory:
        parsed.decorInventory && typeof parsed.decorInventory === 'object'
          ? parsed.decorInventory
          : {},
      ownedBlueprints: Array.isArray(parsed.ownedBlueprints)
        ? (parsed.ownedBlueprints.filter((id) =>
            ALL_BUILDING_IDS.includes(id as BaseBuildingId)
          ) as BaseBuildingId[])
        : [],
      artifacts: {
        coral_crystal: Math.max(0, Math.floor(rawArtifacts.coral_crystal ?? 0)),
        abyssal_gear: Math.max(0, Math.floor(rawArtifacts.abyssal_gear ?? 0)),
        volcanic_core: Math.max(0, Math.floor(rawArtifacts.volcanic_core ?? 0)),
        leviathan_scale: Math.max(0, Math.floor(rawArtifacts.leviathan_scale ?? 0)),
      },
      baseUpgradeUntil:
        typeof parsed.baseUpgradeUntil === 'number' ? parsed.baseUpgradeUntil : null,
      baseUpgradeDurationMs:
        typeof parsed.baseUpgradeDurationMs === 'number'
          ? parsed.baseUpgradeDurationMs
          : 0,
    };
    const resolved = resolveCompletedConstructions(loaded);
    return resolved.state;
  } catch {
    return createInitialBaseState(clearedStagesCount);
  }
}

export function saveBaseState(state: BaseState): void {
  try {
    window.localStorage.setItem(BASE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Checks all active building & Base Hub timers and finishes any whose deadline has passed.
 */
export function resolveCompletedConstructions(
  prev: BaseState,
  now = Date.now()
): { state: BaseState; completedNamesPl: string[]; changed: boolean } {
  let changed = false;
  const completedNamesPl: string[] = [];

  let nextBaseLevel = prev.baseLevel;
  let nextBaseUpgradeUntil = prev.baseUpgradeUntil ?? null;
  let nextBaseUpgradeDurationMs = prev.baseUpgradeDurationMs ?? 0;

  if (nextBaseUpgradeUntil && now >= nextBaseUpgradeUntil) {
    nextBaseLevel = Math.min(BASE_MAX_LEVEL, prev.baseLevel + 1);
    nextBaseUpgradeUntil = null;
    nextBaseUpgradeDurationMs = 0;
    changed = true;
    completedNamesPl.push(`Baza Poz. ${nextBaseLevel}`);
  }

  let nextCells = prev.cells;
  for (const [key, cell] of Object.entries(prev.cells)) {
    if (cell.constructingUntil && now >= cell.constructingUntil) {
      if (nextCells === prev.cells) {
        nextCells = { ...prev.cells };
      }
      const reachedLevel = Math.max(cell.level + 1, cell.targetLevel ?? cell.level + 1);
      const updatedCell: BaseGridCell = {
        row: cell.row,
        col: cell.col,
        kind: cell.kind,
        refId: cell.refId,
        level: reachedLevel,
      };
      nextCells[key] = updatedCell;
      changed = true;
      if (cell.kind === 'building') {
        const def = BASE_BUILDING_DEFS[cell.refId as BaseBuildingId];
        if (def) {
          completedNamesPl.push(`${def.namePl} (Poz. ${reachedLevel})`);
        }
      }
    }
  }

  if (!changed) {
    return { state: prev, completedNamesPl: [], changed: false };
  }

  const next: BaseState = {
    ...prev,
    baseLevel: nextBaseLevel,
    baseUpgradeUntil: nextBaseUpgradeUntil,
    baseUpgradeDurationMs: nextBaseUpgradeDurationMs,
    cells: nextCells,
  };
  saveBaseState(next);
  return { state: next, completedNamesPl, changed: true };
}

export interface BaseComputedSummary {
  defensePower: number;
  shellsPerMin: number;
  pearlsPerMin: number;
  pendingShells: number;
  pendingPearls: number;
  unlockedTilesCount: number;
  usedTilesCount: number;
  freeTilesCount: number;
  buildingLevels: Record<BaseBuildingId, number>;
  activeConstructionCount: number;
  maxAllySlots: number;
  damageMult: number;
  fireRateScale: number;
  fortressHpBonus: number;
  speedMult: number;
  allySpeedMult: number;
  allyDamageMult: number;
  critChanceBonus: number;
  xpGainMult: number;
  projectileRangeMult: number;
  fortressRegenPerSec: number;
  missionShellMult: number;
  missionPearlMult: number;
  buildDiscount: number;
  buildTimeDiscount: number;
  phase: 'early' | 'mid' | 'late';
}

export function computeBaseSummary(
  state: BaseState,
  now = Date.now()
): BaseComputedSummary {
  const buildingLevels: Record<BaseBuildingId, number> = {
    tavern: 0,
    algae_farm: 0,
    workshop: 0,
    expedition_board: 0,
    laboratory: 0,
    crit_forge: 0,
    sonar_beacon: 0,
    bubble_kitchen: 0,
  };

  let defensePower = state.baseLevel * 30;
  let shellsPerMin = 4 + (state.baseLevel - 1) * 3;
  let pearlsPerMin = 0;
  let activeConstructionCount =
    state.baseUpgradeUntil && state.baseUpgradeUntil > now ? 1 : 0;

  let unlockedTilesCount = 0;
  for (let r = 0; r < BASE_GRID_ROWS; r++) {
    for (let c = 0; c < BASE_GRID_COLS; c++) {
      if (isTileUnlockedForBaseLevel(r, c, state.baseLevel)) {
        unlockedTilesCount++;
      }
    }
  }

  const cellsList = Object.values(state.cells);
  const usedTilesCount = cellsList.length;
  const freeTilesCount = Math.max(0, unlockedTilesCount - usedTilesCount);

  let octopusBonus = false;
  let crabOnGridOrSquad = state.equippedAllies.includes('shield_crab');

  for (const cell of cellsList) {
    if (cell.constructingUntil && cell.constructingUntil > now) {
      activeConstructionCount++;
    }
    if (cell.kind === 'building') {
      const bId = cell.refId as BaseBuildingId;
      const def = BASE_BUILDING_DEFS[bId];
      if (def && cell.level > 0) {
        buildingLevels[bId] = Math.max(buildingLevels[bId], cell.level);
        defensePower += def.defensePerLevel * cell.level;
        shellsPerMin += def.shellsPerMinPerLevel * cell.level;
        pearlsPerMin += def.pearlsPerMinPerLevel * cell.level;
      }
    } else if (cell.kind === 'ally') {
      const aId = cell.refId as BaseAllyId;
      const def = BASE_ALLY_DEFS[aId];
      if (def) {
        const rank = state.recruitedAllies[aId] ?? cell.level ?? 1;
        defensePower += Math.round(def.defensePower * (1 + (rank - 1) * 0.45));
        if (aId === 'builder_octopus') octopusBonus = true;
        if (aId === 'shield_crab') crabOnGridOrSquad = true;
      }
    } else if (cell.kind === 'decor') {
      const dId = cell.refId as BaseDecorId;
      const def = BASE_DECOR_DEFS[dId];
      if (def) {
        defensePower += def.defensePower;
        shellsPerMin += def.shellsPerMin;
        pearlsPerMin += def.pearlsPerMin;
      }
    }
  }

  for (const aId of state.equippedAllies) {
    const def = BASE_ALLY_DEFS[aId];
    const rank = state.recruitedAllies[aId] ?? 1;
    if (def) {
      defensePower += Math.round(def.defensePower * 0.65 * rank);
    }
    if (aId === 'builder_octopus') octopusBonus = true;
  }

  if ((state.recruitedAllies.builder_octopus ?? 0) > 0) {
    octopusBonus = true;
  }

  const elapsedMinutes = Math.min(
    180,
    Math.max(0, (now - state.lastCollectAt) / 60000)
  );
  const pendingShells = Math.floor(elapsedMinutes * shellsPerMin);
  const pendingPearls = Math.floor(elapsedMinutes * pearlsPerMin);

  const tavernLvl = buildingLevels.tavern;
  const maxAllySlots = tavernLvl >= 3 ? 3 : tavernLvl >= 2 ? 2 : 1;

  const hasDolphin = state.equippedAllies.includes('scout_dolphin');
  const octopusRank = state.equippedAllies.includes('builder_octopus')
    ? state.recruitedAllies.builder_octopus ?? 1
    : 0;

  const damageMult =
    1 +
    buildingLevels.workshop * 0.11 +
    buildingLevels.crit_forge * 0.04 +
    (hasDolphin ? 0.06 : 0);
  const fireRateScale = Math.max(
    0.42,
    1 -
      Math.min(4, buildingLevels.workshop) * 0.06 -
      Math.max(0, buildingLevels.workshop - 4) * 0.018 -
      (hasDolphin ? 0.04 : 0)
  );
  const fortressHpBonus =
    (state.baseLevel - 1) * 20 +
    buildingLevels.laboratory * 35 +
    (crabOnGridOrSquad ? 45 : 0);
  const speedMult = Math.min(
    2.65,
    1 +
      Math.min(4, buildingLevels.laboratory) * 0.09 +
      Math.max(0, buildingLevels.laboratory - 4) * 0.045 +
      (hasDolphin ? 0.1 : 0)
  );
  const allySpeedMult = hasDolphin ? 1.24 : 1;
  const allyDamageMult = 1 + buildingLevels.sonar_beacon * 0.1;
  const critChanceBonus = Math.min(0.45, buildingLevels.crit_forge * 0.03);
  const xpGainMult = 1 + buildingLevels.bubble_kitchen * 0.08;
  const projectileRangeMult =
    (hasDolphin ? 1.22 : 1) + buildingLevels.sonar_beacon * 0.05;
  const fortressRegenPerSec =
    (octopusRank > 0 ? 2.4 * octopusRank : 0) +
    buildingLevels.bubble_kitchen * 0.9;
  const missionShellMult = 1 + buildingLevels.algae_farm * 0.12;
  const missionPearlMult = 1 + buildingLevels.expedition_board * 0.15;
  const buildDiscount = octopusBonus ? 0.85 : 1;
  const buildTimeDiscount = octopusBonus ? 0.75 : 1;

  const phase: 'early' | 'mid' | 'late' =
    state.baseLevel >= 3 ||
    buildingLevels.laboratory > 0 ||
    buildingLevels.sonar_beacon > 0 ||
    buildingLevels.expedition_board >= 2
      ? 'late'
      : state.baseLevel >= 2 ||
        buildingLevels.tavern >= 1 ||
        buildingLevels.workshop >= 1 ||
        buildingLevels.crit_forge >= 1
      ? 'mid'
      : 'early';

  return {
    defensePower,
    shellsPerMin,
    pearlsPerMin: Math.round(pearlsPerMin * 10) / 10,
    pendingShells,
    pendingPearls,
    unlockedTilesCount,
    usedTilesCount,
    freeTilesCount,
    buildingLevels,
    activeConstructionCount,
    maxAllySlots,
    damageMult,
    fireRateScale,
    fortressHpBonus,
    speedMult,
    allySpeedMult,
    allyDamageMult,
    critChanceBonus,
    xpGainMult,
    projectileRangeMult,
    fortressRegenPerSec,
    missionShellMult,
    missionPearlMult,
    buildDiscount,
    buildTimeDiscount,
    phase,
  };
}

export interface StageBaseRequirement {
  stage: StageNumber;
  phase: 'early' | 'mid' | 'late';
  minBaseLevel: number;
  requiredBuilding?: BaseBuildingId;
  recommendedPower: number;
  isMet: boolean;
  reasonPl: string;
  reasonEn: string;
}

export function getStageBaseRequirement(
  stage: StageNumber,
  state: BaseState
): StageBaseRequirement {
  const summary = computeBaseSummary(state);
  if (stage <= 3) {
    return {
      stage,
      phase: 'early',
      minBaseLevel: 1,
      recommendedPower: stage * 30,
      isMet: true,
      reasonPl: 'Wczesna gra — gotowe do startu!',
      reasonEn: 'Early game — ready to launch!',
    };
  }
  if (stage <= 6) {
    const reqBuilding: BaseBuildingId = stage >= 5 ? 'expedition_board' : 'tavern';
    const minLvl = 2;
    const hasBuilding = summary.buildingLevels[reqBuilding] >= 1;
    const isMet = state.baseLevel >= minLvl && hasBuilding;
    const bNamePl = BASE_BUILDING_DEFS[reqBuilding].namePl;
    const bNameEn = BASE_BUILDING_DEFS[reqBuilding].nameEn;
    return {
      stage,
      phase: 'mid',
      minBaseLevel: minLvl,
      requiredBuilding: reqBuilding,
      recommendedPower: 120 + (stage - 4) * 55,
      isMet,
      reasonPl: `Wymaga Bazy poz. ${minLvl} i budynku: ${bNamePl}`,
      reasonEn: `Requires Base Lvl ${minLvl} & ${bNameEn}`,
    };
  }
  if (stage >= 12) {
    const ch2Idx = stage - 11; // 1, 2, 3
    const reqBuilding: BaseBuildingId =
      stage >= 14 ? 'sonar_beacon' : 'laboratory';
    const minLvl = 2 + ch2Idx; // 3, 4, 5
    const hasBuilding = summary.buildingLevels[reqBuilding] >= 1;
    const isMet = state.baseLevel >= minLvl && hasBuilding;
    const bNamePl = BASE_BUILDING_DEFS[reqBuilding].namePl;
    const bNameEn = BASE_BUILDING_DEFS[reqBuilding].nameEn;
    return {
      stage,
      phase: 'late',
      minBaseLevel: minLvl,
      requiredBuilding: reqBuilding,
      recommendedPower: 520 + (ch2Idx - 1) * 140,
      isMet,
      reasonPl: `Rozdział 2 · Wymaga Bazy poz. ${minLvl} i budynku: ${bNamePl}`,
      reasonEn: `Chapter 2 · Requires Base Lvl ${minLvl} & ${bNameEn}`,
    };
  }
  const reqBuilding: BaseBuildingId = stage >= 9 ? 'laboratory' : 'expedition_board';
  const minLvl = stage >= 9 ? 3 : 2;
  const hasBuilding = summary.buildingLevels[reqBuilding] >= 1;
  const isMet = state.baseLevel >= minLvl && hasBuilding;
  const bNamePl = BASE_BUILDING_DEFS[reqBuilding].namePl;
  const bNameEn = BASE_BUILDING_DEFS[reqBuilding].nameEn;
  return {
    stage,
    phase: 'late',
    minBaseLevel: minLvl,
    requiredBuilding: reqBuilding,
    recommendedPower: 250 + (stage - 7) * 75,
    isMet,
    reasonPl: `Wymaga Bazy poz. ${minLvl} i budynku: ${bNamePl}`,
    reasonEn: `Requires Base Lvl ${minLvl} & ${bNameEn}`,
  };
}

// --- Artifact Drop Logic ---

export function rollMissionArtifacts(params: {
  stage: number;
  victory: boolean;
  isFreeRoam: boolean;
  kills: number;
  freeRoamElites?: number;
}): ArtifactCostMap {
  const loot: ArtifactCostMap = {};
  const add = (id: BaseArtifactId, qty: number) => {
    if (qty <= 0) return;
    loot[id] = (loot[id] ?? 0) + qty;
  };

  if (params.isFreeRoam) {
    const elites = params.freeRoamElites ?? 0;
    if (params.kills >= 12) {
      add('coral_crystal', Math.max(1, Math.floor(params.kills / 25)));
    }
    if (elites >= 1) {
      add('abyssal_gear', Math.max(1, Math.ceil(elites / 2)));
      if (elites >= 2) add('volcanic_core', Math.floor(elites / 2));
      if (elites >= 3) add('leviathan_scale', Math.floor(elites / 3));
    }
    return loot;
  }

  if (params.victory) {
    if (params.stage >= 12) {
      // Chapter 2 (10 waves, much harder) yields rich artifact bundles
      add('coral_crystal', 3);
      add('abyssal_gear', 2);
      add('volcanic_core', 2);
      add('leviathan_scale', params.stage >= 13 ? 3 : 2);
      return loot;
    }
    // Guaranteed Coral Crystal on any stage victory
    add('coral_crystal', params.stage >= 5 ? 2 : 1);
    if (params.stage === 2 || params.stage === 5 || params.stage === 6 || params.stage === 8) {
      add('abyssal_gear', params.stage >= 6 ? 2 : 1);
    } else if (params.stage >= 4 && Math.random() < 0.5) {
      add('abyssal_gear', 1);
    }
    if (params.stage === 3 || params.stage === 7 || params.stage === 9 || params.stage === 10) {
      add('volcanic_core', params.stage >= 9 ? 2 : 1);
    }
    if (params.stage >= 4) {
      if (params.stage >= 7 || Math.random() < 0.65) {
        add('leviathan_scale', params.stage >= 9 ? 2 : 1);
      }
    }
  } else if (params.kills >= 18) {
    // Partial salvage on defeat if the player fought hard
    add('coral_crystal', 1);
    if ((params.stage === 2 || params.stage >= 5) && params.kills >= 35) {
      add('abyssal_gear', 1);
    }
  }

  return loot;
}

// --- State Mutations ---

export function awardBaseResources(
  prev: BaseState,
  addShells: number,
  addPearls: number,
  addArtifacts?: ArtifactCostMap
): BaseState {
  const s = Math.max(0, Math.floor(addShells));
  const p = Math.max(0, Math.floor(addPearls));
  const hasArt =
    addArtifacts && Object.values(addArtifacts).some((v) => (v ?? 0) > 0);
  if (s === 0 && p === 0 && !hasArt) return prev;

  const nextArtifacts = { ...prev.artifacts };
  if (addArtifacts) {
    for (const [k, v] of Object.entries(addArtifacts)) {
      const qty = Math.max(0, Math.floor(v ?? 0));
      if (qty > 0) {
        const id = k as BaseArtifactId;
        nextArtifacts[id] = (nextArtifacts[id] ?? 0) + qty;
      }
    }
  }

  const next: BaseState = {
    ...prev,
    shells: prev.shells + s,
    pearls: prev.pearls + p,
    artifacts: nextArtifacts,
  };
  saveBaseState(next);
  return next;
}

export function collectPassiveBaseResources(prev: BaseState): {
  state: BaseState;
  shellsCollected: number;
  pearlsCollected: number;
} {
  const now = Date.now();
  const summary = computeBaseSummary(prev, now);
  if (summary.pendingShells <= 0 && summary.pendingPearls <= 0) {
    return { state: prev, shellsCollected: 0, pearlsCollected: 0 };
  }
  const next: BaseState = {
    ...prev,
    shells: prev.shells + summary.pendingShells,
    pearls: prev.pearls + summary.pendingPearls,
    lastCollectAt: now,
  };
  saveBaseState(next);
  return {
    state: next,
    shellsCollected: summary.pendingShells,
    pearlsCollected: summary.pendingPearls,
  };
}

export function upgradeBaseHub(prev: BaseState): {
  state: BaseState;
  ok: boolean;
} {
  const now = Date.now();
  if (prev.baseUpgradeUntil && prev.baseUpgradeUntil > now) {
    return { state: prev, ok: false };
  }
  const summary = computeBaseSummary(prev, now);
  const spec = getBaseUpgradeSpec(
    prev.baseLevel,
    summary.buildDiscount,
    summary.buildTimeDiscount
  );
  if (!spec) return { state: prev, ok: false };
  if (
    prev.shells < spec.shells ||
    prev.pearls < spec.pearls ||
    !hasEnoughArtifacts(prev.artifacts, spec.artifacts)
  ) {
    return { state: prev, ok: false };
  }

  const durationMs = spec.durationSec * 1000;
  const next: BaseState = {
    ...prev,
    shells: prev.shells - spec.shells,
    pearls: prev.pearls - spec.pearls,
    artifacts: subtractArtifacts(prev.artifacts, spec.artifacts),
    baseUpgradeUntil: now + durationMs,
    baseUpgradeDurationMs: durationMs,
  };
  saveBaseState(next);
  return { state: next, ok: true };
}

export function speedUpBaseUpgrade(prev: BaseState): {
  state: BaseState;
  ok: boolean;
} {
  const now = Date.now();
  if (!prev.baseUpgradeUntil || prev.baseUpgradeUntil <= now) {
    return { state: prev, ok: false };
  }
  const costPearls = getSpeedUpPearlCost(prev.baseUpgradeUntil - now);
  if (prev.pearls < costPearls) return { state: prev, ok: false };
  const next: BaseState = {
    ...prev,
    baseLevel: Math.min(BASE_MAX_LEVEL, prev.baseLevel + 1),
    pearls: prev.pearls - costPearls,
    baseUpgradeUntil: null,
    baseUpgradeDurationMs: 0,
  };
  saveBaseState(next);
  return { state: next, ok: true };
}

export function buildStructureOnTile(
  prev: BaseState,
  buildingId: BaseBuildingId,
  row: number,
  col: number,
  freeFromShop = false
): { state: BaseState; ok: boolean } {
  const key = cellKey(row, col);
  if (
    !isTileUnlockedForBaseLevel(row, col, prev.baseLevel) ||
    prev.cells[key]
  ) {
    return { state: prev, ok: false };
  }
  const def = BASE_BUILDING_DEFS[buildingId];
  if (prev.baseLevel < def.minBaseLevel) return { state: prev, ok: false };

  const alreadyBuilt = Object.values(prev.cells).some(
    (c) => c.kind === 'building' && c.refId === buildingId
  );
  if (alreadyBuilt) return { state: prev, ok: false };

  const now = Date.now();
  const summary = computeBaseSummary(prev, now);
  const spec = getBuildingUpgradeSpec(
    buildingId,
    1,
    summary.buildDiscount,
    summary.buildTimeDiscount
  );
  const shellCost = freeFromShop ? 0 : spec.shells;
  const pearlCost = freeFromShop ? 0 : spec.pearls;
  const artifactCost = freeFromShop ? {} : spec.artifacts;

  if (
    prev.shells < shellCost ||
    prev.pearls < pearlCost ||
    !hasEnoughArtifacts(prev.artifacts, artifactCost)
  ) {
    return { state: prev, ok: false };
  }

  const durationMs = spec.durationSec * 1000;
  const next: BaseState = {
    ...prev,
    shells: prev.shells - shellCost,
    pearls: prev.pearls - pearlCost,
    artifacts: subtractArtifacts(prev.artifacts, artifactCost),
    cells: {
      ...prev.cells,
      [key]: {
        row,
        col,
        kind: 'building',
        refId: buildingId,
        level: 0,
        targetLevel: 1,
        constructingUntil: now + durationMs,
        constructionDurationMs: durationMs,
      },
    },
  };
  saveBaseState(next);
  return { state: next, ok: true };
}

export function upgradeBuildingOnTile(
  prev: BaseState,
  row: number,
  col: number
): { state: BaseState; ok: boolean } {
  const key = cellKey(row, col);
  const cell = prev.cells[key];
  if (!cell || cell.kind !== 'building') return { state: prev, ok: false };
  const now = Date.now();
  if (cell.constructingUntil && cell.constructingUntil > now) {
    return { state: prev, ok: false };
  }
  const bId = cell.refId as BaseBuildingId;
  const def = BASE_BUILDING_DEFS[bId];
  if (!def || cell.level >= def.maxLevel) return { state: prev, ok: false };

  const summary = computeBaseSummary(prev, now);
  const nextLevel = cell.level + 1;
  const spec = getBuildingUpgradeSpec(
    bId,
    nextLevel,
    summary.buildDiscount,
    summary.buildTimeDiscount
  );

  if (
    prev.shells < spec.shells ||
    prev.pearls < spec.pearls ||
    !hasEnoughArtifacts(prev.artifacts, spec.artifacts)
  ) {
    return { state: prev, ok: false };
  }

  const durationMs = spec.durationSec * 1000;
  const next: BaseState = {
    ...prev,
    shells: prev.shells - spec.shells,
    pearls: prev.pearls - spec.pearls,
    artifacts: subtractArtifacts(prev.artifacts, spec.artifacts),
    cells: {
      ...prev.cells,
      [key]: {
        ...cell,
        targetLevel: nextLevel,
        constructingUntil: now + durationMs,
        constructionDurationMs: durationMs,
      },
    },
  };
  saveBaseState(next);
  return { state: next, ok: true };
}

export function speedUpBuildingConstruction(
  prev: BaseState,
  row: number,
  col: number
): { state: BaseState; ok: boolean } {
  const key = cellKey(row, col);
  const cell = prev.cells[key];
  const now = Date.now();
  if (!cell || !cell.constructingUntil || cell.constructingUntil <= now) {
    return { state: prev, ok: false };
  }
  const costPearls = getSpeedUpPearlCost(cell.constructingUntil - now);
  if (prev.pearls < costPearls) return { state: prev, ok: false };

  const finishedLevel = Math.max(cell.level + 1, cell.targetLevel ?? cell.level + 1);
  const next: BaseState = {
    ...prev,
    pearls: prev.pearls - costPearls,
    cells: {
      ...prev.cells,
      [key]: {
        row: cell.row,
        col: cell.col,
        kind: cell.kind,
        refId: cell.refId,
        level: finishedLevel,
      },
    },
  };
  saveBaseState(next);
  return { state: next, ok: true };
}

export function recruitAlly(
  prev: BaseState,
  allyId: BaseAllyId,
  bypassTavern = false
): { state: BaseState; ok: boolean } {
  const def = BASE_ALLY_DEFS[allyId];
  if (!def) return { state: prev, ok: false };
  if ((prev.recruitedAllies[allyId] ?? 0) > 0) return { state: prev, ok: false };

  const summary = computeBaseSummary(prev);
  if (!bypassTavern && summary.buildingLevels.tavern < def.tavernRequired) {
    return { state: prev, ok: false };
  }
  const cost = getEffectiveAllyRecruitCost(allyId);
  if (prev.shells < cost.shells || prev.pearls < cost.pearls) {
    return { state: prev, ok: false };
  }

  const nextEquipped = [...prev.equippedAllies];
  if (nextEquipped.length < summary.maxAllySlots && !nextEquipped.includes(allyId)) {
    nextEquipped.push(allyId);
  }

  const next: BaseState = {
    ...prev,
    shells: prev.shells - cost.shells,
    pearls: prev.pearls - cost.pearls,
    recruitedAllies: {
      ...prev.recruitedAllies,
      [allyId]: 1,
    },
    equippedAllies: nextEquipped,
  };
  saveBaseState(next);
  return { state: next, ok: true };
}

export function upgradeRecruitedAlly(
  prev: BaseState,
  allyId: BaseAllyId
): { state: BaseState; ok: boolean } {
  const currentRank = prev.recruitedAllies[allyId] ?? 0;
  if (currentRank <= 0 || currentRank >= 3) return { state: prev, ok: false };
  const cost = getAllyUpgradeCost(allyId, currentRank);
  if (!cost || prev.shells < cost.shells || prev.pearls < cost.pearls) {
    return { state: prev, ok: false };
  }

  const nextCells = { ...prev.cells };
  for (const [k, c] of Object.entries(nextCells)) {
    if (c.kind === 'ally' && c.refId === allyId) {
      nextCells[k] = { ...c, level: currentRank + 1 };
    }
  }

  const next: BaseState = {
    ...prev,
    shells: prev.shells - cost.shells,
    pearls: prev.pearls - cost.pearls,
    recruitedAllies: {
      ...prev.recruitedAllies,
      [allyId]: currentRank + 1,
    },
    cells: nextCells,
  };
  saveBaseState(next);
  return { state: next, ok: true };
}

export function placeAllyOnTile(
  prev: BaseState,
  allyId: BaseAllyId,
  row: number,
  col: number
): { state: BaseState; ok: boolean } {
  const rank = prev.recruitedAllies[allyId] ?? 0;
  if (rank <= 0) return { state: prev, ok: false };
  const key = cellKey(row, col);
  if (
    !isTileUnlockedForBaseLevel(row, col, prev.baseLevel) ||
    prev.cells[key]
  ) {
    return { state: prev, ok: false };
  }

  const nextCells: Record<string, BaseGridCell> = {};
  for (const [k, c] of Object.entries(prev.cells)) {
    if (c.kind === 'ally' && c.refId === allyId) continue;
    nextCells[k] = c;
  }
  nextCells[key] = {
    row,
    col,
    kind: 'ally',
    refId: allyId,
    level: rank,
  };

  const next: BaseState = {
    ...prev,
    cells: nextCells,
  };
  saveBaseState(next);
  return { state: next, ok: true };
}

export function toggleEquipAllyForMission(
  prev: BaseState,
  allyId: BaseAllyId
): { state: BaseState; ok: boolean } {
  if ((prev.recruitedAllies[allyId] ?? 0) <= 0) return { state: prev, ok: false };
  const summary = computeBaseSummary(prev);
  const exists = prev.equippedAllies.includes(allyId);

  let nextEquipped: BaseAllyId[];
  if (exists) {
    nextEquipped = prev.equippedAllies.filter((id) => id !== allyId);
  } else if (prev.equippedAllies.length < summary.maxAllySlots) {
    nextEquipped = [...prev.equippedAllies, allyId];
  } else {
    nextEquipped = [...prev.equippedAllies.slice(1), allyId];
  }

  const next: BaseState = {
    ...prev,
    equippedAllies: nextEquipped,
  };
  saveBaseState(next);
  return { state: next, ok: true };
}

export function buyDecorItem(
  prev: BaseState,
  decorId: BaseDecorId
): { state: BaseState; ok: boolean } {
  const def = BASE_DECOR_DEFS[decorId];
  if (!def) return { state: prev, ok: false };
  const cost = getEffectiveDecorCost(decorId);
  if (prev.shells < cost.shells || prev.pearls < cost.pearls) {
    return { state: prev, ok: false };
  }
  const next: BaseState = {
    ...prev,
    shells: prev.shells - cost.shells,
    pearls: prev.pearls - cost.pearls,
    decorInventory: {
      ...prev.decorInventory,
      [decorId]: (prev.decorInventory[decorId] ?? 0) + 1,
    },
  };
  saveBaseState(next);
  return { state: next, ok: true };
}

export function placeDecorOnTile(
  prev: BaseState,
  decorId: BaseDecorId,
  row: number,
  col: number
): { state: BaseState; ok: boolean } {
  const count = prev.decorInventory[decorId] ?? 0;
  if (count <= 0) return { state: prev, ok: false };
  const key = cellKey(row, col);
  if (
    !isTileUnlockedForBaseLevel(row, col, prev.baseLevel) ||
    prev.cells[key]
  ) {
    return { state: prev, ok: false };
  }

  const nextInv = { ...prev.decorInventory, [decorId]: count - 1 };
  const next: BaseState = {
    ...prev,
    decorInventory: nextInv,
    cells: {
      ...prev.cells,
      [key]: {
        row,
        col,
        kind: 'decor',
        refId: decorId,
        level: 1,
      },
    },
  };
  saveBaseState(next);
  return { state: next, ok: true };
}

export function removeEntityFromTile(
  prev: BaseState,
  row: number,
  col: number
): { state: BaseState; ok: boolean } {
  const key = cellKey(row, col);
  const cell = prev.cells[key];
  if (!cell) return { state: prev, ok: false };

  const nextCells = { ...prev.cells };
  delete nextCells[key];

  const nextDecorInv = { ...prev.decorInventory };
  if (cell.kind === 'decor') {
    const dId = cell.refId as BaseDecorId;
    nextDecorInv[dId] = (nextDecorInv[dId] ?? 0) + 1;
  }

  const next: BaseState = {
    ...prev,
    cells: nextCells,
    decorInventory: nextDecorInv,
  };
  saveBaseState(next);
  return { state: next, ok: true };
}

export function findFirstFreeTile(
  state: BaseState
): { row: number; col: number } | null {
  for (let r = 0; r < BASE_GRID_ROWS; r++) {
    for (let c = 0; c < BASE_GRID_COLS; c++) {
      if (
        isTileUnlockedForBaseLevel(r, c, state.baseLevel) &&
        !state.cells[cellKey(r, c)]
      ) {
        return { row: r, col: c };
      }
    }
  }
  return null;
}

export function setBaseLevelDirect(
  prev: BaseState,
  targetLevel: number
): BaseState {
  const clamped = Math.max(1, Math.min(BASE_MAX_LEVEL, Math.floor(targetLevel)));
  const next: BaseState = {
    ...prev,
    baseLevel: clamped,
    baseUpgradeUntil: null,
    baseUpgradeDurationMs: 0,
  };
  saveBaseState(next);
  return next;
}

export function finishAllConstructionsInstantly(prev: BaseState): BaseState {
  let nextBaseLevel = prev.baseLevel;
  if (prev.baseUpgradeUntil) {
    nextBaseLevel = Math.min(BASE_MAX_LEVEL, prev.baseLevel + 1);
  }
  const nextCells: Record<string, BaseGridCell> = {};
  for (const [k, cell] of Object.entries(prev.cells)) {
    if (cell.constructingUntil) {
      nextCells[k] = {
        row: cell.row,
        col: cell.col,
        kind: cell.kind,
        refId: cell.refId,
        level: Math.max(cell.level + 1, cell.targetLevel ?? cell.level + 1),
      };
    } else {
      nextCells[k] = cell;
    }
  }
  const next: BaseState = {
    ...prev,
    baseLevel: nextBaseLevel,
    baseUpgradeUntil: null,
    baseUpgradeDurationMs: 0,
    cells: nextCells,
  };
  saveBaseState(next);
  return next;
}

export function recruitAllAlliesForTesting(prev: BaseState): BaseState {
  const recruitedAllies: Partial<Record<BaseAllyId, number>> = {
    ...prev.recruitedAllies,
  };
  for (const id of ALL_ALLY_IDS) {
    recruitedAllies[id] = 3;
  }
  const nextCells: Record<string, BaseGridCell> = {};
  for (const [k, cell] of Object.entries(prev.cells)) {
    if (cell.kind === 'ally') {
      nextCells[k] = { ...cell, level: 3 };
    } else {
      nextCells[k] = cell;
    }
  }
  const equipped =
    prev.equippedAllies.length > 0
      ? prev.equippedAllies
      : (['yellow_frog', 'lightning_jelly', 'turtle_artillery'] as BaseAllyId[]);
  const next: BaseState = {
    ...prev,
    recruitedAllies,
    equippedAllies: equipped.slice(0, 3),
    cells: nextCells,
  };
  saveBaseState(next);
  return next;
}

export function buildAllStructuresForTesting(
  prev: BaseState,
  targetLevel = 5
): BaseState {
  const safeBaseLevel = Math.max(prev.baseLevel, 5);
  const nextCells: Record<string, BaseGridCell> = { ...prev.cells };
  const built = new Set<BaseBuildingId>();
  for (const [k, cell] of Object.entries(nextCells)) {
    if (cell.kind === 'building') {
      const bId = cell.refId as BaseBuildingId;
      built.add(bId);
      nextCells[k] = {
        row: cell.row,
        col: cell.col,
        kind: 'building',
        refId: bId,
        level: Math.max(cell.level, targetLevel),
      };
    }
  }
  for (const bId of ALL_BUILDING_IDS) {
    if (built.has(bId)) continue;
    let placed = false;
    for (let r = 0; r < BASE_GRID_ROWS && !placed; r++) {
      for (let c = 0; c < BASE_GRID_COLS && !placed; c++) {
        const k = cellKey(r, c);
        if (isTileUnlockedForBaseLevel(r, c, safeBaseLevel) && !nextCells[k]) {
          nextCells[k] = {
            row: r,
            col: c,
            kind: 'building',
            refId: bId,
            level: targetLevel,
          };
          placed = true;
        }
      }
    }
  }
  const next: BaseState = {
    ...prev,
    baseLevel: safeBaseLevel,
    baseUpgradeUntil: null,
    baseUpgradeDurationMs: 0,
    cells: nextCells,
  };
  saveBaseState(next);
  return next;
}
