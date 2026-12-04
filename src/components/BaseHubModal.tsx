import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpCircle,
  Beer,
  Clock,
  Crown,
  FastForward,
  Gem,
  Hammer,
  Info,
  Lock,
  Plus,
  Shield,
  ShoppingBag,
  Sparkles,
  Swords,
  Trash2,
  X,
} from 'lucide-react';
import { AllyPreviewCanvas } from './AllyPreviewCanvas';
import {
  ALL_ALLY_IDS,
  ALL_ARTIFACT_IDS,
  ALL_BUILDING_IDS,
  ALL_DECOR_IDS,
  ArtifactCostMap,
  BASE_ALLY_DEFS,
  BASE_ARTIFACT_DEFS,
  BASE_BUILDING_DEFS,
  BASE_DECOR_DEFS,
  BASE_GRID_COLS,
  BASE_GRID_ROWS,
  BASE_MAX_LEVEL,
  BaseAllyId,
  BaseArtifactId,
  BaseBuildingId,
  BaseDecorId,
  BaseSkinId,
  BaseState,
  PIXAR_MODELS,
  cellKey,
  computeBaseSummary,
  findFirstFreeTile,
  formatBuildDuration,
  formatRemainingCountdown,
  getAllyUpgradeCost,
  getBaseUpgradeSpec,
  getBuildingUpgradeSpec,
  getEffectiveAllyRecruitCost,
  getNextBaseVisualEvolutionLevel,
  getSpeedUpPearlCost,
  hasEnoughArtifacts,
  isTileUnlockedForBaseLevel,
  resolveBaseVisual,
} from '../game/base';
import { subscribePriceOverrides } from '../game/priceOverrides';
import { soundEngine } from '../game/sound';
import { Language } from '../game/types';
import { PearlIcon, ShellIcon } from './ShopModal';

export type BaseHubTab = 'grid' | 'build' | 'tavern';

interface BaseHubModalProps {
  base: BaseState;
  equippedBaseSkin?: BaseSkinId;
  language: Language;
  initialTab?: BaseHubTab;
  onCollectPassive: () => void;
  onUpgradeBase: () => void;
  onSpeedUpBase: () => void;
  onBuildStructure: (buildingId: BaseBuildingId, row: number, col: number) => void;
  onUpgradeBuilding: (row: number, col: number) => void;
  onSpeedUpBuilding: (row: number, col: number) => void;
  onRecruitAlly: (allyId: BaseAllyId) => void;
  onUpgradeAlly: (allyId: BaseAllyId) => void;
  onPlaceAlly: (allyId: BaseAllyId, row: number, col: number) => void;
  onToggleEquipAlly: (allyId: BaseAllyId) => void;
  onPlaceDecor: (decorId: BaseDecorId, row: number, col: number) => void;
  onRemoveTileEntity: (row: number, col: number) => void;
  onOpenShop: () => void;
  onPlayEndlessWaves?: () => void;
  onClose: () => void;
}

/**
 * Organic isometric coordinates (percentage X, Y) placing all 20 reef sanctuary plots
 * naturally onto the sunlit coral plateaus and clearings of the panoramic Reef Diorama map!
 */
const REEF_PLOT_COORDS: Record<string, { x: number; y: number; scale: number }> = {
  // Upper Royal Coral Terrace (Row 0 — unlocked at Base Lvl 1..3)
  '0_0': { x: 25, y: 31, scale: 0.92 },
  '0_1': { x: 38, y: 24, scale: 0.94 },
  '0_2': { x: 50, y: 21, scale: 0.98 },
  '0_3': { x: 63, y: 26, scale: 0.94 },
  '0_4': { x: 75, y: 33, scale: 0.92 },
  // Sunlit Mid-Lagoon Clearings (Row 1 — heart of the sanctuary)
  '1_0': { x: 18, y: 47, scale: 0.98 },
  '1_1': { x: 32, y: 45, scale: 1.02 },
  '1_2': { x: 49, y: 46, scale: 1.05 },
  '1_3': { x: 66, y: 44, scale: 1.02 },
  '1_4': { x: 81, y: 49, scale: 0.96 },
  // Pearl Cobble Lower Terrace (Row 2)
  '2_0': { x: 22, y: 65, scale: 1.02 },
  '2_1': { x: 38, y: 64, scale: 1.06 },
  '2_2': { x: 56, y: 63, scale: 1.08 },
  '2_3': { x: 72, y: 64, scale: 1.04 },
  '2_4': { x: 84, y: 68, scale: 0.98 },
  // Outer Deep Reef Ramparts (Row 3 — unlocked at Base Lvl 4..5)
  '3_0': { x: 28, y: 81, scale: 1.02 },
  '3_1': { x: 43, y: 82, scale: 1.04 },
  '3_2': { x: 58, y: 82, scale: 1.04 },
  '3_3': { x: 73, y: 81, scale: 1.02 },
  '3_4': { x: 86, y: 83, scale: 0.96 },
};

const AMBIENT_BUBBLES = [
  { left: '8%', size: 10, delay: '0s', dur: '7s' },
  { left: '19%', size: 7, delay: '2.1s', dur: '8.5s' },
  { left: '34%', size: 12, delay: '1.2s', dur: '6.5s' },
  { left: '52%', size: 8, delay: '3.4s', dur: '7.8s' },
  { left: '68%', size: 11, delay: '0.8s', dur: '8.2s' },
  { left: '84%', size: 9, delay: '2.7s', dur: '6.9s' },
  { left: '92%', size: 7, delay: '1.6s', dur: '9s' },
];

