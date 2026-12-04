import {
  BASE_SKIN_DEFS,
  BaseSkinId,
  PURCHASABLE_BASE_SKIN_IDS,
  PurchasableBaseSkinId,
  sanitizeBaseSkin,
} from './base';
import { applyShopPrice, getActivePriceOverrides } from './priceOverrides';
import { loadPuzzleSpongeProgress } from './puzzle';
import { FishHatId, FishOutfitId } from './types';

const SHOP_STORAGE_KEY = 'coral_bastion_shop_v1';

export type StageBoostId =
  | 'titan_shield'
  | 'twin_barrage'
  | 'poseidon_fury'
  | 'golden_bounty';

export type CurrencyType = 'silver' | 'gold' | 'snowflakes';

export type HolidayShopItemId =
  | 'outfit_santa_suit'
  | 'hat_santa_hat'
  | 'outfit_elf_tunic'
  | 'hat_reindeer_antlers'
  | 'outfit_winter_scarf'
  | 'hat_snowman_tophat';

export interface HolidayShopItemDef {
  id: HolidayShopItemId;
  slot: 'outfit' | 'hat';
  value: FishOutfitId | FishHatId;
  snowflakeCost: number;
  namePl: string;
  nameEn: string;
  descPl: string;
  descEn: string;
  badgePl: string;
  badgeEn: string;
}

export const HOLIDAY_SHOP_ITEMS: readonly HolidayShopItemDef[] = [
  {
    id: 'hat_santa_hat',
    slot: 'hat',
    value: 'santa_hat',
    snowflakeCost: 450,
    namePl: 'Czapka Świętego Mikołaja',
    nameEn: 'Santa Claus Hat',
    descPl: 'Klasyczna czerwona czapka Mikołaja z puszystym białym futerkiem i bujającym się pomponem!',
    descEn: 'Classic plush crimson Santa hat with snowy fur brim and bouncy pom-pom!',
    badgePl: 'Świąteczne Nakrycie',
    badgeEn: 'Holiday Hat',
  },
  {
    id: 'outfit_santa_suit',
    slot: 'outfit',
    value: 'santa_suit',
    snowflakeCost: 950,
    namePl: 'Strój Świętego Mikołaja',
    nameEn: 'Santa Claus Suit',
    descPl: 'Aksamitny czerwony płaszcz Mikołaja z białym futrzanym kołnierzem, czarnym pasem i złotą klamrą.',
    descEn: 'Velvet crimson Santa coat with fluffy white fur trim, black belt, and golden buckle.',
    badgePl: 'Strój Mikołaja',
    badgeEn: 'Santa Outfit',
  },
  {
    id: 'hat_reindeer_antlers',
    slot: 'hat',
    value: 'reindeer_antlers',
    snowflakeCost: 680,
    namePl: 'Rogi Renifera + Czerwony Nosek',
    nameEn: 'Reindeer Antlers & Red Nose',
    descPl: 'Urocze poroże renifera z dzwoneczkami oraz świecący czerwony nosek Rudolfa!',
    descEn: 'Adorable reindeer antlers with tiny jingle bells plus a glowing red Rudolph nose!',
    badgePl: 'Świąteczne Nakrycie',
    badgeEn: 'Holiday Hat',
  },
  {
    id: 'outfit_elf_tunic',
    slot: 'outfit',
    value: 'elf_tunic',
    snowflakeCost: 760,
    namePl: 'Strój Elfa Pomocnika',
    nameEn: 'Santa’s Elf Tunic',
    descPl: 'Szmaragdowy kubraczek elfa z czerwono-złotym kołnierzem w ząbki i świątecznymi dzwoneczkami.',
    descEn: 'Festive emerald elf tunic with zigzag crimson-gold collar and jingling holiday bells.',
    badgePl: 'Świąteczny Strój',
    badgeEn: 'Holiday Outfit',
  },
  {
    id: 'outfit_winter_scarf',
    slot: 'outfit',
    value: 'winter_scarf',
    snowflakeCost: 580,
    namePl: 'Zimowy Sweterek i Szalik',
    nameEn: 'Winter Knit & Scarf',
    descPl: 'Ciepły norweski sweterek w śnieżynki oraz powiewający biało-czerwony szalik na mrozy!',
    descEn: 'Cozy Nordic snowflake knit sweater with a fluttering peppermint-striped winter scarf!',
    badgePl: 'Zimowy Strój',
    badgeEn: 'Winter Outfit',
  },
  {
    id: 'hat_snowman_tophat',
    slot: 'hat',
    value: 'snowman_tophat',
    snowflakeCost: 620,
    namePl: 'Cylinder Bałwanka z Ostrokrzewem',
    nameEn: 'Frosty Snowman Top Hat',
    descPl: 'Elegancki mroźny cylinder z czerwoną wstążką, gałązką ostrokrzewu i śnieżnym połyskiem.',
    descEn: 'Dapper frosty black top hat trimmed with a crimson ribbon and holly berries.',
    badgePl: 'Zimowe Nakrycie',
    badgeEn: 'Winter Hat',
  },
];

