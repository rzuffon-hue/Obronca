import { useEffect, useState } from 'react';
import {
  Check,
  Crown,
  Disc,
  Fish,
  Flame,
  Lock,
  LogIn,
  LogOut,
  Orbit,
  Palette,
  Play,
  Plus,
  Puzzle,
  RotateCcw,
  Shield,
  ShieldPlus,
  Sliders,
  Snowflake,
  Sparkles,
  Swords,
  User,
  Volume2,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import {
  ChestLootState,
  MAX_PERMANENT_UPGRADE_RANK,
  PERMANENT_UPGRADE_IDS,
  isChestCosmeticUnlocked,
} from '../game/chestLoot';
import {
  FISH_PROFILE_MAX_LEVEL,
  FISH_SKILL_IDS,
  FISH_SKILL_MAX_RANKS,
  FishProfileState,
  FishSkillId,
  getTotalSpentSkillPoints,
  getXpToNextProfileLevel,
} from '../game/fishProfile';
import { getTranslations } from '../game/i18n';
import { StageProgressionState } from '../game/progression';
import { PUZZLE_5X5_TOTAL_PIECES, PuzzleAlbumId, PuzzleProgress } from '../game/puzzle';
import {
  ShopState,
  isHolidayHatId,
  isHolidayHatUnlocked,
  isHolidayOutfitId,
  isHolidayOutfitUnlocked,
} from '../game/shop';
import { soundEngine } from '../game/sound';
import { ALL_FISH_SPECIES, getSpeciesUnlockInfo } from '../game/speciesUnlock';
import {
  FISH_COLOR_PALETTES,
  FishAppearance,
  FishColorId,
  FishHatId,
  FishOutfitId,
  FishPatternId,
  GameOptions,
  Language,
  ParticleQuality,
} from '../game/types';
import { FishPreviewCanvas, MiniFishAvatar } from './FishPreviewCanvas';

export type ProfileTabId = 'profile' | 'skills' | 'species' | 'style' | 'audio';

interface OptionsModalProps {
  options: GameOptions;
  fishProfile: FishProfileState;
  puzzleProgress: PuzzleProgress;
  puzzle5x5Progress: PuzzleProgress;
  chestLoot: ChestLootState;
  progression: StageProgressionState;
  shop: ShopState;
  initialTab?: 'fish' | 'audio' | ProfileTabId;
  authUser?: { email: string | null; displayName: string | null } | null;
  isTester?: boolean;
  onSignInGoogle?: () => void;
  onSignOutGoogle?: () => void;
  onOpenTestPanel?: () => void;
  onChange: (next: GameOptions) => void;
  onSpendSkillPoint: (skillId: FishSkillId) => void;
  onResetFishSkills: () => void;
  onOpenPuzzle: (album?: PuzzleAlbumId) => void;
  onReplayIntroTutorial: () => void;
  onClose: () => void;
}

const COLOR_IDS: FishColorId[] = [
  'coral',
  'aqua',
  'royal',
  'sakura',
  'emerald',
  'obsidian',
];
const CHEST_COLOR_ITEMS: { id: FishColorId; cosmeticId: 'color_golden' | 'color_prism' }[] = [
  { id: 'golden', cosmeticId: 'color_golden' },
  { id: 'prism', cosmeticId: 'color_prism' },
];
const PATTERN_IDS: FishPatternId[] = ['stripes', 'spots', 'gradient', 'scales'];
const OUTFIT_IDS: FishOutfitId[] = [
  'none',
  'cape',
  'armor',
  'tuxedo',
  'diver',
  'royal_robe',
  'santa_suit',
  'elf_tunic',
  'winter_scarf',
];
const HAT_IDS: FishHatId[] = [
  'none',
  'crown',
  'pirate',
  'helmet',
  'shades',
  'halo',
  'trident_crown',
  'santa_hat',
  'reindeer_antlers',
  'snowman_tophat',
];

function resolveInitialTab(initialTab: OptionsModalProps['initialTab']): ProfileTabId {
  if (!initialTab || initialTab === 'fish') return 'profile';
  return initialTab;
}

export function OptionsModal({
  options,
  fishProfile,
  puzzleProgress,
  puzzle5x5Progress,
  chestLoot,
  progression,
  shop,
  initialTab = 'fish',
  authUser = null,
  isTester = false,
  onSignInGoogle,
  onSignOutGoogle,
  onOpenTestPanel,
  onChange,
  onSpendSkillPoint,
  onResetFishSkills,
  onOpenPuzzle,
  onReplayIntroTutorial,
  onClose,
}: OptionsModalProps) {
  const [activeTab, setActiveTab] = useState<ProfileTabId>(() =>
    resolveInitialTab(initialTab)
  );
  const t = getTranslations(options.language);
  const isPl = options.language === 'pl';
  const activeSpecies = options.fish.species ?? 'guardian';
  const xpNeeded = getXpToNextProfileLevel(fishProfile.level);
  const isMaxLevel = fishProfile.level >= FISH_PROFILE_MAX_LEVEL;
  const xpPercent = isMaxLevel
    ? 100
    : Math.max(0, Math.min(100, Math.round((fishProfile.xp / Math.max(1, xpNeeded)) * 100)));
  const totalSpentPoints = getTotalSpentSkillPoints(fishProfile);
  const unlockedSpeciesCount = ALL_FISH_SPECIES.filter(
    (spId) => getSpeciesUnlockInfo(spId, progression).unlocked
  ).length;
  const totalChestUpgrades = PERMANENT_UPGRADE_IDS.reduce(
    (sum, id) => sum + (chestLoot.permanentUpgrades[id] ?? 0),
    0
  );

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

  const update = (patch: Partial<GameOptions>) => {
    onChange({ ...options, ...patch });
  };

  const updateFish = (patch: Partial<FishAppearance>) => {
    soundEngine.playUiClick();
    onChange({
      ...options,
      fish: {
        ...options.fish,
        ...patch,
      },
    });
  };

  const handleTestSound = () => {
    soundEngine.applyOptions({
      muted: false,
      sfxVolume: Math.max(0.25, options.sfxVolume),
      ambienceVolume: options.ambienceVolume,
    });
    soundEngine.startAmbience();
    soundEngine.playLevelUp();
    if (options.muted) {
      update({ muted: false });
    }
  };

  const handleTestMultikill = () => {
    soundEngine.applyOptions({
      muted: false,
      sfxVolume: Math.max(0.25, options.sfxVolume),
      ambienceVolume: options.ambienceVolume,
    });
    soundEngine.playMultikill(5, 'Monster Kill!');
    if (options.muted) {
      update({ muted: false });
    }
  };

  const particleChoices: { id: ParticleQuality; label: string }[] = [
    { id: 'low', label: t.low },
    { id: 'medium', label: t.medium },
    { id: 'high', label: t.high },
  ];

  const langChoices: { id: Language; label: string }[] = [
    { id: 'pl', label: 'Polski' },
    { id: 'en', label: 'English' },
  ];

  const tabs: {
    id: ProfileTabId;
    label: string;
    icon: typeof User;
    badge?: string;
  }[] = [
    { id: 'profile', label: isPl ? 'Profil' : 'Profile', icon: User },
    {
      id: 'skills',
      label: isPl ? 'Moce' : 'Skills',
      icon: Zap,
      badge: fishProfile.skillPoints > 0 ? `+${fishProfile.skillPoints}` : undefined,
    },
    { id: 'species', label: isPl ? 'Gatunki' : 'Species', icon: Fish },
    { id: 'style', label: isPl ? 'Wygląd' : 'Style', icon: Palette },
    { id: 'audio', label: isPl ? 'Opcje' : 'Settings', icon: Sliders },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#02101e]/72 p-2.5 sm:p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="options-heading"
    >
      <div className="relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-[28px] border border-white/18 bg-gradient-to-b from-[#07243e]/96 via-[#051a2e]/97 to-[#031120]/98 text-white shadow-[0_28px_72px_rgba(2,10,24,0.85),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-2xl">
        {/* Ambient Volumetric Top Caustic Glow */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[radial-gradient(ellipse_at_50%_0%,rgba(56,189,248,0.24)_0%,transparent_70%)]" />

        {/* 1. SLEEK STICKY HEADER */}
        <header className="relative z-10 flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3.5 sm:px-5 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-cyan-300/35 bg-gradient-to-br from-cyan-400/25 to-sky-600/25 shadow-inner">
              <Crown className="h-5 w-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2
                  id="options-heading"
                  className="font-display text-base sm:text-xl font-extrabold tracking-tight text-white truncate"
                >
                  {options.playerName.trim() || (isPl ? 'Profil Strażnika' : 'Guardian Profile')}
                </h2>
                <span className="inline-flex items-center rounded-lg border border-amber-300/40 bg-amber-400/15 px-2 py-0.5 font-mono-tabular text-[11px] font-black text-amber-200 whitespace-nowrap">
                  {isPl ? `Poz. ${fishProfile.level}` : `Lv. ${fishProfile.level}`}
                </span>
              </div>
              <p className="text-[11px] font-semibold text-sky-200/75 truncate">
                {t.fishSpecies[activeSpecies].name} · {t.fishColors[options.fish.bodyColor]}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onClose();
            }}
            aria-label={t.done}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.06] text-sky-100 hover:bg-rose-500/25 hover:border-rose-300/45 active:scale-95 transition-all cursor-pointer"
          >
            <X className="h-4 w-4 stroke-[2.6]" />
          </button>
        </header>

        {/* 2. DEDICATED SECTION TABS BAR */}
        <nav
          aria-label={isPl ? 'Sekcje profilu' : 'Profile sections'}
          className="relative z-10 flex items-center gap-1 overflow-x-auto border-b border-white/10 bg-[#031424]/70 px-3 py-2 sm:px-5 shrink-0"
        >
          {tabs.map((tab) => {
            const IconComp = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setActiveTab(tab.id);
                }}
                className={`relative flex h-10 flex-1 min-w-fit items-center justify-center gap-1.5 rounded-xl px-3 font-display text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-gradient-to-r from-cyan-300 via-sky-300 to-emerald-300 text-slate-950 shadow-[0_6px_18px_rgba(56,189,248,0.35)]'
                    : 'text-sky-200/80 hover:bg-white/[0.07] hover:text-white'
                }`}
              >
                <IconComp className="h-3.5 w-3.5 shrink-0" />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono-tabular text-[10px] font-black leading-none ${
                      active
                        ? 'bg-slate-950/85 text-emerald-300'
                        : 'bg-emerald-400 text-slate-950'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* 3. SCROLLABLE TAB CONTENT BODY */}
        <div className="relative z-10 flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* ================= TAB 1: PROFIL ================= */}
          {activeTab === 'profile' && (
            <div className="space-y-4">
              {/* Hero Showcase & Nickname Card */}
              <div className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl border border-white/14 bg-white/[0.05] p-4">
                <div className="shrink-0 overflow-hidden rounded-2xl border border-cyan-300/30 bg-[#03182b]/90 p-1 shadow-[0_12px_28px_rgba(2,12,27,0.55)]">
                  <FishPreviewCanvas appearance={options.fish} />
                </div>

                <div className="w-full space-y-2.5 min-w-0">
                  <div>
                    <label
                      htmlFor="player-name-input"
                      className="block text-[11px] font-bold uppercase tracking-wider text-cyan-300"
                    >
                      {t.playerNameLabel}
                    </label>
                    <input
                      id="player-name-input"
                      type="text"
                      maxLength={18}
                      value={options.playerName}
                      placeholder={t.playerNamePlaceholder}
                      onChange={(e) => update({ playerName: e.target.value })}
                      className="mt-1 h-11 w-full rounded-xl border border-white/18 bg-[#021222]/85 px-3.5 font-display text-sm font-extrabold text-white placeholder:text-sky-200/35 focus:border-cyan-300/70 focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-sky-200/85">
                    <span className="text-amber-200 font-bold">
                      {t.fishSpecies[activeSpecies].name}
                    </span>
                    <span className="text-white/25">·</span>
                    <span>{t.fishColors[options.fish.bodyColor]}</span>
                    <span className="text-white/25">·</span>
                    <span>{t.fishOutfits[options.fish.outfit]}</span>
                    <span className="text-white/25">·</span>
                    <span>{t.fishHats[options.fish.hat]}</span>
                  </div>
                </div>
              </div>

              {/* XP & Level Progression Card */}
              <div className="rounded-2xl border border-amber-300/25 bg-gradient-to-br from-amber-400/[0.09] via-sky-500/[0.06] to-transparent p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-display text-sm font-extrabold text-amber-100">
                      {t.profileLevelTitle}
                    </p>
                    <p className="text-[11px] font-medium text-sky-200/80">
                      {t.profileLevelSub}
                    </p>
                  </div>

                  {fishProfile.skillPoints > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        setActiveTab('skills');
                      }}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-300 to-cyan-300 px-3 font-display text-xs font-extrabold text-slate-950 shadow-[0_6px_16px_rgba(52,211,153,0.35)] hover:brightness-105 cursor-pointer whitespace-nowrap"
                    >
                      <Zap className="h-3.5 w-3.5 shrink-0" />
                      {t.profileSkillPointsTag(fishProfile.skillPoints)}
                    </button>
                  ) : (
                    <span className="rounded-xl border border-white/12 bg-white/[0.06] px-2.5 py-1 font-mono-tabular text-[11px] font-extrabold text-sky-200 whitespace-nowrap">
                      {t.profileSkillPointsTag(0)}
                    </span>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-white">
                      {t.level} {fishProfile.level}/{FISH_PROFILE_MAX_LEVEL}
                    </span>
                    <span className="font-mono-tabular text-cyan-200">
                      {isMaxLevel
                        ? t.profileMaxLevelTag
                        : `${fishProfile.xp.toLocaleString()} / ${xpNeeded.toLocaleString()} XP (${xpPercent}%)`}
                    </span>
                  </div>
                  <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full border border-white/12 bg-[#02101e]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-amber-300 transition-all duration-300"
                      style={{ width: `${xpPercent}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Career Summary Telemetry Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setActiveTab('species');
                  }}
                  className="rounded-2xl border border-white/12 bg-white/[0.04] p-3 text-left transition-colors hover:border-cyan-300/40 hover:bg-white/[0.07] cursor-pointer"
                >
                  <p className="text-[11px] font-bold text-sky-300/80">
                    {isPl ? 'Gatunki' : 'Species'}
                  </p>
                  <p className="mt-1 font-mono-tabular text-lg font-black text-white">
                    {unlockedSpeciesCount}/{ALL_FISH_SPECIES.length}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setActiveTab('skills');
                  }}
                  className="rounded-2xl border border-white/12 bg-white/[0.04] p-3 text-left transition-colors hover:border-emerald-300/40 hover:bg-white/[0.07] cursor-pointer"
                >
                  <p className="text-[11px] font-bold text-sky-300/80">
                    {isPl ? 'Wydane Moce' : 'Skill Ranks'}
                  </p>
                  <p className="mt-1 font-mono-tabular text-lg font-black text-emerald-300">
                    {totalSpentPoints}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    onOpenPuzzle('dory10x10');
                  }}
                  className="rounded-2xl border border-white/12 bg-white/[0.04] p-3 text-left transition-colors hover:border-amber-300/40 hover:bg-white/[0.07] cursor-pointer"
                >
                  <p className="text-[11px] font-bold text-sky-300/80">
                    {isPl ? 'Puzzle 10×10' : '10×10 Puzzle'}
                  </p>
                  <p className="mt-1 font-mono-tabular text-lg font-black text-amber-200">
                    {puzzleProgress.unlockedPieces.length}/100
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setActiveTab('skills');
                  }}
                  className="rounded-2xl border border-white/12 bg-white/[0.04] p-3 text-left transition-colors hover:border-fuchsia-300/40 hover:bg-white/[0.07] cursor-pointer"
                >
                  <p className="text-[11px] font-bold text-sky-300/80">
                    {isPl ? 'Ulepsz. Skrzyń' : 'Chest Ranks'}
                  </p>
                  <p className="mt-1 font-mono-tabular text-lg font-black text-fuchsia-200">
                    {totalChestUpgrades}
                  </p>
                </button>
              </div>
            </div>
          )}

          {/* ================= TAB 2: UMIEJĘTNOŚCI I ULEPSZENIA ================= */}
          {activeTab === 'skills' && (
            <div className="space-y-4">
              {/* Fish Skill Tree Section */}
              <div className="rounded-2xl border border-white/14 bg-white/[0.04] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm font-extrabold text-amber-100">
                      {isPl ? 'Drzewko Mocy Rybki' : 'Fish Skill Tree'}
                    </h3>
                    <p className="text-[11px] text-sky-200/75">
                      {t.profileLevelSub}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`rounded-xl px-2.5 py-1 font-mono-tabular text-xs font-black whitespace-nowrap ${
                        fishProfile.skillPoints > 0
                          ? 'bg-emerald-400 text-slate-950'
                          : 'border border-white/12 bg-white/[0.06] text-sky-200'
                      }`}
                    >
                      {t.profileSkillPointsTag(fishProfile.skillPoints)}
                    </span>
                    {totalSpentPoints > 0 && (
                      <button
                        type="button"
                        onClick={onResetFishSkills}
                        title={t.profileResetSkillsBtn}
                        className="inline-flex h-8 items-center gap-1 rounded-xl border border-rose-300/40 bg-rose-500/20 px-2.5 text-[11px] font-extrabold text-rose-100 hover:bg-rose-500/35 cursor-pointer whitespace-nowrap"
                      >
                        <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                        <span>{t.profileResetSkillsBtn}</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {FISH_SKILL_IDS.map((skillId) => {
                    const rank = fishProfile.skills[skillId];
                    const maxRank = FISH_SKILL_MAX_RANKS[skillId];
                    const isMaxed = rank >= maxRank;
                    const canUpgrade = fishProfile.skillPoints > 0 && !isMaxed;
                    const copy = t.profileSkills[skillId];
                    const IconComp =
                      skillId === 'rapid'
                        ? Zap
                        : skillId === 'multistream'
                        ? Sparkles
                        : skillId === 'shell'
                        ? Disc
                        : skillId === 'whirlpool'
                        ? Orbit
                        : ShieldPlus;

                    return (
                      <div
                        key={skillId}
                        className={`flex items-center justify-between gap-3 rounded-2xl border p-3 transition-colors ${
                          skillId === 'repair' ? 'sm:col-span-2' : ''
                        } ${
                          rank > 0
                            ? 'border-emerald-300/35 bg-emerald-400/[0.09]'
                            : 'border-white/12 bg-[#031628]/75'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-cyan-400/15 text-cyan-300">
                              <IconComp className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="font-display text-xs font-extrabold text-white truncate">
                                  {copy.title}
                                </span>
                                <span className="font-mono-tabular text-[11px] font-black text-emerald-300 shrink-0">
                                  {rank}/{maxRank}
                                </span>
                              </div>
                              <p className="mt-0.5 text-[11px] text-sky-200/80 leading-snug">
                                {rank > 0 ? copy.effect(rank) : copy.desc}
                              </p>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={!canUpgrade}
                          onClick={() => canUpgrade && onSpendSkillPoint(skillId)}
                          className={`inline-flex h-9 min-w-[54px] shrink-0 items-center justify-center gap-0.5 rounded-xl px-2.5 font-display text-xs font-extrabold transition-all whitespace-nowrap ${
                            isMaxed
                              ? 'border border-amber-300/45 bg-amber-400/20 text-amber-200 cursor-default'
                              : canUpgrade
                              ? 'bg-gradient-to-r from-emerald-300 to-cyan-300 text-slate-950 hover:brightness-105 active:scale-95 cursor-pointer'
                              : 'border border-white/10 bg-white/[0.05] text-sky-200/40 cursor-not-allowed'
                          }`}
                        >
                          {isMaxed ? (
                            'MAX'
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5 stroke-[3]" />1
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Permanent Boss Chest Upgrades (3% drop) */}
              <div className="rounded-2xl border border-amber-300/25 bg-amber-400/[0.06] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm font-extrabold text-amber-100">
                      {t.permanentUpgradesTitle}
                    </h3>
                    <p className="text-[11px] text-sky-200/80">
                      {t.permanentUpgradesSubtitle}
                    </p>
                  </div>
                  <span className="rounded-lg border border-emerald-300/40 bg-emerald-400/20 px-2 py-0.5 font-mono-tabular text-[10px] font-black text-emerald-200 shrink-0 whitespace-nowrap">
                    3% DROP
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {PERMANENT_UPGRADE_IDS.map((upId) => {
                    const rank = chestLoot.permanentUpgrades[upId];
                    const IconComp =
                      upId === 'damage'
                        ? Swords
                        : upId === 'fireRate'
                        ? Zap
                        : upId === 'fortressHp'
                        ? Shield
                        : upId === 'droneFish'
                        ? Fish
                        : Sparkles;
                    const isDrone = upId === 'droneFish';
                    const pct = Math.min(
                      100,
                      Math.round((rank / MAX_PERMANENT_UPGRADE_RANK) * 100)
                    );
                    return (
                      <div
                        key={upId}
                        className={`rounded-xl border px-3 py-2.5 ${
                          isDrone ? 'sm:col-span-2' : ''
                        } ${
                          rank > 0
                            ? 'border-emerald-300/35 bg-emerald-500/10'
                            : 'border-white/10 bg-[#031628]/70'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                          <span className="flex items-center gap-1.5 text-white truncate">
                            <IconComp className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                            <span className="truncate">
                              {t.permanentUpgrades[upId].title}
                            </span>
                          </span>
                          <span className="font-mono-tabular text-[11px] text-emerald-300 shrink-0">
                            {rank}/{MAX_PERMANENT_UPGRADE_RANK}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-sky-200/80 truncate">
                          {rank > 0
                            ? t.permanentUpgrades[upId].effect(rank)
                            : t.permanentUpgrades[upId].perRank}
                        </p>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-amber-300 to-emerald-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 3: GATUNKI RYB ================= */}
          {activeTab === 'species' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-extrabold text-white">
                    {t.fishSpeciesLabel}
                  </h3>
                  <p className="text-[11px] text-sky-200/75">
                    {isPl
                      ? `Odblokowano ${unlockedSpeciesCount} z ${ALL_FISH_SPECIES.length} gatunków obrońców rafy.`
                      : `Unlocked ${unlockedSpeciesCount} of ${ALL_FISH_SPECIES.length} reef guardian species.`}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ALL_FISH_SPECIES.map((spId) => {
                  const unlock = getSpeciesUnlockInfo(spId, progression);
                  const active = activeSpecies === spId;
                  return (
                    <button
                      key={spId}
                      type="button"
                      disabled={!unlock.unlocked}
                      onClick={() => unlock.unlocked && updateFish({ species: spId })}
                      className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition-all ${
                        active
                          ? 'border-amber-300/80 bg-gradient-to-r from-amber-400/20 to-cyan-400/15 shadow-[0_8px_24px_rgba(251,191,36,0.2)] cursor-pointer'
                          : unlock.unlocked
                          ? 'border-white/14 bg-white/[0.05] hover:border-cyan-300/45 hover:bg-white/[0.09] cursor-pointer'
                          : 'border-white/8 bg-white/[0.02] opacity-75 cursor-not-allowed'
                      }`}
                    >
                      <div
                        className={`flex h-12 w-16 shrink-0 items-center justify-center rounded-xl bg-[#021222]/80 ${
                          unlock.unlocked ? '' : 'grayscale opacity-60'
                        }`}
                      >
                        <MiniFishAvatar
                          appearance={{
                            ...options.fish,
                            species: spId,
                          }}
                          width={54}
                          height={36}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-display text-xs sm:text-sm font-extrabold text-white truncate">
                            {t.fishSpecies[spId].name}
                          </span>
                          {active ? (
                            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-300 text-slate-950">
                              <Check className="h-3 w-3 stroke-[3]" />
                            </span>
                          ) : !unlock.unlocked ? (
                            <Lock className="h-3.5 w-3.5 shrink-0 text-rose-300" />
                          ) : null}
                        </div>

                        {unlock.unlocked ? (
                          <p
                            className={`mt-0.5 text-[11px] font-bold truncate ${
                              active ? 'text-amber-200' : 'text-emerald-300'
                            }`}
                          >
                            {active
                              ? isPl
                                ? 'Aktywny gatunek'
                                : 'Equipped'
                              : isPl
                              ? 'Odblokowany — wybierz'
                              : 'Unlocked — select'}
                          </p>
                        ) : (
                          <>
                            <p className="mt-0.5 text-[11px] font-semibold text-rose-200/90 leading-snug truncate">
                              {t.fishSpecies[spId].unlockHint}
                            </p>
                            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-400"
                                style={{
                                  width: `${Math.round(unlock.progressRatio * 100)}%`,
                                }}
                              />
                            </div>
                          </>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================= TAB 4: WYGLĄD I GARDEROBA ================= */}
          {activeTab === 'style' && (
            <div className="space-y-4">
              {/* Compact Live Preview Strip */}
              <div className="flex items-center gap-3.5 rounded-2xl border border-cyan-300/25 bg-[#031628]/90 p-3">
                <div className="shrink-0 overflow-hidden rounded-xl border border-white/15">
                  <FishPreviewCanvas appearance={options.fish} />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                    {isPl ? 'Podgląd na żywo' : 'Live Preview'}
                  </p>
                  <p className="font-display text-sm font-extrabold text-white truncate">
                    {t.fishSpecies[activeSpecies].name}
                  </p>
                  <p className="text-xs text-sky-200/80 leading-snug">
                    {t.fishColors[options.fish.bodyColor]} · {t.fishPatterns[options.fish.pattern]} ·{' '}
                    {t.fishOutfits[options.fish.outfit]} · {t.fishHats[options.fish.hat]}
                  </p>
                </div>
              </div>

              {/* Scale Colors & Rare/Puzzle Skins */}
              <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-3.5 space-y-3">
                <p className="font-display text-xs font-extrabold uppercase tracking-wider text-sky-200">
                  {t.fishColorLabel}
                </p>

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                  {COLOR_IDS.map((colorId) => {
                    const pal = FISH_COLOR_PALETTES[colorId];
                    const active = options.fish.bodyColor === colorId;
                    return (
                      <button
                        key={colorId}
                        type="button"
                        onClick={() => updateFish({ bodyColor: colorId })}
                        className={`flex h-9 items-center justify-center gap-1.5 rounded-xl border px-2 text-[11px] font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                          active
                            ? 'border-amber-300 bg-amber-300/20 text-amber-100'
                            : 'border-white/12 bg-white/[0.04] text-sky-100 hover:bg-white/[0.1]'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full shrink-0 border border-white/50"
                          style={{ backgroundColor: pal.swatch }}
                        />
                        <span className="truncate">{t.fishColors[colorId]}</span>
                      </button>
                    );
                  })}
                </div>

                {/* 1% Rare Boss-Chest Scale Colors */}
                <div className="grid grid-cols-2 gap-2">
                  {CHEST_COLOR_ITEMS.map(({ id, cosmeticId }) => {
                    const unlocked = isChestCosmeticUnlocked(chestLoot, cosmeticId);
                    const active = options.fish.bodyColor === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => unlocked && updateFish({ bodyColor: id })}
                        title={
                          unlocked
                            ? t.chestCosmeticNames[cosmeticId].desc
                            : t.chestExclusiveLockHint
                        }
                        className={`flex h-10 items-center justify-between gap-2 rounded-xl border px-3 text-xs font-extrabold transition-all ${
                          active
                            ? 'border-amber-300 bg-amber-300/20 text-amber-100 cursor-pointer'
                            : unlocked
                            ? 'border-amber-300/35 bg-amber-400/10 text-amber-100 hover:bg-amber-400/20 cursor-pointer'
                            : 'border-white/10 bg-white/[0.03] text-sky-200/45 cursor-not-allowed'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            className="h-4 w-4 rounded-full shrink-0 border border-white/50"
                            style={{
                              background:
                                id === 'prism'
                                  ? 'linear-gradient(135deg, #a855f7, #ec4899, #facc15, #38bdf8)'
                                  : 'linear-gradient(135deg, #fef08a, #f59e0b, #92400e)',
                            }}
                          />
                          <span className="truncate">{t.fishColors[id]}</span>
                        </span>
                        {unlocked ? (
                          <Crown className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                        ) : (
                          <span className="inline-flex items-center gap-1 font-mono-tabular text-[10px] font-black text-rose-300 shrink-0">
                            <Lock className="h-3 w-3" />
                            1%
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Secret Puzzle Skins (10×10 Dory & 5×5 Nemo) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (puzzleProgress.skinUnlocked) {
                        updateFish({ bodyColor: 'dory' });
                      } else {
                        soundEngine.playUiClick();
                        onOpenPuzzle('dory10x10');
                      }
                    }}
                    className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 text-left text-xs transition-all cursor-pointer ${
                      options.fish.bodyColor === 'dory'
                        ? 'border-sky-300 bg-sky-400/22 text-white'
                        : puzzleProgress.skinUnlocked
                        ? 'border-sky-300/35 bg-sky-400/10 text-sky-100 hover:bg-sky-400/18'
                        : 'border-white/10 bg-white/[0.03] text-sky-200/80 hover:bg-white/[0.07]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-4 w-4 rounded-full shrink-0 border border-white/50"
                        style={{
                          background:
                            'linear-gradient(135deg, #2563eb 55%, #0f172a 55%, #0f172a 72%, #facc15 72%)',
                        }}
                      />
                      <div className="min-w-0">
                        <p className="font-display font-extrabold truncate flex items-center gap-1">
                          {t.fishColors.dory}
                          {puzzleProgress.skinUnlocked ? (
                            <Sparkles className="h-3 w-3 text-amber-300 shrink-0" />
                          ) : (
                            <Lock className="h-3 w-3 text-sky-300/60 shrink-0" />
                          )}
                        </p>
                        <p className="text-[10px] text-sky-200/75 truncate">
                          {puzzleProgress.skinUnlocked
                            ? t.specialSkinUnlocked
                            : t.specialSkinLocked(puzzleProgress.unlockedPieces.length)}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-300/20 px-2 py-0.5 font-mono-tabular text-[10px] font-black text-amber-200 shrink-0 whitespace-nowrap">
                      <Puzzle className="h-3 w-3" />
                      {puzzleProgress.unlockedPieces.length}/100
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (puzzle5x5Progress.skinUnlocked) {
                        updateFish({ bodyColor: 'clownfish' });
                      } else {
                        soundEngine.playUiClick();
                        onOpenPuzzle('doryFriends5x5');
                      }
                    }}
                    className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 text-left text-xs transition-all cursor-pointer ${
                      options.fish.bodyColor === 'clownfish'
                        ? 'border-orange-300 bg-orange-400/22 text-white'
                        : puzzle5x5Progress.skinUnlocked
                        ? 'border-orange-300/35 bg-orange-400/10 text-orange-100 hover:bg-orange-400/18'
                        : 'border-white/10 bg-white/[0.03] text-sky-200/80 hover:bg-white/[0.07]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-4 w-4 rounded-full shrink-0 border border-white/50"
                        style={{
                          background:
                            'linear-gradient(135deg, #f97316 42%, #0f172a 42%, #ffffff 52%, #ffffff 68%, #0f172a 68%, #ea580c 78%)',
                        }}
                      />
                      <div className="min-w-0">
                        <p className="font-display font-extrabold truncate flex items-center gap-1">
                          {t.fishColors.clownfish}
                          {puzzle5x5Progress.skinUnlocked ? (
                            <Sparkles className="h-3 w-3 text-amber-300 shrink-0" />
                          ) : (
                            <Lock className="h-3 w-3 text-sky-300/60 shrink-0" />
                          )}
                        </p>
                        <p className="text-[10px] text-sky-200/75 truncate">
                          {puzzle5x5Progress.skinUnlocked
                            ? t.specialSkin5x5Unlocked
                            : t.specialSkin5x5Locked(
                                puzzle5x5Progress.unlockedPieces.length
                              )}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-orange-300/20 px-2 py-0.5 font-mono-tabular text-[10px] font-black text-orange-200 shrink-0 whitespace-nowrap">
                      <Puzzle className="h-3 w-3" />
                      {puzzle5x5Progress.unlockedPieces.length}/{PUZZLE_5X5_TOTAL_PIECES}
                    </span>
                  </button>
                </div>
              </div>

              {/* Pattern, Outfit & Hat */}
              <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-3.5 space-y-3.5">
                <div>
                  <p className="font-display text-xs font-extrabold uppercase tracking-wider text-sky-200">
                    {t.fishPatternLabel}
                  </p>
                  <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {PATTERN_IDS.map((patId) => {
                      const active = options.fish.pattern === patId;
                      return (
                        <button
                          key={patId}
                          type="button"
                          onClick={() => updateFish({ pattern: patId })}
                          className={`h-9 rounded-xl border text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                            active
                              ? 'border-cyan-300 bg-cyan-300 text-slate-950'
                              : 'border-white/12 bg-white/[0.04] text-sky-100 hover:bg-white/[0.1]'
                          }`}
                        >
                          {t.fishPatterns[patId]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="font-display text-xs font-extrabold uppercase tracking-wider text-sky-200">
                    {t.fishOutfitLabel}
                  </p>
                  <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {OUTFIT_IDS.map((outfitId) => {
                      const isChestExclusive = outfitId === 'royal_robe';
                      const isHoliday = isHolidayOutfitId(outfitId);
                      const unlocked = isChestExclusive
                        ? isChestCosmeticUnlocked(chestLoot, 'outfit_royal_robe')
                        : isHoliday
                        ? isHolidayOutfitUnlocked(shop, outfitId)
                        : true;
                      const active = options.fish.outfit === outfitId;
                      const lockHint =
                        isChestExclusive && !unlocked
                          ? t.chestExclusiveLockHint
                          : isHoliday && !unlocked
                          ? isPl
                            ? 'Kup w Sklepie Świątecznym (Śnieżynki z Lodowej Jazdy)'
                            : 'Buy in Holiday Shop (Snowflakes from Ice Ride)'
                          : undefined;
                      return (
                        <button
                          key={outfitId}
                          type="button"
                          disabled={!unlocked}
                          onClick={() => unlocked && updateFish({ outfit: outfitId })}
                          title={lockHint}
                          className={`flex h-9 items-center justify-center gap-1.5 rounded-xl border px-2.5 text-xs font-extrabold transition-all whitespace-nowrap ${
                            active
                              ? 'border-amber-300 bg-amber-300 text-slate-950 cursor-pointer'
                              : unlocked
                              ? isHoliday
                                ? 'border-sky-300/25 bg-sky-400/10 text-sky-100 hover:bg-sky-400/18 cursor-pointer'
                                : 'border-white/12 bg-white/[0.04] text-sky-100 hover:bg-white/[0.1] cursor-pointer'
                              : 'border-white/8 bg-white/[0.02] text-sky-200/40 cursor-not-allowed'
                          }`}
                        >
                          <span className="truncate">{t.fishOutfits[outfitId]}</span>
                          {isChestExclusive &&
                            (unlocked ? (
                              <Crown className="h-3 w-3 shrink-0 text-amber-500" />
                            ) : (
                              <Lock className="h-3 w-3 shrink-0" />
                            ))}
                          {isHoliday &&
                            (unlocked ? (
                              <Snowflake className="h-3 w-3 shrink-0 text-sky-300" />
                            ) : (
                              <Lock className="h-3 w-3 shrink-0" />
                            ))}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="font-display text-xs font-extrabold uppercase tracking-wider text-sky-200">
                    {t.fishHatLabel}
                  </p>
                  <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {HAT_IDS.map((hatId) => {
                      const isChestExclusive = hatId === 'trident_crown';
                      const isHoliday = isHolidayHatId(hatId);
                      const unlocked = isChestExclusive
                        ? isChestCosmeticUnlocked(chestLoot, 'hat_trident_crown')
                        : isHoliday
                        ? isHolidayHatUnlocked(shop, hatId)
                        : true;
                      const active = options.fish.hat === hatId;
                      const lockHint =
                        isChestExclusive && !unlocked
                          ? t.chestExclusiveLockHint
                          : isHoliday && !unlocked
                          ? isPl
                            ? 'Kup w Sklepie Świątecznym (Śnieżynki z Lodowej Jazdy)'
                            : 'Buy in Holiday Shop (Snowflakes from Ice Ride)'
                          : undefined;
                      return (
                        <button
                          key={hatId}
                          type="button"
                          disabled={!unlocked}
                          onClick={() => unlocked && updateFish({ hat: hatId })}
                          title={lockHint}
                          className={`flex h-9 items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-extrabold transition-all whitespace-nowrap ${
                            active
                              ? 'border-emerald-300 bg-emerald-300 text-slate-950 cursor-pointer'
                              : unlocked
                              ? isHoliday
                                ? 'border-sky-300/25 bg-sky-400/10 text-sky-100 hover:bg-sky-400/18 cursor-pointer'
                                : 'border-white/12 bg-white/[0.04] text-sky-100 hover:bg-white/[0.1] cursor-pointer'
                              : 'border-white/8 bg-white/[0.02] text-sky-200/40 cursor-not-allowed'
                          }`}
                        >
                          <span className="truncate">{t.fishHats[hatId]}</span>
                          {isChestExclusive &&
                            (unlocked ? (
                              <Crown className="h-3 w-3 shrink-0 text-amber-500" />
                            ) : (
                              <Lock className="h-3 w-3 shrink-0" />
                            ))}
                          {isHoliday &&
                            (unlocked ? (
                              <Snowflake className="h-3 w-3 shrink-0 text-sky-300" />
                            ) : (
                              <Lock className="h-3 w-3 shrink-0" />
                            ))}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 5: USTAWIENIA AUDIO I GRY ================= */}
          {activeTab === 'audio' && (
            <div className="space-y-4">
              {/* Audio Mixer */}
              <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-4 space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <label htmlFor="sfx-slider" className="font-display font-extrabold text-white">
                      {t.sfxVolume}
                    </label>
                    <span className="font-mono-tabular font-black text-amber-300">
                      {Math.round(options.sfxVolume * 100)}%
                    </span>
                  </div>
                  <input
                    id="sfx-slider"
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(options.sfxVolume * 100)}
                    onChange={(e) =>
                      update({ sfxVolume: Number(e.target.value) / 100, muted: false })
                    }
                    className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-amber-400"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <label
                      htmlFor="ambience-slider"
                      className="font-display font-extrabold text-white"
                    >
                      {t.ambienceVolume}
                    </label>
                    <span className="font-mono-tabular font-black text-cyan-300">
                      {Math.round(options.ambienceVolume * 100)}%
                    </span>
                  </div>
                  <input
                    id="ambience-slider"
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(options.ambienceVolume * 100)}
                    onChange={(e) =>
                      update({
                        ambienceVolume: Number(e.target.value) / 100,
                        muted: false,
                      })
                    }
                    className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-cyan-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => update({ muted: !options.muted })}
                    className={`h-10 rounded-xl border px-3 text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                      options.muted
                        ? 'border-rose-300/60 bg-rose-500/30 text-rose-100'
                        : 'border-white/12 bg-white/[0.06] text-sky-100 hover:bg-white/[0.12]'
                    }`}
                  >
                    {t.muteAll}: {options.muted ? t.on : t.off}
                  </button>

                  <button
                    type="button"
                    onClick={handleTestSound}
                    className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-cyan-300 px-3 text-xs font-extrabold text-slate-950 hover:brightness-105 cursor-pointer whitespace-nowrap"
                  >
                    <Volume2 className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{t.testSound}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleTestMultikill}
                    className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-amber-300 px-3 text-xs font-extrabold text-slate-950 hover:brightness-105 cursor-pointer whitespace-nowrap"
                  >
                    <Flame className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{t.testMultikill}</span>
                  </button>
                </div>
              </div>

              {/* Graphics, Controls & Language */}
              <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-4 space-y-3.5">
                <div>
                  <p className="font-display text-xs font-extrabold uppercase tracking-wider text-sky-200">
                    {t.particleDensity}
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {particleChoices.map((choice) => {
                      const active = options.particleQuality === choice.id;
                      return (
                        <button
                          key={choice.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playUiClick();
                            update({ particleQuality: choice.id });
                          }}
                          className={`h-10 rounded-xl border text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                            active
                              ? 'border-cyan-300 bg-cyan-300 text-slate-950'
                              : 'border-white/12 bg-white/[0.04] text-sky-100 hover:bg-white/[0.1]'
                          }`}
                        >
                          {choice.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      update({ screenShake: !options.screenShake });
                    }}
                    className={`h-10 rounded-xl border px-3 text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                      options.screenShake
                        ? 'border-emerald-300/60 bg-emerald-400/22 text-emerald-100'
                        : 'border-white/12 bg-white/[0.04] text-sky-200/75'
                    }`}
                  >
                    {t.screenShake}: {options.screenShake ? t.on : t.off}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      update({ autoFire: !options.autoFire });
                    }}
                    className={`h-10 rounded-xl border px-3 text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                      options.autoFire
                        ? 'border-emerald-300/60 bg-emerald-400/22 text-emerald-100'
                        : 'border-white/12 bg-white/[0.04] text-sky-200/75'
                    }`}
                  >
                    {t.autoFire}: {options.autoFire ? t.on : t.off}
                  </button>
                </div>

                <div>
                  <p className="font-display text-xs font-extrabold uppercase tracking-wider text-sky-200">
                    {t.languageLabel}
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {langChoices.map((choice) => {
                      const active = options.language === choice.id;
                      return (
                        <button
                          key={choice.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playUiClick();
                            update({ language: choice.id });
                          }}
                          className={`h-10 rounded-xl border text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                            active
                              ? 'border-amber-300 bg-amber-300 text-slate-950'
                              : 'border-white/12 bg-white/[0.04] text-sky-100 hover:bg-white/[0.1]'
                          }`}
                        >
                          {choice.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Google Account Sign-In / Sign-Out */}
              {(onSignInGoogle || onSignOutGoogle) && (
                <div className="rounded-2xl border border-cyan-300/20 bg-white/[0.04] p-3.5 space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-display text-xs sm:text-sm font-extrabold text-white">
                        {isPl ? 'Konto Google' : 'Google Account'}
                      </p>
                      <p className="mt-0.5 text-[11px] text-sky-200/80 truncate">
                        {authUser
                          ? `${authUser.displayName || (isPl ? 'Zalogowano' : 'Signed in')}${
                              authUser.email ? ` · ${authUser.email}` : ''
                            }`
                          : isPl
                          ? 'Zaloguj się, aby synchronizować ranking i mapę baz.'
                          : 'Sign in to sync leaderboard records and your world base.'}
                      </p>
                    </div>

                    {authUser ? (
                      onSignOutGoogle && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playUiClick();
                            onSignOutGoogle();
                          }}
                          className="inline-flex h-10 w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.08] px-4 font-display text-xs font-extrabold text-sky-100 hover:bg-white/[0.15] cursor-pointer shrink-0 whitespace-nowrap"
                        >
                          <LogOut className="h-3.5 w-3.5 shrink-0" />
                          {isPl ? 'Wyloguj' : 'Sign out'}
                        </button>
                      )
                    ) : (
                      onSignInGoogle && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playUiClick();
                            onSignInGoogle();
                          }}
                          className="inline-flex h-10 w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-300 to-cyan-300 px-4 font-display text-xs font-extrabold text-slate-950 hover:brightness-105 cursor-pointer shrink-0 whitespace-nowrap"
                        >
                          <LogIn className="h-3.5 w-3.5 shrink-0" />
                          {isPl ? 'Zaloguj przez Google' : 'Sign in with Google'}
                        </button>
                      )
                    )}
                  </div>

                  {isTester && onOpenTestPanel && (
                    <div className="pt-2 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <p className="text-[11px] text-sky-200/75">
                        {isPl
                          ? 'Szybkie ustawianie poziomów, zasobów i cen.'
                          : 'Quickly adjust levels, resources, and prices.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playUiClick();
                          onOpenTestPanel();
                        }}
                        className="inline-flex h-9 w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl border border-cyan-300/35 bg-cyan-400/15 px-3.5 font-display text-xs font-extrabold text-cyan-100 hover:bg-cyan-400/25 cursor-pointer shrink-0 whitespace-nowrap"
                      >
                        <Wrench className="h-3.5 w-3.5 shrink-0" />
                        {isPl ? 'Narzędzia testowe' : 'Test tools'}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Replay Intro & Tutorial */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-amber-300/25 bg-amber-400/[0.07] p-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-11 w-14 shrink-0 items-center justify-center rounded-xl bg-[#021222]/80">
                    <MiniFishAvatar
                      appearance={{
                        species: 'dolphin',
                        bodyColor: 'aqua',
                        pattern: 'stripes',
                        outfit: 'cape',
                        hat: 'shades',
                      }}
                      width={50}
                      height={34}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-xs sm:text-sm font-extrabold text-amber-100 leading-tight">
                      {t.replayTutorialLabel}
                    </p>
                    <p className="mt-0.5 text-[11px] text-sky-200/80 leading-snug">
                      {t.replayTutorialHint}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playDolphinCheer();
                    onReplayIntroTutorial();
                  }}
                  className="inline-flex h-10 w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-300 to-cyan-300 px-4 font-display text-xs font-extrabold text-slate-950 hover:brightness-105 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <Play className="h-3.5 w-3.5 fill-slate-950 shrink-0" />
                  {t.replayTutorialBtn}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 4. SLEEK STICKY FOOTER */}
        <footer className="relative z-10 border-t border-white/10 bg-[#031424]/85 px-4 py-3 sm:px-5 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onClose();
            }}
            className="h-11 w-full rounded-2xl bg-gradient-to-r from-cyan-300 via-emerald-300 to-amber-200 font-display text-sm font-extrabold uppercase tracking-wide text-slate-950 shadow-[0_8px_24px_rgba(52,211,153,0.3)] hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap"
          >
            {t.done}
          </button>
        </footer>
      </div>
    </div>
  );
}