export function BaseHubModal({
  base,
  equippedBaseSkin = 'default',
  language,
  initialTab = 'grid',
  onCollectPassive,
  onUpgradeBase,
  onSpeedUpBase,
  onBuildStructure,
  onUpgradeBuilding,
  onSpeedUpBuilding,
  onRecruitAlly,
  onUpgradeAlly,
  onPlaceAlly,
  onToggleEquipAlly,
  onPlaceDecor,
  onRemoveTileEntity,
  onOpenShop,
  onPlayEndlessWaves,
  onClose,
}: BaseHubModalProps) {
  const isPl = language === 'pl';
  const [activeTab, setActiveTab] = useState<BaseHubTab>(initialTab);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(initialTab !== 'grid');
  const [selectedCoord, setSelectedCoord] = useState<{ row: number; col: number } | null>(() => {
    const firstFree = findFirstFreeTile(base);
    return firstFree ?? { row: 1, col: 0 };
  });
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [notice, setNotice] = useState<string | null>(null);
  const [showResourceGuide, setShowResourceGuide] = useState(false);
  const [guideTab, setGuideTab] = useState<'overview' | 'resources'>('overview');
  const [crestImgFailed, setCrestImgFailed] = useState(false);
  const [, setPriceVersion] = useState(0);

  useEffect(() => {
    return subscribePriceOverrides(() => setPriceVersion((v) => v + 1));
  }, []);

  const baseVisual = useMemo(
    () => resolveBaseVisual(base.baseLevel, equippedBaseSkin),
    [base.baseLevel, equippedBaseSkin]
  );
  const nextEvoLevel = useMemo(
    () => getNextBaseVisualEvolutionLevel(base.baseLevel),
    [base.baseLevel]
  );
  const totalArtifactsCount = useMemo(
    () => ALL_ARTIFACT_IDS.reduce((sum, id) => sum + (base.artifacts[id] ?? 0), 0),
    [base.artifacts]
  );

  useEffect(() => {
    setCrestImgFailed(false);
  }, [baseVisual.imageSrc]);

  // Tick every second so active construction timers count down smoothly in real time
  useEffect(() => {
    const id = window.setInterval(() => setNowTick(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Allow Escape key to exit the Base Hub screen cleanly
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        soundEngine.playUiClick();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(t);
  }, [notice]);

  const summary = useMemo(() => computeBaseSummary(base, nowTick), [base, nowTick]);

  const baseUpgradeRemainingMs =
    base.baseUpgradeUntil && base.baseUpgradeUntil > nowTick
      ? base.baseUpgradeUntil - nowTick
      : 0;
  const isBaseUpgrading = baseUpgradeRemainingMs > 0;
  const baseUpgradeSpeedUpCost = isBaseUpgrading
    ? getSpeedUpPearlCost(baseUpgradeRemainingMs)
    : 0;
  const baseUpgradeSpec = getBaseUpgradeSpec(
    base.baseLevel,
    summary.buildDiscount,
    summary.buildTimeDiscount
  );
  const canUpgradeBase =
    !isBaseUpgrading &&
    baseUpgradeSpec !== null &&
    base.shells >= baseUpgradeSpec.shells &&
    base.pearls >= baseUpgradeSpec.pearls &&
    hasEnoughArtifacts(base.artifacts, baseUpgradeSpec.artifacts);

  const selectedCell = selectedCoord
    ? base.cells[cellKey(selectedCoord.row, selectedCoord.col)] ?? null
    : null;
  const selectedUnlocked = selectedCoord
    ? isTileUnlockedForBaseLevel(selectedCoord.row, selectedCoord.col, base.baseLevel)
    : false;

  const builtBuildingIds = useMemo(() => {
    const set = new Set<BaseBuildingId>();
    for (const c of Object.values(base.cells)) {
      if (c.kind === 'building') set.add(c.refId as BaseBuildingId);
    }
    return set;
  }, [base.cells]);

  const placedAllyIds = useMemo(() => {
    const set = new Set<BaseAllyId>();
    for (const c of Object.values(base.cells)) {
      if (c.kind === 'ally') set.add(c.refId as BaseAllyId);
    }
    return set;
  }, [base.cells]);

  const handleQuickBuildOnSelectedOrFree = (bId: BaseBuildingId) => {
    const target =
      selectedCoord && selectedUnlocked && !selectedCell
        ? selectedCoord
        : findFirstFreeTile(base);
    if (!target) {
      setNotice(
        isPl
          ? 'Brak wolnych polan na rafie! Ulepsz Bazę, aby odblokować kolejne tarasy.'
          : 'No free reef clearings! Upgrade your Base to unlock more terraces.'
      );
      return;
    }
    const spec = getBuildingUpgradeSpec(
      bId,
      1,
      summary.buildDiscount,
      summary.buildTimeDiscount
    );
    soundEngine.playLevelUp();
    onBuildStructure(bId, target.row, target.col);
    setSelectedCoord(target);
    setActiveTab('grid');
    setDrawerOpen(true);
    setNotice(
      isPl
        ? `Rozpoczęto budowę: ${BASE_BUILDING_DEFS[bId].namePl} (${formatBuildDuration(spec.durationSec)})!`
        : `Construction started: ${BASE_BUILDING_DEFS[bId].nameEn} (${formatBuildDuration(spec.durationSec)})!`
    );
  };

  const handleQuickPlaceAlly = (aId: BaseAllyId) => {
    const target =
      selectedCoord && selectedUnlocked && !selectedCell
        ? selectedCoord
        : findFirstFreeTile(base);
    if (!target) {
      setNotice(
        isPl
          ? 'Brak wolnych miejsc na rafie! Ulepsz Bazę lub zdejmij dekorację.'
          : 'No free reef spots! Upgrade your Base or free a terrace.'
      );
      return;
    }
    soundEngine.playUiClick();
    onPlaceAlly(aId, target.row, target.col);
    setSelectedCoord(target);
    setActiveTab('grid');
    setDrawerOpen(true);
    setNotice(
      isPl
        ? `Postawiono na straży Sanktuarium: ${BASE_ALLY_DEFS[aId].namePl}`
        : `Stationed in Sanctuary: ${BASE_ALLY_DEFS[aId].nameEn}`
    );
  };

  const handleQuickPlaceDecor = (dId: BaseDecorId) => {
    const target =
      selectedCoord && selectedUnlocked && !selectedCell
        ? selectedCoord
        : findFirstFreeTile(base);
    if (!target) {
      setNotice(isPl ? 'Brak wolnych polan na rafie!' : 'No free reef plots!');
      return;
    }
    soundEngine.playUiClick();
    onPlaceDecor(dId, target.row, target.col);
    setSelectedCoord(target);
  };

  const renderArtifactRequirements = (req: ArtifactCostMap) => {
    const entries = Object.entries(req).filter(([, qty]) => (qty ?? 0) > 0) as [
      BaseArtifactId,
      number,
    ][];
    if (entries.length === 0) return null;
    return (
      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold">
        {entries.map(([aId, needed]) => {
          const def = BASE_ARTIFACT_DEFS[aId];
          const owned = base.artifacts[aId] ?? 0;
          const ok = owned >= needed;
          return (
            <span
              key={aId}
              title={isPl ? `Gdzie znaleźć: ${def.wherePl}` : `Found in: ${def.whereEn}`}
              className={`inline-flex items-center gap-1 font-mono-tabular ${
                ok ? 'text-emerald-200' : 'text-rose-200'
              }`}
            >
              <span style={{ color: def.color }}>{def.symbol}</span>
              <span>
                {owned}/{needed} {isPl ? def.shortPl : def.shortEn}
              </span>
            </span>
          );
        })}
      </div>
    );
  };

  const recruitedList = ALL_ALLY_IDS.filter((id) => (base.recruitedAllies[id] ?? 0) > 0);
  const ownedDecors = ALL_DECOR_IDS.filter((id) => (base.decorInventory[id] ?? 0) > 0);
  const tavernLevel = summary.buildingLevels.tavern;
  const hasPendingLoot = summary.pendingShells > 0 || summary.pendingPearls > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#021d33] text-white"
      role="dialog"
      aria-modal="true"
      aria-labelledby="base-hub-heading"
    >
      {/* 2026 GAME-GRADE SLEEK TOP HUD BAR */}
      <header className="relative z-30 shrink-0 border-b border-white/12 bg-gradient-to-b from-[#041b30]/96 to-[#021222]/94 px-3 py-2 sm:px-5 backdrop-blur-2xl shadow-[0_12px_32px_rgba(2,10,24,0.65)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2.5">
          {/* Left: Citadel Crest + Concise Identity & Evolution Progress */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              setGuideTab('overview');
              setShowResourceGuide((v) => !v);
            }}
            className="group flex items-center gap-2.5 sm:gap-3 min-w-0 text-left rounded-2xl p-1 -m-1 transition-colors hover:bg-white/[0.05] cursor-pointer"
          >
            <div className="relative h-11 w-11 sm:h-12 sm:w-12 shrink-0">
              <div className="h-full w-full overflow-hidden rounded-2xl border border-amber-200/50 bg-gradient-to-br from-sky-700 to-cyan-950 shadow-[0_6px_18px_rgba(2,12,27,0.6)]">
                {!crestImgFailed ? (
                  <img
                    src={baseVisual.imageSrc}
                    alt={isPl ? baseVisual.titlePl : baseVisual.titleEn}
                    referrerPolicy="no-referrer"
                    onError={() => setCrestImgFailed(true)}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Crown className="h-5 w-5 text-amber-200" />
                  </div>
                )}
              </div>
              <span className="absolute -bottom-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-lg border border-amber-200/70 bg-gradient-to-b from-amber-300 to-amber-500 px-1 font-mono-tabular text-[10px] font-black text-slate-950 shadow">
                {isPl ? `P${base.baseLevel}` : `L${base.baseLevel}`}
              </span>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2
                  id="base-hub-heading"
                  className="font-display text-sm sm:text-lg font-extrabold tracking-tight text-white truncate"
                >
                  {isPl ? 'Sanktuarium Rafy' : 'Coral Reef Sanctuary'}
                </h2>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-cyan-300/25 bg-cyan-400/10 px-2 py-0.5 font-mono-tabular text-[11px] font-extrabold text-cyan-200 whitespace-nowrap">
                  <Shield className="h-3 w-3 text-cyan-300" />
                  {summary.defensePower}
                </span>
              </div>

              <div className="mt-0.5 flex items-center gap-2">
                <span className="text-[11px] sm:text-xs font-bold text-amber-200/95 truncate">
                  {isPl ? baseVisual.titlePl : baseVisual.titleEn}
                </span>
                {!baseVisual.isSkin && baseVisual.tier && (
                  <div className="hidden md:flex items-center gap-1.5 shrink-0">
                    <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/12">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-amber-300 transition-all"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round((base.baseLevel / BASE_MAX_LEVEL) * 100)
                          )}%`,
                        }}
                      />
                    </div>
                    <span className="font-mono-tabular text-[10px] font-bold text-sky-200/75 whitespace-nowrap">
                      {nextEvoLevel
                        ? isPl
                          ? `Etap ${baseVisual.tier}/5 → P${nextEvoLevel}`
                          : `Tier ${baseVisual.tier}/5 → L${nextEvoLevel}`
                        : 'MAX'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </button>

          {/* Right: Sleek Currency & Artifact Vault + Codex Info + Exit */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Primary Currencies Vault */}
            <div className="flex items-center gap-2 sm:gap-3 rounded-2xl border border-white/15 bg-[#020f1c]/90 px-2.5 sm:px-3.5 h-10 text-xs sm:text-sm font-extrabold font-mono-tabular shadow-inner">
              <span
                title={isPl ? 'Muszle' : 'Shells'}
                className="inline-flex items-center gap-1.5 text-amber-200 whitespace-nowrap"
              >
                <ShellIcon className="h-4 w-4 shrink-0" />
                {base.shells.toLocaleString()}
              </span>
              <span className="h-4 w-px bg-white/15" />
              <span
                title={isPl ? 'Perły' : 'Pearls'}
                className="inline-flex items-center gap-1.5 text-fuchsia-200 whitespace-nowrap"
              >
                <PearlIcon className="h-4 w-4 shrink-0" />
                {base.pearls.toLocaleString()}
              </span>
            </div>

            {/* Artifact Vault Trigger (Desktop inline gems / Mobile compact vault button) */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                setGuideTab('resources');
                setShowResourceGuide((v) =>
                  v && guideTab === 'resources' ? false : true
                );
              }}
              title={
                isPl
                  ? 'Artefakty Rafy i przewodnik zasobów'
                  : 'Reef Artifacts & Resource Guide'
              }
              className={`flex h-10 items-center gap-2 rounded-2xl border px-2.5 sm:px-3 transition-all cursor-pointer whitespace-nowrap ${
                showResourceGuide
                  ? 'border-cyan-300/65 bg-cyan-400/20 text-white'
                  : 'border-white/15 bg-[#020f1c]/85 text-sky-100 hover:border-cyan-300/45 hover:bg-white/[0.08]'
              }`}
            >
              <div className="hidden lg:flex items-center gap-2.5 font-mono-tabular text-xs font-extrabold">
                {ALL_ARTIFACT_IDS.map((aId) => {
                  const def = BASE_ARTIFACT_DEFS[aId];
                  const qty = base.artifacts[aId] ?? 0;
                  return (
                    <span key={aId} className="inline-flex items-center gap-1">
                      <span style={{ color: def.color }}>{def.symbol}</span>
                      <span className={qty > 0 ? 'text-white' : 'text-sky-200/50'}>
                        {qty}
                      </span>
                    </span>
                  );
                })}
              </div>
              <div className="flex lg:hidden items-center gap-1.5 font-mono-tabular text-xs font-extrabold">
                <Gem className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
                <span>{totalArtifactsCount}</span>
              </div>
              <Info className="h-3.5 w-3.5 text-amber-200/90 shrink-0" />
            </button>

            {/* Clean Top-Right Exit Button */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onClose();
              }}
              aria-label={isPl ? 'Wyjdź z bazy' : 'Exit Base'}
              className="inline-flex h-10 w-10 sm:w-auto sm:px-3.5 shrink-0 items-center justify-center gap-1.5 rounded-2xl border border-rose-300/40 bg-rose-500/20 font-display text-xs sm:text-sm font-extrabold text-rose-100 hover:bg-rose-500/35 hover:border-rose-300/70 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <X className="h-4 w-4 stroke-[2.6] shrink-0" />
              <span className="hidden sm:inline">{isPl ? 'Wyjdź' : 'Exit'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* LIVING INTERACTIVE ISOMETRIC UNDERWATER REEF SANCTUARY VIEWPORT */}
      <div className="relative flex-1 overflow-hidden">
        {/* VIEWPORT-PINNED TOP-LEFT LIVE TELEMETRY & HARVEST CTA (NEVER CLIPS ON MOBILE!) */}
        <div className="pointer-events-none absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              setGuideTab('overview');
              setShowResourceGuide(true);
            }}
            className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border border-white/15 bg-[#03182b]/82 px-3 py-1.5 text-[11px] font-bold text-sky-100 shadow-[0_8px_24px_rgba(2,12,27,0.55)] backdrop-blur-xl transition-colors hover:border-cyan-300/45 cursor-pointer"
          >
            <span className="inline-flex items-center gap-1 font-mono-tabular text-amber-200">
              +{summary.shellsPerMin}
              {isPl ? 'M/m' : 'S/m'}
            </span>
            {summary.pearlsPerMin > 0 && (
              <>
                <span className="text-white/20">·</span>
                <span className="inline-flex items-center gap-1 font-mono-tabular text-fuchsia-200">
                  +{summary.pearlsPerMin}P/m
                </span>
              </>
            )}
            <span className="text-white/20">·</span>
            <span className="font-mono-tabular text-emerald-200">
              DMG +{Math.round((summary.damageMult - 1) * 100)}%
            </span>
            <span className="hidden sm:inline text-white/20">·</span>
            <span className="hidden sm:inline font-mono-tabular text-cyan-200">
              HP +{summary.fortressHpBonus}
            </span>
            <span className="hidden md:inline text-white/20">·</span>
            <span className="hidden md:inline font-mono-tabular text-sky-200/85">
              {isPl ? 'Polany' : 'Plots'} {summary.freeTilesCount}/{summary.unlockedTilesCount}
            </span>
            {summary.activeConstructionCount > 0 && (
              <>
                <span className="text-white/20">·</span>
                <span className="inline-flex items-center gap-1 font-mono-tabular text-amber-300">
                  <Clock className="h-3 w-3" />
                  {summary.activeConstructionCount}
                </span>
              </>
            )}
          </button>

          {hasPendingLoot && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playAchievementUnlock();
                onCollectPassive();
                setNotice(
                  isPl
                    ? `Zebrano ze Sanktuarium: +${summary.pendingShells} Muszli${
                        summary.pendingPearls > 0 ? ` i +${summary.pendingPearls} Pereł` : ''
                      }!`
                    : `Harvested +${summary.pendingShells} Shells${
                        summary.pendingPearls > 0 ? ` & +${summary.pendingPearls} Pearls` : ''
                      }!`
                );
              }}
              className="pointer-events-auto inline-flex h-9 items-center gap-1.5 rounded-2xl border border-amber-200/80 bg-gradient-to-r from-emerald-300 via-cyan-300 to-amber-200 px-3.5 font-display text-xs font-extrabold text-slate-950 shadow-[0_8px_24px_rgba(52,211,153,0.45)] transition-transform hover:scale-[1.03] active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>
                {isPl ? 'Zbierz plony' : 'Harvest'} +{summary.pendingShells}
                {isPl ? 'M' : 'S'}
                {summary.pendingPearls > 0 ? ` / +${summary.pendingPearls}P` : ''}
              </span>
            </button>
          )}
        </div>

        {/* VIEWPORT-PINNED FLOATING TOAST NOTICE */}
        {notice && (
          <div className="pointer-events-none absolute top-14 left-1/2 z-30 -translate-x-1/2 max-w-[calc(100%-2rem)] rounded-2xl border border-emerald-200/60 bg-emerald-950/92 px-4 py-2 text-center text-xs font-extrabold text-emerald-100 shadow-2xl backdrop-blur-xl">
            {notice}
          </div>
        )}

        {/* 2026 SANCTUARY DOSSIER & RESOURCE CODEX POPOVER */}
        {showResourceGuide && (
          <div className="absolute inset-0 z-40 flex items-start justify-center bg-[#02101e]/60 p-3 pt-4 backdrop-blur-sm">
            <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-white/20 bg-[#041c32]/96 text-white shadow-[0_24px_64px_rgba(2,10,24,0.85)] backdrop-blur-2xl">
              <div className="flex items-center justify-between gap-3 border-b border-white/12 px-4 py-3">
                <div className="flex items-center gap-1 rounded-xl bg-slate-950/55 p-1">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setGuideTab('overview');
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                      guideTab === 'overview'
                        ? 'bg-cyan-300 text-slate-950'
                        : 'text-sky-200 hover:text-white'
                    }`}
                  >
                    {isPl ? 'Status i Ewolucja' : 'Status & Evolution'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setGuideTab('resources');
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                      guideTab === 'resources'
                        ? 'bg-amber-300 text-slate-950'
                        : 'text-sky-200 hover:text-white'
                    }`}
                  >
                    {isPl ? 'Perły i Artefakty' : 'Pearls & Artifacts'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setShowResourceGuide(false);
                  }}
                  aria-label={isPl ? 'Zamknij' : 'Close'}
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-sky-100 hover:bg-white/20 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="max-h-[70dvh] overflow-y-auto p-4">
                {guideTab === 'overview' ? (
                  <div className="space-y-3.5">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3.5 rounded-2xl border border-white/12 bg-white/[0.04] p-3.5">
                      <img
                        src={baseVisual.imageSrc}
                        alt={isPl ? baseVisual.titlePl : baseVisual.titleEn}
                        referrerPolicy="no-referrer"
                        className="h-16 w-16 shrink-0 rounded-2xl border border-amber-200/45 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                          {isPl
                            ? `Poziom Sanktuarium ${base.baseLevel} / ${BASE_MAX_LEVEL}`
                            : `Sanctuary Level ${base.baseLevel} / ${BASE_MAX_LEVEL}`}
                        </p>
                        <h3 className="font-display text-lg font-extrabold text-amber-100">
                          {isPl ? baseVisual.titlePl : baseVisual.titleEn}
                        </h3>
                        <p className="mt-0.5 text-xs text-sky-200/85">
                          {isPl ? baseVisual.subtitlePl : baseVisual.subtitleEn}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                        <p className="text-[11px] font-bold text-sky-300/80">
                          {isPl ? 'Moc Obronna' : 'Defense Power'}
                        </p>
                        <p className="mt-1 font-mono-tabular text-lg font-black text-white">
                          {summary.defensePower}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                        <p className="text-[11px] font-bold text-sky-300/80">
                          {isPl ? 'Bonus Obrażeń' : 'Damage Bonus'}
                        </p>
                        <p className="mt-1 font-mono-tabular text-lg font-black text-emerald-300">
                          +{Math.round((summary.damageMult - 1) * 100)}%
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                        <p className="text-[11px] font-bold text-sky-300/80">
                          {isPl ? 'Bonus HP Twierdzy' : 'Fortress HP'}
                        </p>
                        <p className="mt-1 font-mono-tabular text-lg font-black text-cyan-300">
                          +{summary.fortressHpBonus}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                        <p className="text-[11px] font-bold text-sky-300/80">
                          {isPl ? 'Wolne Tarasy' : 'Open Terraces'}
                        </p>
                        <p className="mt-1 font-mono-tabular text-lg font-black text-amber-200">
                          {summary.freeTilesCount}/{summary.unlockedTilesCount}
                        </p>
                      </div>
                    </div>

                    {baseUpgradeSpec && !isBaseUpgrading && (
                      <div className="rounded-2xl border border-amber-300/25 bg-amber-400/[0.07] p-3.5 text-xs">
                        <p className="font-display font-extrabold text-amber-200">
                          {isPl
                            ? `Następna rozbudowa: Poziom ${base.baseLevel + 1}`
                            : `Next Sanctuary Upgrade: Level ${base.baseLevel + 1}`}
                        </p>
                        <p className="mt-1 font-mono-tabular font-bold text-sky-100">
                          {baseUpgradeSpec.shells.toLocaleString()} {isPl ? 'Muszli' : 'Shells'} ·{' '}
                          {baseUpgradeSpec.pearls.toLocaleString()} {isPl ? 'Pereł' : 'Pearls'} · ⏱{' '}
                          {formatBuildDuration(baseUpgradeSpec.durationSec)}
                        </p>
                        {renderArtifactRequirements(baseUpgradeSpec.artifacts)}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Artifact Inventory Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {ALL_ARTIFACT_IDS.map((aId) => {
                        const def = BASE_ARTIFACT_DEFS[aId];
                        const qty = base.artifacts[aId] ?? 0;
                        return (
                          <div
                            key={aId}
                            className="rounded-2xl border border-white/12 bg-white/[0.05] p-2.5"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span
                                className="text-base leading-none"
                                style={{ color: def.color }}
                              >
                                {def.symbol}
                              </span>
                              <span className="font-mono-tabular text-base font-black text-white">
                                {qty}
                              </span>
                            </div>
                            <p className="mt-1 text-[11px] font-extrabold text-sky-100 truncate">
                              {isPl ? def.namePl : def.nameEn}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    {/* Drop Guide */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                        <p className="font-extrabold text-fuchsia-200">
                          {isPl ? 'Perły Bazy (P)' : 'Base Pearls (P)'}
                        </p>
                        <p className="mt-1 text-[11px] text-sky-100/85 leading-relaxed">
                          {isPl
                            ? 'Zdobywasz za ukończenie Etapów (+2–6P), pokonywanie Bossów w Strefie Swobodnej (+1–2P co 60s), Kamienie Milowe Puzzli oraz produkcję w Bazie (Farma Alg P2+).'
                            : 'Earned by clearing Stages (+2–6P), defeating Free-Roam Bosses (+1–2P), Puzzle Milestones, and passive Base production.'}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                        <p className="font-extrabold text-cyan-200">
                          {isPl ? 'Perły XP (Poziom Ryby)' : 'XP Pearls (Fish Level)'}
                        </p>
                        <p className="mt-1 text-[11px] text-sky-100/85 leading-relaxed">
                          {isPl
                            ? 'Wypadają ze wszystkich wrogów w Etapach 1–6, Etapie 10 i w Strefie Swobodnej. Wbijają Poziom Ryby w Profilu na stałe umiejętności!'
                            : 'Dropped by enemies in Stages 1–6, Stage 10, and Free-Roam. Level up your Fish Profile for permanent skills!'}
                        </p>
                      </div>
                      {ALL_ARTIFACT_IDS.map((aId) => {
                        const def = BASE_ARTIFACT_DEFS[aId];
                        return (
                          <div
                            key={aId}
                            className="rounded-2xl border border-white/10 bg-white/[0.04] p-3"
                          >
                            <p className="font-extrabold text-white">
                              <span style={{ color: def.color }}>{def.symbol}</span>{' '}
                              {isPl ? def.namePl : def.nameEn}
                            </p>
                            <p className="mt-1 text-[11px] text-sky-100/85 leading-relaxed">
                              {isPl ? def.wherePl : def.whereEn}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Full-bleed panoramic Isometric Reef Sanctuary Diorama Terrain */}
        <div className="absolute inset-0 overflow-auto">
          <div className="relative min-h-[580px] h-full w-full min-w-[780px] select-none">
            <img
              src={PIXAR_MODELS.baseSanctuaryMap}
              alt={isPl ? 'Mapa Sanktuarium Rafy' : 'Coral Reef Sanctuary Map'}
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            {/* Gentle edge depth vignette so the sunlit golden plateaus pop */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,transparent_42%,rgba(2,24,46,0.48)_100%)]" />

            {/* Living Rising Underwater Bubbles */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {AMBIENT_BUBBLES.map((b, i) => (
                <span
                  key={i}
                  className="absolute bottom-[-20px] rounded-full border border-white/50 bg-cyan-200/20 animate-bounce"
                  style={{
                    left: b.left,
                    width: `${b.size}px`,
                    height: `${b.size}px`,
                    animationDuration: b.dur,
                    animationDelay: b.delay,
                    opacity: 0.55,
                  }}
                />
              ))}
            </div>

            {/* 20 ORGANIC SCULPTED REEF DIORAMA PLOTS ON THE PANORAMIC LAGOON */}
            {Array.from({ length: BASE_GRID_ROWS * BASE_GRID_COLS }).map((_, idx) => {
              const row = Math.floor(idx / BASE_GRID_COLS);
              const col = idx % BASE_GRID_COLS;
              const k = cellKey(row, col);
              const coord = REEF_PLOT_COORDS[k] ?? { x: 50, y: 50, scale: 1 };
              const unlocked = isTileUnlockedForBaseLevel(row, col, base.baseLevel);
              const cell = base.cells[k];
              const isSelected =
                selectedCoord?.row === row && selectedCoord?.col === col;

              const remainingMs =
                cell?.constructingUntil && cell.constructingUntil > nowTick
                  ? cell.constructingUntil - nowTick
                  : 0;
              const isBuildingNow = remainingMs > 0;
              const progressPct =
                isBuildingNow && cell?.constructionDurationMs
                  ? Math.max(
                      5,
                      Math.min(
                        100,
                        Math.round(
                          ((cell.constructionDurationMs - remainingMs) /
                            cell.constructionDurationMs) *
                            100
                        )
                      )
                    )
                  : 0;

              let thumbSrc: string | null = null;
              let label = '';
              let levelBadge = '';
              let bgClass = '';

              if (cell?.kind === 'building') {
                const bId = cell.refId as BaseBuildingId;
                thumbSrc = PIXAR_MODELS.buildings[bId];
                label = isPl
                  ? BASE_BUILDING_DEFS[bId].namePl.split(' ')[0]
                  : BASE_BUILDING_DEFS[bId].nameEn.split(' ')[0];
                levelBadge = isBuildingNow
                  ? `→P${cell.targetLevel ?? cell.level + 1}`
                  : `P${cell.level}`;
              } else if (cell?.kind === 'ally') {
                const aId = cell.refId as BaseAllyId;
                thumbSrc = PIXAR_MODELS.allies[aId];
                label = isPl
                  ? BASE_ALLY_DEFS[aId].namePl.split(' ')[0]
                  : BASE_ALLY_DEFS[aId].nameEn.split(' ')[0];
                levelBadge = '★'.repeat(base.recruitedAllies[aId] ?? cell.level);
              } else if (cell?.kind === 'decor') {
                const dId = cell.refId as BaseDecorId;
                thumbSrc = PIXAR_MODELS.decorations[dId];
                label = isPl
                  ? BASE_DECOR_DEFS[dId].namePl.split(' ')[0]
                  : BASE_DECOR_DEFS[dId].nameEn.split(' ')[0];
                levelBadge = '✦';
                bgClass = `bg-gradient-to-br ${BASE_DECOR_DEFS[dId].gradient}`;
              }

              // Ring dash calculation for live SVG construction timer
              const ringRadius = 42;
              const ringCirc = 2 * Math.PI * ringRadius;
              const ringOffset = ringCirc * (1 - progressPct / 100);

              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setSelectedCoord({ row, col });
                    if (unlocked && !cell) {
                      setActiveTab('build');
                      setDrawerOpen(true);
                    } else {
                      setActiveTab('grid');
                      setDrawerOpen(true);
                    }
                  }}
                  style={{
                    left: `${coord.x}%`,
                    top: `${coord.y}%`,
                    transform: `translate(-50%, -50%) scale(${
                      isSelected ? coord.scale * 1.1 : coord.scale
                    })`,
                  }}
                  className="group absolute z-10 flex flex-col items-center cursor-pointer transition-transform duration-200 focus-visible:outline-none"
                >
                  {/* Sculpted Coral Stone Pedestal Shadow */}
                  <div
                    className={`pointer-events-none absolute -bottom-1.5 h-5 w-20 rounded-full blur-[3px] transition-all ${
                      cell
                        ? 'bg-[#021221]/70 group-hover:bg-amber-400/45'
                        : unlocked
                        ? 'bg-[#021d33]/45'
                        : 'bg-slate-950/35'
                    }`}
                  />

                  {!unlocked ? (
                    /* Sunken Misty Coral Stone (Locked Plot) */
                    <div
                      className={`flex h-14 w-16 flex-col items-center justify-center rounded-[50%_50%_44%_44%] border transition-all ${
                        isSelected
                          ? 'border-amber-300 bg-[#05243d]/85 ring-2 ring-amber-300/60'
                          : 'border-white/20 bg-[#031c31]/55 hover:bg-[#052946]/75'
                      } backdrop-blur-[2px]`}
                    >
                      <Lock className="h-3.5 w-3.5 text-sky-200/75" />
                      <span className="mt-0.5 text-[9px] font-bold text-sky-200/70">
                        {isPl ? 'Zablok.' : 'Locked'}
                      </span>
                    </div>
                  ) : cell ? (
                    /* LIVING 3D BUILDING / ALLY / DECOR DIORAMA PIECE */
                    <div className="relative flex flex-col items-center">
                      <div
                        className={`relative h-[78px] w-[78px] sm:h-[88px] sm:w-[88px] overflow-hidden rounded-[28px] border-[3px] transition-all shadow-[0_14px_26px_rgba(2,14,28,0.65)] ${
                          isSelected
                            ? 'border-amber-300 ring-4 ring-amber-300/50'
                            : isBuildingNow
                            ? 'border-amber-400'
                            : cell.kind === 'ally'
                            ? 'border-emerald-300/90'
                            : 'border-white/85 group-hover:border-amber-200'
                        }`}
                      >
                        {cell.kind === 'ally' ? (
                          <AllyPreviewCanvas
                            kind={cell.refId as BaseAllyId}
                            rank={base.recruitedAllies[cell.refId as BaseAllyId] ?? cell.level}
                            size={88}
                            className="h-full w-full rounded-none border-0"
                          />
                        ) : thumbSrc ? (
                          <img
                            src={thumbSrc}
                            alt={label}
                            referrerPolicy="no-referrer"
                            className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                              isBuildingNow && cell.level === 0
                                ? 'brightness-60 saturate-50'
                                : ''
                            }`}
                          />
                        ) : (
                          <div className={`h-full w-full ${bgClass}`} />
                        )}

                        {/* Animated Circular Construction Progress Overlay */}
                        {isBuildingNow && (
                          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/62 backdrop-blur-[1px]">
                            <svg
                              className="h-14 w-14 -rotate-90"
                              viewBox="0 0 96 96"
                            >
                              <circle
                                cx="48"
                                cy="48"
                                r={ringRadius}
                                fill="none"
                                stroke="rgba(255,255,255,0.22)"
                                strokeWidth="7"
                              />
                              <circle
                                cx="48"
                                cy="48"
                                r={ringRadius}
                                fill="none"
                                stroke="#fbbf24"
                                strokeWidth="7"
                                strokeLinecap="round"
                                strokeDasharray={ringCirc}
                                strokeDashoffset={ringOffset}
                              />
                            </svg>
                            <span className="absolute font-mono-tabular text-[10px] font-black text-amber-200 drop-shadow">
                              {formatRemainingCountdown(remainingMs)}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Floating Level Crown & Nameplate on the Map */}
                      <div className="relative z-10 -mt-2.5 flex items-center gap-1 rounded-xl border border-white/30 bg-[#031c33]/92 px-2 py-0.5 shadow-md backdrop-blur-sm">
                        <span
                          className={`font-mono-tabular text-[10px] font-black ${
                            isBuildingNow ? 'text-amber-300' : 'text-cyan-200'
                          }`}
                        >
                          {levelBadge}
                        </span>
                        <span className="max-w-[74px] truncate text-[10px] font-extrabold text-white">
                          {label}
                        </span>
                      </div>
                    </div>
                  ) : (
                    /* SUNLIT OPEN CORAL CLEARING (READY TO BUILD) */
                    <div
                      className={`flex h-15 w-20 flex-col items-center justify-center rounded-[50%] border-2 border-dashed transition-all ${
                        isSelected
                          ? 'border-amber-300 bg-amber-300/30 ring-4 ring-amber-300/35'
                          : 'border-amber-100/75 bg-[#fef3c7]/22 hover:bg-cyan-200/35 hover:border-amber-200'
                      } backdrop-blur-[1px] shadow-[inset_0_2px_10px_rgba(255,255,255,0.35)]`}
                    >
                      <Plus className="h-4 w-4 text-white drop-shadow-[0_1px_3px_rgba(2,12,27,0.9)]" />
                      <span className="text-[9px] font-extrabold text-white drop-shadow-[0_1px_3px_rgba(2,12,27,0.9)]">
                        {isPl ? 'Buduj' : 'Build'}
                      </span>
                    </div>
                  )}
                </button>
              );
            })}

          </div>
        </div>

        {/* 2026 FLOATING BOTTOM COMMAND DOCK (PINNED TO VIEWPORT — ZERO CLIPPING ON MOBILE) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center px-2.5 safe-bottom">
          <nav
            aria-label={isPl ? 'Akcje bazy' : 'Base actions'}
            className="pointer-events-auto flex max-w-full items-center gap-1.5 overflow-x-auto rounded-[22px] border border-white/18 bg-[#03182b]/90 p-1.5 shadow-[0_18px_46px_rgba(2,10,24,0.82),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-2xl"
          >
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onClose();
              }}
              className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-2xl bg-white/10 px-3 font-display text-xs font-extrabold text-sky-100 hover:bg-white/18 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">{isPl ? 'Wróć' : 'Back'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                if (activeTab === 'build' && drawerOpen) {
                  setDrawerOpen(false);
                } else {
                  setActiveTab('build');
                  setDrawerOpen(true);
                }
              }}
              className={`inline-flex h-11 shrink-0 items-center gap-1.5 rounded-2xl px-3.5 font-display text-xs font-extrabold transition-all active:scale-95 cursor-pointer whitespace-nowrap ${
                activeTab === 'build' && drawerOpen
                  ? 'bg-gradient-to-r from-cyan-300 to-emerald-300 text-slate-950 shadow-[0_6px_18px_rgba(52,211,153,0.4)]'
                  : 'bg-white/92 text-slate-950 hover:bg-cyan-100'
              }`}
            >
              <Hammer className="h-4 w-4 shrink-0" />
              {isPl ? 'Buduj' : 'Build'}
            </button>

            {isBaseUpgrading ? (
              <button
                type="button"
                disabled={base.pearls < baseUpgradeSpeedUpCost}
                onClick={() => {
                  if (base.pearls < baseUpgradeSpeedUpCost) return;
                  soundEngine.playLevelUp();
                  onSpeedUpBase();
                  setNotice(
                    isPl
                      ? `Baza przyspieszona do poziomu ${base.baseLevel + 1}!`
                      : `Base upgraded to Level ${base.baseLevel + 1}!`
                  );
                }}
                className={`inline-flex h-11 shrink-0 items-center gap-1.5 rounded-2xl px-3 font-display text-xs font-extrabold whitespace-nowrap ${
                  base.pearls >= baseUpgradeSpeedUpCost
                    ? 'bg-gradient-to-r from-amber-300 to-fuchsia-300 text-slate-950 cursor-pointer'
                    : 'border border-amber-300/40 bg-amber-950/75 text-amber-200 cursor-not-allowed'
                }`}
              >
                <Clock className="h-4 w-4 shrink-0" />
                <span className="font-mono-tabular">
                  {formatRemainingCountdown(baseUpgradeRemainingMs)} · {baseUpgradeSpeedUpCost}P
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (!canUpgradeBase || !baseUpgradeSpec) {
                    soundEngine.playUiClick();
                    setGuideTab('overview');
                    setShowResourceGuide(true);
                    return;
                  }
                  soundEngine.playLevelUp();
                  onUpgradeBase();
                  setNotice(
                    isPl
                      ? `Rozpoczęto rozbudowę Sanktuarium do poz. ${base.baseLevel + 1} (${formatBuildDuration(baseUpgradeSpec.durationSec)})!`
                      : `Sanctuary upgrade to Level ${base.baseLevel + 1} started!`
                  );
                }}
                title={
                  baseUpgradeSpec
                    ? isPl
                      ? `Rozbudowa Bazy na P${base.baseLevel + 1}: ${baseUpgradeSpec.shells}M, ${baseUpgradeSpec.pearls}P, czas ${formatBuildDuration(baseUpgradeSpec.durationSec)}`
                      : `Upgrade Base to L${base.baseLevel + 1}: ${baseUpgradeSpec.shells}S, ${baseUpgradeSpec.pearls}P, ${formatBuildDuration(baseUpgradeSpec.durationSec)}`
                    : undefined
                }
                className={`inline-flex h-11 shrink-0 items-center gap-1.5 rounded-2xl px-3.5 font-display text-xs font-extrabold transition-all active:scale-95 cursor-pointer whitespace-nowrap ${
                  canUpgradeBase
                    ? 'bg-gradient-to-r from-amber-300 via-yellow-300 to-orange-300 text-slate-950 shadow-[0_6px_18px_rgba(251,191,36,0.45)] hover:brightness-105'
                    : 'border border-white/15 bg-white/[0.07] text-sky-200/85 hover:bg-white/[0.12]'
                }`}
              >
                <ArrowUpCircle className="h-4 w-4 shrink-0" />
                <span>
                  {baseUpgradeSpec
                    ? isPl
                      ? `Ulepsz P${base.baseLevel + 1}`
                      : `Upgrade L${base.baseLevel + 1}`
                    : isPl
                    ? 'Baza MAX'
                    : 'Base MAX'}
                </span>
                {baseUpgradeSpec && (
                  <span
                    className={`hidden sm:inline font-mono-tabular text-[10px] font-black ${
                      canUpgradeBase ? 'text-slate-900/80' : 'text-sky-300/75'
                    }`}
                  >
                    {baseUpgradeSpec.shells}M/{baseUpgradeSpec.pearls}P
                  </span>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                if (activeTab === 'tavern' && drawerOpen) {
                  setDrawerOpen(false);
                } else {
                  setActiveTab('tavern');
                  setDrawerOpen(true);
                }
              }}
              className={`inline-flex h-11 shrink-0 items-center gap-1.5 rounded-2xl px-3.5 font-display text-xs font-extrabold transition-all active:scale-95 cursor-pointer whitespace-nowrap ${
                activeTab === 'tavern' && drawerOpen
                  ? 'bg-gradient-to-r from-fuchsia-300 to-amber-300 text-slate-950 shadow-[0_6px_18px_rgba(232,121,249,0.4)]'
                  : 'bg-sky-200/18 border border-sky-200/25 text-sky-100 hover:bg-sky-200/28'
              }`}
            >
              <Beer className="h-4 w-4 shrink-0" />
              {isPl ? 'Tawerna' : 'Tavern'}
              {tavernLevel > 0 ? ` P${tavernLevel}` : ''}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onOpenShop();
              }}
              className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-2xl bg-gradient-to-r from-orange-400 to-amber-400 px-3.5 font-display text-xs font-extrabold text-slate-950 hover:brightness-105 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" />
              {isPl ? 'Sklep' : 'Shop'}
            </button>

            {onPlayEndlessWaves && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onPlayEndlessWaves();
                }}
                className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-2xl bg-gradient-to-r from-rose-500 via-orange-400 to-amber-300 px-3.5 font-display text-xs font-extrabold text-slate-950 hover:brightness-105 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
              >
                <Swords className="h-4 w-4 shrink-0" />
                <span>{isPl ? 'Fale' : 'Waves'}</span>
              </button>
            )}
          </nav>
        </div>

        {/* FLOATING RIGHT SIDE DRAWER (INSPECTOR / BUILD CATALOG / TAVERN) */}
        {drawerOpen && (
          <aside className="absolute top-2.5 right-2.5 bottom-2.5 z-30 flex w-[calc(100%-1.25rem)] max-w-[400px] flex-col overflow-hidden rounded-3xl border border-white/25 bg-[#04223d]/92 text-white shadow-[0_24px_64px_rgba(2,12,27,0.75)] backdrop-blur-xl">
            {/* Drawer Header Tabs */}
            <div className="flex items-center justify-between gap-2 border-b border-white/15 px-4 py-3 shrink-0">
              <div className="flex items-center gap-1 rounded-xl bg-slate-950/50 p-1">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setActiveTab('grid');
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'grid'
                      ? 'bg-cyan-300 text-slate-950'
                      : 'text-sky-200 hover:text-white'
                  }`}
                >
                  {isPl ? 'Inspektor' : 'Inspect'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setActiveTab('build');
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'build'
                      ? 'bg-amber-300 text-slate-950'
                      : 'text-sky-200 hover:text-white'
                  }`}
                >
                  {isPl ? 'Buduj' : 'Build'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setActiveTab('tavern');
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'tavern'
                      ? 'bg-fuchsia-300 text-slate-950'
                      : 'text-sky-200 hover:text-white'
                  }`}
                >
                  {isPl ? 'Tawerna' : 'Tavern'}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setDrawerOpen(false);
                }}
                aria-label={isPl ? 'Ukryj panel' : 'Hide panel'}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-sky-100 hover:bg-white/20 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Drawer Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {activeTab === 'tavern' ? (
                /* TAVERN RECRUITMENT & SQUAD */
                <>
                  <div className="rounded-2xl bg-[#02172a]/70 p-3 text-xs">
                    <p className="font-display font-extrabold text-amber-200">
                      {isPl ? 'Tawerna · Bar Muszlowy' : 'Shell Tavern · Squad'}
                    </p>
                    <p className="mt-1 text-sky-100/90 leading-snug">
                      {tavernLevel > 0
                        ? isPl
                          ? `Poziom Tawerny: ${tavernLevel}/4 · Aktywni na misjach: ${base.equippedAllies.length}/${summary.maxAllySlots}.`
                          : `Tavern Level ${tavernLevel}/4 · Equipped on missions: ${base.equippedAllies.length}/${summary.maxAllySlots}.`
                        : isPl
                        ? 'Najpierw zbuduj Tawernę w zakładce „Buduj”, aby rekrutować morskich sojuszników!'
                        : 'Build the Shell Tavern in the Build tab first to recruit reef allies!'}
                    </p>
                  </div>

                  {ALL_ALLY_IDS.map((allyId) => {
                    const def = BASE_ALLY_DEFS[allyId];
                    const rank = base.recruitedAllies[allyId] ?? 0;
                    const isRecruited = rank > 0;
                    const isEquipped = base.equippedAllies.includes(allyId);
                    const isOnGrid = placedAllyIds.has(allyId);
                    const tavernOk = tavernLevel >= def.tavernRequired;
                    const recruitCost = getEffectiveAllyRecruitCost(allyId);
                    const canRecruit =
                      !isRecruited &&
                      tavernOk &&
                      base.shells >= recruitCost.shells &&
                      base.pearls >= recruitCost.pearls;
                    const upgCost = isRecruited ? getAllyUpgradeCost(allyId, rank) : null;
                    const canUpgrade =
                      upgCost !== null &&
                      base.shells >= upgCost.shells &&
                      base.pearls >= upgCost.pearls;

                    return (
                      <div
                        key={allyId}
                        className={`rounded-2xl border p-3 ${
                          isEquipped
                            ? 'border-emerald-300/75 bg-emerald-950/35'
                            : 'border-white/15 bg-white/6'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <AllyPreviewCanvas
                            kind={allyId}
                            rank={Math.max(1, rank)}
                            size={64}
                            locked={!tavernOk && !isRecruited}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-bold text-amber-200">
                              {isPl ? def.rolePl : def.roleEn}
                              {isRecruited ? ` · ${'★'.repeat(rank)}` : ''}
                            </p>
                            <h4 className="font-display text-sm font-extrabold text-white">
                              {isPl ? def.namePl : def.nameEn}
                            </h4>
                            <p className="mt-0.5 text-[11px] text-sky-100/90 leading-snug">
                              {isPl ? def.descPl : def.descEn}
                            </p>
                          </div>
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-2">
                          {!isRecruited ? (
                            <button
                              type="button"
                              disabled={!canRecruit}
                              onClick={() => {
                                if (!canRecruit) return;
                                soundEngine.playAchievementUnlock();
                                onRecruitAlly(allyId);
                                setNotice(
                                  isPl ? `Zwerbowano: ${def.namePl}!` : `Recruited: ${def.nameEn}!`
                                );
                              }}
                              className={`flex h-9 w-full items-center justify-center gap-1.5 rounded-xl font-display text-xs font-extrabold whitespace-nowrap ${
                                canRecruit
                                  ? 'bg-gradient-to-r from-amber-300 to-emerald-300 text-slate-950 cursor-pointer'
                                  : 'bg-slate-900/75 text-slate-400 cursor-not-allowed'
                              }`}
                            >
                              {!tavernOk ? (
                                <>
                                  <Lock className="h-3.5 w-3.5" />
                                  {isPl
                                    ? `Wymaga Tawerny P${def.tavernRequired}`
                                    : `Requires Tavern L${def.tavernRequired}`}
                                </>
                              ) : (
                                <>
                                  <ShellIcon className="h-3.5 w-3.5" />
                                  {recruitCost.shells}
                                  {recruitCost.pearls > 0 && (
                                    <>
                                      <PearlIcon className="h-3.5 w-3.5 ml-1" />
                                      {recruitCost.pearls}
                                    </>
                                  )}
                                  <span className="ml-1">{isPl ? 'Rekrutuj' : 'Recruit'}</span>
                                </>
                              )}
                            </button>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  soundEngine.playUiClick();
                                  onToggleEquipAlly(allyId);
                                }}
                                className={`flex h-8 flex-1 items-center justify-center gap-1 rounded-xl px-2 text-xs font-extrabold cursor-pointer whitespace-nowrap ${
                                  isEquipped
                                    ? 'bg-emerald-300 text-slate-950'
                                    : 'bg-white/90 text-slate-950 hover:bg-emerald-100'
                                }`}
                              >
                                <Swords className="h-3.5 w-3.5" />
                                {isEquipped
                                  ? isPl
                                    ? 'Na misji ✓'
                                    : 'Equipped ✓'
                                  : isPl
                                  ? 'Na misję'
                                  : 'Equip'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleQuickPlaceAlly(allyId)}
                                className="flex h-8 items-center gap-1 rounded-xl bg-cyan-200 px-2.5 text-xs font-extrabold text-slate-950 hover:bg-cyan-100 cursor-pointer whitespace-nowrap"
                              >
                                <Plus className="h-3.5 w-3.5" />
                                {isOnGrid
                                  ? isPl
                                    ? 'Na rafie'
                                    : 'Placed'
                                  : isPl
                                  ? 'Postaw'
                                  : 'Place'}
                              </button>
                              {upgCost && (
                                <button
                                  type="button"
                                  disabled={!canUpgrade}
                                  onClick={() => {
                                    if (!canUpgrade) return;
                                    soundEngine.playLevelUp();
                                    onUpgradeAlly(allyId);
                                  }}
                                  className={`flex h-8 items-center gap-1 rounded-xl px-2 text-[11px] font-extrabold font-mono-tabular whitespace-nowrap ${
                                    canUpgrade
                                      ? 'bg-amber-300 text-slate-950 cursor-pointer'
                                      : 'bg-slate-900/75 text-slate-400 cursor-not-allowed'
                                  }`}
                                >
                                  <ArrowUpCircle className="h-3.5 w-3.5" />
                                  {upgCost.shells}M/{upgCost.pearls}P
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </>
              ) : activeTab === 'build' ? (
                /* BUILD CATALOG */
                <>
                  <p className="text-xs text-sky-200">
                    {selectedCoord && selectedUnlocked && !selectedCell
                      ? isPl
                        ? `Wybrana polana (${selectedCoord.row + 1}, ${selectedCoord.col + 1}) — wybierz budowlę:`
                        : `Selected clearing (${selectedCoord.row + 1}, ${selectedCoord.col + 1}) — choose a structure:`
                      : isPl
                      ? 'Budowle zostaną postawione na pierwszej wolnej polanie rafy:'
                      : 'Structures will be placed on the next open reef clearing:'}
                  </p>

                  {ALL_BUILDING_IDS.map((bId) => {
                    const def = BASE_BUILDING_DEFS[bId];
                    const alreadyBuilt = builtBuildingIds.has(bId);
                    const baseLvlOk = base.baseLevel >= def.minBaseLevel;
                    const spec = getBuildingUpgradeSpec(
                      bId,
                      1,
                      summary.buildDiscount,
                      summary.buildTimeDiscount
                    );
                    const artifactsOk = hasEnoughArtifacts(base.artifacts, spec.artifacts);
                    const canAfford =
                      !alreadyBuilt &&
                      baseLvlOk &&
                      base.shells >= spec.shells &&
                      base.pearls >= spec.pearls &&
                      artifactsOk;

                    return (
                      <div
                        key={bId}
                        className="rounded-2xl border border-white/15 bg-white/6 p-3"
                      >
                        <div className="flex items-start gap-3">
                          <img
                            src={PIXAR_MODELS.buildings[bId]}
                            alt={isPl ? def.namePl : def.nameEn}
                            referrerPolicy="no-referrer"
                            className="h-16 w-16 shrink-0 rounded-xl border border-white/35 object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <h4 className="font-display text-sm font-extrabold text-amber-100">
                              {isPl ? def.namePl : def.nameEn}
                            </h4>
                            <p className="mt-0.5 text-[11px] text-sky-100/90 leading-snug">
                              {isPl ? def.shortDescPl : def.shortDescEn}
                            </p>
                            <p className="mt-1 text-[11px] font-bold text-cyan-200 font-mono-tabular">
                              ⏱ {formatBuildDuration(spec.durationSec)} ·{' '}
                              {isPl ? def.effectPl(1) : def.effectEn(1)}
                            </p>
                            {renderArtifactRequirements(spec.artifacts)}
                          </div>
                        </div>

                        <div className="mt-2.5">
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => handleQuickBuildOnSelectedOrFree(bId)}
                            className={`flex h-9 w-full items-center justify-center gap-1.5 rounded-xl font-display text-xs font-extrabold whitespace-nowrap ${
                              alreadyBuilt
                                ? 'bg-emerald-950/60 text-emerald-300 cursor-default'
                                : canAfford
                                ? 'bg-gradient-to-r from-cyan-300 to-emerald-300 text-slate-950 cursor-pointer hover:brightness-105'
                                : 'bg-slate-900/75 text-slate-400 cursor-not-allowed'
                            }`}
                          >
                            {alreadyBuilt ? (
                              isPl ? 'Już zbudowano na rafie ✓' : 'Built in Sanctuary ✓'
                            ) : !baseLvlOk ? (
                              <>
                                <Lock className="h-3.5 w-3.5" />
                                {isPl
                                  ? `Wymaga Bazy P${def.minBaseLevel}`
                                  : `Requires Base L${def.minBaseLevel}`}
                              </>
                            ) : (
                              <>
                                <ShellIcon className="h-3.5 w-3.5" />
                                {spec.shells}
                                {spec.pearls > 0 && (
                                  <>
                                    <PearlIcon className="h-3.5 w-3.5 ml-1" />
                                    {spec.pearls}
                                  </>
                                )}
                                <span className="ml-1">
                                  {isPl ? 'Buduj' : 'Build'}
                                </span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {/* Recruited Allies & Owned Decors Quick Place */}
                  {recruitedList.length > 0 && (
                    <div className="rounded-2xl border border-white/15 bg-white/5 p-3">
                      <p className="text-xs font-extrabold text-emerald-200 mb-2">
                        {isPl ? 'Postaw sojusznika na rafie' : 'Station ally in Sanctuary'}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {recruitedList.map((aId) => (
                          <button
                            key={aId}
                            type="button"
                            onClick={() => handleQuickPlaceAlly(aId)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-300/90 px-2.5 py-1.5 text-[11px] font-extrabold text-slate-950 hover:bg-emerald-200 cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                            {isPl ? BASE_ALLY_DEFS[aId].namePl : BASE_ALLY_DEFS[aId].nameEn}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {ownedDecors.length > 0 && (
                    <div className="rounded-2xl border border-white/15 bg-white/5 p-3">
                      <p className="text-xs font-extrabold text-amber-200 mb-2">
                        {isPl ? 'Postaw dekorację rafy' : 'Place reef decoration'}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {ownedDecors.map((dId) => (
                          <button
                            key={dId}
                            type="button"
                            onClick={() => handleQuickPlaceDecor(dId)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-300/92 pl-1.5 pr-2.5 py-1 text-[11px] font-extrabold text-slate-950 hover:bg-amber-200 cursor-pointer"
                          >
                            <img
                              src={PIXAR_MODELS.decorations[dId]}
                              alt={isPl ? BASE_DECOR_DEFS[dId].namePl : BASE_DECOR_DEFS[dId].nameEn}
                              referrerPolicy="no-referrer"
                              className="h-5 w-5 rounded-md object-cover border border-slate-900/20 shrink-0"
                            />
                            {isPl ? BASE_DECOR_DEFS[dId].namePl : BASE_DECOR_DEFS[dId].nameEn} (
                            {base.decorInventory[dId]})
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                /* INSPECTOR FOR SELECTED REEF PLOT */
                <>
                  {!selectedCoord ? (
                    <p className="text-xs text-sky-200">
                      {isPl
                        ? 'Kliknij dowolną polanę lub budynek na mapie Sanktuarium.'
                        : 'Select any plot or building on the Sanctuary map.'}
                    </p>
                  ) : !selectedUnlocked ? (
                    <div className="rounded-2xl border border-white/15 bg-[#02172a]/70 p-4 text-center">
                      <Lock className="mx-auto h-7 w-7 text-amber-300" />
                      <h4 className="mt-2 font-display text-base font-extrabold text-amber-100">
                        {isPl ? 'Zablokowany Taras Rafy' : 'Locked Reef Terrace'}
                      </h4>
                      <p className="mt-1 text-xs text-sky-100/90 leading-relaxed">
                        {isPl
                          ? 'Rozbuduj Serce Rafy na wyższy poziom, aby oczyścić ten taras pod nowe budowle i towarzyszy.'
                          : 'Upgrade the Reef Heart to clear this coral terrace for new structures and allies.'}
                      </p>
                      {baseUpgradeSpec && !isBaseUpgrading && (
                        <div className="mt-3 rounded-xl bg-white/5 p-2.5 text-left text-[11px]">
                          <p className="font-bold text-amber-200">
                            {isPl
                              ? `Wymagania na Bazę P${base.baseLevel + 1}:`
                              : `Requirements for Base L${base.baseLevel + 1}:`}
                          </p>
                          <p className="mt-1 font-mono-tabular text-sky-100">
                            {baseUpgradeSpec.shells}M · {baseUpgradeSpec.pearls}P · ⏱{' '}
                            {formatBuildDuration(baseUpgradeSpec.durationSec)}
                          </p>
                          {renderArtifactRequirements(baseUpgradeSpec.artifacts)}
                        </div>
                      )}
                    </div>
                  ) : !selectedCell ? (
                    <div className="rounded-2xl border border-cyan-300/35 bg-[#02172a]/70 p-4 text-center">
                      <Sparkles className="mx-auto h-7 w-7 text-cyan-300" />
                      <h4 className="mt-2 font-display text-base font-extrabold text-white">
                        {isPl ? 'Słoneczna Polana Rafy' : 'Sunlit Reef Clearing'}
                      </h4>
                      <p className="mt-1 text-xs text-sky-200">
                        {isPl
                          ? 'To miejsce jest gotowe pod nową budowlę, strażnika z Tawerny lub dekorację!'
                          : 'Ready for a new reef structure, Tavern guardian, or decoration!'}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('build')}
                        className="mt-3 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-300 to-emerald-300 font-display text-xs font-extrabold text-slate-950 cursor-pointer"
                      >
                        <Hammer className="h-4 w-4" />
                        {isPl ? 'Wybierz budowlę' : 'Choose Structure'}
                      </button>
                    </div>
                  ) : selectedCell.kind === 'building' ? (
                    (() => {
                      const bId = selectedCell.refId as BaseBuildingId;
                      const def = BASE_BUILDING_DEFS[bId];
                      const remMs =
                        selectedCell.constructingUntil &&
                        selectedCell.constructingUntil > nowTick
                          ? selectedCell.constructingUntil - nowTick
                          : 0;
                      const isConstructing = remMs > 0;
                      const speedUpPearls = isConstructing
                        ? getSpeedUpPearlCost(remMs)
                        : 0;
                      const nextLevel = selectedCell.level + 1;
                      const canHaveNext =
                        !isConstructing && nextLevel <= def.maxLevel;
                      const upgSpec = canHaveNext
                        ? getBuildingUpgradeSpec(
                            bId,
                            nextLevel,
                            summary.buildDiscount,
                            summary.buildTimeDiscount
                          )
                        : null;
                      const canUpgrade =
                        upgSpec !== null &&
                        base.shells >= upgSpec.shells &&
                        base.pearls >= upgSpec.pearls &&
                        hasEnoughArtifacts(base.artifacts, upgSpec.artifacts);

                      return (
                        <div className="space-y-3">
                          <div className="overflow-hidden rounded-2xl border border-white/25 bg-[#02172a]/80">
                            <img
                              src={PIXAR_MODELS.buildings[bId]}
                              alt={isPl ? def.namePl : def.nameEn}
                              referrerPolicy="no-referrer"
                              className="h-44 w-full object-cover"
                            />
                            <div className="p-3.5">
                              <div className="flex items-center justify-between gap-2">
                                <h4 className="font-display text-base font-extrabold text-amber-100">
                                  {isPl ? def.namePl : def.nameEn}
                                </h4>
                                <span className="font-mono-tabular text-xs font-extrabold text-cyan-200">
                                  {isConstructing
                                    ? `→ P${selectedCell.targetLevel ?? nextLevel}`
                                    : `P${selectedCell.level}/${def.maxLevel}`}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-sky-100/90 leading-snug">
                                {selectedCell.level > 0
                                  ? isPl
                                    ? def.effectPl(selectedCell.level)
                                    : def.effectEn(selectedCell.level)
                                  : isPl
                                  ? 'Budowa w toku — efekty włączą się zaraz po ukończeniu!'
                                  : 'Construction in progress — effects activate once complete!'}
                              </p>
                            </div>
                          </div>

                          {isConstructing ? (
                            <div className="rounded-2xl border border-amber-300/50 bg-amber-950/50 p-3.5">
                              <div className="flex items-center justify-between text-xs font-extrabold text-amber-200">
                                <span className="inline-flex items-center gap-1.5">
                                  <Clock className="h-4 w-4" />
                                  {isPl ? 'Trwa rozbudowa' : 'Upgrading'}
                                </span>
                                <span className="font-mono-tabular">
                                  {formatRemainingCountdown(remMs)}
                                </span>
                              </div>
                              <button
                                type="button"
                                disabled={base.pearls < speedUpPearls}
                                onClick={() => {
                                  if (base.pearls < speedUpPearls) return;
                                  soundEngine.playLevelUp();
                                  onSpeedUpBuilding(selectedCoord.row, selectedCoord.col);
                                  setNotice(
                                    isPl
                                      ? `Ukończono natychmiast: ${def.namePl}!`
                                      : `Completed instantly: ${def.nameEn}!`
                                  );
                                }}
                                className={`mt-2.5 flex h-10 w-full items-center justify-center gap-1.5 rounded-xl font-display text-xs font-extrabold whitespace-nowrap ${
                                  base.pearls >= speedUpPearls
                                    ? 'bg-gradient-to-r from-amber-300 to-fuchsia-300 text-slate-950 cursor-pointer'
                                    : 'bg-slate-900/75 text-slate-400 cursor-not-allowed'
                                }`}
                              >
                                <FastForward className="h-4 w-4" />
                                {isPl ? 'Przyspiesz teraz za' : 'Speed up for'}{' '}
                                {speedUpPearls}P
                              </button>
                            </div>
                          ) : upgSpec ? (
                            <div className="rounded-2xl border border-white/15 bg-white/6 p-3.5">
                              <p className="text-xs font-extrabold text-amber-200">
                                {isPl
                                  ? `Ulepszenie na Poziom ${nextLevel}`
                                  : `Upgrade to Level ${nextLevel}`}
                              </p>
                              <p className="mt-1 text-[11px] text-cyan-200">
                                {isPl ? def.effectPl(nextLevel) : def.effectEn(nextLevel)}
                              </p>
                              <p className="mt-1.5 text-[11px] font-bold text-sky-100 font-mono-tabular">
                                ⏱ {formatBuildDuration(upgSpec.durationSec)} · {upgSpec.shells}M
                                {upgSpec.pearls > 0 ? ` · ${upgSpec.pearls}P` : ''}
                              </p>
                              {renderArtifactRequirements(upgSpec.artifacts)}
                              <button
                                type="button"
                                disabled={!canUpgrade}
                                onClick={() => {
                                  if (!canUpgrade) return;
                                  soundEngine.playLevelUp();
                                  onUpgradeBuilding(selectedCoord.row, selectedCoord.col);
                                  setNotice(
                                    isPl
                                      ? `Rozpoczęto rozbudowę: ${def.namePl} P${nextLevel} (${formatBuildDuration(upgSpec.durationSec)})!`
                                      : `Upgrade started: ${def.nameEn} L${nextLevel}!`
                                  );
                                }}
                                className={`mt-3 flex h-10 w-full items-center justify-center gap-1.5 rounded-xl font-display text-xs font-extrabold whitespace-nowrap ${
                                  canUpgrade
                                    ? 'bg-gradient-to-r from-amber-300 to-emerald-300 text-slate-950 cursor-pointer hover:brightness-105'
                                    : 'bg-slate-900/75 text-slate-400 cursor-not-allowed'
                                }`}
                              >
                                <ArrowUpCircle className="h-4 w-4" />
                                {isPl
                                  ? `Rozbuduj na P${nextLevel}`
                                  : `Upgrade to L${nextLevel}`}
                              </button>
                            </div>
                          ) : (
                            <div className="rounded-xl bg-emerald-950/50 border border-emerald-400/40 p-3 text-center text-xs font-extrabold text-emerald-200">
                              {isPl ? 'Osiągnięto maksymalny poziom!' : 'Maximum level reached!'}
                            </div>
                          )}

                          {bId === 'tavern' && (
                            <button
                              type="button"
                              onClick={() => setActiveTab('tavern')}
                              className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-fuchsia-300 font-display text-xs font-extrabold text-slate-950 hover:bg-fuchsia-200 cursor-pointer"
                            >
                              <Beer className="h-4 w-4" />
                              {isPl ? 'Wejdź do Tawerny' : 'Open Shell Tavern'}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playUiClick();
                              onRemoveTileEntity(selectedCoord.row, selectedCoord.col);
                            }}
                            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-950/50 text-xs font-bold text-rose-200 hover:bg-rose-900/70 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            {isPl ? 'Usuń budowlę z polany' : 'Remove structure'}
                          </button>
                        </div>
                      );
                    })()
                  ) : selectedCell.kind === 'ally' ? (
                    (() => {
                      const aId = selectedCell.refId as BaseAllyId;
                      const def = BASE_ALLY_DEFS[aId];
                      const rank = base.recruitedAllies[aId] ?? 1;
                      return (
                        <div className="space-y-3">
                          <div className="overflow-hidden rounded-2xl border border-emerald-300/40 bg-[#02172a]/80">
                            <div className="flex items-center justify-center bg-gradient-to-b from-sky-900/50 to-slate-950/80 py-4">
                              <AllyPreviewCanvas
                                kind={aId}
                                rank={rank}
                                size={128}
                                className="border-emerald-300/40"
                              />
                            </div>
                            <div className="p-3.5">
                              <p className="text-[11px] font-bold text-amber-200">
                                {isPl ? def.rolePl : def.roleEn} · {'★'.repeat(rank)}
                              </p>
                              <h4 className="mt-0.5 font-display text-base font-extrabold text-white">
                                {isPl ? def.namePl : def.nameEn}
                              </h4>
                              <p className="mt-1 text-xs text-sky-100/90 leading-snug">
                                {isPl ? def.descPl : def.descEn}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveTab('tavern')}
                            className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-cyan-300 font-display text-xs font-extrabold text-slate-950 cursor-pointer"
                          >
                            <Beer className="h-4 w-4" />
                            {isPl ? 'Zarządzaj w Tawernie' : 'Manage in Tavern'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playUiClick();
                              onRemoveTileEntity(selectedCoord.row, selectedCoord.col);
                            }}
                            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-950/50 text-xs font-bold text-rose-200 hover:bg-rose-900/70 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            {isPl ? 'Zdejmij z posterunku' : 'Remove from post'}
                          </button>
                        </div>
                      );
                    })()
                  ) : (
                    (() => {
                      const dId = selectedCell.refId as BaseDecorId;
                      const def = BASE_DECOR_DEFS[dId];
                      return (
                        <div className="space-y-3">
                          <div className="overflow-hidden rounded-2xl border border-amber-300/40 bg-[#02172a]/85">
                            <img
                              src={PIXAR_MODELS.decorations[dId]}
                              alt={isPl ? def.namePl : def.nameEn}
                              referrerPolicy="no-referrer"
                              className="h-44 w-full object-cover"
                            />
                            <div className="p-3.5 text-center">
                              <h4 className="font-display text-base font-extrabold text-amber-100">
                                {isPl ? def.namePl : def.nameEn}
                              </h4>
                              <p className="mt-1 text-xs text-sky-100/90">
                                {isPl ? def.descPl : def.descEn}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playUiClick();
                              onRemoveTileEntity(selectedCoord.row, selectedCoord.col);
                            }}
                            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-950/50 text-xs font-bold text-rose-200 hover:bg-rose-900/70 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            {isPl ? 'Schowaj do ekwipunku' : 'Return to inventory'}
                          </button>
                        </div>
                      );
                    })()
                  )}
                </>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