export const VALID_HOLIDAY_ITEM_IDS: readonly HolidayShopItemId[] =
  HOLIDAY_SHOP_ITEMS.map((item) => item.id);

export const HOLIDAY_GIFT_PACK_SNOWFLAKE_COST = 500;
export const HOLIDAY_GIFT_PACK_SHELLS = 160;
export const HOLIDAY_GIFT_PACK_PEARLS = 4;
export const HOLIDAY_GIFT_PACK_SILVER = 450;

export interface WinterEventMilestone {
  wave: number;
  titlePl: string;
  titleEn: string;
  snowflakes: number;
  shells: number;
  pearls: number;
  gold: number;
}

export const WINTER_EVENT_MILESTONES: readonly WinterEventMilestone[] = [
  {
    wave: 2,
    titlePl: 'Pierwszy Ślizg',
    titleEn: 'First Ice Glide',
    snowflakes: 80,
    shells: 60,
    pearls: 1,
    gold: 0,
  },
  {
    wave: 5,
    titlePl: 'Mroźny Pogromca Bossa',
    titleEn: 'Frost Boss Slayer',
    snowflakes: 160,
    shells: 140,
    pearls: 3,
    gold: 1,
  },
  {
    wave: 8,
    titlePl: 'Złoty Prezent Mikołaja',
    titleEn: 'Santa’s Golden Gift',
    snowflakes: 260,
    shells: 240,
    pearls: 5,
    gold: 2,
  },
  {
    wave: 12,
    titlePl: 'Legenda Lodowej Jazdy',
    titleEn: 'Ice Ride Legend',
    snowflakes: 420,
    shells: 400,
    pearls: 8,
    gold: 4,
  },
];

export interface ShopState {
  silverCoins: number;
  goldCoins: number;
  /** Winter Event currency ("Śnieżynki") earned in Lodowa Jazda */
  snowflakes: number;
  /** Purchased festive holiday outfits & hats */
  ownedHolidayItems: HolidayShopItemId[];
  /** Purchased World Map / Citadel base skins (unaffected by base level changes) */
  ownedBaseSkins: PurchasableBaseSkinId[];
  /** Currently equipped base skin ('default' uses 5-level visual progression) */
  equippedBaseSkin: BaseSkinId;
  /** Highest wave reached in Lodowa Jazda */
  winterBestWave: number;
  /** Claimed wave milestone rewards in Lodowa Jazda */
  claimedWinterMilestones: number[];
  /** Strictly MAX 1 shop drone — completely independent of Boss Chest droneFish upgrades! */
  shopDroneOwned: boolean;
  /** Permanent damage upgrade ranks bought in shop (0..5, +12% per rank) */
  damageRank: number;
  /** One-stage super boosts armed for the next stage run (consumed on stage start) */
  armedBoosts: StageBoostId[];
}

export interface StageBoostDefinition {
  id: StageBoostId;
  currency: 'silver' | 'gold';
  cost: number;
}

export const SHOP_DRONE_SILVER_COST = 45000;
export const SHOP_DAMAGE_MAX_RANK = 5;
export const SHOP_DAMAGE_COSTS: readonly number[] = [
  9500, 22000, 42000, 75000, 120000,
];
export const SHOP_DAMAGE_PCT_PER_RANK = 12;

export const SHOP_SHELL_PACK_SILVER_COST = 450;
export const SHOP_SHELL_PACK_SHELLS = 120;
export const SHOP_SHELL_PACK_PEARLS = 3;

