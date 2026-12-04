import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Crown,
  Fish,
  Flame,
  Gift,
  Hammer,
  Search,
  Shield,
  ShoppingBag,
  ShoppingCart,
  Snowflake,
  Sparkles,
  Swords,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import {
  ALL_ALLY_IDS,
  ALL_BUILDING_IDS,
  ALL_DECOR_IDS,
  BASE_ALLY_DEFS,
  BASE_BUILDING_DEFS,
  BASE_DECOR_DEFS,
  BASE_SKIN_DEFS,
  BaseAllyId,
  BaseBuildingId,
  BaseDecorId,
  BaseSkinId,
  BaseState,
  PIXAR_MODELS,
  PurchasableBaseSkinId,
  computeBaseSummary,
  formatBuildDuration,
  getBuildingUpgradeSpec,
  getEffectiveAllyRecruitCost,
  getEffectiveDecorCost,
  hasEnoughArtifacts,
} from '../game/base';
import { getTranslations } from '../game/i18n';
import { subscribePriceOverrides } from '../game/priceOverrides';
import {
  HOLIDAY_GIFT_PACK_PEARLS,
  HOLIDAY_GIFT_PACK_SHELLS,
  HOLIDAY_GIFT_PACK_SILVER,
  HOLIDAY_SHOP_ITEMS,
  HolidayShopItemId,
  SHOP_DAMAGE_MAX_RANK,
  SHOP_DAMAGE_PCT_PER_RANK,
  SHOP_SHELL_PACK_PEARLS,
  SHOP_SHELL_PACK_SHELLS,
  STAGE_BOOST_DEFINITIONS,
  ShopState,
  StageBoostId,
  getEffectiveBaseSkinCost,
  getEffectiveHolidayGiftPackCost,
  getEffectiveHolidayItemCost,
  getEffectiveShopDroneCost,
  getEffectiveShopShellPackCost,
  getEffectiveStageBoostCost,
  getShopDamageNextCost,
} from '../game/shop';
import { soundEngine } from '../game/sound';
import { FishAppearance, FishHatId, FishOutfitId, Language } from '../game/types';
import { FishPreviewCanvas } from './FishPreviewCanvas';

export function SilverCoinIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center rounded-full border border-slate-900/60 bg-gradient-to-br from-[#f8fafc] via-[#cbd5e1] to-[#64748b] font-mono-tabular text-[9px] font-black text-slate-950 shrink-0 shadow-sm ${className}`}
    >
      S
    </span>
  );
}

export function GoldCoinIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center rounded-full border border-amber-900/60 bg-gradient-to-br from-[#fef08a] via-[#facc15] to-[#d97706] font-mono-tabular text-[9px] font-black text-slate-950 shrink-0 shadow-sm ${className}`}
    >
      Z
    </span>
  );
}

export function ShellIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center rounded-full border border-amber-900/50 bg-gradient-to-br from-[#fef3c7] via-[#fbbf24] to-[#ea580c] font-mono-tabular text-[9px] font-black text-slate-950 shrink-0 shadow-sm ${className}`}
    >
      M
    </span>
  );
}

export function PearlIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center rounded-full border border-fuchsia-900/50 bg-gradient-to-br from-[#ffffff] via-[#f5d0fe] to-[#a855f7] font-mono-tabular text-[9px] font-black text-slate-950 shrink-0 shadow-sm ${className}`}
    >
      P
    </span>
  );
}

export function SnowflakeIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center rounded-full border border-sky-900/50 bg-gradient-to-br from-[#ffffff] via-[#bae6fd] to-[#0284c7] font-mono-tabular text-[10px] font-black text-slate-950 shrink-0 shadow-sm ${className}`}
    >
      ❄
    </span>
  );
}

export type ShopCategory =
  | 'all'
  | 'holiday'
  | 'structures'
  | 'animals'
  | 'upgrades'
  | 'decorations';

interface CartItem {
  key: string;
  category: Exclude<ShopCategory, 'all'>;
  title: string;
  price: {
    shells?: number;
    pearls?: number;
    silver?: number;
    gold?: number;
    snowflakes?: number;
  };
  action:
    | { type: 'drone' }
    | { type: 'damage' }
    | { type: 'boost'; boostId: StageBoostId }
    | { type: 'building'; buildingId: BaseBuildingId }
    | { type: 'ally'; allyId: BaseAllyId }
    | { type: 'decor'; decorId: BaseDecorId }
    | { type: 'pack_shells' }
    | { type: 'holiday_item'; itemId: HolidayShopItemId }
    | { type: 'holiday_gift_pack' }
    | { type: 'base_skin'; skinId: PurchasableBaseSkinId };
}

interface ShopModalProps {
  shop: ShopState;
  base: BaseState;
  fishAppearance: FishAppearance;
  chestDroneCount: number;
  initialCategory?: ShopCategory;
  language: Language;
  onBuyDrone: () => void;
  onBuyDamage: () => void;
  onBuyStageBoost: (id: StageBoostId) => void;
  onBuyHolidayItem: (id: HolidayShopItemId) => boolean;
  onEquipHolidayCosmetic: (slot: 'outfit' | 'hat', value: FishOutfitId | FishHatId) => void;
  onBuyBaseSkin: (skinId: PurchasableBaseSkinId) => boolean;
  onEquipBaseSkin: (skinId: BaseSkinId) => void;
  onExchangeSnowflakesForGifts: () => boolean;
  onQuickBuildStructure: (buildingId: BaseBuildingId) => boolean;
  onRecruitAlly: (allyId: BaseAllyId) => boolean;
  onBuyDecor: (decorId: BaseDecorId) => boolean;
  onExchangeSilverForShells: (silverCost: number, shellsGain: number, pearlsGain: number) => boolean;
  onOpenBase: () => void;
  onClose: () => void;
}

