import { CSSProperties, ReactNode, useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  CalendarDays,
  Check,
  Compass,
  Crown,
  Flame,
  Gift,
  Globe2,
  Hammer,
  HelpCircle,
  Layers,
  Lock,
  Map,
  Play,
  Puzzle,
  Settings,
  Shield,
  ShoppingBag,
  Snowflake,
  Sparkles,
  Swords,
  Trophy,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { ACHIEVEMENTS_TOTAL } from '../game/achievements';
import {
  BaseState,
  computeBaseSummary,
  getStageBaseRequirement,
} from '../game/base';
import { FishProfileState } from '../game/fishProfile';
import { getTranslations } from '../game/i18n';
import {
  StageProgressionState,
  isStageCleared,
  isStageUnlocked,
} from '../game/progression';
import {
  PUZZLE_5X5_TOTAL_PIECES,
  PUZZLE_TOTAL_PIECES,
  PuzzleAlbumId,
} from '../game/puzzle';
import { ShopState } from '../game/shop';
import { soundEngine } from '../game/sound';
import {
  ALL_STAGES,
  GameOptions,
  StageNumber,
  getStageDisplayLabel,
  isChapter2Stage,
} from '../game/types';
import { BaseHubTab } from './BaseHubModal';
import { FishPreviewCanvas } from './FishPreviewCanvas';
import { GoldCoinIcon, PearlIcon, ShellIcon, SilverCoinIcon } from './ShopModal';

interface StartMenuProps {
  options: GameOptions;
  fishProfile: FishProfileState;
  progression: StageProgressionState;
  shop: ShopState;
  base: BaseState;
  bestScore: number;
  puzzleCount: number;
  puzzle5x5Count: number;
  puzzleSpongeCount: number;
  dailyClaimableCount: number;
  achievementCount: number;
  hasUnseenAchievement: boolean;
  cardsOwnedCount: number;
  cardsTotalCount: number;
  hasUnseenCard: boolean;
  isTester?: boolean;
  onPlayStage: (stage: StageNumber) => void;
  onPlayFreeRoam: () => void;
  onPlayEndlessWaves: () => void;
  onPlayWinterEvent: () => void;
  onOpenHolidayShop: () => void;
  onOpenDaily: () => void;
  onOpenBase: (tab?: BaseHubTab) => void;
  onOpenTutorial: () => void;
  onOpenShop: () => void;
  onOpenPuzzle: (album?: PuzzleAlbumId) => void;
  onOpenAchievements: () => void;
  onOpenCards: () => void;
  onOpenTestPanel?: () => void;
  onOpenCustomize: () => void;
  onOpenRanking: () => void;
  onOpenOptions: () => void;
  onOpenWorldMap: () => void;
}

const MENU_ART = {
  panorama: '/src/assets/images/menu_panorama_2026_1796206386278.jpg',
  storyBg: '/src/assets/images/menu_story_map_bg_1796206386535.jpg',
  cover: '/src/assets/images/pixar_cover_hero_1796124238570.jpg',
  stage1: '/src/assets/images/pixar_stage1_fortress_1796124239693.jpg',
  stage2: '/src/assets/images/pixar_stage2_shipwreck_1796124243291.jpg',
  stage3: '/src/assets/images/pixar_stage3_volcano_1796124241931.jpg',
  stage4: '/src/assets/images/pixar_stage4_kelp_1796124242011.jpg',
  stageCh2: '/src/assets/images/stage_ch2_dolphins_1796385195425.jpg',
};

type PearlVariant =
  | 'pearl-gold'
  | 'pearl-amber'
  | 'pearl-emerald'
  | 'pearl-turquoise'
  | 'pearl-coral'
  | 'pearl-frost'
  | 'pearl-ruby'
  | 'pearl-champagne'
  | 'pearl-sapphire'
  | 'pearl-amethyst'
  | 'pearl-citrine'
  | 'pearl-moon';

type PearlSize = 'sm' | 'dock' | 'md' | 'lg' | 'xl';

interface PearlButtonProps {
  variant: PearlVariant;
  size: PearlSize;
  icon: ReactNode;
  label: string;
  sublabel?: string;
  title?: string;
  onClick: () => void;
  highlight?: boolean;
  floatClass?: string;
  className?: string;
  iconTone?: 'dark' | 'light';
}

const PEARL_SIZE_CLASSES: Record<PearlSize, string> = {
  sm: 'h-10 w-10 sm:h-11 sm:w-11 xl:h-12 xl:w-12',
  dock: 'h-11 w-11 sm:h-14 sm:w-14 lg:h-[62px] lg:w-[62px]',
  md: 'h-12 w-12 sm:h-[60px] sm:w-[60px] xl:h-[68px] xl:w-[68px]',
  lg: 'h-[62px] w-[62px] sm:h-[72px] sm:w-[72px] xl:h-[82px] xl:w-[82px]',
  xl: 'h-[82px] w-[82px] sm:h-[96px] sm:w-[96px] xl:h-[112px] xl:w-[112px]',
};

function PearlButton({
  variant,
  size,
  icon,
  label,
  sublabel,
  title,
  onClick,
  highlight = false,
  floatClass = '',
  className = '',
  iconTone = 'dark',
}: PearlButtonProps) {
  return (
    <button
      type="button"
      title={title ?? label}
      aria-label={sublabel ? `${label} — ${sublabel}` : label}
      onClick={() => {
        soundEngine.playUiClick();
        onClick();
      }}
      className={`group relative flex flex-col items-center gap-1.5 focus-visible:outline-none cursor-pointer select-none ${floatClass} ${className}`}
    >
      <span className="relative flex items-center justify-center">
        {highlight && (
          <span
            aria-hidden="true"
            className="animate-pearl-halo pointer-events-none absolute -inset-2.5 rounded-full border border-amber-200/75 bg-amber-300/15 shadow-[0_0_26px_rgba(253,224,71,0.5)]"
          />
        )}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 rounded-full border border-white/0 transition-all duration-200 group-hover:scale-110 group-hover:border-white/55 group-focus-visible:ring-2 group-focus-visible:ring-amber-200"
        />
        <span
          className={`pearl-orb ${variant} ${PEARL_SIZE_CLASSES[size]} flex items-center justify-center group-focus-visible:ring-2 group-focus-visible:ring-amber-200 group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-[#042442]`}
        >
          <span
            className={`relative z-10 flex items-center justify-center transition-transform duration-200 group-hover:scale-110 ${
              iconTone === 'dark'
                ? 'text-slate-950 drop-shadow-[0_1px_1px_rgba(255,255,255,0.65)]'
                : 'text-white drop-shadow-[0_2px_6px_rgba(2,16,36,0.75)]'
            }`}
          >
            {icon}
          </span>
        </span>
      </span>

      <span className="flex flex-col items-center text-center leading-tight">
        <span
          className={`pearl-label-shadow font-display font-bold tracking-tight whitespace-nowrap transition-colors duration-150 ${
            size === 'xl'
              ? 'text-sm sm:text-base lg:text-[17px] text-[#fef3c7] group-hover:text-white'
              : size === 'sm'
              ? 'text-[10px] sm:text-[11px] text-sky-100/90 group-hover:text-white'
              : size === 'dock'
              ? 'text-[10px] sm:text-xs lg:text-[13px] text-white group-hover:text-[#fef08a]'
              : 'text-[11px] sm:text-[13px] lg:text-sm text-white group-hover:text-[#fef08a]'
          }`}
        >
          {label}
        </span>
        {sublabel && (
          <span className="pearl-label-shadow mt-0.5 font-mono-tabular text-[9px] sm:text-[11px] font-semibold text-sky-100/90 whitespace-nowrap">
            {sublabel}
          </span>
        )}
      </span>
    </button>
  );
}

const AMBIENT_BUBBLES: {
  left: string;
  size: number;
  dur: string;
  delay: string;
}[] = [
  { left: '7%', size: 8, dur: '13s', delay: '-2s' },
  { left: '16%', size: 5, dur: '17s', delay: '-7s' },
  { left: '28%', size: 10, dur: '15s', delay: '-4s' },
  { left: '41%', size: 6, dur: '19s', delay: '-11s' },
  { left: '56%', size: 7, dur: '14s', delay: '-6s' },
  { left: '68%', size: 9, dur: '16s', delay: '-9s' },
  { left: '81%', size: 5, dur: '18s', delay: '-3s' },
  { left: '91%', size: 8, dur: '12s', delay: '-8s' },
];

/**
 * 2026 Underwater Mother-of-Pearl Main Menu.
 * Full-bleed panoramic reef sanctuary where every navigation action
 * is sculpted as a luminous natural pearl orb arranged across the ocean depths.
 */
export function StartMenu({
  options,
  fishProfile,
  progression,
  shop,
  base,
  bestScore,
  puzzleCount,
  puzzle5x5Count,
  puzzleSpongeCount,
  dailyClaimableCount,
  achievementCount,
  hasUnseenAchievement,
  cardsOwnedCount,
  cardsTotalCount,
  hasUnseenCard,
  isTester = false,
  onPlayStage,
  onPlayFreeRoam,
  onPlayEndlessWaves,
  onPlayWinterEvent,
  onOpenHolidayShop,
  onOpenDaily,
  onOpenBase,
  onOpenTutorial,
  onOpenShop,
  onOpenPuzzle,
  onOpenAchievements,
  onOpenCards,
  onOpenTestPanel,
  onOpenCustomize,
  onOpenRanking,
  onOpenOptions,
  onOpenWorldMap,
}: StartMenuProps) {
  const t = getTranslations(options.language);
  const isPl = options.language === 'pl';
  const [storyOpen, setStoryOpen] = useState(false);
  const [campaign, setCampaign] = useState<'classic' | 'dory' | 'chase' | 'chapter2'>(() => {
    if (progression.maxUnlockedStage >= 12) return 'chapter2';
    if (progression.maxUnlockedStage >= 7) return 'chase';
    if (progression.maxUnlockedStage >= 4) return 'dory';
    return 'classic';
  });
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const baseSummary = computeBaseSummary(base);

  const markFailed = (key: string) => {
    setFailedImages((prev) => ({ ...prev, [key]: true }));
  };

  useEffect(() => {
    if (!storyOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setStoryOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [storyOpen]);

  const activeAlbum: PuzzleAlbumId =
    campaign === 'chapter2'
      ? 'sponge10x10'
      : campaign === 'classic'
      ? 'dory10x10'
      : 'doryFriends5x5';

  const stageCards: {
    stage: StageNumber;
    imgKey: keyof typeof MENU_ART;
    imgClass?: string;
    title: string;
    sub: string;
    accentText: string;
    fallbackBg: string;
    isChase?: boolean;
    isHybridFinal?: boolean;
    isChapter2?: boolean;
  }[] =
    campaign === 'classic'
      ? [
          {
            stage: 1,
            imgKey: 'stage1',
            title: t.stages[1].shortTitle,
            sub: t.stage1Sub,
            accentText: 'text-emerald-200',
            fallbackBg: 'from-sky-500 to-cyan-700',
          },
          {
            stage: 2,
            imgKey: 'stage2',
            title: t.stages[2].shortTitle,
            sub: t.stage2Sub,
            accentText: 'text-teal-200',
            fallbackBg: 'from-teal-600 to-sky-900',
          },
          {
            stage: 3,
            imgKey: 'stage3',
            title: t.stages[3].shortTitle,
            sub: t.stage3Sub,
            accentText: 'text-amber-200',
            fallbackBg: 'from-orange-700 to-slate-900',
          },
        ]
      : campaign === 'dory'
      ? [
          {
            stage: 4,
            imgKey: 'stage4',
            title: t.stages[4].shortTitle,
            sub: t.stage4Sub,
            accentText: 'text-emerald-200',
            fallbackBg: 'from-emerald-600 to-sky-900',
          },
          {
            stage: 5,
            imgKey: 'stage1',
            imgClass: 'object-top saturate-125 hue-rotate-[-12deg] brightness-105',
            title: t.stages[5].shortTitle,
            sub: t.stage5Sub,
            accentText: 'text-amber-200',
            fallbackBg: 'from-sky-600 to-blue-900',
          },
          {
            stage: 6,
            imgKey: 'stage2',
            imgClass: 'object-right saturate-125 hue-rotate-[22deg] brightness-110',
            title: t.stages[6].shortTitle,
            sub: t.stage6Sub,
            accentText: 'text-cyan-200',
            fallbackBg: 'from-cyan-600 to-blue-950',
          },
        ]
      : campaign === 'chase'
      ? [
          {
            stage: 7,
            imgKey: 'stage4',
            imgClass: 'object-top saturate-150 hue-rotate-[32deg] brightness-110',
            title: t.stages[7].shortTitle,
            sub: t.stage7Sub,
            accentText: 'text-cyan-200',
            fallbackBg: 'from-sky-500 to-blue-900',
            isChase: true,
          },
          {
            stage: 8,
            imgKey: 'stage2',
            imgClass: 'object-left contrast-110 saturate-125',
            title: t.stages[8].shortTitle,
            sub: t.stage8Sub,
            accentText: 'text-orange-200',
            fallbackBg: 'from-teal-700 to-slate-900',
            isChase: true,
          },
          {
            stage: 9,
            imgKey: 'stage3',
            imgClass: 'object-bottom saturate-140 brightness-110',
            title: t.stages[9].shortTitle,
            sub: t.stage9Sub,
            accentText: 'text-rose-200',
            fallbackBg: 'from-rose-700 to-slate-900',
            isChase: true,
          },
          {
            stage: 10,
            imgKey: 'cover',
            imgClass: 'object-right saturate-125 contrast-110',
            title: t.stages[10].shortTitle,
            sub: t.stage10Sub,
            accentText: 'text-amber-200',
            fallbackBg: 'from-indigo-900 via-fuchsia-900 to-slate-950',
            isHybridFinal: true,
          },
        ]
      : [
          {
            stage: 12,
            imgKey: 'stageCh2',
            imgClass: 'object-left saturate-125',
            title: t.stages[12].shortTitle,
            sub: t.stage12Sub,
            accentText: 'text-cyan-200',
            fallbackBg: 'from-sky-700 via-cyan-800 to-slate-950',
            isChapter2: true,
          },
          {
            stage: 13,
            imgKey: 'stageCh2',
            imgClass: 'object-center saturate-140 hue-rotate-[-12deg]',
            title: t.stages[13].shortTitle,
            sub: t.stage13Sub,
            accentText: 'text-amber-200',
            fallbackBg: 'from-blue-800 via-indigo-900 to-slate-950',
            isChapter2: true,
          },
          {
            stage: 14,
            imgKey: 'stageCh2',
            imgClass: 'object-right contrast-115 saturate-150',
            title: t.stages[14].shortTitle,
            sub: t.stage14Sub,
            accentText: 'text-rose-200',
            fallbackBg: 'from-indigo-900 via-rose-900 to-slate-950',
            isChapter2: true,
          },
        ];

  const primaryPlayStage: StageNumber = progression.maxUnlockedStage;
  const primaryStageLabel = getStageDisplayLabel(primaryPlayStage);
  const primaryPlayLabel = isPl
    ? isChapter2Stage(primaryPlayStage)
      ? `Rozdz. 2 · ${primaryStageLabel}`
      : primaryPlayStage === 10
      ? 'Finał 10'
      : primaryPlayStage >= 7
      ? `Pościg ${primaryPlayStage}`
      : `Graj · Etap ${primaryPlayStage}`
    : isChapter2Stage(primaryPlayStage)
    ? `Ch. 2 · ${primaryStageLabel}`
    : primaryPlayStage === 10
    ? 'Finale 10'
    : primaryPlayStage >= 7
    ? `Chase ${primaryPlayStage}`
    : `Play · Stage ${primaryPlayStage}`;

  const doryCampaignUnlocked = isStageUnlocked(progression, 4);
  const chaseCampaignUnlocked = isStageUnlocked(progression, 7);
  const ch2CampaignUnlocked = isStageUnlocked(progression, 12);
  const unlockedStagesTotal = ALL_STAGES.filter((s) =>
    isStageUnlocked(progression, s)
  ).length;
  const totalPuzzlesCollected = puzzleCount + puzzle5x5Count + puzzleSpongeCount;
  const totalPuzzlesPossible =
    PUZZLE_TOTAL_PIECES + PUZZLE_5X5_TOTAL_PIECES + PUZZLE_TOTAL_PIECES;

  const handleLaunchStage = (stage: StageNumber) => {
    const req = getStageBaseRequirement(stage, base);
    if (!req.isMet) {
      setStoryOpen(false);
      onOpenBase('build');
      return;
    }
    setStoryOpen(false);
    onPlayStage(stage);
  };

  return (
    <div className="absolute inset-0 z-30 overflow-y-auto bg-[#042442] safe-bottom">
      {/* FULL-BLEED 2026 PANORAMIC UNDERWATER REEF BACKDROP */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {!failedImages.panorama ? (
          <img
            src={MENU_ART.panorama}
            alt={t.title}
            referrerPolicy="no-referrer"
            onError={() => markFailed('panorama')}
            className="h-full w-full object-cover object-center scale-[1.01]"
          />
        ) : (
          <div className="h-full w-full comic-joy-bg" />
        )}

        {/* Measured top & bottom ocean depth scrims for WCAG AA legibility without obscuring god-rays */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#02162b]/72 via-[#042644]/18 to-[#021326]/82" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,transparent_24%,rgba(2,18,38,0.48)_100%)]" />

        {/* Subtle ambient rising underwater bubbles */}
        {AMBIENT_BUBBLES.map((b, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            style={
              {
                left: b.left,
                bottom: '-24px',
                width: `${b.size}px`,
                height: `${b.size}px`,
                '--bubble-dur': b.dur,
                '--bubble-delay': b.delay,
              } as CSSProperties
            }
            className="animate-ocean-bubble absolute rounded-full border border-white/50 bg-white/15 backdrop-blur-[1px]"
          />
        ))}
      </div>

      {/* MAIN 2026 HUB LAYER — Mirrors SLG Pearl Hub Composition */}
      <div className="relative z-10 mx-auto flex min-h-full h-full w-full max-w-[1440px] flex-col justify-between px-3 pt-2.5 pb-2.5 sm:px-5 sm:pt-3.5 sm:pb-3.5 lg:px-8 lg:pt-4 lg:pb-4">
        {/* TOP HUB BAR: Hero Crystal Pearl + Power/Stats (Left) · Resources + Utility Moon Pearls (Right) */}
        <header className="flex items-start justify-between gap-2 sm:gap-4">
          {/* Top-Left: Hero Fish Crystal Pearl + Name, Power & Stage Summary */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onOpenCustomize();
              }}
              aria-label={
                isPl
                  ? `Profil rybki: ${options.playerName || 'Strażnik'}, poziom ${fishProfile.level}`
                  : `Fish profile: ${options.playerName || 'Guardian'}, level ${fishProfile.level}`
              }
              className="group relative shrink-0 cursor-pointer focus-visible:outline-none"
            >
              {fishProfile.skillPoints > 0 && (
                <span
                  aria-hidden="true"
                  className="animate-pearl-halo pointer-events-none absolute -inset-1.5 rounded-full border border-emerald-300/80 shadow-[0_0_20px_rgba(52,211,153,0.5)]"
                />
              )}
              <span className="pearl-crystal flex h-[62px] w-[62px] sm:h-[76px] sm:w-[76px] lg:h-[86px] lg:w-[86px] items-center justify-center overflow-hidden group-focus-visible:ring-2 group-focus-visible:ring-amber-200">
                <span className="relative z-10 scale-[0.58] sm:scale-[0.72] lg:scale-[0.82] transition-transform duration-200 group-hover:scale-[0.88]">
                  <FishPreviewCanvas appearance={options.fish} size="sm" />
                </span>
              </span>
              <span className="pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-b from-amber-200 to-amber-400 px-1.5 py-0.5 font-mono-tabular text-[9px] sm:text-[10px] font-extrabold text-slate-950 shadow-md whitespace-nowrap">
                {isPl ? `Poz.${fishProfile.level}` : `Lv.${fishProfile.level}`}
              </span>
            </button>

            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <h1
                  className="comic-title-ink font-display text-lg sm:text-2xl lg:text-[28px] font-bold tracking-tight text-[#fef3c7] leading-none truncate"
                  style={{ textWrap: 'balance' }}
                >
                  {t.title}
                </h1>
              </div>

              <div className="pearl-label-shadow mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs font-bold text-white">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    onOpenCustomize();
                  }}
                  className="truncate max-w-[140px] sm:max-w-none hover:text-[#fef08a] transition-colors cursor-pointer"
                >
                  {options.playerName || 'Strażnik'}
                </button>
                <span aria-hidden="true" className="text-sky-200/50">·</span>
                <span className="inline-flex items-center gap-1 font-mono-tabular text-amber-200">
                  <Shield className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                  {isPl ? `Moc ${baseSummary.defensePower.toLocaleString()}` : `Pwr ${baseSummary.defensePower.toLocaleString()}`}
                </span>
                {fishProfile.skillPoints > 0 && (
                  <>
                    <span aria-hidden="true" className="text-sky-200/50">·</span>
                    <span className="font-mono-tabular text-emerald-300">
                      +{fishProfile.skillPoints} {isPl ? 'pkt' : 'pts'}
                    </span>
                  </>
                )}
              </div>

              <div className="pearl-label-shadow mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] sm:text-xs font-semibold text-sky-100/90">
                <span className="font-mono-tabular">
                  {isPl ? `Baza Poz. ${base.baseLevel}` : `Base Lv. ${base.baseLevel}`}
                </span>
                <span aria-hidden="true" className="text-sky-200/45">·</span>
                <span className="font-mono-tabular">
                  {isPl
                    ? `Etap ${primaryStageLabel} (${unlockedStagesTotal}/${ALL_STAGES.length})`
                    : `Stage ${primaryStageLabel} (${unlockedStagesTotal}/${ALL_STAGES.length})`}
                </span>
                <span aria-hidden="true" className="hidden sm:inline text-sky-200/45">·</span>
                <span className="hidden sm:inline font-mono-tabular">
                  {t.bestScore}: {bestScore.toLocaleString()}
                </span>
                {shop.armedBoosts.length > 0 && (
                  <>
                    <span aria-hidden="true" className="text-sky-200/45">·</span>
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-300">
                      <Sparkles className="h-3 w-3 shrink-0" />
                      +{shop.armedBoosts.length}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Top-Right: Clean Unboxed Resource Strip + Compact Utility Moon Pearls */}
          <div className="flex flex-col items-end gap-2 shrink-0">
            <div className="flex items-start gap-2.5 sm:gap-4">
              <div
                aria-label={isPl ? 'Zasoby gracza' : 'Player resources'}
                className="pearl-label-shadow hidden xl:flex items-center gap-3 pt-2.5 text-xs font-bold text-white/95"
              >
                <span className="inline-flex items-center gap-1 font-mono-tabular" title={isPl ? 'Srebrne monety' : 'Silver coins'}>
                  <SilverCoinIcon className="h-4 w-4 text-[9px]" />
                  {shop.silverCoins.toLocaleString()}
                </span>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span className="inline-flex items-center gap-1 font-mono-tabular" title={isPl ? 'Złote monety' : 'Gold coins'}>
                  <GoldCoinIcon className="h-4 w-4 text-[9px]" />
                  {shop.goldCoins.toLocaleString()}
                </span>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span className="inline-flex items-center gap-1 font-mono-tabular" title={isPl ? 'Muszle' : 'Shells'}>
                  <ShellIcon className="h-3.5 w-3.5 text-[8px]" />
                  {base.shells.toLocaleString()}
                </span>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span className="inline-flex items-center gap-1 font-mono-tabular" title={isPl ? 'Perły' : 'Pearls'}>
                  <PearlIcon className="h-3.5 w-3.5 text-[8px]" />
                  {base.pearls.toLocaleString()}
                </span>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span className="inline-flex items-center gap-1 font-mono-tabular text-sky-200" title={isPl ? 'Śnieżynki' : 'Snowflakes'}>
                  <Snowflake className="h-3.5 w-3.5 text-sky-300" />
                  {shop.snowflakes}
                </span>
              </div>

              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                {isTester && onOpenTestPanel && (
                  <PearlButton
                    variant="pearl-moon"
                    size="sm"
                    icon={<Wrench className="h-4 w-4 sm:h-5 sm:w-5 stroke-[2.2]" />}
                    label={isPl ? 'Testy' : 'Tools'}
                    onClick={onOpenTestPanel}
                  />
                )}
                <PearlButton
                  variant="pearl-citrine"
                  size="sm"
                  icon={<Trophy className="h-4 w-4 sm:h-5 sm:w-5 stroke-[2.2]" />}
                  label={t.ranking}
                  onClick={onOpenRanking}
                />
                <PearlButton
                  variant="pearl-moon"
                  size="sm"
                  icon={<HelpCircle className="h-4 w-4 sm:h-5 sm:w-5 stroke-[2.2]" />}
                  label={t.tutorialQuickBtn}
                  onClick={onOpenTutorial}
                />
                <PearlButton
                  variant="pearl-moon"
                  size="sm"
                  icon={<Settings className="h-4 w-4 sm:h-5 sm:w-5 stroke-[2.2]" />}
                  label={t.options}
                  onClick={onOpenOptions}
                />
              </div>
            </div>
          </div>
        </header>

        {/* COMPACT RESOURCE LEDGER (< xl, Unboxed Typography) */}
        <div className="pearl-label-shadow mt-1.5 flex xl:hidden flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-[11px] font-bold text-white/95">
          <span className="inline-flex items-center gap-1 font-mono-tabular">
            <SilverCoinIcon className="h-3.5 w-3.5 text-[8px]" />
            {shop.silverCoins.toLocaleString()}
          </span>
          <span aria-hidden="true" className="text-white/35">·</span>
          <span className="inline-flex items-center gap-1 font-mono-tabular">
            <GoldCoinIcon className="h-3.5 w-3.5 text-[8px]" />
            {shop.goldCoins.toLocaleString()}
          </span>
          <span aria-hidden="true" className="text-white/35">·</span>
          <span className="inline-flex items-center gap-1 font-mono-tabular">
            <ShellIcon className="h-3 w-3 text-[7px]" />
            {base.shells.toLocaleString()}
          </span>
          <span aria-hidden="true" className="text-white/35">·</span>
          <span className="inline-flex items-center gap-1 font-mono-tabular">
            <PearlIcon className="h-3 w-3 text-[7px]" />
            {base.pearls.toLocaleString()}
          </span>
          <span aria-hidden="true" className="text-white/35">·</span>
          <span className="inline-flex items-center gap-1 font-mono-tabular text-sky-200">
            <Snowflake className="h-3 w-3 text-sky-300" />
            {shop.snowflakes}
          </span>
        </div>

        {/* =================================================================
            MIDDLE OPEN REEF SANCTUARY STAGE
            Left Companion Rail · Wide-Open Panoramic Reef & Center Play Crown · Right Events ("Wydarzenia") Rail
            ================================================================= */}
        <div className="relative flex flex-1 items-center justify-between gap-2 py-2 sm:py-3">
          {/* LEFT RAIL: Puzzle & Osiągnięcia */}
          <aside
            aria-label={isPl ? 'Kolekcje i osiągnięcia' : 'Collections and achievements'}
            className="flex flex-col items-center gap-4 sm:gap-6 self-start pt-3 sm:pt-6"
          >
            <PearlButton
              variant="pearl-sapphire"
              size="md"
              iconTone="light"
              icon={<Puzzle className="h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7 stroke-[2.1]" />}
              label={t.puzzleBtn}
              sublabel={`${totalPuzzlesCollected}/${totalPuzzlesPossible}`}
              onClick={() => onOpenPuzzle(activeAlbum)}
              floatClass="animate-pearl-a"
            />

            <PearlButton
              variant="pearl-amethyst"
              size="md"
              iconTone="light"
              highlight={hasUnseenAchievement}
              icon={
                hasUnseenAchievement ? (
                  <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7 stroke-[2.1]" />
                ) : (
                  <Award className="h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7 stroke-[2.1]" />
                )
              }
              label={t.achievementsBtn}
              sublabel={`${achievementCount}/${ACHIEVEMENTS_TOTAL}`}
              onClick={onOpenAchievements}
              floatClass="animate-pearl-b"
            />

            <PearlButton
              variant="pearl-turquoise"
              size="md"
              iconTone="dark"
              highlight={hasUnseenCard}
              icon={
                hasUnseenCard ? (
                  <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7 stroke-[2.2]" />
                ) : (
                  <Layers className="h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7 stroke-[2.2]" />
                )
              }
              label={isPl ? 'Karty' : 'Cards'}
              sublabel={`${cardsOwnedCount}/${cardsTotalCount}`}
              onClick={onOpenCards}
              floatClass="animate-pearl-a"
            />
          </aside>

          {/* CENTER OPEN SANCTUARY: Lower-Center Grand Golden Crown Play Pearl */}
          <div className="flex flex-1 flex-col items-center justify-end self-stretch pb-2 sm:pb-4">
            <PearlButton
              variant="pearl-gold"
              size="xl"
              highlight
              icon={<Play className="h-9 w-9 sm:h-11 sm:w-11 lg:h-12 lg:w-12 fill-slate-950 translate-x-0.5" />}
              label={primaryPlayLabel}
              sublabel={t.stages[primaryPlayStage].shortTitle}
              onClick={() => handleLaunchStage(primaryPlayStage)}
              floatClass="animate-pearl-a"
            />
          </div>

          {/* RIGHT RAIL: EVENTS ("WYDARZENIA") — Lodowa Jazda & Sklep Świąteczny */}
          <aside
            aria-label={isPl ? 'Wydarzenia sezonowe' : 'Seasonal events'}
            className="flex flex-col items-center gap-3.5 sm:gap-5 self-start pt-2 sm:pt-4"
          >
            <div className="flex flex-col items-center">
              <span className="pearl-label-shadow inline-flex items-center gap-1 font-display text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[#bae6fd]">
                <Sparkles className="h-3.5 w-3.5 text-amber-200" />
                {isPl ? 'Wydarzenia' : 'Events'}
              </span>
              <span
                aria-hidden="true"
                className="mt-1 h-[1.5px] w-14 sm:w-16 bg-gradient-to-r from-transparent via-sky-200/70 to-transparent"
              />
            </div>

            <PearlButton
              variant="pearl-frost"
              size="md"
              highlight
              icon={<Snowflake className="h-6 w-6 sm:h-7 sm:w-7 stroke-[2.2]" />}
              label={isPl ? 'Lodowa Jazda' : 'Ice Ride'}
              sublabel={
                shop.winterBestWave > 0
                  ? isPl
                    ? `❄ ${shop.snowflakes} · F.${shop.winterBestWave}`
                    : `❄ ${shop.snowflakes} · W.${shop.winterBestWave}`
                  : `❄ ${shop.snowflakes}`
              }
              onClick={onPlayWinterEvent}
              floatClass="animate-pearl-a"
            />

            <PearlButton
              variant="pearl-ruby"
              size="md"
              iconTone="light"
              icon={<Gift className="h-6 w-6 sm:h-7 sm:w-7 stroke-[2.1]" />}
              label={isPl ? 'Sklep Świąteczny' : 'Holiday Shop'}
              sublabel={`❄ ${shop.snowflakes}`}
              onClick={onOpenHolidayShop}
              floatClass="animate-pearl-b"
            />

            <PearlButton
              variant="pearl-gold"
              size="md"
              highlight={dailyClaimableCount > 0}
              icon={<CalendarDays className="h-6 w-6 sm:h-7 sm:w-7 stroke-[2.2]" />}
              label={isPl ? 'Codzienne' : 'Daily'}
              sublabel={
                dailyClaimableCount > 0
                  ? isPl
                    ? `${dailyClaimableCount} do odbioru!`
                    : `${dailyClaimableCount} ready!`
                  : isPl
                  ? '7 Dni · Misje'
                  : '7 Days · Quests'
              }
              onClick={onOpenDaily}
              floatClass="animate-pearl-a"
            />
          </aside>
        </div>

        {/* =================================================================
            BOTTOM 6-PEARL NAVIGATION DOCK
            Mirrors the 6-slot SLG footer bar: Fabuła | Baza | Wolna Mapa | Fale | Sklep | Świat
            ================================================================= */}
        <nav
          aria-label={isPl ? 'Główna nawigacja' : 'Main navigation'}
          className="relative mx-auto w-full max-w-[920px] rounded-[28px] border border-white/20 bg-[#03192e]/72 px-2 py-2 sm:px-5 sm:py-2.5 backdrop-blur-md shadow-[0_18px_46px_-12px_rgba(2,12,28,0.88)]"
        >
          <div className="grid grid-cols-6 items-end gap-1 sm:gap-3">
            <PearlButton
              variant="pearl-amber"
              size="dock"
              icon={<Map className="h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7 stroke-[2.1]" />}
              label={isPl ? 'Fabuła' : 'Story'}
              sublabel={`${unlockedStagesTotal}/${ALL_STAGES.length}`}
              onClick={() => setStoryOpen(true)}
            />

            <PearlButton
              variant="pearl-emerald"
              size="dock"
              icon={<Hammer className="h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7 stroke-[2.1]" />}
              label={isPl ? 'Baza' : 'Base'}
              sublabel={isPl ? `Poz. ${base.baseLevel}` : `Lv.${base.baseLevel}`}
              onClick={() => onOpenBase('grid')}
            />

            <PearlButton
              variant="pearl-turquoise"
              size="dock"
              icon={<Compass className="h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7 stroke-[2.1]" />}
              label={isPl ? 'Swobodna' : 'Free Roam'}
              sublabel={isPl ? 'Odkrywaj' : 'Explore'}
              title={t.freeRoamSubtitle}
              onClick={onPlayFreeRoam}
            />

            <PearlButton
              variant="pearl-coral"
              size="dock"
              iconTone="light"
              icon={<Swords className="h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7 stroke-[2.1]" />}
              label={isPl ? 'Fale' : 'Waves'}
              sublabel={isPl ? 'Obrona' : 'Defense'}
              title={
                isPl
                  ? 'Obrona Bazy: Nieskończone Fale wrogów i bossów — wytrzymaj jak najdłużej!'
                  : 'Base Defense: Endless Waves of enemies and bosses — survive as long as possible!'
              }
              onClick={onPlayEndlessWaves}
            />

            <PearlButton
              variant="pearl-champagne"
              size="dock"
              icon={<ShoppingBag className="h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7 stroke-[2.1]" />}
              label={t.shopBtn}
              sublabel={`${shop.goldCoins.toLocaleString()} Au`}
              onClick={onOpenShop}
            />

            <PearlButton
              variant="pearl-sapphire"
              size="dock"
              iconTone="light"
              highlight
              icon={<Globe2 className="h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7 stroke-[2.1]" />}
              label={isPl ? 'Świat' : 'World'}
              sublabel={isPl ? 'Bazy' : 'Bases'}
              title={
                isPl
                  ? 'Pokojowa Mapa Świata — zobacz losowo rozmieszczone bazy graczy i ich poziomy!'
                  : 'Peaceful World Map — explore randomly placed player bases and their levels!'
              }
              onClick={onOpenWorldMap}
            />
          </div>
        </nav>
      </div>

      {/* =================================================================
          STORY / CAMPAIGN ("FABUŁA") 2026 GLASS OVERLAY MODAL
          ================================================================= */}
      {storyOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="story-campaign-heading"
          onClick={() => setStoryOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#021224]/75 p-3 sm:p-5 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-comic-pop relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/25 bg-[#05233e]/95 shadow-[0_32px_80px_-16px_rgba(2,12,28,0.9)]"
          >
            {/* Panoramic Story Header */}
            <div className="relative flex items-end justify-between gap-4 overflow-hidden px-5 py-5 sm:px-7 sm:py-6 min-h-[126px] sm:min-h-[148px]">
              {!failedImages.storyBg ? (
                <img
                  src={MENU_ART.storyBg}
                  alt={isPl ? 'Mapa Kampanii Fabularnej' : 'Story Campaign Map'}
                  referrerPolicy="no-referrer"
                  onError={() => markFailed('storyBg')}
                  className="absolute inset-0 h-full w-full object-cover object-center"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-r from-sky-800 via-cyan-900 to-slate-950" />
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05233e] via-[#05233e]/55 to-[#03182d]/30" />

              <div className="relative z-10 min-w-0">
                <p className="text-xs font-semibold text-sky-200/90">
                  {isPl
                    ? 'Kampania Fabularna · Rozdział 1 (1–10) & Rozdział 2 (Szalone Delfiny)'
                    : 'Story Campaign · Chapter 1 (1–10) & Chapter 2 (Crazy Dolphins)'}
                </p>
                <h2
                  id="story-campaign-heading"
                  className="comic-title-ink mt-1 font-display text-2xl sm:text-3xl font-bold text-[#fef3c7] leading-tight"
                >
                  {isPl ? 'Wybierz Rozdział i Etap' : 'Choose Chapter & Stage'}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setStoryOpen(false);
                }}
                aria-label={isPl ? 'Zamknij okno fabuły' : 'Close story modal'}
                className="pearl-orb pearl-moon relative z-10 flex h-11 w-11 shrink-0 items-center justify-center text-slate-950 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
              >
                <X className="relative z-10 h-5 w-5 stroke-[2.5]" />
              </button>
            </div>

            {/* Segmented Campaign Chapter Selector (4 Tabs incl. Chapter 2: Crazy Dolphins!) */}
            <div className="px-5 pt-2 pb-3 sm:px-7">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-2xl border border-white/15 bg-[#03182c]/70 p-1.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setCampaign('classic');
                  }}
                  className={`flex h-10 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    campaign === 'classic'
                      ? 'bg-gradient-to-r from-[#fef08a] to-[#facc15] text-slate-950 shadow-sm'
                      : 'text-sky-100/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5 shrink-0 hidden sm:block" />
                  <span className="truncate">{isPl ? '1–3 Ratunek' : '1–3 Rescue'}</span>
                  <span className="hidden lg:inline font-mono-tabular text-[10px] opacity-80">
                    {puzzleCount}/{PUZZLE_TOTAL_PIECES}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setCampaign('dory');
                  }}
                  className={`flex h-10 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    campaign === 'dory'
                      ? 'bg-gradient-to-r from-[#fde047] to-[#fb923c] text-slate-950 shadow-sm'
                      : 'text-sky-100/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {doryCampaignUnlocked ? (
                    <Sparkles className="h-3.5 w-3.5 shrink-0 hidden sm:block" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 shrink-0 opacity-75" />
                  )}
                  <span className="truncate">4–6 Dory</span>
                  <span className="hidden lg:inline font-mono-tabular text-[10px] opacity-80">
                    {puzzle5x5Count}/{PUZZLE_5X5_TOTAL_PIECES}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setCampaign('chase');
                  }}
                  className={`flex h-10 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    campaign === 'chase'
                      ? 'bg-gradient-to-r from-[#fb7185] to-[#f97316] text-white shadow-sm'
                      : 'text-sky-100/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {chaseCampaignUnlocked ? (
                    <Zap className="h-3.5 w-3.5 shrink-0 hidden sm:block" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 shrink-0 opacity-75" />
                  )}
                  <span className="truncate">{isPl ? '7–10 Finał' : '7–10 Finale'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setCampaign('chapter2');
                  }}
                  className={`flex h-10 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    campaign === 'chapter2'
                      ? 'bg-gradient-to-r from-[#38bdf8] via-[#22d3ee] to-[#fde047] text-slate-950 shadow-sm'
                      : 'text-sky-100/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {ch2CampaignUnlocked ? (
                    <Flame className="h-3.5 w-3.5 shrink-0 hidden sm:block" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 shrink-0 opacity-75" />
                  )}
                  <span className="truncate">
                    {isPl ? 'R.2 Delfiny' : 'Ch.2 Dolphins'}
                  </span>
                  <span className="hidden lg:inline font-mono-tabular text-[10px] opacity-80">
                    {puzzleSpongeCount}/{PUZZLE_TOTAL_PIECES}
                  </span>
                </button>
              </div>
            </div>

            {/* Stage Cards Grid */}
            <div className="flex-1 overflow-y-auto px-5 pb-6 sm:px-7">
              <div
                className={`grid grid-cols-1 gap-3 sm:gap-4 ${
                  stageCards.length === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-3'
                }`}
              >
                {stageCards.map((card) => {
                  const unlocked = isStageUnlocked(progression, card.stage);
                  const cleared = isStageCleared(progression, card.stage);
                  const baseReq = getStageBaseRequirement(card.stage, base);
                  const baseLocked = unlocked && !baseReq.isMet;

                  return (
                    <button
                      key={card.stage}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => {
                        if (!unlocked) return;
                        soundEngine.playUiClick();
                        handleLaunchStage(card.stage);
                      }}
                      className={`group relative flex min-h-[145px] sm:min-h-[220px] flex-col justify-between overflow-hidden rounded-2xl border text-left transition-transform duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 ${
                        unlocked
                          ? 'border-white/25 hover:-translate-y-1 cursor-pointer shadow-[0_18px_36px_-14px_rgba(2,12,28,0.85)]'
                          : 'border-white/10 cursor-not-allowed opacity-75'
                      }`}
                    >
                      {!failedImages[card.imgKey] ? (
                        <img
                          src={MENU_ART[card.imgKey]}
                          alt={card.title}
                          referrerPolicy="no-referrer"
                          onError={() => markFailed(card.imgKey)}
                          className={`absolute inset-0 h-full w-full object-cover transition-transform duration-500 ${
                            card.imgClass ?? 'object-center'
                          } ${
                            unlocked
                              ? 'group-hover:scale-105'
                              : 'grayscale brightness-50 contrast-90'
                          }`}
                        />
                      ) : (
                        <div
                          className={`absolute inset-0 bg-gradient-to-br ${card.fallbackBg} ${
                            unlocked ? '' : 'grayscale brightness-50'
                          }`}
                        />
                      )}

                      <div
                        className={`pointer-events-none absolute inset-0 ${
                          unlocked
                            ? 'bg-gradient-to-t from-[#03172b]/95 via-[#04223d]/45 to-[#03172b]/35'
                            : 'bg-slate-950/70'
                        }`}
                      />

                      {/* Top Unboxed Stage Metadata */}
                      <div className="relative z-10 flex items-center justify-between gap-2 p-3.5">
                        <span className="pearl-label-shadow inline-flex items-center gap-1.5 text-xs font-bold text-[#fef08a] whitespace-nowrap">
                          {card.isChapter2 ? (
                            <Flame className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                          ) : card.isHybridFinal ? (
                            <Crown className="h-3.5 w-3.5 shrink-0" />
                          ) : card.isChase ? (
                            <Zap className="h-3.5 w-3.5 shrink-0" />
                          ) : !unlocked ? (
                            <Lock className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                          ) : null}
                          {card.isChapter2
                            ? isPl
                              ? `Etap ${getStageDisplayLabel(card.stage)} · 10 FAL`
                              : `Stage ${getStageDisplayLabel(card.stage)} · 10 WAVES`
                            : card.isHybridFinal
                            ? isPl
                              ? 'Finał 10'
                              : 'Finale 10'
                            : card.isChase
                            ? isPl
                              ? `Pościg ${card.stage}`
                              : `Chase ${card.stage}`
                            : isPl
                            ? `Etap ${card.stage}`
                            : `Stage ${card.stage}`}
                        </span>

                        {cleared && (
                          <span className="pearl-label-shadow inline-flex items-center gap-1 text-xs font-bold text-emerald-300 whitespace-nowrap">
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                            {t.stageClearedTag}
                          </span>
                        )}
                      </div>

                      {/* Center Action Pearl / Lock Indicator */}
                      <div className="relative z-10 my-auto flex flex-col items-center justify-center px-3 text-center">
                        {!unlocked ? (
                          <>
                            <span className="pearl-orb pearl-moon flex h-11 w-11 items-center justify-center text-slate-950 opacity-85">
                              <Lock className="relative z-10 h-5 w-5" />
                            </span>
                            <span className="pearl-label-shadow mt-2 text-xs font-semibold text-slate-200">
                              {card.stage === 12
                                ? t.stageLockedHint(10)
                                : card.stage > 12
                                ? isPl
                                  ? `Ukończ Etap ${getStageDisplayLabel((card.stage - 1) as StageNumber)}`
                                  : `Clear Stage ${getStageDisplayLabel((card.stage - 1) as StageNumber)}`
                                : t.stageLockedHint(card.stage - 1)}
                            </span>
                          </>
                        ) : baseLocked ? (
                          <>
                            <span className="pearl-orb pearl-amber flex h-12 w-12 items-center justify-center text-slate-950">
                              <Hammer className="relative z-10 h-5 w-5" />
                            </span>
                            <span className="pearl-label-shadow mt-2 inline-flex items-center gap-1 text-xs font-bold text-amber-200">
                              <Shield className="h-3.5 w-3.5 shrink-0" />
                              {isPl ? baseReq.reasonPl : baseReq.reasonEn}
                            </span>
                          </>
                        ) : (
                          <span className="pearl-orb pearl-gold flex h-12 w-12 items-center justify-center text-slate-950 opacity-90 transition-transform duration-200 group-hover:scale-110">
                            <Play className="relative z-10 h-5 w-5 fill-slate-950 translate-x-0.5" />
                          </span>
                        )}
                      </div>

                      {/* Bottom Stage Title & Subtext */}
                      <div className="relative z-10 p-3.5 pt-2">
                        <p
                          className={`pearl-label-shadow font-display text-base sm:text-lg font-bold leading-snug truncate ${
                            unlocked ? 'text-white' : 'text-slate-300'
                          }`}
                        >
                          {card.title}
                        </p>
                        <p
                          className={`pearl-label-shadow mt-0.5 text-xs font-medium truncate ${
                            baseLocked
                              ? 'text-amber-200'
                              : unlocked
                              ? card.accentText
                              : 'text-slate-400'
                          }`}
                        >
                          {baseLocked
                            ? isPl
                              ? 'Kliknij, aby rozbudować Bazę'
                              : 'Click to upgrade Base'
                            : card.stage >= 7 &&
                              unlocked &&
                              baseSummary.defensePower < baseReq.recommendedPower
                            ? `${card.sub} · ${
                                isPl
                                  ? `Zalecana Moc: ${baseReq.recommendedPower}`
                                  : `Rec. Power: ${baseReq.recommendedPower}`
                              }`
                            : card.sub}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