export const STAGE_BOOST_DEFINITIONS: readonly StageBoostDefinition[] = [
  {
    id: 'titan_shield',
    currency: 'silver',
    cost: 1600,
  },
  {
    id: 'twin_barrage',
    currency: 'silver',
    cost: 2800,
  },
  {
    id: 'poseidon_fury',
    currency: 'gold',
    cost: 25,
  },
  {
    id: 'golden_bounty',
    currency: 'gold',
    cost: 18,
  },
];

export const VALID_STAGE_BOOST_IDS: readonly StageBoostId[] =
  STAGE_BOOST_DEFINITIONS.map((b) => b.id);

export function createInitialShopState(): ShopState {
  return {
    silverCoins: 0,
    goldCoins: 0,
    snowflakes: 50, // Festive winter welcome gift!
    ownedHolidayItems: [],
    ownedBaseSkins: [],
    equippedBaseSkin: 'default',
    winterBestWave: 0,
    claimedWinterMilestones: [],
    shopDroneOwned: false,
    damageRank: 0,
    armedBoosts: [],
  };
}

export function loadShopState(): ShopState {
  try {
    const raw = window.localStorage.getItem(SHOP_STORAGE_KEY);
    if (!raw) return createInitialShopState();
    const parsed = JSON.parse(raw) as Partial<ShopState>;
    const silverCoins =
      typeof parsed.silverCoins === 'number' && Number.isFinite(parsed.silverCoins)
        ? Math.max(0, Math.floor(parsed.silverCoins))
        : 0;
    const goldCoins =
      typeof parsed.goldCoins === 'number' && Number.isFinite(parsed.goldCoins)
        ? Math.max(0, Math.floor(parsed.goldCoins))
        : 0;
    // Existing saves migrating into the Winter Event receive the +50 welcome Snowflake bonus once
    const snowflakes =
      typeof parsed.snowflakes === 'number' && Number.isFinite(parsed.snowflakes)
        ? Math.max(0, Math.floor(parsed.snowflakes))
        : 50;
    const ownedHolidaySet = new Set<HolidayShopItemId>();
    if (Array.isArray(parsed.ownedHolidayItems)) {
      for (const id of parsed.ownedHolidayItems) {
        if (VALID_HOLIDAY_ITEM_IDS.includes(id as HolidayShopItemId)) {
          ownedHolidaySet.add(id as HolidayShopItemId);
        }
      }
    }
    const winterBestWave =
      typeof parsed.winterBestWave === 'number' && Number.isFinite(parsed.winterBestWave)
        ? Math.max(0, Math.floor(parsed.winterBestWave))
        : 0;
    const claimedSet = new Set<number>();
    if (Array.isArray(parsed.claimedWinterMilestones)) {
      for (const w of parsed.claimedWinterMilestones) {
        if (typeof w === 'number' && WINTER_EVENT_MILESTONES.some((m) => m.wave === w)) {
          claimedSet.add(w);
        }
      }
    }
    const shopDroneOwned = Boolean(parsed.shopDroneOwned);
    const damageRank =
      typeof parsed.damageRank === 'number' && Number.isFinite(parsed.damageRank)
        ? Math.max(0, Math.min(SHOP_DAMAGE_MAX_RANK, Math.floor(parsed.damageRank)))
        : 0;
    const armedSet = new Set<StageBoostId>();
    if (Array.isArray(parsed.armedBoosts)) {
      for (const b of parsed.armedBoosts) {
        if (VALID_STAGE_BOOST_IDS.includes(b as StageBoostId)) {
          armedSet.add(b as StageBoostId);
        }
      }
    }
    const ownedBaseSkinSet = new Set<PurchasableBaseSkinId>();
    if (Array.isArray(parsed.ownedBaseSkins)) {
      for (const s of parsed.ownedBaseSkins) {
        if (PURCHASABLE_BASE_SKIN_IDS.includes(s as PurchasableBaseSkinId)) {
          ownedBaseSkinSet.add(s as PurchasableBaseSkinId);
        }
      }
    }
    const ownedBaseSkins = Array.from(ownedBaseSkinSet);
    const rawEquippedSkin = sanitizeBaseSkin(parsed.equippedBaseSkin);
    const pineappleUnlocked = loadPuzzleSpongeProgress().skinUnlocked;
    const equippedBaseSkin: BaseSkinId =
      rawEquippedSkin === 'default' ||
      (rawEquippedSkin === 'pineapple_reef' && pineappleUnlocked) ||
      (rawEquippedSkin !== 'pineapple_reef' && ownedBaseSkinSet.has(rawEquippedSkin))
        ? rawEquippedSkin
        : 'default';
    return {
      silverCoins,
      goldCoins,
      snowflakes,
      ownedHolidayItems: Array.from(ownedHolidaySet),
      ownedBaseSkins,
      equippedBaseSkin,
      winterBestWave,
      claimedWinterMilestones: Array.from(claimedSet),
      shopDroneOwned,
      damageRank,
      armedBoosts: Array.from(armedSet),
    };
  } catch {
    return createInitialShopState();
  }
}