export function ShopModal({
  shop,
  base,
  fishAppearance,
  chestDroneCount,
  initialCategory = 'all',
  language,
  onBuyDrone,
  onBuyDamage,
  onBuyStageBoost,
  onBuyHolidayItem,
  onEquipHolidayCosmetic,
  onBuyBaseSkin,
  onEquipBaseSkin,
  onExchangeSnowflakesForGifts,
  onQuickBuildStructure,
  onRecruitAlly,
  onBuyDecor,
  onExchangeSilverForShells,
  onOpenBase,
  onClose,
}: ShopModalProps) {
  const t = getTranslations(language);
  const isPl = language === 'pl';
  const [category, setCategory] = useState<ShopCategory>(initialCategory);
  const [query, setQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [checkoutMsg, setCheckoutMsg] = useState<string | null>(null);
  const [priceVersion, setPriceVersion] = useState(0);

  useEffect(() => {
    return subscribePriceOverrides(() => setPriceVersion((v) => v + 1));
  }, []);

  const summary = useMemo(() => computeBaseSummary(base), [base]);
  const damageNextCost = useMemo(
    () => getShopDamageNextCost(shop.damageRank),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [shop.damageRank, priceVersion]
  );

  const builtBuildings = useMemo(() => {
    const s = new Set<BaseBuildingId>();
    for (const c of Object.values(base.cells)) {
      if (c.kind === 'building') s.add(c.refId as BaseBuildingId);
    }
    return s;
  }, [base.cells]);

  const categories: { id: ShopCategory; label: string; festive?: boolean }[] = [
    { id: 'all', label: isPl ? 'Wszystkie' : 'All' },
    { id: 'holiday', label: isPl ? '❄️ Świąteczne' : '❄️ Holiday', festive: true },
    { id: 'structures', label: isPl ? 'Struktury' : 'Structures' },
    { id: 'animals', label: isPl ? 'Zwierzęta' : 'Animals' },
    { id: 'upgrades', label: isPl ? 'Ulepszenia' : 'Upgrades' },
    { id: 'decorations', label: isPl ? 'Dekoracje' : 'Decorations' },
  ];

  interface ProductListing {
    key: string;
    category: Exclude<ShopCategory, 'all'>;
    title: string;
    desc: string;
    badge: string;
    imageSrc?: string;
    previewFish?: FishAppearance;
    gradientFallback?: string;
    icon?: 'drone' | 'damage' | 'shield' | 'zap' | 'flame' | 'crown' | 'shell' | 'gift';
    price: CartItem['price'];
    disabledReason?: string;
    owned?: boolean;
    equipSpec?: { slot: 'outfit' | 'hat'; value: FishOutfitId | FishHatId; equipped: boolean };
    baseSkinSpec?: { skinId: PurchasableBaseSkinId; equipped: boolean };
    action: CartItem['action'];
  }

  const products = useMemo<ProductListing[]>(() => {
    const list: ProductListing[] = [];

    // 0A. HOLIDAY EVENT BASE SKIN (Fixed visual, unaffected by base level!)
    {
      const winterSkin = BASE_SKIN_DEFS.winter_citadel;
      const owned = shop.ownedBaseSkins.includes('winter_citadel');
      const equipped = shop.equippedBaseSkin === 'winter_citadel';
      list.push({
        key: 'base_skin_winter_citadel',
        category: 'holiday',
        title: isPl ? winterSkin.namePl : winterSkin.nameEn,
        desc: isPl ? winterSkin.descPl : winterSkin.descEn,
        badge: `❄️ ${isPl ? winterSkin.badgePl : winterSkin.badgeEn}`,
        imageSrc: winterSkin.imageSrc,
        price: { snowflakes: getEffectiveBaseSkinCost('winter_citadel') },
        owned,
        baseSkinSpec: { skinId: 'winter_citadel', equipped },
        disabledReason: owned
          ? equipped
            ? isPl
              ? 'Założono'
              : 'Equipped'
            : isPl
            ? 'Posiadane'
            : 'Owned'
          : undefined,
        action: { type: 'base_skin', skinId: 'winter_citadel' },
      });
    }

    // 0. ŚWIĄTECZNE (Winter Event Holiday Outfits, Santa Hats & Gift Packs!)
    for (const hItem of HOLIDAY_SHOP_ITEMS) {
      const owned = shop.ownedHolidayItems.includes(hItem.id);
      const equipped =
        hItem.slot === 'outfit'
          ? fishAppearance.outfit === hItem.value
          : fishAppearance.hat === hItem.value;
      const previewFish: FishAppearance = {
        ...fishAppearance,
        outfit: hItem.slot === 'outfit' ? (hItem.value as FishOutfitId) : fishAppearance.outfit,
        hat: hItem.slot === 'hat' ? (hItem.value as FishHatId) : fishAppearance.hat,
      };
      list.push({
        key: `holiday_${hItem.id}`,
        category: 'holiday',
        title: isPl ? hItem.namePl : hItem.nameEn,
        desc: isPl ? hItem.descPl : hItem.descEn,
        badge: `❄️ ${isPl ? hItem.badgePl : hItem.badgeEn}`,
        previewFish,
        price: { snowflakes: getEffectiveHolidayItemCost(hItem.id) },
        owned,
        equipSpec: { slot: hItem.slot, value: hItem.value, equipped },
        disabledReason: owned
          ? equipped
            ? isPl
              ? 'Założono'
              : 'Equipped'
            : isPl
            ? 'Posiadane'
            : 'Owned'
          : undefined,
        action: { type: 'holiday_item', itemId: hItem.id },
      });
    }

    list.push({
      key: 'holiday_gift_pack',
      category: 'holiday',
      title: isPl ? 'Świąteczny Pakiet Prezentów Mikołaja' : 'Santa’s Holiday Gift Crate',
      desc: isPl
        ? `Wymień Śnieżynki z Lodowej Jazdy na +${HOLIDAY_GIFT_PACK_SHELLS} Muszli, +${HOLIDAY_GIFT_PACK_PEARLS} Perły i +${HOLIDAY_GIFT_PACK_SILVER} Srebra!`
        : `Trade Snowflakes from Ice Ride for +${HOLIDAY_GIFT_PACK_SHELLS} Shells, +${HOLIDAY_GIFT_PACK_PEARLS} Pearls & +${HOLIDAY_GIFT_PACK_SILVER} Silver!`,
      badge: isPl ? '❄️ Zestaw Świąteczny' : '❄️ Holiday Bundle',
      icon: 'gift',
      gradientFallback: 'from-rose-500 via-red-500 to-amber-400',
      price: { snowflakes: getEffectiveHolidayGiftPackCost() },
      action: { type: 'holiday_gift_pack' },
    });

    // 1. STRUKTURY (Base Buildings)
    for (const bId of ALL_BUILDING_IDS) {
      const def = BASE_BUILDING_DEFS[bId];
      const isBuilt = builtBuildings.has(bId);
      const spec = getBuildingUpgradeSpec(
        bId,
        1,
        summary.buildDiscount,
        summary.buildTimeDiscount
      );
      const levelLocked = base.baseLevel < def.minBaseLevel;
      const missingArtifacts = !hasEnoughArtifacts(base.artifacts, spec.artifacts);
      list.push({
        key: `building_${bId}`,
        category: 'structures',
        title: isPl ? def.namePl : def.nameEn,
        desc: `${isPl ? def.shortDescPl : def.shortDescEn} (⏱ ${formatBuildDuration(spec.durationSec)})`,
        badge: isBuilt
          ? isPl
            ? 'Zbudowano'
            : 'Built'
          : isPl
          ? `Struktura · Baza P${def.minBaseLevel}+`
          : `Structure · Base L${def.minBaseLevel}+`,
        imageSrc: PIXAR_MODELS.buildings[bId],
        price: { shells: spec.shells, pearls: spec.pearls },
        owned: isBuilt,
        disabledReason: isBuilt
          ? isPl
            ? 'Już w Bazie'
            : 'Already built'
          : levelLocked
          ? isPl
            ? `Wymaga Bazy poz. ${def.minBaseLevel}`
            : `Needs Base Lvl ${def.minBaseLevel}`
          : missingArtifacts
          ? isPl
            ? 'Wymaga artefaktów z misji'
            : 'Needs mission artifacts'
          : summary.freeTilesCount <= 0
          ? isPl
            ? 'Brak wolnych pól'
            : 'No free tiles'
          : undefined,
        action: { type: 'building', buildingId: bId },
      });
    }

    // 2. ZWIERZĘTA (Tavern Animals)
    for (const aId of ALL_ALLY_IDS) {
      const def = BASE_ALLY_DEFS[aId];
      const rank = base.recruitedAllies[aId] ?? 0;
      const owned = rank > 0;
      const tavernMissing = summary.buildingLevels.tavern < def.tavernRequired;
      const recruitCost = getEffectiveAllyRecruitCost(aId);
      list.push({
        key: `ally_${aId}`,
        category: 'animals',
        title: isPl ? def.namePl : def.nameEn,
        desc: isPl ? def.descPl : def.descEn,
        badge: isPl ? def.rolePl : def.roleEn,
        imageSrc: PIXAR_MODELS.allies[aId],
        price: { shells: recruitCost.shells, pearls: recruitCost.pearls },
        owned,
        disabledReason: owned
          ? isPl
            ? `Zwerbowano (${'★'.repeat(rank)})`
            : `Recruited (${'★'.repeat(rank)})`
          : tavernMissing
          ? isPl
            ? `Wymaga Tawerny poz. ${def.tavernRequired}`
            : `Needs Tavern Lvl ${def.tavernRequired}`
          : undefined,
        action: { type: 'ally', allyId: aId },
      });
    }

    // 3. ULEPSZENIA (Existing Shop Drone, Permanent Damage, 1-Stage Super Boosts + Shell Crate)
    list.push({
      key: 'upgrade_drone',
      category: 'upgrades',
      title: t.shopDroneTitle,
      desc: `${t.shopDroneDesc}${chestDroneCount > 0 ? ` (+${chestDroneCount} ze skrzyń)` : ''}`,
      badge: isPl ? 'Stałe · Dron' : 'Permanent · Drone',
      icon: 'drone',
      gradientFallback: 'from-sky-400 to-emerald-400',
      price: { silver: getEffectiveShopDroneCost() },
      owned: shop.shopDroneOwned,
      disabledReason: shop.shopDroneOwned ? t.shopDroneOwned : undefined,
      action: { type: 'drone' },
    });

    list.push({
      key: 'upgrade_damage',
      category: 'upgrades',
      title: `${t.shopDamageTitle} (${shop.damageRank}/${SHOP_DAMAGE_MAX_RANK})`,
      desc: `${t.shopDamageDesc} (+${SHOP_DAMAGE_PCT_PER_RANK}% / poz.)`,
      badge: isPl ? 'Stałe · Broń' : 'Permanent · Weapon',
      icon: 'damage',
      gradientFallback: 'from-orange-400 to-amber-300',
      price: damageNextCost !== null ? { silver: damageNextCost } : {},
      owned: damageNextCost === null,
      disabledReason: damageNextCost === null ? t.shopMaxed : undefined,
      action: { type: 'damage' },
    });

    list.push({
      key: 'upgrade_shell_pack',
      category: 'upgrades',
      title: isPl ? 'Skrzynia Muszli i Pereł (Wymiana)' : 'Shells & Pearls Crate',
      desc: isPl
        ? `Wymień Srebrne Monety z walk na +${SHOP_SHELL_PACK_SHELLS} Muszli i +${SHOP_SHELL_PACK_PEARLS} Perły do Bazy.`
        : `Exchange Silver Coins for +${SHOP_SHELL_PACK_SHELLS} Shells & +${SHOP_SHELL_PACK_PEARLS} Pearls.`,
      badge: isPl ? 'Zasoby Bazy' : 'Base Resources',
      icon: 'shell',
      gradientFallback: 'from-amber-300 via-orange-400 to-fuchsia-400',
      price: { silver: getEffectiveShopShellPackCost() },
      action: { type: 'pack_shells' },
    });

    for (const def of STAGE_BOOST_DEFINITIONS) {
      const copy = t.stageBoosts[def.id];
      const isArmed = shop.armedBoosts.includes(def.id);
      const effectiveCost = getEffectiveStageBoostCost(def.id);
      const iconMap: Record<StageBoostId, ProductListing['icon']> = {
        titan_shield: 'shield',
        twin_barrage: 'zap',
        poseidon_fury: 'flame',
        golden_bounty: 'crown',
      };
      list.push({
        key: `boost_${def.id}`,
        category: 'upgrades',
        title: copy.title,
        desc: copy.desc,
        badge: isPl ? '1-Etapowy Boost' : '1-Stage Boost',
        icon: iconMap[def.id],
        gradientFallback:
          def.currency === 'gold'
            ? 'from-orange-400 to-yellow-300'
            : 'from-cyan-400 to-sky-500',
        price:
          def.currency === 'gold'
            ? { gold: effectiveCost }
            : { silver: effectiveCost },
        owned: isArmed,
        disabledReason: isArmed ? t.shopArmedBadge : undefined,
        action: { type: 'boost', boostId: def.id },
      });
    }

    // 4A. ULTRA-RARE PREMIUM BASE SKIN (Very expensive Gold skin, unaffected by base level!)
    {
      const poseidonSkin = BASE_SKIN_DEFS.poseidon_palace;
      const owned = shop.ownedBaseSkins.includes('poseidon_palace');
      const equipped = shop.equippedBaseSkin === 'poseidon_palace';
      list.push({
        key: 'base_skin_poseidon_palace',
        category: 'decorations',
        title: isPl ? poseidonSkin.namePl : poseidonSkin.nameEn,
        desc: isPl ? poseidonSkin.descPl : poseidonSkin.descEn,
        badge: `👑 ${isPl ? poseidonSkin.badgePl : poseidonSkin.badgeEn}`,
        imageSrc: poseidonSkin.imageSrc,
        price: { gold: getEffectiveBaseSkinCost('poseidon_palace') },
        owned,
        baseSkinSpec: { skinId: 'poseidon_palace', equipped },
        disabledReason: owned
          ? equipped
            ? isPl
              ? 'Założono'
              : 'Equipped'
            : isPl
            ? 'Posiadane'
            : 'Owned'
          : undefined,
        action: { type: 'base_skin', skinId: 'poseidon_palace' },
      });
    }

    // 4. DEKORACJE (Base Decorations — 2026 Pixar Reef Illustrations)
    for (const dId of ALL_DECOR_IDS) {
      const def = BASE_DECOR_DEFS[dId];
      const invCount = base.decorInventory[dId] ?? 0;
      const decorCost = getEffectiveDecorCost(dId);
      list.push({
        key: `decor_${dId}`,
        category: 'decorations',
        title: isPl ? def.namePl : def.nameEn,
        desc: isPl ? def.descPl : def.descEn,
        badge:
          invCount > 0
            ? isPl
              ? `Dekoracja · W magazynie: ${invCount}`
              : `Decor · Owned: ${invCount}`
            : isPl
            ? 'Dekoracja Rafy'
            : 'Reef Decor',
        imageSrc: PIXAR_MODELS.decorations[dId],
        gradientFallback: def.gradient,
        price: { shells: decorCost.shells, pearls: decorCost.pearls },
        action: { type: 'decor', decorId: dId },
      });
    }

    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    builtBuildings,
    summary.buildDiscount,
    summary.buildTimeDiscount,
    summary.freeTilesCount,
    summary.buildingLevels.tavern,
    base.baseLevel,
    base.artifacts,
    base.recruitedAllies,
    base.decorInventory,
    shop.shopDroneOwned,
    shop.damageRank,
    shop.armedBoosts,
    shop.ownedHolidayItems,
    shop.ownedBaseSkins,
    shop.equippedBaseSkin,
    fishAppearance,
    chestDroneCount,
    damageNextCost,
    priceVersion,
    isPl,
    t,
  ]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q) ||
        p.badge.toLowerCase().includes(q)
      );
    });
  }, [products, category, query]);

  const cartTotals = useMemo(() => {
    return cart.reduce(
      (acc, item) => ({
        shells: acc.shells + (item.price.shells ?? 0),
        pearls: acc.pearls + (item.price.pearls ?? 0),
        silver: acc.silver + (item.price.silver ?? 0),
        gold: acc.gold + (item.price.gold ?? 0),
        snowflakes: acc.snowflakes + (item.price.snowflakes ?? 0),
      }),
      { shells: 0, pearls: 0, silver: 0, gold: 0, snowflakes: 0 }
    );
  }, [cart]);

  const canAffordPrice = (price: CartItem['price']) => {
    return (
      base.shells >= (price.shells ?? 0) &&
      base.pearls >= (price.pearls ?? 0) &&
      shop.silverCoins >= (price.silver ?? 0) &&
      shop.goldCoins >= (price.gold ?? 0) &&
      shop.snowflakes >= (price.snowflakes ?? 0)
    );
  };

  const canAffordCart =
    cart.length > 0 &&
    base.shells >= cartTotals.shells &&
    base.pearls >= cartTotals.pearls &&
    shop.silverCoins >= cartTotals.silver &&
    shop.goldCoins >= cartTotals.gold &&
    shop.snowflakes >= cartTotals.snowflakes;

  const executeSingleAction = (action: CartItem['action']): boolean => {
    switch (action.type) {
      case 'drone':
        onBuyDrone();
        return true;
      case 'damage':
        onBuyDamage();
        return true;
      case 'boost':
        onBuyStageBoost(action.boostId);
        return true;
      case 'building':
        return onQuickBuildStructure(action.buildingId);
      case 'ally':
        return onRecruitAlly(action.allyId);
      case 'decor':
        return onBuyDecor(action.decorId);
      case 'pack_shells':
        return onExchangeSilverForShells(
          getEffectiveShopShellPackCost(),
          SHOP_SHELL_PACK_SHELLS,
          SHOP_SHELL_PACK_PEARLS
        );
      case 'holiday_item':
        return onBuyHolidayItem(action.itemId);
      case 'holiday_gift_pack':
        return onExchangeSnowflakesForGifts();
      case 'base_skin':
        return onBuyBaseSkin(action.skinId);
    }
  };

  const handleAddToCart = (item: ProductListing) => {
    if (item.disabledReason) return;
    // Unique items shouldn't duplicate in cart
    const isRepeatable =
      item.action.type === 'decor' ||
      item.action.type === 'pack_shells' ||
      item.action.type === 'holiday_gift_pack';
    if (!isRepeatable && cart.some((c) => c.key === item.key)) {
      return;
    }
    soundEngine.playUiClick();
    setCart((prev) => [
      ...prev,
      {
        key: isRepeatable ? `${item.key}_${Date.now()}_${Math.random()}` : item.key,
        category: item.category,
        title: item.title,
        price: item.price,
        action: item.action,
      },
    ]);
  };

  const handleBuyNow = (item: ProductListing) => {
    if (item.disabledReason || !canAffordPrice(item.price)) return;
    const ok = executeSingleAction(item.action);
    if (ok) {
      soundEngine.playLevelUp();
      setCheckoutMsg(
        isPl ? `Kupiono: ${item.title}!` : `Purchased: ${item.title}!`
      );
      window.setTimeout(() => setCheckoutMsg(null), 2400);
    }
  };

  const handleCheckoutCart = () => {
    if (!canAffordCart) return;
    let purchased = 0;
    for (const item of cart) {
      if (executeSingleAction(item.action)) {
        purchased++;
      }
    }
    if (purchased > 0) {
      soundEngine.playAchievementUnlock();
      setCart([]);
      setCheckoutMsg(
        isPl
          ? `Zakupiono ${purchased} produkt(y) z koszyka!`
          : `Purchased ${purchased} item(s) from cart!`
      );
      window.setTimeout(() => setCheckoutMsg(null), 2600);
    }
  };

  const renderIcon = (kind?: ProductListing['icon']) => {
    switch (kind) {
      case 'drone':
        return <Fish className="h-7 w-7 text-slate-950" />;
      case 'damage':
        return <Swords className="h-7 w-7 text-slate-950" />;
      case 'shield':
        return <Shield className="h-7 w-7 text-slate-950" />;
      case 'zap':
        return <Zap className="h-7 w-7 text-slate-950" />;
      case 'flame':
        return <Flame className="h-7 w-7 text-slate-950" />;
      case 'shell':
        return <Sparkles className="h-7 w-7 text-slate-950" />;
      case 'gift':
        return <Gift className="h-7 w-7 text-white" />;
      default:
        return <Crown className="h-7 w-7 text-slate-950" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-[#02192d]/78 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-heading"
    >
      <div className="flex min-h-full items-center justify-center p-2 sm:p-4 safe-top safe-bottom">
        <div className="comic-panel relative w-full max-w-6xl overflow-hidden rounded-3xl bg-[#f1f5f9] text-slate-900">
          {/* ALLEGRO-STYLE TOP MARKETPLACE BAR */}
          <div className="bg-gradient-to-r from-[#ff5a00] via-[#fb923c] to-[#f59e0b] px-3.5 sm:px-6 py-3 text-white shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[#ff5a00] shadow-sm">
                  <ShoppingBag className="h-5 w-5" />
                </span>
                <div>
                  <h2
                    id="shop-heading"
                    className="font-display text-lg sm:text-2xl font-black tracking-tight leading-none"
                  >
                    {isPl ? 'Koralowe Allegro · Sklep Rafy' : 'Coral Market · Reef Shop'}
                  </h2>
                  <p className="mt-0.5 text-[11px] font-bold text-amber-50">
                    {isPl
                      ? 'Struktury Bazy, Zwierzęta, Ulepszenia Bojowe i Dekoracje'
                      : 'Base Structures, Animals, Combat Upgrades & Decorations'}
                  </p>
                </div>
              </div>

              {/* Search Bar (Allegro style) */}
              <div className="relative flex-1 min-w-[200px] max-w-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    isPl ? 'Czego szukasz? (np. Żaba, Tawerna, Dron...)' : 'Search items...'
                  }
                  className="h-10 w-full rounded-xl border border-white/40 bg-white pl-9 pr-3 text-xs sm:text-sm font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-200"
                />
              </div>

              {/* Right Controls: Open Base + Close */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    onOpenBase();
                  }}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-white/95 px-3 font-display text-xs font-extrabold text-slate-950 shadow-sm hover:bg-amber-50 cursor-pointer"
                >
                  <Hammer className="h-4 w-4 text-[#ff5a00]" />
                  <span>{isPl ? 'Do Bazy' : 'To Base'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    onClose();
                  }}
                  aria-label={t.done}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950/25 text-white hover:bg-slate-950/40 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Category Bar + 5-Currency Wallet Strip */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setCategory(cat.id);
                    }}
                    className={`rounded-xl px-3 py-1.5 font-display text-xs font-extrabold transition-all cursor-pointer ${
                      category === cat.id
                        ? cat.festive
                          ? 'bg-[#dc2626] text-white ring-2 ring-white/80 shadow-sm'
                          : 'bg-slate-950 text-amber-300 shadow-sm'
                        : cat.festive
                        ? 'bg-sky-950/45 text-sky-100 hover:bg-sky-950/65'
                        : 'bg-white/20 text-white hover:bg-white/30'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-950/30 px-2.5 py-1 text-xs font-extrabold">
                <span
                  title={isPl ? 'Śnieżynki z Eventu Lodowa Jazda' : 'Snowflakes from Ice Ride Event'}
                  className="inline-flex items-center gap-1 text-sky-100"
                >
                  <SnowflakeIcon className="h-4 w-4" />
                  <span className="font-mono-tabular">{shop.snowflakes.toLocaleString()}</span>
                </span>
                <span className="text-white/40">·</span>
                <span className="inline-flex items-center gap-1">
                  <ShellIcon className="h-4 w-4" />
                  <span className="font-mono-tabular">{base.shells.toLocaleString()}</span>
                </span>
                <span className="text-white/40">·</span>
                <span className="inline-flex items-center gap-1">
                  <PearlIcon className="h-4 w-4" />
                  <span className="font-mono-tabular">{base.pearls.toLocaleString()}</span>
                </span>
                <span className="text-white/40">·</span>
                <span className="inline-flex items-center gap-1">
                  <SilverCoinIcon className="h-4 w-4" />
                  <span className="font-mono-tabular">{shop.silverCoins.toLocaleString()}</span>
                </span>
                <span className="text-white/40">·</span>
                <span className="inline-flex items-center gap-1">
                  <GoldCoinIcon className="h-4 w-4" />
                  <span className="font-mono-tabular">{shop.goldCoins.toLocaleString()}</span>
                </span>
              </div>
            </div>
          </div>

          {checkoutMsg && (
            <div className="bg-emerald-500 px-4 py-2 text-center text-xs font-extrabold text-white">
              ✓ {checkoutMsg}
            </div>
          )}

          {/* MAIN BODY: LEFT 2/3 PRODUCT CARDS + RIGHT 1/3 KOSZYK (CART) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-3.5 sm:p-5">
            {/* LEFT: ALLEGRO PRODUCT CARDS */}
            <div className="lg:col-span-8 max-h-[60vh] overflow-y-auto pr-1">
              {filteredProducts.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm font-bold text-slate-500">
                  {isPl ? 'Brak produktów dla tego filtra.' : 'No products found.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {filteredProducts.map((item) => {
                    const affordable = canAffordPrice(item.price);
                    const inCart = cart.some((c) => c.key === item.key);
                    const disabled = Boolean(item.disabledReason);

                    return (
                      <div
                        key={item.key}
                        className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition-shadow hover:shadow-md"
                      >
                        <div className="flex items-start gap-3">
                          {item.previewFish ? (
                            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-sky-200 bg-gradient-to-br from-[#0c4a6e] via-[#0284c7] to-[#bae6fd] shadow-xs">
                              <div className="scale-90">
                                <FishPreviewCanvas appearance={item.previewFish} size="sm" />
                              </div>
                            </div>
                          ) : item.imageSrc ? (
                            <img
                              src={item.imageSrc}
                              alt={item.title}
                              referrerPolicy="no-referrer"
                              className="h-20 w-20 shrink-0 rounded-2xl border border-slate-200 object-cover shadow-xs"
                            />
                          ) : (
                            <div
                              className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${
                                item.gradientFallback ?? 'from-sky-400 to-cyan-500'
                              } shadow-xs`}
                            >
                              {renderIcon(item.icon)}
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <span
                              className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-extrabold ${
                                item.category === 'holiday'
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'bg-orange-50 text-[#ea580c]'
                              }`}
                            >
                              {item.badge}
                            </span>
                            <h3 className="mt-1 font-display text-sm font-extrabold text-slate-900 leading-tight">
                              {item.title}
                            </h3>
                            <p className="mt-1 text-[11px] font-medium text-slate-600 leading-snug line-clamp-2">
                              {item.desc}
                            </p>
                          </div>
                        </div>

                        {/* Price + Buy / Equip / Add to Cart */}
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                          <div className="flex flex-wrap items-center gap-1.5 font-mono-tabular text-sm font-black text-slate-950">
                            {(item.price.snowflakes ?? 0) > 0 && (
                              <span className="inline-flex items-center gap-1 text-sky-700">
                                <SnowflakeIcon className="h-4 w-4" />
                                {item.price.snowflakes}
                              </span>
                            )}
                            {(item.price.shells ?? 0) > 0 && (
                              <span className="inline-flex items-center gap-1">
                                <ShellIcon className="h-4 w-4" />
                                {item.price.shells}
                              </span>
                            )}
                            {(item.price.pearls ?? 0) > 0 && (
                              <span className="inline-flex items-center gap-1">
                                <PearlIcon className="h-4 w-4" />
                                {item.price.pearls}
                              </span>
                            )}
                            {(item.price.silver ?? 0) > 0 && (
                              <span className="inline-flex items-center gap-1">
                                <SilverCoinIcon className="h-4 w-4" />
                                {item.price.silver}
                              </span>
                            )}
                            {(item.price.gold ?? 0) > 0 && (
                              <span className="inline-flex items-center gap-1">
                                <GoldCoinIcon className="h-4 w-4" />
                                {item.price.gold}
                              </span>
                            )}
                          </div>

                          {item.owned && item.baseSkinSpec ? (
                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.playUiClick();
                                if (item.baseSkinSpec!.equipped) {
                                  onEquipBaseSkin('default');
                                  setCheckoutMsg(
                                    isPl
                                      ? 'Przywrócono domyślny wygląd bazy (zmiana co 5 poz.)'
                                      : 'Restored default base look (evolves every 5 levels)'
                                  );
                                } else {
                                  onEquipBaseSkin(item.baseSkinSpec!.skinId);
                                  setCheckoutMsg(
                                    isPl
                                      ? `Założono skórkę bazy: ${item.title}!`
                                      : `Equipped base skin: ${item.title}!`
                                  );
                                }
                                window.setTimeout(() => setCheckoutMsg(null), 2400);
                              }}
                              className={`inline-flex h-8 items-center gap-1 rounded-xl px-3 font-display text-[11px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                                item.baseSkinSpec.equipped
                                  ? 'bg-emerald-100 text-emerald-900 border border-emerald-300 hover:bg-emerald-200'
                                  : item.category === 'holiday'
                                  ? 'bg-sky-600 text-white hover:bg-sky-700'
                                  : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                              }`}
                            >
                              {item.baseSkinSpec.equipped ? (
                                <>
                                  <Check className="h-3.5 w-3.5 shrink-0" />
                                  {isPl ? 'Aktywna · Zdejmij' : 'Active · Unequip'}
                                </>
                              ) : (
                                <>
                                  <Crown className="h-3.5 w-3.5 shrink-0" />
                                  {isPl ? 'Załóż skórkę' : 'Equip Skin'}
                                </>
                              )}
                            </button>
                          ) : item.owned && item.equipSpec ? (
                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.playUiClick();
                                onEquipHolidayCosmetic(item.equipSpec!.slot, item.equipSpec!.value);
                                setCheckoutMsg(
                                  isPl ? `Założono: ${item.title}!` : `Equipped: ${item.title}!`
                                );
                                window.setTimeout(() => setCheckoutMsg(null), 2000);
                              }}
                              className={`inline-flex h-8 items-center gap-1 rounded-xl px-3 font-display text-[11px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                                item.equipSpec.equipped
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                  : 'bg-sky-600 text-white hover:bg-sky-700'
                              }`}
                            >
                              {item.equipSpec.equipped ? (
                                <>
                                  <Check className="h-3.5 w-3.5" />
                                  {isPl ? 'Założono' : 'Equipped'}
                                </>
                              ) : (
                                <>
                                  <Snowflake className="h-3.5 w-3.5" />
                                  {isPl ? 'Załóż teraz' : 'Equip Now'}
                                </>
                              )}
                            </button>
                          ) : disabled ? (
                            <span className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-2.5 py-1.5 text-[11px] font-extrabold text-slate-500">
                              {item.owned && <Check className="h-3.5 w-3.5 text-emerald-600" />}
                              {item.disabledReason}
                            </span>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleAddToCart(item)}
                                disabled={inCart}
                                className={`inline-flex h-8 items-center gap-1 rounded-xl border px-2.5 text-[11px] font-extrabold transition-colors cursor-pointer ${
                                  inCart
                                    ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                                    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                                }`}
                              >
                                <ShoppingCart className="h-3.5 w-3.5" />
                                {inCart ? '✓' : isPl ? 'Koszyk' : 'Cart'}
                              </button>
                              <button
                                type="button"
                                disabled={!affordable}
                                onClick={() => handleBuyNow(item)}
                                className={`inline-flex h-8 items-center justify-center rounded-xl px-3 font-display text-[11px] font-extrabold transition-all ${
                                  affordable
                                    ? item.category === 'holiday'
                                      ? 'bg-[#dc2626] text-white hover:bg-[#b91c1c] cursor-pointer shadow-xs'
                                      : 'bg-[#ff5a00] text-white hover:bg-[#ea580c] cursor-pointer shadow-xs'
                                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                }`}
                              >
                                {isPl ? 'Kup teraz' : 'Buy Now'}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* RIGHT: STICKY KOSZYK (ALLEGRO SHOPPING CART) */}
            <aside className="lg:col-span-4 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <div className="flex items-center gap-2">
                    <ShoppingCart className="h-5 w-5 text-[#ff5a00]" />
                    <h3 className="font-display text-base font-extrabold text-slate-900">
                      {isPl ? 'Twój Koszyk' : 'Your Cart'}
                    </h3>
                  </div>
                  <span className="rounded-lg bg-orange-100 px-2 py-0.5 font-mono-tabular text-xs font-extrabold text-[#ea580c]">
                    {cart.length}
                  </span>
                </div>

                {cart.length === 0 ? (
                  <div className="py-8 text-center">
                    <ShoppingBag className="mx-auto h-9 w-9 text-slate-300" />
                    <p className="mt-2 text-xs font-bold text-slate-500">
                      {isPl
                        ? 'Koszyk jest pusty. Dodaj struktury, zwierzęta, ulepszenia lub dekoracje!'
                        : 'Your cart is empty. Add items from the catalog!'}
                    </p>
                  </div>
                ) : (
                  <div className="mt-2.5 max-h-[30vh] space-y-2 overflow-y-auto pr-0.5">
                    {cart.map((c) => (
                      <div
                        key={c.key}
                        className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-2.5 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-extrabold text-slate-900 truncate">
                            {c.title}
                          </p>
                          <div className="mt-0.5 flex items-center gap-1.5 font-mono-tabular text-[10px] font-bold text-slate-600">
                            {(c.price.snowflakes ?? 0) > 0 && <span>{c.price.snowflakes}❄</span>}
                            {(c.price.shells ?? 0) > 0 && <span>{c.price.shells}M</span>}
                            {(c.price.pearls ?? 0) > 0 && <span>{c.price.pearls}P</span>}
                            {(c.price.silver ?? 0) > 0 && <span>{c.price.silver}S</span>}
                            {(c.price.gold ?? 0) > 0 && <span>{c.price.gold}Z</span>}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setCart((prev) => prev.filter((item) => item.key !== c.key))
                          }
                          aria-label="Remove"
                          className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Cart Summary & Checkout */}
              <div className="mt-4 border-t border-slate-100 pt-3">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-1 text-xs font-bold text-slate-700">
                  <span>{isPl ? 'Razem:' : 'Total:'}</span>
                  <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-sm font-black text-slate-950">
                    {cartTotals.snowflakes > 0 && (
                      <span className="inline-flex items-center gap-1 text-sky-700">
                        <SnowflakeIcon className="h-4 w-4" />
                        {cartTotals.snowflakes}
                      </span>
                    )}
                    {cartTotals.shells > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <ShellIcon className="h-4 w-4" />
                        {cartTotals.shells}
                      </span>
                    )}
                    {cartTotals.pearls > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <PearlIcon className="h-4 w-4" />
                        {cartTotals.pearls}
                      </span>
                    )}
                    {cartTotals.silver > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <SilverCoinIcon className="h-4 w-4" />
                        {cartTotals.silver}
                      </span>
                    )}
                    {cartTotals.gold > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <GoldCoinIcon className="h-4 w-4" />
                        {cartTotals.gold}
                      </span>
                    )}
                    {cart.length === 0 && <span>0</span>}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!canAffordCart}
                  onClick={handleCheckoutCart}
                  className={`flex h-11 w-full items-center justify-center gap-2 rounded-xl font-display text-sm font-extrabold uppercase transition-all ${
                    canAffordCart
                      ? 'bg-[#ff5a00] text-white hover:bg-[#ea580c] cursor-pointer shadow-md'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <ShoppingBag className="h-4 w-4" />
                  {isPl ? 'Kup wszystko z koszyka' : 'Checkout Cart'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    onClose();
                  }}
                  className="mt-2 flex h-9 w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-50 font-display text-xs font-extrabold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  {t.done}
                </button>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