export function saveShopState(state: ShopState): void {
  try {
    window.localStorage.setItem(SHOP_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function getEffectiveShopDroneCost(): number {
  const ov = getActivePriceOverrides();
  return applyShopPrice(SHOP_DRONE_SILVER_COST, ov.shopDroneSilver);
}

export function getShopDamageNextCost(rank: number): number | null {
  if (rank >= SHOP_DAMAGE_MAX_RANK) return null;
  const base = SHOP_DAMAGE_COSTS[rank] ?? null;
  if (base === null) return null;
  const ov = getActivePriceOverrides();
  const exact = ov.shopDamageCosts ? ov.shopDamageCosts[rank] : null;
  return applyShopPrice(base, exact);
}

export function getEffectiveShopShellPackCost(): number {
  const ov = getActivePriceOverrides();
  return applyShopPrice(SHOP_SHELL_PACK_SILVER_COST, ov.shopShellPackSilver);
}

export function getEffectiveHolidayGiftPackCost(): number {
  const ov = getActivePriceOverrides();
  return applyShopPrice(
    HOLIDAY_GIFT_PACK_SNOWFLAKE_COST,
    ov.holidayGiftPackSnowflakes
  );
}

export function getEffectiveBaseSkinCost(skinId: PurchasableBaseSkinId): number {
  const def = BASE_SKIN_DEFS[skinId];
  const ov = getActivePriceOverrides();
  const exact =
    skinId === 'poseidon_palace' ? ov.poseidonSkinGold : ov.winterSkinSnowflakes;
  return applyShopPrice(def.cost, exact);
}

export function getEffectiveStageBoostCost(boostId: StageBoostId): number {
  const def = STAGE_BOOST_DEFINITIONS.find((b) => b.id === boostId);
  if (!def) return 0;
  const ov = getActivePriceOverrides();
  const exact = ov.boostCosts[boostId] ?? null;
  return applyShopPrice(def.cost, exact);
}

export function getEffectiveHolidayItemCost(itemId: HolidayShopItemId): number {
  const def = HOLIDAY_SHOP_ITEMS.find((i) => i.id === itemId);
  if (!def) return 0;
  const ov = getActivePriceOverrides();
  const exact = ov.holidayItemCosts[itemId] ?? null;
  return applyShopPrice(def.snowflakeCost, exact);
}

export function awardShopCurrency(
  prev: ShopState,
  addSilver: number,
  addGold: number
): ShopState {
  const s = Math.max(0, Math.floor(addSilver));
  const g = Math.max(0, Math.floor(addGold));
  if (s === 0 && g === 0) return prev;
  const next: ShopState = {
    ...prev,
    silverCoins: prev.silverCoins + s,
    goldCoins: prev.goldCoins + g,
  };
  saveShopState(next);
  return next;
}

export function awardSnowflakes(prev: ShopState, addSnowflakes: number): ShopState {
  const sf = Math.max(0, Math.floor(addSnowflakes));
  if (sf === 0) return prev;
  const next: ShopState = {
    ...prev,
    snowflakes: prev.snowflakes + sf,
  };
  saveShopState(next);
  return next;
}

export function spendSnowflakes(
  prev: ShopState,
  cost: number
): { state: ShopState; ok: boolean } {
  const c = Math.max(0, Math.floor(cost));
  if (c <= 0 || prev.snowflakes < c) return { state: prev, ok: false };
  const next: ShopState = {
    ...prev,
    snowflakes: prev.snowflakes - c,
  };
  saveShopState(next);
  return { state: next, ok: true };
}

export function buyHolidayItem(
  prev: ShopState,
  itemId: HolidayShopItemId
): { state: ShopState; ok: boolean; def?: HolidayShopItemDef } {
  const def = HOLIDAY_SHOP_ITEMS.find((i) => i.id === itemId);
  const cost = getEffectiveHolidayItemCost(itemId);
  if (!def || prev.ownedHolidayItems.includes(itemId) || prev.snowflakes < cost) {
    return { state: prev, ok: false };
  }
  const next: ShopState = {
    ...prev,
    snowflakes: prev.snowflakes - cost,
    ownedHolidayItems: [...prev.ownedHolidayItems, itemId],
  };
  saveShopState(next);
  return { state: next, ok: true, def };
}

export function buyBaseSkin(
  prev: ShopState,
  skinId: PurchasableBaseSkinId
): { state: ShopState; ok: boolean } {
  const def = BASE_SKIN_DEFS[skinId];
  if (!def || prev.ownedBaseSkins.includes(skinId)) {
    return { state: prev, ok: false };
  }
  const cost = getEffectiveBaseSkinCost(skinId);
  if (def.currency === 'gold') {
    if (prev.goldCoins < cost) {
      return { state: prev, ok: false };
    }
    const next: ShopState = {
      ...prev,
      goldCoins: prev.goldCoins - cost,
      ownedBaseSkins: [...prev.ownedBaseSkins, skinId],
      equippedBaseSkin: skinId,
    };
    saveShopState(next);
    return { state: next, ok: true };
  }
  if (prev.snowflakes < cost) {
    return { state: prev, ok: false };
  }
  const next: ShopState = {
    ...prev,
    snowflakes: prev.snowflakes - cost,
    ownedBaseSkins: [...prev.ownedBaseSkins, skinId],
    equippedBaseSkin: skinId,
  };
  saveShopState(next);
  return { state: next, ok: true };
}

export function equipBaseSkin(
  prev: ShopState,
  skinId: BaseSkinId,
  forceUnlockPuzzleSkin = false
): ShopState {
  const safe = sanitizeBaseSkin(skinId);
  if (safe === 'pineapple_reef') {
    const unlocked =
      forceUnlockPuzzleSkin || loadPuzzleSpongeProgress().skinUnlocked;
    if (!unlocked) return prev;
  } else if (safe !== 'default' && !prev.ownedBaseSkins.includes(safe)) {
    return prev;
  }
  if (prev.equippedBaseSkin === safe) {
    return prev;
  }
  const next: ShopState = {
    ...prev,
    equippedBaseSkin: safe,
  };
  saveShopState(next);
  return next;
}

export function isHolidayOutfitId(id: FishOutfitId): boolean {
  return id === 'santa_suit' || id === 'elf_tunic' || id === 'winter_scarf';
}

export function isHolidayHatId(id: FishHatId): boolean {
  return id === 'santa_hat' || id === 'reindeer_antlers' || id === 'snowman_tophat';
}

export function isHolidayOutfitUnlocked(shop: ShopState, id: FishOutfitId): boolean {
  if (!isHolidayOutfitId(id)) return true;
  return shop.ownedHolidayItems.includes(`outfit_${id}` as HolidayShopItemId);
}

export function isHolidayHatUnlocked(shop: ShopState, id: FishHatId): boolean {
  if (!isHolidayHatId(id)) return true;
  return shop.ownedHolidayItems.includes(`hat_${id}` as HolidayShopItemId);
}

export function recordWinterRunMilestones(
  prev: ShopState,
  waveReached: number,
  extraSnowflakes: number
): {
  state: ShopState;
  newlyClaimed: WinterEventMilestone[];
  bonusShells: number;
  bonusPearls: number;
  bonusGold: number;
  totalSnowflakesAdded: number;
} {
  const newlyClaimed: WinterEventMilestone[] = [];
  let milestoneSnowflakes = 0;
  let bonusShells = 0;
  let bonusPearls = 0;
  let bonusGold = 0;

  for (const m of WINTER_EVENT_MILESTONES) {
    if (waveReached >= m.wave && !prev.claimedWinterMilestones.includes(m.wave)) {
      newlyClaimed.push(m);
      milestoneSnowflakes += m.snowflakes;
      bonusShells += m.shells;
      bonusPearls += m.pearls;
      bonusGold += m.gold;
    }
  }

  const totalSnowflakesAdded = Math.max(0, Math.floor(extraSnowflakes)) + milestoneSnowflakes;
  const next: ShopState = {
    ...prev,
    snowflakes: prev.snowflakes + totalSnowflakesAdded,
    goldCoins: prev.goldCoins + bonusGold,
    winterBestWave: Math.max(prev.winterBestWave, Math.floor(waveReached)),
    claimedWinterMilestones: [
      ...prev.claimedWinterMilestones,
      ...newlyClaimed.map((m) => m.wave),
    ],
  };
  saveShopState(next);
  return {
    state: next,
    newlyClaimed,
    bonusShells,
    bonusPearls,
    bonusGold,
    totalSnowflakesAdded,
  };
}

export function spendShopSilver(
  prev: ShopState,
  cost: number
): { state: ShopState; ok: boolean } {
  const c = Math.max(0, Math.floor(cost));
  if (c <= 0 || prev.silverCoins < c) return { state: prev, ok: false };
  const next: ShopState = {
    ...prev,
    silverCoins: prev.silverCoins - c,
  };
  saveShopState(next);
  return { state: next, ok: true };
}

export function buyShopDrone(prev: ShopState): { state: ShopState; ok: boolean } {
  const cost = getEffectiveShopDroneCost();
  if (prev.shopDroneOwned || prev.silverCoins < cost) {
    return { state: prev, ok: false };
  }
  const next: ShopState = {
    ...prev,
    silverCoins: prev.silverCoins - cost,
    shopDroneOwned: true,
  };
  saveShopState(next);
  return { state: next, ok: true };
}

export function buyShopDamageUpgrade(
  prev: ShopState
): { state: ShopState; ok: boolean } {
  const cost = getShopDamageNextCost(prev.damageRank);
  if (cost === null || prev.silverCoins < cost) {
    return { state: prev, ok: false };
  }
  const next: ShopState = {
    ...prev,
    silverCoins: prev.silverCoins - cost,
    damageRank: prev.damageRank + 1,
  };
  saveShopState(next);
  return { state: next, ok: true };
}

export function buyStageBoost(
  prev: ShopState,
  boostId: StageBoostId
): { state: ShopState; ok: boolean } {
  const def = STAGE_BOOST_DEFINITIONS.find((b) => b.id === boostId);
  if (!def || prev.armedBoosts.includes(boostId)) {
    return { state: prev, ok: false };
  }
  const cost = getEffectiveStageBoostCost(boostId);
  if (def.currency === 'silver') {
    if (prev.silverCoins < cost) return { state: prev, ok: false };
    const next: ShopState = {
      ...prev,
      silverCoins: prev.silverCoins - cost,
      armedBoosts: [...prev.armedBoosts, boostId],
    };
    saveShopState(next);
    return { state: next, ok: true };
  }
  if (prev.goldCoins < cost) return { state: prev, ok: false };
  const next: ShopState = {
    ...prev,
    goldCoins: prev.goldCoins - cost,
    armedBoosts: [...prev.armedBoosts, boostId],
  };
  saveShopState(next);
  return { state: next, ok: true };
}

export function consumeArmedStageBoosts(
  prev: ShopState
): { state: ShopState; activeBoosts: StageBoostId[] } {
  if (prev.armedBoosts.length === 0) {
    return { state: prev, activeBoosts: [] };
  }
  const activeBoosts = [...prev.armedBoosts];
  const next: ShopState = {
    ...prev,
    armedBoosts: [],
  };
  saveShopState(next);
  return { state: next, activeBoosts };
}

export function grantAllBaseSkinsForTesting(prev: ShopState): ShopState {
  const next: ShopState = {
    ...prev,
    ownedBaseSkins: [...PURCHASABLE_BASE_SKIN_IDS],
  };
  saveShopState(next);
  return next;
}

export function grantAllHolidayItemsForTesting(prev: ShopState): ShopState {
  const next: ShopState = {
    ...prev,
    ownedHolidayItems: [...VALID_HOLIDAY_ITEM_IDS],
  };
  saveShopState(next);
  return next;
}
