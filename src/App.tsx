import { User, onAuthStateChanged } from 'firebase/auth';
import {
  ArrowRight,
  Award,
  Compass,
  Flame,
  Hammer,
  Layers,
  Puzzle,
  ShoppingBag,
  Snowflake,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AchievementIcon, AchievementsModal } from './components/AchievementsModal';
import { BaseHubModal, BaseHubTab } from './components/BaseHubModal';
import { CardAlbumModal } from './components/CardAlbumModal';
import { ChestRewardModal } from './components/ChestRewardModal';
import { DailyHubModal } from './components/DailyHubModal';
import {
  BattleOverlays,
  BottomPowersBar,
  FreeRoamControls,
  TopBattleBar,
} from './components/GameHud';
import { LoadingScreen } from './components/LoadingScreen';
import { OptionsModal } from './components/OptionsModal';
import { PuzzleModal } from './components/PuzzleModal';
import { RankingModal } from './components/RankingModal';
import {
  GoldCoinIcon,
  PearlIcon,
  ShellIcon,
  ShopCategory,
  ShopModal,
  SilverCoinIcon,
  SnowflakeIcon,
} from './components/ShopModal';
import { StartMenu } from './components/StartMenu';
import {
  TakenIntroTutorialModal,
  hasSeenIntroTutorial,
} from './components/TakenIntroTutorialModal';
import { TestToolsModal } from './components/TestToolsModal';
import { WorldBasesMapModal } from './components/WorldBasesMapModal';
import { auth, signInWithGoogle, signOutUser } from './firebase';
import { syncOwnWorldBaseToCloud } from './game/worldBases';
import {
  AchievementId,
  AchievementsState,
  applyAchievementUpdate,
  loadAchievementsState,
  markAllAchievementsSeen,
} from './game/achievements';
import {
  ArtifactCostMap,
  BASE_ARTIFACT_DEFS,
  BaseAllyId,
  BaseArtifactId,
  BaseBuildingId,
  BaseDecorId,
  BaseSkinId,
  BaseState,
  PurchasableBaseSkinId,
  awardBaseResources,
  buildAllStructuresForTesting,
  buildStructureOnTile,
  buyDecorItem,
  collectPassiveBaseResources,
  computeBaseSummary,
  findFirstFreeTile,
  finishAllConstructionsInstantly,
  getStageBaseRequirement,
  loadBaseState,
  placeAllyOnTile,
  placeDecorOnTile,
  recruitAllAlliesForTesting,
  recruitAlly,
  removeEntityFromTile,
  resolveCompletedConstructions,
  rollMissionArtifacts,
  setBaseLevelDirect,
  speedUpBaseUpgrade,
  speedUpBuildingConstruction,
  toggleEquipAllyForMission,
  upgradeBaseHub,
  upgradeBuildingOnTile,
  upgradeRecruitedAlly,
} from './game/base';
import {
  COLLECTIBLE_CARDS_TOTAL,
  CardCollectionState,
  CollectibleCardDef,
  countUniqueOwnedCards,
  grantDailyBonusCard,
  grantRandomCardForTesting,
  loadCardCollection,
  markAllCardsSeen,
  rollBossCardDrop,
  unlockAllCardsForTesting,
} from './game/cards';
import {
  DailyMissionId,
  DailyRewardPayload,
  DailySystemState,
  claimDailyAllBonus,
  claimDailyLoginReward,
  claimDailyMissionReward,
  countClaimableDailyItems,
  incrementDailyMissionProgress,
  loadDailySystemState,
} from './game/dailySystem';
import {
  ChestLootState,
  ChestRewardResult,
  loadChestLootState,
  maxOutChestLootForTesting,
  rollVictoryChestReward,
} from './game/chestLoot';
import {
  fetchSharedDailyRecords,
  getLastDailySyncDate,
  syncDailyRecordToCloud,
  syncLocalBestOncePerDay,
} from './game/cloudRanking';
import { CoralDefenseEngine } from './game/engine';
import {
  FishProfileState,
  FishSkillId,
  awardFishProfileXp,
  getXpToNextProfileLevel,
  loadFishProfile,
  resetFishSkills,
  setFishProfileLevel,
  spendFishSkillPoint,
} from './game/fishProfile';
import { getTranslations } from './game/i18n';
import {
  isTestPanelAuthorized,
  loadPriceOverridesFromCloud,
} from './game/priceOverrides';
import {
  StageProgressionState,
  isStageUnlocked,
  loadProgression,
  recordStageClear,
  setStageUnlockForTesting,
} from './game/progression';
import {
  PUZZLE_5X5_TOTAL_PIECES,
  PUZZLE_TOTAL_PIECES,
  PuzzleAlbumId,
  PuzzleProgress,
  claimPuzzleMilestone,
  completePuzzleAlbumForTesting,
  computeMythicPuzzleBonuses,
  getAlbumForStage,
  loadPuzzle5x5Progress,
  loadPuzzleProgress,
  loadPuzzleSpongeProgress,
} from './game/puzzle';
import { ALL_APP_IMAGE_URLS, preloadAllAppImages } from './game/preloadAssets';
import {
  RankingMetric,
  RankingStageFilter,
  addCareerKills,
  loadCareerKills,
  loadRanking,
  recordRunInRanking,
  resetPlayerRanking,
} from './game/ranking';
import {
  HOLIDAY_GIFT_PACK_PEARLS,
  HOLIDAY_GIFT_PACK_SHELLS,
  HOLIDAY_GIFT_PACK_SILVER,
  HolidayShopItemId,
  ShopState,
  StageBoostId,
  WinterEventMilestone,
  awardShopCurrency,
  awardSnowflakes,
  buyBaseSkin,
  buyHolidayItem,
  buyShopDamageUpgrade,
  buyShopDrone,
  buyStageBoost,
  consumeArmedStageBoosts,
  equipBaseSkin,
  getEffectiveHolidayGiftPackCost,
  grantAllBaseSkinsForTesting,
  grantAllHolidayItemsForTesting,
  loadShopState,
  recordWinterRunMilestones,
  spendShopSilver,
  spendSnowflakes,
} from './game/shop';
import { soundEngine } from './game/sound';
import { isSpeciesUnlocked } from './game/speciesUnlock';
import {
  DEFAULT_FISH_APPEARANCE,
  DEFAULT_OPTIONS,
  ENDLESS_STAGE_ID,
  FishHatId,
  FishOutfitId,
  FishSpeciesId,
  GameOptions,
  HudSnapshot,
  RankingEntry,
  StageNumber,
  TOTAL_WAVES,
  getNextStageNumber,
  getStageDisplayLabel,
} from './game/types';

const OPTIONS_STORAGE_KEY = 'coral_bastion_options_v3';
const LEGACY_OPTIONS_KEY = 'coral_bastion_options_v2';

function loadSavedOptions(): GameOptions {
  try {
    const raw = window.localStorage.getItem(OPTIONS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<GameOptions>;
      return {
        ...DEFAULT_OPTIONS,
        ...parsed,
        fish: {
          ...DEFAULT_FISH_APPEARANCE,
          ...(parsed.fish ?? {}),
        },
      };
    }
    const legacyRaw = window.localStorage.getItem(LEGACY_OPTIONS_KEY);
    if (legacyRaw) {
      const parsed = JSON.parse(legacyRaw) as Partial<GameOptions>;
      return {
        ...DEFAULT_OPTIONS,
        ...parsed,
        autoFire: false,
        fish: {
          ...DEFAULT_FISH_APPEARANCE,
          ...(parsed.fish ?? {}),
        },
      };
    }
    return { ...DEFAULT_OPTIONS, fish: { ...DEFAULT_FISH_APPEARANCE } };
  } catch {
    return { ...DEFAULT_OPTIONS, fish: { ...DEFAULT_FISH_APPEARANCE } };
  }
}

const INITIAL_HUD: HudSnapshot = {
  phase: 'TITLE',
  stage: 1,
  fortressHp: 100,
  fortressMaxHp: 100,
  level: 1,
  xp: 0,
  xpToNext: getXpToNextProfileLevel(1),
  score: 0,
  nextUpgradeScore: 850,
  wave: 1,
  totalWaves: TOTAL_WAVES,
  waveBanner: null,
  upgradeNotice: null,
  multikillNotice: null,
  introCaption: null,
  chestPhase: null,
  defeatedCount: 0,
  maxMultikill: 0,
  bossActive: false,
  bossHp: 1950,
  bossMaxHp: 1950,
  bossEnraged: false,
  powers: { repair: 0, shell: 0, whirlpool: 0 },
  droneCount: 0,
  bonusStreams: 0,
  rapidFireRank: 0,
  shellCooldownRatio: 0,
  whirlpoolCooldownRatio: 0,
  autoFire: false,
  elapsedSeconds: 0,
  flawlessWavesInRun: 0,
  isChaseMode: false,
  isHybridFinalMode: false,
  isFreeRoamMode: false,
  isEndlessMode: false,
  isWinterEventMode: false,
  winterSnowflakesEarned: 0,
  endlessBossCount: 0,
  freeRoamZone: 'center',
  freeRoamEliteKills: 0,
  freeRoamBossCountdown: 60,
  freeRoamBossName: null,
  freeRoamExitProgress: 0,
  sharksDefeated: 0,
  sharksTotal: 3,
  runXpEarned: 0,
  chaseProgress: 0,
  chaseDistance: 0,
  chaseTargetDistance: 10000,
  chaseSpeedKmh: 0,
  chaseHearts: 4,
  chaseMaxHearts: 4,
  chaseHasShield: false,
  chaseTurboEnergy: 1,
  chaseTurboActive: false,
  chaseCombo: 0,
  chaseSector: 1,
  chaseRings: 0,
  activeBoosts: [],
};

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function App() {
  const battleContainerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<CoralDefenseEngine | null>(null);

  const [progression, setProgression] = useState<StageProgressionState>(() =>
    loadProgression()
  );
  const [options, setOptions] = useState<GameOptions>(() => {
    const saved = loadSavedOptions();
    const prog = loadProgression();
    const savedSpecies = saved.fish.species ?? 'guardian';
    if (!isSpeciesUnlocked(savedSpecies, prog)) {
      return {
        ...saved,
        fish: {
          ...saved.fish,
          species: 'guardian',
        },
      };
    }
    return saved;
  });
  const [newlyUnlockedStage, setNewlyUnlockedStage] =
    useState<StageNumber | null>(null);
  const [newlyUnlockedSpecies, setNewlyUnlockedSpecies] =
    useState<FishSpeciesId | null>(null);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [optionsInitialTab, setOptionsInitialTab] = useState<'fish' | 'audio'>('fish');
  const [rankingOpen, setRankingOpen] = useState(false);
  const [puzzleOpen, setPuzzleOpen] = useState(false);
  const [achievementsOpen, setAchievementsOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [shopInitialCategory, setShopInitialCategory] = useState<ShopCategory>('all');
  const [baseOpen, setBaseOpen] = useState(false);
  const [baseInitialTab, setBaseInitialTab] = useState<BaseHubTab>('grid');
  const [worldMapOpen, setWorldMapOpen] = useState(false);
  const [cardsOpen, setCardsOpen] = useState(false);
  const [dailyOpen, setDailyOpen] = useState(false);
  const [testPanelOpen, setTestPanelOpen] = useState(false);
  const [dailyState, setDailyState] = useState<DailySystemState>(() =>
    loadDailySystemState()
  );
  const [cardCollection, setCardCollection] = useState<CardCollectionState>(() =>
    loadCardCollection()
  );
  const [cardDropToast, setCardDropToast] = useState<{
    card: CollectibleCardDef;
    isNew: boolean;
    copyCount: number;
  } | null>(null);
  const [introTutorialOpen, setIntroTutorialOpen] = useState<boolean>(
    () => !hasSeenIntroTutorial()
  );

  // Startup image preloader screen state
  const [assetsLoaded, setAssetsLoaded] = useState(0);
  const [assetsTotal, setAssetsTotal] = useState(ALL_APP_IMAGE_URLS.length);
  const [loaderFading, setLoaderFading] = useState(false);
  const [loaderVisible, setLoaderVisible] = useState(true);

  const [shop, setShop] = useState<ShopState>(() => loadShopState());
  const [baseState, setBaseState] = useState<BaseState>(() =>
    loadBaseState(loadProgression().clearedStages.length)
  );
  const [constructionToast, setConstructionToast] = useState<string | null>(null);
  const [fishProfile, setFishProfile] = useState<FishProfileState>(() =>
    loadFishProfile()
  );
  const [levelUpToast, setLevelUpToast] = useState<number | null>(null);
  const [lastRunCoins, setLastRunCoins] = useState<{
    silver: number;
    gold: number;
  } | null>(null);
  const [lastRunBaseLoot, setLastRunBaseLoot] = useState<{
    shells: number;
    pearls: number;
    artifacts?: ArtifactCostMap;
  } | null>(null);
  const [lastRunWinterReward, setLastRunWinterReward] = useState<{
    snowflakes: number;
    milestones: WinterEventMilestone[];
  } | null>(null);

  const [rankingEntries, setRankingEntries] = useState<RankingEntry[]>(() =>
    loadRanking()
  );
  const [puzzleProgress, setPuzzleProgress] = useState<PuzzleProgress>(() =>
    loadPuzzleProgress()
  );
  const [puzzle5x5Progress, setPuzzle5x5Progress] = useState<PuzzleProgress>(
    () => loadPuzzle5x5Progress()
  );
  const [puzzleSpongeProgress, setPuzzleSpongeProgress] =
    useState<PuzzleProgress>(() => loadPuzzleSpongeProgress());
  const [puzzleInitialAlbum, setPuzzleInitialAlbum] =
    useState<PuzzleAlbumId>('dory10x10');
  const [achievementsState, setAchievementsState] = useState<AchievementsState>(
    () =>
      loadAchievementsState({
        puzzleCount:
          loadPuzzleProgress().unlockedPieces.length +
          loadPuzzle5x5Progress().unlockedPieces.length +
          loadPuzzleSpongeProgress().unlockedPieces.length,
        rankingEntries: loadRanking(),
      })
  );
  const [careerKills, setCareerKills] = useState<number>(() =>
    loadCareerKills(
      loadAchievementsState({
        puzzleCount:
          loadPuzzleProgress().unlockedPieces.length +
          loadPuzzle5x5Progress().unlockedPieces.length +
          loadPuzzleSpongeProgress().unlockedPieces.length,
        rankingEntries: loadRanking(),
      }).stats.totalKills
    )
  );
  const [achievementToastQueue, setAchievementToastQueue] = useState<AchievementId[]>(
    []
  );
  const [lastAwardedPiece, setLastAwardedPiece] = useState<number | null>(null);
  const [lastAwardedAlbum, setLastAwardedAlbum] =
    useState<PuzzleAlbumId | null>(null);
  const [justUnlockedSkin, setJustUnlockedSkin] = useState(false);

  const [chestLoot, setChestLoot] = useState<ChestLootState>(() =>
    loadChestLootState()
  );
  const [pendingChestReward, setPendingChestReward] =
    useState<ChestRewardResult | null>(null);
  const [lastRunChestReward, setLastRunChestReward] =
    useState<ChestRewardResult | null>(null);

  const [lastRunId, setLastRunId] = useState<string | null>(null);
  const [lastRunRank, setLastRunRank] = useState<number | null>(null);
  const [lastRunKillsRank, setLastRunKillsRank] = useState<number | null>(null);
  const [rankingInitialStage, setRankingInitialStage] =
    useState<RankingStageFilter>('all');
  const [rankingInitialMetric, setRankingInitialMetric] =
    useState<RankingMetric>('score');
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);

  // Firebase Auth & Shared Daily Cloud Leaderboard state
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [cloudEntries, setCloudEntries] = useState<RankingEntry[]>([]);
  const [cloudLoading, setCloudLoading] = useState(false);
  const [lastSyncedDate, setLastSyncedDate] = useState<string | null>(null);
  const [isSyncingDaily, setIsSyncingDaily] = useState(false);
  const [cloudStatus, setCloudStatus] = useState<{
    kind: 'info' | 'error';
    text: string;
  } | null>(null);

  const wasPlayingBeforeModalRef = useRef(false);
  const runRecordedRef = useRef(false);
  const chestRolledRef = useRef(false);
  const prevRunKillsRef = useRef(0);
  const prevRunSecondsRef = useRef(0);
  const prevRunFlawlessRef = useRef(0);
  const prevRunXpRef = useRef(0);
  const prevFreeRoamElitesRef = useRef(0);
  const runSilverRef = useRef(0);
  const runGoldRef = useRef(0);
  const runShellsRef = useRef(0);
  const runPearlsRef = useRef(0);
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const progressionRef = useRef(progression);
  progressionRef.current = progression;
  const chestLootRef = useRef(chestLoot);
  chestLootRef.current = chestLoot;
  const shopRef = useRef(shop);
  shopRef.current = shop;
  const baseRef = useRef(baseState);
  baseRef.current = baseState;
  const fishProfileRef = useRef(fishProfile);
  fishProfileRef.current = fishProfile;
  const authUserRef = useRef<User | null>(authUser);
  authUserRef.current = authUser;
  const cardCollectionRef = useRef<CardCollectionState>(cardCollection);
  cardCollectionRef.current = cardCollection;

  const isTester = isTestPanelAuthorized(authUser);
  const cardsOwnedCount = useMemo(
    () => countUniqueOwnedCards(cardCollection),
    [cardCollection]
  );
  const hasUnseenCard = cardCollection.unseenIds.length > 0;

  const dailyClaimableCount = useMemo(
    () => countClaimableDailyItems(dailyState),
    [dailyState]
  );

  const totalPuzzlesOwned =
    puzzleProgress.unlockedPieces.length +
    puzzle5x5Progress.unlockedPieces.length +
    puzzleSpongeProgress.unlockedPieces.length;
  const totalPuzzlesOwnedRef = useRef(totalPuzzlesOwned);
  totalPuzzlesOwnedRef.current = totalPuzzlesOwned;
  const careerKillsRef = useRef(careerKills);
  careerKillsRef.current = careerKills;

  const mythicPuzzleBonuses = useMemo(
    () =>
      computeMythicPuzzleBonuses(
        puzzleProgress,
        puzzle5x5Progress,
        puzzleSpongeProgress
      ),
    [puzzleProgress, puzzle5x5Progress, puzzleSpongeProgress]
  );
  const mythicPuzzleBonusesRef = useRef(mythicPuzzleBonuses);
  mythicPuzzleBonusesRef.current = mythicPuzzleBonuses;

  useEffect(() => {
    engineRef.current?.applyPuzzleBonuses(mythicPuzzleBonuses);
  }, [mythicPuzzleBonuses]);

  const t = getTranslations(options.language);

  // Preload & decode every image in the app before revealing the menu
  useEffect(() => {
    let cancelled = false;
    let fadeTimer = 0;
    let hideTimer = 0;

    void preloadAllAppImages((loaded, total) => {
      if (cancelled) return;
      setAssetsLoaded(loaded);
      setAssetsTotal(total);
    }).finally(() => {
      if (cancelled) return;
      fadeTimer = window.setTimeout(() => {
        if (cancelled) return;
        setLoaderFading(true);
        hideTimer = window.setTimeout(() => {
          if (!cancelled) setLoaderVisible(false);
        }, 480);
      }, 220);
    });

    return () => {
      cancelled = true;
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  // Poll active Base construction/upgrade timers every second so completions finalize automatically
  useEffect(() => {
    const id = window.setInterval(() => {
      const res = resolveCompletedConstructions(baseRef.current);
      if (res.changed) {
        baseRef.current = res.state;
        setBaseState(res.state);
        engineRef.current?.applyBaseState(res.state);
        soundEngine.playLevelUp();
        if (res.completedNamesPl.length > 0) {
          setConstructionToast(res.completedNamesPl.join(', '));
        }
        const user = authUserRef.current;
        if (user?.emailVerified) {
          void syncOwnWorldBaseToCloud(user, {
            playerName: optionsRef.current.playerName,
            base: res.state,
            baseSkin: shopRef.current.equippedBaseSkin,
            fishProfile: fishProfileRef.current,
            appearance: optionsRef.current.fish,
          }).catch((err) => {
            console.error('World base construction-complete sync error:', err);
          });
        }
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!constructionToast) return;
    const timer = window.setTimeout(() => setConstructionToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [constructionToast]);

  const refreshCloudRecords = useCallback(async (uid?: string | null) => {
    setCloudLoading(true);
    try {
      const records = await fetchSharedDailyRecords(uid);
      setCloudEntries(records);
    } catch (err) {
      console.error('Shared daily ranking load error:', err);
    } finally {
      setCloudLoading(false);
    }
  }, []);

  // Subscribe to Firebase Auth state & auto-sync local bests once per day when signed in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      authUserRef.current = user;
      setLastSyncedDate(getLastDailySyncDate(user?.uid));
      void refreshCloudRecords(user?.uid ?? null);

      if (user) {
        if (user.emailVerified) {
          void syncOwnWorldBaseToCloud(user, {
            playerName: optionsRef.current.playerName,
            base: baseRef.current,
            baseSkin: shopRef.current.equippedBaseSkin,
            fishProfile: fishProfileRef.current,
            appearance: optionsRef.current.fish,
          }).catch((err) => {
            console.error('World base initial sync error:', err);
          });
        }
        setIsSyncingDaily(true);
        void syncLocalBestOncePerDay(
          user,
          loadRanking(),
          optionsRef.current.fish,
          false,
          totalPuzzlesOwnedRef.current,
          careerKillsRef.current
        )
          .then(({ syncedCount }) => {
            setLastSyncedDate(getLastDailySyncDate(user.uid));
            if (syncedCount > 0) {
              setCloudStatus({
                kind: 'info',
                text: getTranslations(optionsRef.current.language).rankingSyncSaved(
                  syncedCount
                ),
              });
              void refreshCloudRecords(user.uid);
            }
          })
          .catch((err) => {
            console.error('Daily auto-sync error:', err);
            setCloudStatus({
              kind: 'error',
              text: getTranslations(optionsRef.current.language).rankingSyncError,
            });
          })
          .finally(() => {
            setIsSyncingDaily(false);
          });
      } else {
        setCloudStatus(null);
      }
    });

    return () => unsubscribe();
  }, [refreshCloudRecords]);

  const bestScore = useMemo(() => {
    const topLocal = rankingEntries[0]?.score ?? 0;
    const topPlayerCloud = cloudEntries.reduce(
      (max, item) => (item.isPlayer ? Math.max(max, item.score) : max),
      0
    );
    return Math.max(topLocal, topPlayerCloud, hud.score);
  }, [rankingEntries, cloudEntries, hud.score]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = battleContainerRef.current;
    if (!canvas || !container) return;

    const initW = Math.max(320, container.clientWidth || window.innerWidth);
    const initH = Math.max(320, container.clientHeight || window.innerHeight - 40);

    const engine = new CoralDefenseEngine(
      canvas,
      initW,
      initH,
      optionsRef.current,
      (snapshot) => {
        setHud(snapshot);
      }
    );
    engineRef.current = engine;
    engine.applyPermanentUpgrades(chestLootRef.current.permanentUpgrades);
    engine.applyFishProfile(fishProfileRef.current);
    engine.applyShopUpgrades(shopRef.current);
    engine.applyBaseState(baseRef.current);
    engine.applyPuzzleBonuses(mythicPuzzleBonusesRef.current);
    engine.setOnBossDefeated((mode, x, y) => {
      setDailyState((prev) =>
        incrementDailyMissionProgress(prev, 'defeat_boss', 1)
      );
      const res = rollBossCardDrop(cardCollectionRef.current, mode);
      if (res.dropped && res.card) {
        cardCollectionRef.current = res.state;
        setCardCollection(res.state);
        engine.triggerCardDropFireworks(x, y, res.card.category === 'holiday');
        setCardDropToast({
          card: res.card,
          isNew: Boolean(res.isNew),
          copyCount: res.copyCount ?? 1,
        });
      }
    });
    engine.startLoop();
    soundEngine.preloadAllClips();

    const syncSize = () => {
      const w = Math.max(320, container.clientWidth || window.innerWidth);
      const h = Math.max(320, container.clientHeight || window.innerHeight - 40);
      engine.resize(w, h);
    };

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => syncSize())
        : null;
    observer?.observe(container);
    window.addEventListener('resize', syncSize);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', syncSize);
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const queueUnlockedAchievements = useCallback((ids: AchievementId[]) => {
    if (ids.length === 0) return;
    setAchievementToastQueue((prev) => [...prev, ...ids]);
    soundEngine.playAchievementUnlock();
  }, []);

  // Auto-dismiss live achievement unlock badge toasts one by one
  const activeAchievementToast = achievementToastQueue[0] ?? null;
  useEffect(() => {
    if (!activeAchievementToast) return;
    const timer = window.setTimeout(() => {
      setAchievementToastQueue((prev) => prev.slice(1));
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [activeAchievementToast]);

  // Auto-dismiss compact translucent Fish Profile Level-Up toast
  useEffect(() => {
    if (levelUpToast === null) return;
    const timer = window.setTimeout(() => setLevelUpToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [levelUpToast]);

  // Auto-dismiss brief holographic Card Drop toast
  useEffect(() => {
    if (!cardDropToast) return;
    const timer = window.setTimeout(() => setCardDropToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [cardDropToast]);

  // Load shared price overrides from Firestore on startup
  useEffect(() => {
    void loadPriceOverridesFromCloud();
  }, []);

  // Ensure test tools panel closes automatically if signed-out / unauthorized
  useEffect(() => {
    if (!isTester && testPanelOpen) {
      setTestPanelOpen(false);
    }
  }, [isTester, testPanelOpen]);

  // Real-time Achievement, Kill-Coin & Slow Fish Profile XP tracking during active combat
  useEffect(() => {
    if (
      hud.phase !== 'PLAYING' &&
      hud.phase !== 'VICTORY' &&
      hud.phase !== 'GAME_OVER'
    ) {
      return;
    }

    const addKills = Math.max(0, hud.defeatedCount - prevRunKillsRef.current);
    const addSurvivalSeconds = Math.max(
      0,
      hud.elapsedSeconds - prevRunSecondsRef.current
    );
    const addFlawlessWaves = Math.max(
      0,
      hud.flawlessWavesInRun - prevRunFlawlessRef.current
    );
    const addXp = Math.max(0, hud.runXpEarned - prevRunXpRef.current);
    const addFreeRoamElites = hud.isFreeRoamMode
      ? Math.max(0, hud.freeRoamEliteKills - prevFreeRoamElitesRef.current)
      : 0;

    prevRunKillsRef.current = hud.defeatedCount;
    prevRunSecondsRef.current = hud.elapsedSeconds;
    prevRunFlawlessRef.current = hud.flawlessWavesInRun;
    prevRunXpRef.current = hud.runXpEarned;
    prevFreeRoamElitesRef.current = hud.freeRoamEliteKills;

    // Award slowed XP to persistent Fish Profile!
    if (addXp > 0) {
      const xpRes = awardFishProfileXp(fishProfileRef.current, addXp);
      fishProfileRef.current = xpRes.state;
      setFishProfile(xpRes.state);
      engineRef.current?.applyFishProfile(xpRes.state);
      if (xpRes.levelsGained > 0) {
        soundEngine.playLevelUp();
        setLevelUpToast(xpRes.state.level);
      }
    }

    // Award +1 Silver Coin & +2 Muszle (Shells) per kill + Gold/Pearls per Free-Roam Elite!
    // Also increment persistent cumulative careerKills (counts every kill including stage replays & Free-Roam)
    if (addKills > 0) {
      const nextCareer = addCareerKills(addKills, careerKillsRef.current);
      careerKillsRef.current = nextCareer;
      setCareerKills(nextCareer);
      setDailyState((prev) =>
        incrementDailyMissionProgress(prev, 'kills_40', addKills)
      );
    }
    if (addKills > 0 || addFreeRoamElites > 0) {
      const silverGain = Math.max(
        addKills,
        Math.round(addKills * mythicPuzzleBonusesRef.current.silverMult)
      );
      runSilverRef.current += silverGain;
      runGoldRef.current += addFreeRoamElites;
      setShop((prev) => {
        const next = awardShopCurrency(prev, silverGain, addFreeRoamElites);
        shopRef.current = next;
        return next;
      });
      const baseSummary = computeBaseSummary(baseRef.current);
      const shellsGain = Math.round(addKills * 2 * baseSummary.missionShellMult);
      const pearlsGain = addFreeRoamElites;
      if (shellsGain > 0 || pearlsGain > 0) {
        runShellsRef.current += shellsGain;
        runPearlsRef.current += pearlsGain;
        setBaseState((prev) => {
          const next = awardBaseResources(prev, shellsGain, pearlsGain);
          baseRef.current = next;
          return next;
        });
      }
    }

    if (
      addKills === 0 &&
      addSurvivalSeconds === 0 &&
      addFlawlessWaves === 0 &&
      hud.maxMultikill === 0 &&
      hud.score === 0
    ) {
      return;
    }

    setAchievementsState((prev) => {
      const res = applyAchievementUpdate(prev, {
        addKills,
        addSurvivalSeconds,
        addFlawlessWaves,
        runSeconds: hud.elapsedSeconds,
        runMultikill: hud.maxMultikill,
        runScore: hud.score,
      });
      if (res.newlyUnlocked.length > 0) {
        window.setTimeout(() => queueUnlockedAchievements(res.newlyUnlocked), 0);
      }
      return res.changed ? res.state : prev;
    });
  }, [
    hud.phase,
    hud.defeatedCount,
    hud.elapsedSeconds,
    hud.flawlessWavesInRun,
    hud.maxMultikill,
    hud.score,
    hud.runXpEarned,
    hud.isFreeRoamMode,
    hud.freeRoamEliteKills,
    queueUnlockedAchievements,
  ]);

  // Roll the 95% Puzzle / 3% Permanent Upgrade / 1% Rare Cosmetic chest reward right when the chest bursts open!
  useEffect(() => {
    if (
      hud.phase === 'CHEST' &&
      hud.chestPhase === 'OPENED' &&
      !chestRolledRef.current
    ) {
      chestRolledRef.current = true;
      const { state, reward } = rollVictoryChestReward(hud.stage);
      setChestLoot(state);
      engineRef.current?.applyPermanentUpgrades(state.permanentUpgrades);
      setPendingChestReward(reward);
      setLastRunChestReward(reward);

      if (reward.kind === 'puzzle') {
        if (reward.album === 'doryFriends5x5') {
          setPuzzle5x5Progress(reward.progress);
        } else if (reward.album === 'sponge10x10') {
          setPuzzleSpongeProgress(reward.progress);
        } else {
          setPuzzleProgress(reward.progress);
        }
        setLastAwardedPiece(reward.pieceIndex);
        setLastAwardedAlbum(reward.album);
        setJustUnlockedSkin(reward.justUnlockedSkin);
      }

      soundEngine.playChestReveal(reward.kind);
    }
  }, [hud.phase, hud.chestPhase, hud.stage]);

  // Automatically record score in Ranking & update Stage Victory Achievements
  useEffect(() => {
    if (
      (hud.phase === 'VICTORY' || hud.phase === 'GAME_OVER') &&
      !runRecordedRef.current
    ) {
      runRecordedRef.current = true;

      // Free-Roam Open Map is for open-ocean XP, coin & rare artifact farming (not stage 1-10 leaderboard)
      if (hud.isFreeRoamMode) {
        const safeReturn = hud.phase === 'VICTORY';
        const rawArtifacts = rollMissionArtifacts({
          stage: hud.stage,
          victory: safeReturn,
          isFreeRoam: true,
          kills: hud.defeatedCount,
          freeRoamElites: hud.freeRoamEliteKills,
        });
        const foundArtifacts: ArtifactCostMap = {};
        const artMult = mythicPuzzleBonusesRef.current.doubleArtifacts ? 2 : 1;
        for (const [k, v] of Object.entries(rawArtifacts)) {
          if (v && v > 0) {
            foundArtifacts[k as BaseArtifactId] = v * artMult;
          }
        }
        const safeBonusShells =
          safeReturn && hud.defeatedCount >= 8
            ? Math.max(12, Math.round(runShellsRef.current * 0.2))
            : 0;
        const safeBonusPearls = safeReturn && hud.defeatedCount >= 8 ? 1 : 0;

        if (
          safeBonusShells > 0 ||
          safeBonusPearls > 0 ||
          Object.values(foundArtifacts).some((v) => (v ?? 0) > 0)
        ) {
          setBaseState((prev) => {
            const next = awardBaseResources(
              prev,
              safeBonusShells,
              safeBonusPearls,
              foundArtifacts
            );
            baseRef.current = next;
            return next;
          });
        }
        setLastRunRank(null);
        setLastRunKillsRank(null);
        setLastRunCoins({
          silver: runSilverRef.current,
          gold: runGoldRef.current,
        });
        setLastRunBaseLoot({
          shells: runShellsRef.current + safeBonusShells,
          pearls: runPearlsRef.current + safeBonusPearls,
          artifacts: foundArtifacts,
        });
        return;
      }

      // Endless Waves Base Defense mode: record time, waves & kills in Ranking + Cloud and award survival loot
      if (hud.isEndlessMode) {
        if (hud.wave > 0) {
          setDailyState((prev) =>
            incrementDailyMissionProgress(prev, 'clear_stage_or_waves', hud.wave)
          );
        }
        const curOpts = optionsRef.current;
        const currentPuzzlesTotal =
          loadPuzzleProgress().unlockedPieces.length +
          loadPuzzle5x5Progress().unlockedPieces.length +
          loadPuzzleSpongeProgress().unlockedPieces.length;
        const result = recordRunInRanking({
          name: curOpts.playerName,
          score: hud.score,
          stage: ENDLESS_STAGE_ID,
          wave: hud.wave,
          victory: false,
          defeatedCount: hud.defeatedCount,
          careerKills: careerKillsRef.current,
          maxMultikill: hud.maxMultikill,
          survivalSeconds: hud.elapsedSeconds,
          puzzlesOwned: currentPuzzlesTotal,
          fishSpecies: curOpts.fish.species ?? 'guardian',
          fishColor: curOpts.fish.bodyColor,
          fishPattern: curOpts.fish.pattern,
          fishOutfit: curOpts.fish.outfit,
          fishHat: curOpts.fish.hat,
        });
        setRankingEntries(result.entries);
        setLastRunId(result.entryId);
        setLastRunRank(result.rank);
        setLastRunKillsRank(result.stageKillsRank);

        const signedInUser = authUserRef.current;
        if (signedInUser) {
          void syncDailyRecordToCloud(
            signedInUser,
            result.entry,
            curOpts.fish,
            false
          )
            .then((didWrite) => {
              setLastSyncedDate(getLastDailySyncDate(signedInUser.uid));
              if (didWrite) {
                setCloudStatus({
                  kind: 'info',
                  text: getTranslations(curOpts.language).rankingSyncSaved(1),
                });
                void refreshCloudRecords(signedInUser.uid);
              }
            })
            .catch((err) => {
              console.error('Endless daily record sync error:', err);
              setCloudStatus({
                kind: 'error',
                text: getTranslations(curOpts.language).rankingSyncError,
              });
            });
        }

        const baseSum = computeBaseSummary(baseRef.current);
        const bonusSilver = hud.wave * 6 + hud.endlessBossCount * 15;
        let bonusGold = hud.endlessBossCount;
        let survivalShells = Math.round(
          (15 + hud.wave * 10 + hud.endlessBossCount * 25) * baseSum.missionShellMult
        );
        let survivalPearls = Math.round(
          (hud.endlessBossCount * 2 + Math.floor(hud.wave / 3)) * baseSum.missionPearlMult
        );

        let updatedShop = shopRef.current;
        if (hud.isWinterEventMode) {
          const runSnowflakes =
            hud.winterSnowflakesEarned + hud.wave * 8 + hud.endlessBossCount * 25;
          const winterRes = recordWinterRunMilestones(
            updatedShop,
            hud.wave,
            runSnowflakes
          );
          updatedShop = winterRes.state;
          survivalShells += winterRes.bonusShells;
          survivalPearls += winterRes.bonusPearls;
          bonusGold += winterRes.bonusGold;
          setLastRunWinterReward({
            snowflakes: winterRes.totalSnowflakesAdded,
            milestones: winterRes.newlyClaimed,
          });
        } else {
          setLastRunWinterReward(null);
        }

        if (bonusSilver > 0 || bonusGold > 0) {
          updatedShop = awardShopCurrency(updatedShop, bonusSilver, bonusGold);
        }
        if (updatedShop !== shopRef.current) {
          shopRef.current = updatedShop;
          setShop(updatedShop);
        }

        const rawArtifacts = rollMissionArtifacts({
          stage: Math.min(10, Math.max(1, hud.wave)),
          victory: hud.wave >= 5,
          isFreeRoam: false,
          kills: hud.defeatedCount,
          freeRoamElites: hud.endlessBossCount,
        });
        const foundArtifacts: ArtifactCostMap = {};
        const artMult = mythicPuzzleBonusesRef.current.doubleArtifacts ? 2 : 1;
        for (const [k, v] of Object.entries(rawArtifacts)) {
          if (v && v > 0) {
            foundArtifacts[k as BaseArtifactId] = v * artMult;
          }
        }

        setBaseState((prev) => {
          const next = awardBaseResources(
            prev,
            survivalShells,
            survivalPearls,
            foundArtifacts
          );
          baseRef.current = next;
          return next;
        });
        setLastRunCoins({
          silver: runSilverRef.current + bonusSilver,
          gold: runGoldRef.current + bonusGold,
        });
        setLastRunBaseLoot({
          shells: runShellsRef.current + survivalShells,
          pearls: runPearlsRef.current + survivalPearls,
          artifacts: foundArtifacts,
        });
        return;
      }

      const curOpts = optionsRef.current;
      const currentPuzzlesTotal =
        loadPuzzleProgress().unlockedPieces.length +
        loadPuzzle5x5Progress().unlockedPieces.length +
        loadPuzzleSpongeProgress().unlockedPieces.length;
      const result = recordRunInRanking({
        name: curOpts.playerName,
        score: hud.score,
        stage: hud.stage,
        wave: hud.wave,
        victory: hud.phase === 'VICTORY',
        defeatedCount: hud.defeatedCount,
        careerKills: careerKillsRef.current,
        maxMultikill: hud.maxMultikill,
        survivalSeconds: hud.elapsedSeconds,
        puzzlesOwned: currentPuzzlesTotal,
        fishSpecies: curOpts.fish.species ?? 'guardian',
        fishColor: curOpts.fish.bodyColor,
        fishPattern: curOpts.fish.pattern,
        fishOutfit: curOpts.fish.outfit,
        fishHat: curOpts.fish.hat,
      });
      setRankingEntries(result.entries);
      setLastRunId(result.entryId);
      setLastRunRank(result.rank);
      setLastRunKillsRank(result.stageKillsRank);

      const signedInUser = authUserRef.current;
      if (signedInUser) {
        void syncDailyRecordToCloud(
          signedInUser,
          result.entry,
          curOpts.fish,
          false
        )
          .then((didWrite) => {
            setLastSyncedDate(getLastDailySyncDate(signedInUser.uid));
            if (didWrite) {
              setCloudStatus({
                kind: 'info',
                text: getTranslations(curOpts.language).rankingSyncSaved(1),
              });
              void refreshCloudRecords(signedInUser.uid);
            }
          })
          .catch((err) => {
            console.error('Daily record sync error:', err);
            setCloudStatus({
              kind: 'error',
              text: getTranslations(curOpts.language).rankingSyncError,
            });
          });
      }

      if (hud.phase === 'VICTORY') {
        setDailyState((prev) => {
          const withStage = incrementDailyMissionProgress(
            prev,
            'clear_stage_or_waves',
            5
          );
          return incrementDailyMissionProgress(withStage, 'defeat_boss', 1);
        });
        const progRes = recordStageClear(progressionRef.current, hud.stage);
        progressionRef.current = progRes.state;
        setProgression(progRes.state);
        setNewlyUnlockedStage(progRes.newlyUnlockedStage);
        setNewlyUnlockedSpecies(progRes.newlyUnlockedSpecies);

        // Award +1 Gold Coin for defeating the Boss (or clearing a Chase stage) + bonus Silver
        const bonusSilver = hud.isChaseMode
          ? Math.max(10, Math.round(hud.chaseRings * 2))
          : 5;
        setShop((prev) => {
          const next = awardShopCurrency(prev, bonusSilver, 1);
          shopRef.current = next;
          return next;
        });
        setLastRunCoins({
          silver: runSilverRef.current + bonusSilver,
          gold: 1,
        });

        // Award mission completion Muszle, Perły & Rare Found Artifacts for Base Hub progression!
        const baseSum = computeBaseSummary(baseRef.current);
        const victoryShells = Math.round((28 + hud.stage * 12) * baseSum.missionShellMult);
        const victoryPearls = Math.max(
          2,
          Math.round((2 + Math.ceil(hud.stage / 2)) * baseSum.missionPearlMult)
        );
        const rawArtifacts = rollMissionArtifacts({
          stage: hud.stage,
          victory: true,
          isFreeRoam: false,
          kills: hud.defeatedCount,
        });
        const foundArtifacts: ArtifactCostMap = {};
        const artMult = mythicPuzzleBonusesRef.current.doubleArtifacts ? 2 : 1;
        for (const [k, v] of Object.entries(rawArtifacts)) {
          if (v && v > 0) {
            foundArtifacts[k as BaseArtifactId] = v * artMult;
          }
        }
        setBaseState((prev) => {
          const next = awardBaseResources(prev, victoryShells, victoryPearls, foundArtifacts);
          baseRef.current = next;
          return next;
        });
        setLastRunBaseLoot({
          shells: runShellsRef.current + victoryShells,
          pearls: runPearlsRef.current + victoryPearls,
          artifacts: foundArtifacts,
        });

        setAchievementsState((prev) => {
          const res = applyAchievementUpdate(prev, {
            clearedStage: hud.stage,
            puzzleCount: currentPuzzlesTotal,
            runScore: hud.score,
            runSeconds: hud.elapsedSeconds,
          });
          if (res.newlyUnlocked.length > 0) {
            window.setTimeout(
              () => queueUnlockedAchievements(res.newlyUnlocked),
              1200
            );
          }
          return res.changed ? res.state : prev;
        });
      } else {
        const chaseBonusSilver =
          hud.isChaseMode && hud.chaseRings > 0 ? hud.chaseRings : 0;
        if (chaseBonusSilver > 0) {
          setShop((prev) => {
            const next = awardShopCurrency(prev, chaseBonusSilver, 0);
            shopRef.current = next;
            return next;
          });
        }
        const defeatShells = Math.max(8, Math.round(hud.chaseRings * 2 + hud.wave * 4));
        const foundArtifacts = rollMissionArtifacts({
          stage: hud.stage,
          victory: false,
          isFreeRoam: false,
          kills: hud.defeatedCount,
        });
        setBaseState((prev) => {
          const next = awardBaseResources(prev, defeatShells, 0, foundArtifacts);
          baseRef.current = next;
          return next;
        });
        setLastRunCoins({
          silver: runSilverRef.current + chaseBonusSilver,
          gold: 0,
        });
        setLastRunBaseLoot({
          shells: runShellsRef.current + defeatShells,
          pearls: runPearlsRef.current,
          artifacts: foundArtifacts,
        });
      }
    }
  }, [
    hud.phase,
    hud.score,
    hud.stage,
    hud.wave,
    hud.defeatedCount,
    hud.maxMultikill,
    hud.elapsedSeconds,
    hud.isChaseMode,
    hud.isFreeRoamMode,
    hud.isEndlessMode,
    hud.isWinterEventMode,
    hud.winterSnowflakesEarned,
    hud.endlessBossCount,
    hud.freeRoamEliteKills,
    hud.chaseRings,
    queueUnlockedAchievements,
    refreshCloudRecords,
  ]);

  const handleUpdateOptions = useCallback((next: GameOptions) => {
    setOptions(next);
    engineRef.current?.applyOptions(next);
    try {
      window.localStorage.setItem(OPTIONS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handlePlayStage = useCallback((stage: StageNumber) => {
    if (!isStageUnlocked(progressionRef.current, stage)) {
      return;
    }
    const baseReq = getStageBaseRequirement(stage, baseRef.current);
    if (!baseReq.isMet) {
      soundEngine.playUiClick();
      setBaseInitialTab('build');
      setBaseOpen(true);
      return;
    }
    runRecordedRef.current = false;
    chestRolledRef.current = false;
    prevRunKillsRef.current = 0;
    prevRunSecondsRef.current = 0;
    prevRunFlawlessRef.current = 0;
    prevRunXpRef.current = 0;
    prevFreeRoamElitesRef.current = 0;
    runSilverRef.current = 0;
    runGoldRef.current = 0;
    runShellsRef.current = 0;
    runPearlsRef.current = 0;
    setLastRunCoins(null);
    setLastRunBaseLoot(null);
    setLastRunWinterReward(null);
    setLastRunRank(null);
    setLastRunKillsRank(null);
    setLastAwardedPiece(null);
    setLastAwardedAlbum(null);
    setJustUnlockedSkin(false);
    setNewlyUnlockedStage(null);
    setNewlyUnlockedSpecies(null);
    setPendingChestReward(null);
    setLastRunChestReward(null);
    setOptionsOpen(false);
    setRankingOpen(false);
    setPuzzleOpen(false);
    setAchievementsOpen(false);
    setShopOpen(false);
    setBaseOpen(false);
    setDailyOpen(false);

    // Consume any armed 1-stage Super Boosts right when launching the stage
    const consumed = consumeArmedStageBoosts(shopRef.current);
    shopRef.current = consumed.state;
    setShop(consumed.state);
    engineRef.current?.applyFishProfile(fishProfileRef.current);
    engineRef.current?.applyShopUpgrades(consumed.state);
    engineRef.current?.applyBaseState(baseRef.current);
    engineRef.current?.applyPuzzleBonuses(mythicPuzzleBonusesRef.current);
    engineRef.current?.startNewGame(stage, true, consumed.activeBoosts);
  }, []);

  const handlePlayFreeRoam = useCallback(() => {
    soundEngine.playUiClick();
    runRecordedRef.current = false;
    chestRolledRef.current = false;
    prevRunKillsRef.current = 0;
    prevRunSecondsRef.current = 0;
    prevRunFlawlessRef.current = 0;
    prevRunXpRef.current = 0;
    prevFreeRoamElitesRef.current = 0;
    runSilverRef.current = 0;
    runGoldRef.current = 0;
    runShellsRef.current = 0;
    runPearlsRef.current = 0;
    setLastRunCoins(null);
    setLastRunBaseLoot(null);
    setLastRunWinterReward(null);
    setLastRunRank(null);
    setLastRunKillsRank(null);
    setLastAwardedPiece(null);
    setLastAwardedAlbum(null);
    setJustUnlockedSkin(false);
    setNewlyUnlockedStage(null);
    setNewlyUnlockedSpecies(null);
    setPendingChestReward(null);
    setLastRunChestReward(null);
    setOptionsOpen(false);
    setRankingOpen(false);
    setPuzzleOpen(false);
    setAchievementsOpen(false);
    setShopOpen(false);
    setBaseOpen(false);
    setDailyOpen(false);
    setDailyState((prev) =>
      incrementDailyMissionProgress(prev, 'base_or_freeroam', 1)
    );

    const consumed = consumeArmedStageBoosts(shopRef.current);
    shopRef.current = consumed.state;
    setShop(consumed.state);
    engineRef.current?.applyFishProfile(fishProfileRef.current);
    engineRef.current?.applyShopUpgrades(consumed.state);
    engineRef.current?.applyBaseState(baseRef.current);
    engineRef.current?.applyPuzzleBonuses(mythicPuzzleBonusesRef.current);
    engineRef.current?.startFreeRoam(consumed.activeBoosts);
  }, []);

  const handlePlayEndlessWaves = useCallback(() => {
    soundEngine.playUiClick();
    runRecordedRef.current = false;
    chestRolledRef.current = false;
    prevRunKillsRef.current = 0;
    prevRunSecondsRef.current = 0;
    prevRunFlawlessRef.current = 0;
    prevRunXpRef.current = 0;
    prevFreeRoamElitesRef.current = 0;
    runSilverRef.current = 0;
    runGoldRef.current = 0;
    runShellsRef.current = 0;
    runPearlsRef.current = 0;
    setLastRunCoins(null);
    setLastRunBaseLoot(null);
    setLastRunWinterReward(null);
    setLastRunRank(null);
    setLastRunKillsRank(null);
    setLastAwardedPiece(null);
    setLastAwardedAlbum(null);
    setJustUnlockedSkin(false);
    setNewlyUnlockedStage(null);
    setNewlyUnlockedSpecies(null);
    setPendingChestReward(null);
    setLastRunChestReward(null);
    setOptionsOpen(false);
    setRankingOpen(false);
    setPuzzleOpen(false);
    setAchievementsOpen(false);
    setShopOpen(false);
    setBaseOpen(false);
    setDailyOpen(false);

    const consumed = consumeArmedStageBoosts(shopRef.current);
    shopRef.current = consumed.state;
    setShop(consumed.state);
    engineRef.current?.applyFishProfile(fishProfileRef.current);
    engineRef.current?.applyShopUpgrades(consumed.state);
    engineRef.current?.applyBaseState(baseRef.current);
    engineRef.current?.applyPuzzleBonuses(mythicPuzzleBonusesRef.current);
    engineRef.current?.startEndlessWaves(consumed.activeBoosts);
  }, []);

  const handlePlayWinterEvent = useCallback(() => {
    soundEngine.playUiClick();
    runRecordedRef.current = false;
    chestRolledRef.current = false;
    prevRunKillsRef.current = 0;
    prevRunSecondsRef.current = 0;
    prevRunFlawlessRef.current = 0;
    prevRunXpRef.current = 0;
    prevFreeRoamElitesRef.current = 0;
    runSilverRef.current = 0;
    runGoldRef.current = 0;
    runShellsRef.current = 0;
    runPearlsRef.current = 0;
    setLastRunCoins(null);
    setLastRunBaseLoot(null);
    setLastRunWinterReward(null);
    setLastRunRank(null);
    setLastRunKillsRank(null);
    setLastAwardedPiece(null);
    setLastAwardedAlbum(null);
    setJustUnlockedSkin(false);
    setNewlyUnlockedStage(null);
    setNewlyUnlockedSpecies(null);
    setPendingChestReward(null);
    setLastRunChestReward(null);
    setOptionsOpen(false);
    setRankingOpen(false);
    setPuzzleOpen(false);
    setAchievementsOpen(false);
    setShopOpen(false);
    setBaseOpen(false);
    setDailyOpen(false);

    const consumed = consumeArmedStageBoosts(shopRef.current);
    shopRef.current = consumed.state;
    setShop(consumed.state);
    engineRef.current?.applyFishProfile(fishProfileRef.current);
    engineRef.current?.applyShopUpgrades(consumed.state);
    engineRef.current?.applyBaseState(baseRef.current);
    engineRef.current?.applyPuzzleBonuses(mythicPuzzleBonusesRef.current);
    engineRef.current?.startWinterEvent(consumed.activeBoosts);
  }, []);

  const handleExitFreeRoamSafely = useCallback(() => {
    soundEngine.playUiClick();
    engineRef.current?.exitFreeRoamSafely();
  }, []);

  const handleOpenChest = useCallback(() => {
    engineRef.current?.openVictoryChest();
  }, []);

  const handleContinueFromChest = useCallback(() => {
    setPendingChestReward(null);
    engineRef.current?.finishChestToVictory();
  }, []);

  const handleEquipChestCosmetic = useCallback(
    (reward: Extract<ChestRewardResult, { kind: 'cosmetic' }>) => {
      handleUpdateOptions({
        ...optionsRef.current,
        fish: {
          ...optionsRef.current.fish,
          [reward.slot]: reward.value,
        },
      });
    },
    [handleUpdateOptions]
  );

  const handleSkipIntro = useCallback(() => {
    engineRef.current?.skipIntro();
  }, []);

  const handleReturnToMenu = useCallback(() => {
    soundEngine.playUiClick();
    setPendingChestReward(null);
    setOptionsOpen(false);
    setRankingOpen(false);
    setPuzzleOpen(false);
    setAchievementsOpen(false);
    setShopOpen(false);
    setBaseOpen(false);
    setDailyOpen(false);
    engineRef.current?.returnToTitle();
  }, []);

  const handleTogglePause = useCallback(() => {
    engineRef.current?.togglePause();
  }, []);

  const handleToggleAutoFire = useCallback(() => {
    soundEngine.playUiClick();
    handleUpdateOptions({ ...options, autoFire: !options.autoFire });
  }, [options, handleUpdateOptions]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = !options.muted;
    handleUpdateOptions({ ...options, muted: nextMuted });
    if (!nextMuted) {
      soundEngine.startAmbience();
      soundEngine.playUiClick();
    }
  }, [options, handleUpdateOptions]);

  const pauseIfPlaying = useCallback(() => {
    if (hud.phase === 'PLAYING') {
      wasPlayingBeforeModalRef.current = true;
      engineRef.current?.togglePause();
    } else if (
      !optionsOpen &&
      !rankingOpen &&
      !puzzleOpen &&
      !achievementsOpen &&
      !shopOpen &&
      !baseOpen &&
      !worldMapOpen &&
      !cardsOpen &&
      !dailyOpen &&
      !testPanelOpen
    ) {
      wasPlayingBeforeModalRef.current = false;
    }
  }, [
    hud.phase,
    optionsOpen,
    rankingOpen,
    puzzleOpen,
    achievementsOpen,
    shopOpen,
    baseOpen,
    worldMapOpen,
    cardsOpen,
    dailyOpen,
    testPanelOpen,
  ]);

  const resumeIfPausedByModal = useCallback(() => {
    if (wasPlayingBeforeModalRef.current) {
      wasPlayingBeforeModalRef.current = false;
      engineRef.current?.togglePause();
    }
  }, []);

  const handleOpenOptions = useCallback(
    (tab: 'fish' | 'audio' = 'fish') => {
      soundEngine.playUiClick();
      pauseIfPlaying();
      setRankingOpen(false);
      setPuzzleOpen(false);
      setAchievementsOpen(false);
      setShopOpen(false);
      setBaseOpen(false);
      setWorldMapOpen(false);
      setCardsOpen(false);
      setTestPanelOpen(false);
      setOptionsInitialTab(tab);
      setOptionsOpen(true);
    },
    [pauseIfPlaying]
  );

  const handleCloseOptions = useCallback(() => {
    setOptionsOpen(false);
    resumeIfPausedByModal();
  }, [resumeIfPausedByModal]);

  const handleReplayIntroTutorial = useCallback(() => {
    setOptionsOpen(false);
    setRankingOpen(false);
    setPuzzleOpen(false);
    setAchievementsOpen(false);
    setShopOpen(false);
    setCardsOpen(false);
    setTestPanelOpen(false);
    setIntroTutorialOpen(true);
  }, []);

  const handleFinishIntroTutorialToMenu = useCallback(() => {
    setIntroTutorialOpen(false);
    resumeIfPausedByModal();
  }, [resumeIfPausedByModal]);

  const handleStartStage1FromTutorial = useCallback(() => {
    setIntroTutorialOpen(false);
    wasPlayingBeforeModalRef.current = false;
    handlePlayStage(1);
  }, [handlePlayStage]);

  const handleStartFreeRoamFromTutorial = useCallback(() => {
    setIntroTutorialOpen(false);
    wasPlayingBeforeModalRef.current = false;
    handlePlayFreeRoam();
  }, [handlePlayFreeRoam]);

  const handleOpenRanking = useCallback(
    (stageFilter?: RankingStageFilter, metric?: RankingMetric) => {
      soundEngine.playUiClick();
      pauseIfPlaying();
      setOptionsOpen(false);
      setPuzzleOpen(false);
      setAchievementsOpen(false);
      setShopOpen(false);
      setCardsOpen(false);
      setTestPanelOpen(false);
      setRankingEntries(loadRanking());
      setRankingInitialStage(
        stageFilter ?? (hud.phase === 'TITLE' ? 'all' : hud.stage)
      );
      setRankingInitialMetric(metric ?? (hud.isEndlessMode ? 'endless' : 'score'));
      setRankingOpen(true);
      void refreshCloudRecords(authUserRef.current?.uid ?? null);
    },
    [pauseIfPlaying, hud.phase, hud.stage, hud.isEndlessMode, refreshCloudRecords]
  );

  const handleCloseRanking = useCallback(() => {
    setRankingOpen(false);
    resumeIfPausedByModal();
  }, [resumeIfPausedByModal]);

  const handleOpenPuzzle = useCallback(
    (album?: PuzzleAlbumId) => {
      soundEngine.playUiClick();
      pauseIfPlaying();
      setOptionsOpen(false);
      setRankingOpen(false);
      setAchievementsOpen(false);
      setShopOpen(false);
      setCardsOpen(false);
      setDailyOpen(false);
      setTestPanelOpen(false);
      setPuzzleProgress(loadPuzzleProgress());
      setPuzzle5x5Progress(loadPuzzle5x5Progress());
      setPuzzleSpongeProgress(loadPuzzleSpongeProgress());
      setPuzzleInitialAlbum(album ?? getAlbumForStage(hud.stage));
      setPuzzleOpen(true);
    },
    [pauseIfPlaying, hud.stage]
  );

  const handleClosePuzzle = useCallback(() => {
    setPuzzleOpen(false);
    resumeIfPausedByModal();
  }, [resumeIfPausedByModal]);

  const handleClaimPuzzleMilestone = useCallback(
    (album: PuzzleAlbumId, threshold: number) => {
      const res = claimPuzzleMilestone(album, threshold);
      if (!res) return;
      soundEngine.playAchievementUnlock();
      if (album === 'doryFriends5x5') {
        setPuzzle5x5Progress(res.progress);
      } else if (album === 'sponge10x10') {
        setPuzzleSpongeProgress(res.progress);
      } else {
        setPuzzleProgress(res.progress);
      }
      const { reward } = res;
      if (reward.shells > 0 || reward.pearls > 0 || reward.artifacts) {
        setBaseState((prev) => {
          const next = awardBaseResources(
            prev,
            reward.shells,
            reward.pearls,
            reward.artifacts
          );
          baseRef.current = next;
          engineRef.current?.applyBaseState(next);
          return next;
        });
      }
      if (reward.goldCoins > 0) {
        setShop((prev) => {
          const next = awardShopCurrency(prev, 0, reward.goldCoins);
          shopRef.current = next;
          return next;
        });
      }
    },
    []
  );

  const handleOpenAchievements = useCallback(() => {
    soundEngine.playUiClick();
    pauseIfPlaying();
    setOptionsOpen(false);
    setRankingOpen(false);
    setPuzzleOpen(false);
    setShopOpen(false);
    setCardsOpen(false);
    setTestPanelOpen(false);
    setAchievementsState((prev) => markAllAchievementsSeen(prev));
    setAchievementsOpen(true);
  }, [pauseIfPlaying]);

  const handleCloseAchievements = useCallback(() => {
    setAchievementsOpen(false);
    resumeIfPausedByModal();
  }, [resumeIfPausedByModal]);

  const handleOpenShop = useCallback(
    (category: ShopCategory = 'all') => {
      soundEngine.playUiClick();
      pauseIfPlaying();
      setOptionsOpen(false);
      setRankingOpen(false);
      setPuzzleOpen(false);
      setAchievementsOpen(false);
      setBaseOpen(false);
      setCardsOpen(false);
      setTestPanelOpen(false);
      setShopInitialCategory(category);
      setShopOpen(true);
    },
    [pauseIfPlaying]
  );

  const handleCloseShop = useCallback(() => {
    setShopOpen(false);
    resumeIfPausedByModal();
  }, [resumeIfPausedByModal]);

  const handleOpenBase = useCallback(
    (tab: BaseHubTab = 'grid') => {
      soundEngine.playUiClick();
      pauseIfPlaying();
      setOptionsOpen(false);
      setRankingOpen(false);
      setPuzzleOpen(false);
      setAchievementsOpen(false);
      setShopOpen(false);
      setWorldMapOpen(false);
      setCardsOpen(false);
      setTestPanelOpen(false);
      setBaseInitialTab(tab);
      setBaseOpen(true);
    },
    [pauseIfPlaying]
  );

  const handleCloseBase = useCallback(() => {
    setBaseOpen(false);
    resumeIfPausedByModal();
  }, [resumeIfPausedByModal]);

  const handleOpenWorldMap = useCallback(() => {
    soundEngine.playUiClick();
    pauseIfPlaying();
    setOptionsOpen(false);
    setRankingOpen(false);
    setPuzzleOpen(false);
    setAchievementsOpen(false);
    setShopOpen(false);
    setBaseOpen(false);
    setCardsOpen(false);
    setTestPanelOpen(false);
    setWorldMapOpen(true);
  }, [pauseIfPlaying]);

  const handleCloseWorldMap = useCallback(() => {
    setWorldMapOpen(false);
    resumeIfPausedByModal();
  }, [resumeIfPausedByModal]);

  const handleOpenCards = useCallback(() => {
    soundEngine.playUiClick();
    pauseIfPlaying();
    setOptionsOpen(false);
    setRankingOpen(false);
    setPuzzleOpen(false);
    setAchievementsOpen(false);
    setShopOpen(false);
    setBaseOpen(false);
    setWorldMapOpen(false);
    setTestPanelOpen(false);
    setCardDropToast(null);
    setCardCollection((prev) => {
      const next = markAllCardsSeen(prev);
      cardCollectionRef.current = next;
      return next;
    });
    setCardsOpen(true);
  }, [pauseIfPlaying]);

  const handleCloseCards = useCallback(() => {
    setCardsOpen(false);
    resumeIfPausedByModal();
  }, [resumeIfPausedByModal]);

  const handleOpenDaily = useCallback(() => {
    soundEngine.playUiClick();
    pauseIfPlaying();
    setOptionsOpen(false);
    setRankingOpen(false);
    setPuzzleOpen(false);
    setAchievementsOpen(false);
    setShopOpen(false);
    setBaseOpen(false);
    setWorldMapOpen(false);
    setCardsOpen(false);
    setTestPanelOpen(false);
    setDailyState(loadDailySystemState());
    setDailyOpen(true);
  }, [pauseIfPlaying]);

  const handleCloseDaily = useCallback(() => {
    setDailyOpen(false);
    resumeIfPausedByModal();
  }, [resumeIfPausedByModal]);

  const handleOpenTestPanel = useCallback(() => {
    if (!isTestPanelAuthorized(authUserRef.current)) return;
    soundEngine.playUiClick();
    pauseIfPlaying();
    setOptionsOpen(false);
    setRankingOpen(false);
    setPuzzleOpen(false);
    setAchievementsOpen(false);
    setShopOpen(false);
    setBaseOpen(false);
    setWorldMapOpen(false);
    setCardsOpen(false);
    setDailyOpen(false);
    setTestPanelOpen(true);
  }, [pauseIfPlaying]);

  const handleCloseTestPanel = useCallback(() => {
    setTestPanelOpen(false);
    resumeIfPausedByModal();
  }, [resumeIfPausedByModal]);

  const updateBaseAndSync = useCallback((next: BaseState) => {
    baseRef.current = next;
    setBaseState(next);
    engineRef.current?.applyBaseState(next);
    const user = authUserRef.current;
    if (user?.emailVerified) {
      void syncOwnWorldBaseToCloud(user, {
        playerName: optionsRef.current.playerName,
        base: next,
        baseSkin: shopRef.current.equippedBaseSkin,
        fishProfile: fishProfileRef.current,
        appearance: optionsRef.current.fish,
      }).catch((err) => {
        console.error('World base update sync error:', err);
      });
    }
  }, []);

  const applyDailyRewardPayload = useCallback(
    (reward: DailyRewardPayload) => {
      if (reward.shells || reward.pearls || reward.artifacts) {
        const nextBase = awardBaseResources(
          baseRef.current,
          reward.shells ?? 0,
          reward.pearls ?? 0,
          reward.artifacts
        );
        updateBaseAndSync(nextBase);
      }
      if (reward.silverCoins || reward.goldCoins) {
        setShop((prev) => {
          const next = awardShopCurrency(
            prev,
            reward.silverCoins ?? 0,
            reward.goldCoins ?? 0
          );
          shopRef.current = next;
          engineRef.current?.applyShopUpgrades(next);
          return next;
        });
      }
      if (reward.bonusCardMinRarity) {
        const cardRes = grantDailyBonusCard(
          cardCollectionRef.current,
          reward.bonusCardMinRarity
        );
        cardCollectionRef.current = cardRes.state;
        setCardCollection(cardRes.state);
        engineRef.current?.triggerCardDropFireworks(undefined, undefined, false);
        setCardDropToast({
          card: cardRes.card,
          isNew: cardRes.isNew,
          copyCount: cardRes.state.owned[cardRes.card.id] ?? 1,
        });
      }
    },
    [updateBaseAndSync]
  );

  const handleClaimDailyLogin = useCallback(() => {
    setDailyState((prev) => {
      const res = claimDailyLoginReward(prev);
      if (!res.claimedDay) return res.state;
      soundEngine.playAchievementUnlock();
      const reward = res.claimedDay.reward;
      window.setTimeout(() => applyDailyRewardPayload(reward), 0);
      return res.state;
    });
  }, [applyDailyRewardPayload]);

  const handleClaimDailyMission = useCallback(
    (missionId: DailyMissionId) => {
      setDailyState((prev) => {
        const res = claimDailyMissionReward(prev, missionId);
        if (!res.mission) return res.state;
        soundEngine.playAchievementUnlock();
        const reward = res.mission.reward;
        window.setTimeout(() => applyDailyRewardPayload(reward), 0);
        return res.state;
      });
    },
    [applyDailyRewardPayload]
  );

  const handleClaimDailyAllBonus = useCallback(() => {
    setDailyState((prev) => {
      const res = claimDailyAllBonus(prev);
      if (!res.reward) return res.state;
      soundEngine.playAchievementUnlock();
      const reward = res.reward;
      window.setTimeout(() => applyDailyRewardPayload(reward), 0);
      return res.state;
    });
  }, [applyDailyRewardPayload]);

  const handleCollectBasePassive = useCallback(() => {
    const res = collectPassiveBaseResources(baseRef.current);
    updateBaseAndSync(res.state);
    setDailyState((prev) =>
      incrementDailyMissionProgress(prev, 'base_or_freeroam', 1)
    );
  }, [updateBaseAndSync]);

  const handleUpgradeBaseHub = useCallback(() => {
    const res = upgradeBaseHub(baseRef.current);
    if (res.ok) updateBaseAndSync(res.state);
  }, [updateBaseAndSync]);

  const handleSpeedUpBase = useCallback(() => {
    const res = speedUpBaseUpgrade(baseRef.current);
    if (res.ok) updateBaseAndSync(res.state);
  }, [updateBaseAndSync]);

  const handleBuildStructure = useCallback(
    (buildingId: BaseBuildingId, row: number, col: number) => {
      const res = buildStructureOnTile(baseRef.current, buildingId, row, col);
      if (res.ok) updateBaseAndSync(res.state);
    },
    [updateBaseAndSync]
  );

  const handleQuickBuildStructure = useCallback(
    (buildingId: BaseBuildingId): boolean => {
      const tile = findFirstFreeTile(baseRef.current);
      if (!tile) return false;
      const res = buildStructureOnTile(
        baseRef.current,
        buildingId,
        tile.row,
        tile.col
      );
      if (res.ok) updateBaseAndSync(res.state);
      return res.ok;
    },
    [updateBaseAndSync]
  );

  const handleUpgradeBuilding = useCallback(
    (row: number, col: number) => {
      const res = upgradeBuildingOnTile(baseRef.current, row, col);
      if (res.ok) updateBaseAndSync(res.state);
    },
    [updateBaseAndSync]
  );

  const handleSpeedUpBuilding = useCallback(
    (row: number, col: number) => {
      const res = speedUpBuildingConstruction(baseRef.current, row, col);
      if (res.ok) updateBaseAndSync(res.state);
    },
    [updateBaseAndSync]
  );

  const handleRecruitAlly = useCallback(
    (allyId: BaseAllyId): boolean => {
      const res = recruitAlly(baseRef.current, allyId);
      if (res.ok) updateBaseAndSync(res.state);
      return res.ok;
    },
    [updateBaseAndSync]
  );

  const handleUpgradeAlly = useCallback(
    (allyId: BaseAllyId) => {
      const res = upgradeRecruitedAlly(baseRef.current, allyId);
      if (res.ok) updateBaseAndSync(res.state);
    },
    [updateBaseAndSync]
  );

  const handlePlaceAlly = useCallback(
    (allyId: BaseAllyId, row: number, col: number) => {
      const res = placeAllyOnTile(baseRef.current, allyId, row, col);
      if (res.ok) updateBaseAndSync(res.state);
    },
    [updateBaseAndSync]
  );

  const handleToggleEquipAlly = useCallback(
    (allyId: BaseAllyId) => {
      const res = toggleEquipAllyForMission(baseRef.current, allyId);
      if (res.ok) updateBaseAndSync(res.state);
    },
    [updateBaseAndSync]
  );

  const handleBuyDecor = useCallback(
    (decorId: BaseDecorId): boolean => {
      const res = buyDecorItem(baseRef.current, decorId);
      if (res.ok) updateBaseAndSync(res.state);
      return res.ok;
    },
    [updateBaseAndSync]
  );

  const handlePlaceDecor = useCallback(
    (decorId: BaseDecorId, row: number, col: number) => {
      const res = placeDecorOnTile(baseRef.current, decorId, row, col);
      if (res.ok) updateBaseAndSync(res.state);
    },
    [updateBaseAndSync]
  );

  const handleRemoveTileEntity = useCallback(
    (row: number, col: number) => {
      const res = removeEntityFromTile(baseRef.current, row, col);
      if (res.ok) updateBaseAndSync(res.state);
    },
    [updateBaseAndSync]
  );

  const handleExchangeSilverForShells = useCallback(
    (silverCost: number, shellsGain: number, pearlsGain: number): boolean => {
      const spend = spendShopSilver(shopRef.current, silverCost);
      if (!spend.ok) return false;
      shopRef.current = spend.state;
      setShop(spend.state);
      const nextBase = awardBaseResources(baseRef.current, shellsGain, pearlsGain);
      updateBaseAndSync(nextBase);
      return true;
    },
    [updateBaseAndSync]
  );

  const handleBuyShopDrone = useCallback(() => {
    const res = buyShopDrone(shopRef.current);
    if (!res.ok) return;
    shopRef.current = res.state;
    setShop(res.state);
    engineRef.current?.applyShopUpgrades(res.state);
    soundEngine.playAchievementUnlock();
  }, []);

  const handleBuyShopDamage = useCallback(() => {
    const res = buyShopDamageUpgrade(shopRef.current);
    if (!res.ok) return;
    shopRef.current = res.state;
    setShop(res.state);
    engineRef.current?.applyShopUpgrades(res.state);
    soundEngine.playAchievementUnlock();
  }, []);

  const handleBuyStageBoost = useCallback((boostId: StageBoostId) => {
    const res = buyStageBoost(shopRef.current, boostId);
    if (!res.ok) return;
    shopRef.current = res.state;
    setShop(res.state);
    engineRef.current?.applyShopUpgrades(res.state);
    soundEngine.playUiClick();
  }, []);

  const handleBuyHolidayItem = useCallback(
    (itemId: HolidayShopItemId): boolean => {
      const res = buyHolidayItem(shopRef.current, itemId);
      if (!res.ok || !res.def) return false;
      shopRef.current = res.state;
      setShop(res.state);
      // Immediately equip the newly bought holiday outfit or hat!
      handleUpdateOptions({
        ...optionsRef.current,
        fish: {
          ...optionsRef.current.fish,
          [res.def.slot]: res.def.value,
        },
      });
      soundEngine.playAchievementUnlock();
      return true;
    },
    [handleUpdateOptions]
  );

  const handleEquipHolidayCosmetic = useCallback(
    (slot: 'outfit' | 'hat', value: FishOutfitId | FishHatId) => {
      soundEngine.playUiClick();
      handleUpdateOptions({
        ...optionsRef.current,
        fish: {
          ...optionsRef.current.fish,
          [slot]: value,
        },
      });
    },
    [handleUpdateOptions]
  );

  const handleBuyBaseSkin = useCallback(
    (skinId: PurchasableBaseSkinId): boolean => {
      const res = buyBaseSkin(shopRef.current, skinId);
      if (!res.ok) return false;
      shopRef.current = res.state;
      setShop(res.state);
      soundEngine.playAchievementUnlock();
      const user = authUserRef.current;
      if (user?.emailVerified) {
        void syncOwnWorldBaseToCloud(user, {
          playerName: optionsRef.current.playerName,
          base: baseRef.current,
          baseSkin: res.state.equippedBaseSkin,
          fishProfile: fishProfileRef.current,
          appearance: optionsRef.current.fish,
        }).catch((err) => {
          console.error('World base skin purchase sync error:', err);
        });
      }
      return true;
    },
    []
  );

  const handleEquipBaseSkin = useCallback((skinId: BaseSkinId) => {
    const next = equipBaseSkin(shopRef.current, skinId);
    shopRef.current = next;
    setShop(next);
    soundEngine.playUiClick();
    const user = authUserRef.current;
    if (user?.emailVerified) {
      void syncOwnWorldBaseToCloud(user, {
        playerName: optionsRef.current.playerName,
        base: baseRef.current,
        baseSkin: next.equippedBaseSkin,
        fishProfile: fishProfileRef.current,
        appearance: optionsRef.current.fish,
      }).catch((err) => {
        console.error('World base skin equip sync error:', err);
      });
    }
  }, []);

  const handleExchangeSnowflakesForGifts = useCallback((): boolean => {
    const spend = spendSnowflakes(
      shopRef.current,
      getEffectiveHolidayGiftPackCost()
    );
    if (!spend.ok) return false;
    const withSilver = awardShopCurrency(spend.state, HOLIDAY_GIFT_PACK_SILVER, 0);
    shopRef.current = withSilver;
    setShop(withSilver);
    const nextBase = awardBaseResources(
      baseRef.current,
      HOLIDAY_GIFT_PACK_SHELLS,
      HOLIDAY_GIFT_PACK_PEARLS
    );
    updateBaseAndSync(nextBase);
    soundEngine.playAchievementUnlock();
    return true;
  }, [updateBaseAndSync]);

  // --- Discreet Test Tools handlers (strictly authorized for test account) ---
  const handleTestSetFishLevel = useCallback((level: number) => {
    if (!isTestPanelAuthorized(authUserRef.current)) return;
    const next = setFishProfileLevel(fishProfileRef.current, level);
    fishProfileRef.current = next;
    setFishProfile(next);
    engineRef.current?.applyFishProfile(next);
    const user = authUserRef.current;
    if (user?.emailVerified) {
      void syncOwnWorldBaseToCloud(user, {
        playerName: optionsRef.current.playerName,
        base: baseRef.current,
        baseSkin: shopRef.current.equippedBaseSkin,
        fishProfile: next,
        appearance: optionsRef.current.fish,
      }).catch((err) => console.error('World base level sync error:', err));
    }
  }, []);

  const handleTestSetBaseLevel = useCallback(
    (level: number) => {
      if (!isTestPanelAuthorized(authUserRef.current)) return;
      const next = setBaseLevelDirect(baseRef.current, level);
      updateBaseAndSync(next);
    },
    [updateBaseAndSync]
  );

  const handleTestFinishConstructions = useCallback(() => {
    if (!isTestPanelAuthorized(authUserRef.current)) return;
    const next = finishAllConstructionsInstantly(baseRef.current);
    updateBaseAndSync(next);
  }, [updateBaseAndSync]);

  const handleTestSetMaxStage = useCallback(
    (stage: StageNumber, clearUpTo: boolean) => {
      if (!isTestPanelAuthorized(authUserRef.current)) return;
      const next = setStageUnlockForTesting(stage, clearUpTo);
      progressionRef.current = next;
      setProgression(next);
    },
    []
  );

  const handleTestRecruitAllAllies = useCallback(() => {
    if (!isTestPanelAuthorized(authUserRef.current)) return;
    const next = recruitAllAlliesForTesting(baseRef.current);
    updateBaseAndSync(next);
  }, [updateBaseAndSync]);

  const handleTestBuildAllStructures = useCallback(() => {
    if (!isTestPanelAuthorized(authUserRef.current)) return;
    const next = buildAllStructuresForTesting(baseRef.current);
    updateBaseAndSync(next);
  }, [updateBaseAndSync]);

  const handleTestAddCurrencies = useCallback(
    (grant: {
      silver?: number;
      gold?: number;
      snowflakes?: number;
      shells?: number;
      pearls?: number;
    }) => {
      if (!isTestPanelAuthorized(authUserRef.current)) return;
      let nextShop = shopRef.current;
      if (grant.silver || grant.gold) {
        nextShop = awardShopCurrency(
          nextShop,
          grant.silver ?? 0,
          grant.gold ?? 0
        );
      }
      if (grant.snowflakes) {
        nextShop = awardSnowflakes(nextShop, grant.snowflakes);
      }
      if (nextShop !== shopRef.current) {
        shopRef.current = nextShop;
        setShop(nextShop);
        engineRef.current?.applyShopUpgrades(nextShop);
      }
      if (grant.shells || grant.pearls) {
        const nextBase = awardBaseResources(
          baseRef.current,
          grant.shells ?? 0,
          grant.pearls ?? 0
        );
        updateBaseAndSync(nextBase);
      }
    },
    [updateBaseAndSync]
  );

  const handleTestAddArtifacts = useCallback(
    (amounts: Partial<Record<BaseArtifactId, number>>) => {
      if (!isTestPanelAuthorized(authUserRef.current)) return;
      const nextBase = awardBaseResources(baseRef.current, 0, 0, amounts);
      updateBaseAndSync(nextBase);
    },
    [updateBaseAndSync]
  );

  const handleTestGrantAllSkins = useCallback(() => {
    if (!isTestPanelAuthorized(authUserRef.current)) return;
    const nextShop = grantAllBaseSkinsForTesting(shopRef.current);
    shopRef.current = nextShop;
    setShop(nextShop);
  }, []);

  const handleTestGrantAllHolidayItems = useCallback(() => {
    if (!isTestPanelAuthorized(authUserRef.current)) return;
    const nextShop = grantAllHolidayItemsForTesting(shopRef.current);
    shopRef.current = nextShop;
    setShop(nextShop);
  }, []);

  const handleTestCompletePuzzles = useCallback(() => {
    if (!isTestPanelAuthorized(authUserRef.current)) return;
    setPuzzleProgress(completePuzzleAlbumForTesting('dory10x10'));
    setPuzzle5x5Progress(completePuzzleAlbumForTesting('doryFriends5x5'));
    setPuzzleSpongeProgress(completePuzzleAlbumForTesting('sponge10x10'));
  }, []);

  const handleTestMaxChestUpgrades = useCallback(() => {
    if (!isTestPanelAuthorized(authUserRef.current)) return;
    const next = maxOutChestLootForTesting(chestLootRef.current);
    chestLootRef.current = next;
    setChestLoot(next);
    engineRef.current?.applyPermanentUpgrades(next.permanentUpgrades);
  }, []);

  const handleTestGrantCard = useCallback(
    (pool: 'standard' | 'holiday' | 'all') => {
      if (!isTestPanelAuthorized(authUserRef.current)) return;
      if (pool === 'all') {
        const next = unlockAllCardsForTesting(cardCollectionRef.current);
        cardCollectionRef.current = next;
        setCardCollection(next);
        engineRef.current?.triggerCardDropFireworks(undefined, undefined, false);
        return;
      }
      const res = grantRandomCardForTesting(cardCollectionRef.current, pool);
      cardCollectionRef.current = res.state;
      setCardCollection(res.state);
      engineRef.current?.triggerCardDropFireworks(
        undefined,
        undefined,
        res.card.category === 'holiday'
      );
      setCardDropToast({
        card: res.card,
        isNew: res.isNew,
        copyCount: res.state.owned[res.card.id] ?? 1,
      });
    },
    []
  );

  const handleSpendSkillPoint = useCallback((skillId: FishSkillId) => {
    const res = spendFishSkillPoint(fishProfileRef.current, skillId);
    if (!res.ok) return;
    fishProfileRef.current = res.state;
    setFishProfile(res.state);
    engineRef.current?.applyFishProfile(res.state);
    soundEngine.playLevelUp();
  }, []);

  const handleResetFishSkills = useCallback(() => {
    const next = resetFishSkills(fishProfileRef.current);
    fishProfileRef.current = next;
    setFishProfile(next);
    engineRef.current?.applyFishProfile(next);
    soundEngine.playUiClick();
  }, []);

  const handleEquipDory = useCallback(() => {
    handleUpdateOptions({
      ...optionsRef.current,
      fish: {
        ...optionsRef.current.fish,
        bodyColor: 'dory',
      },
    });
  }, [handleUpdateOptions]);

  const handleEquipClownfish = useCallback(() => {
    handleUpdateOptions({
      ...optionsRef.current,
      fish: {
        ...optionsRef.current.fish,
        bodyColor: 'clownfish',
      },
    });
  }, [handleUpdateOptions]);

  const handleEquipSpongeHero = useCallback(() => {
    soundEngine.playAchievementUnlock();
    handleUpdateOptions({
      ...optionsRef.current,
      fish: {
        ...optionsRef.current.fish,
        species: 'sponge_hero',
      },
    });
  }, [handleUpdateOptions]);

  const handleEquipPineappleBase = useCallback(() => {
    const next = equipBaseSkin(shopRef.current, 'pineapple_reef', true);
    shopRef.current = next;
    setShop(next);
    soundEngine.playAchievementUnlock();
    const user = authUserRef.current;
    if (user?.emailVerified) {
      void syncOwnWorldBaseToCloud(user, {
        playerName: optionsRef.current.playerName,
        base: baseRef.current,
        baseSkin: next.equippedBaseSkin,
        fishProfile: fishProfileRef.current,
        appearance: optionsRef.current.fish,
      }).catch((err) => {
        console.error('World base pineapple skin equip sync error:', err);
      });
    }
  }, []);

  const handleResetRanking = useCallback(() => {
    const fresh = resetPlayerRanking();
    setRankingEntries(fresh);
    careerKillsRef.current = 0;
    setCareerKills(0);
    setLastRunId(null);
    setLastRunRank(null);
    setLastRunKillsRank(null);
  }, []);

  const handleSignInGoogle = useCallback(async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Google sign-in error:', err);
    }
  }, []);

  const handleSignOutGoogle = useCallback(async () => {
    try {
      await signOutUser();
    } catch (err) {
      console.error('Google sign-out error:', err);
    }
  }, []);

  const handleSyncTodayNow = useCallback(async () => {
    const user = authUserRef.current;
    if (!user || isSyncingDaily) return;
    setIsSyncingDaily(true);
    setCloudStatus(null);
    const copy = getTranslations(optionsRef.current.language);
    try {
      const { syncedCount, checkedStages } = await syncLocalBestOncePerDay(
        user,
        loadRanking(),
        optionsRef.current.fish,
        true,
        totalPuzzlesOwnedRef.current,
        careerKillsRef.current
      );
      setLastSyncedDate(getLastDailySyncDate(user.uid));
      await refreshCloudRecords(user.uid);
      if (checkedStages === 0) {
        setCloudStatus({ kind: 'info', text: copy.rankingSyncNoRuns });
      } else if (syncedCount > 0) {
        setCloudStatus({
          kind: 'info',
          text: copy.rankingSyncSaved(syncedCount),
        });
      } else {
        setCloudStatus({ kind: 'info', text: copy.rankingSyncUpToDate });
      }
    } catch (err) {
      console.error('Manual daily sync error:', err);
      setCloudStatus({ kind: 'error', text: copy.rankingSyncError });
    } finally {
      setIsSyncingDaily(false);
    }
  }, [isSyncingDaily, refreshCloudRecords]);

  const handleRefreshCloud = useCallback(() => {
    void refreshCloudRecords(authUserRef.current?.uid ?? null);
  }, [refreshCloudRecords]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const engine = engineRef.current;
      if (!engine) return;

      if (
        document.activeElement &&
        (document.activeElement.tagName === 'INPUT' ||
          document.activeElement.tagName === 'TEXTAREA')
      ) {
        if (e.key === 'Escape' && optionsOpen) {
          handleCloseOptions();
        }
        return;
      }

      if (introTutorialOpen) {
        return;
      }

      if (optionsOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          handleCloseOptions();
        }
        return;
      }

      if (rankingOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          handleCloseRanking();
        }
        return;
      }

      if (puzzleOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          handleClosePuzzle();
        }
        return;
      }

      if (achievementsOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          handleCloseAchievements();
        }
        return;
      }

      if (shopOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          handleCloseShop();
        }
        return;
      }

      if (baseOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          handleCloseBase();
        }
        return;
      }

      if (worldMapOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          handleCloseWorldMap();
        }
        return;
      }

      if (cardsOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          handleCloseCards();
        }
        return;
      }

      if (dailyOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          handleCloseDaily();
        }
        return;
      }

      if (testPanelOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          handleCloseTestPanel();
        }
        return;
      }

      if (
        e.ctrlKey &&
        e.shiftKey &&
        (e.key === 'T' || e.key === 't') &&
        isTestPanelAuthorized(authUserRef.current)
      ) {
        e.preventDefault();
        handleOpenTestPanel();
        return;
      }

      if (hud.phase === 'INTRO') {
        if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') {
          e.preventDefault();
          engine.skipIntro();
        }
        return;
      }

      if (hud.phase === 'CHEST') {
        if (
          hud.chestPhase === 'READY' &&
          (e.key === ' ' || e.key === 'Enter')
        ) {
          e.preventDefault();
          engine.openVictoryChest();
        }
        return;
      }

      if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
        if (hud.phase === 'PLAYING' || hud.phase === 'PAUSED') {
          e.preventDefault();
          engine.togglePause();
        }
        return;
      }

      if (
        (e.key === 'f' || e.key === 'F') &&
        hud.phase === 'PLAYING' &&
        !hud.isChaseMode
      ) {
        e.preventDefault();
        handleToggleAutoFire();
        return;
      }

      if (
        hud.phase === 'PLAYING' &&
        (e.key === ' ' ||
          e.key === 'ArrowUp' ||
          e.key === 'ArrowDown' ||
          e.key === 'ArrowLeft' ||
          e.key === 'ArrowRight')
      ) {
        e.preventDefault();
      }

      engine.setKeyState(e.key, true);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      engineRef.current?.setKeyState(e.key, false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [
    hud.phase,
    hud.isChaseMode,
    hud.chestPhase,
    introTutorialOpen,
    optionsOpen,
    rankingOpen,
    puzzleOpen,
    achievementsOpen,
    shopOpen,
    baseOpen,
    worldMapOpen,
    cardsOpen,
    dailyOpen,
    testPanelOpen,
    handleCloseOptions,
    handleCloseRanking,
    handleClosePuzzle,
    handleCloseAchievements,
    handleCloseShop,
    handleCloseBase,
    handleCloseWorldMap,
    handleCloseCards,
    handleCloseDaily,
    handleCloseTestPanel,
    handleOpenTestPanel,
    handleToggleAutoFire,
  ]);

  const mapPointerNormalized = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      nx: (clientX - rect.left) / rect.width,
      ny: (clientY - rect.top) / rect.height,
    };
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (hud.isFreeRoamMode && e.pointerType === 'touch') return;
      const coords = mapPointerNormalized(e.clientX, e.clientY);
      if (coords) {
        engineRef.current?.setPointerNormalized(coords.nx, coords.ny);
      }
    },
    [mapPointerNormalized, hud.isFreeRoamMode]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (hud.phase === 'CHEST' && hud.chestPhase === 'READY') {
        engineRef.current?.openVictoryChest();
        return;
      }
      if (hud.isFreeRoamMode && e.pointerType === 'touch') return;
      const coords = mapPointerNormalized(e.clientX, e.clientY);
      if (coords) {
        engineRef.current?.setPointerNormalized(coords.nx, coords.ny);
      }
      engineRef.current?.setPointerDown(true);
    },
    [mapPointerNormalized, hud.phase, hud.chestPhase, hud.isFreeRoamMode]
  );

  const handlePointerUp = useCallback(() => {
    engineRef.current?.setPointerDown(false);
  }, []);

  const handlePointerLeave = useCallback(() => {
    engineRef.current?.setPointerLeave();
  }, []);

  const modalActive =
    introTutorialOpen ||
    optionsOpen ||
    rankingOpen ||
    puzzleOpen ||
    achievementsOpen ||
    shopOpen ||
    baseOpen ||
    worldMapOpen ||
    cardsOpen ||
    dailyOpen ||
    testPanelOpen ||
    pendingChestReward !== null;
  const droneRank = chestLoot.permanentUpgrades.droneFish;
  const chestDroneCount =
    droneRank >= 5
      ? 4
      : droneRank >= 4
      ? 3
      : droneRank >= 2
      ? 2
      : droneRank >= 1
      ? 1
      : 0;
  const unlockedAchievementIds = Object.keys(
    achievementsState.unlocked
  ) as AchievementId[];
  const achievementCount = unlockedAchievementIds.length;
  const hasUnseenAchievement = unlockedAchievementIds.some(
    (id) => !achievementsState.seenIds.includes(id)
  );
  const stageStory = t.stages[hud.stage];
  const nextStage: StageNumber | null = getNextStageNumber(hud.stage);
  const victoryAlbum: PuzzleAlbumId =
    lastAwardedAlbum ?? getAlbumForStage(hud.stage);
  const victoryIs5x5 = victoryAlbum === 'doryFriends5x5';
  const victoryIsSponge = victoryAlbum === 'sponge10x10';
  const victoryPuzzleCount = victoryIs5x5
    ? puzzle5x5Progress.unlockedPieces.length
    : victoryIsSponge
    ? puzzleSpongeProgress.unlockedPieces.length
    : puzzleProgress.unlockedPieces.length;
  const victoryPuzzleTotal = victoryIs5x5
    ? PUZZLE_5X5_TOTAL_PIECES
    : PUZZLE_TOTAL_PIECES;

  return (
    <main className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[#0284c7]">
      {/* Compact Slim Top Menu placed STRICTLY ABOVE the battle screen */}
      <TopBattleBar
        hud={hud}
        fishProfile={fishProfile}
        shop={shop}
        base={baseState}
        bestScore={bestScore}
        puzzleCount={puzzleProgress.unlockedPieces.length}
        puzzle5x5Count={puzzle5x5Progress.unlockedPieces.length}
        achievementCount={achievementCount}
        hasUnseenAchievement={hasUnseenAchievement}
        muted={options.muted}
        language={options.language}
        onToggleMute={handleToggleMute}
        onTogglePause={handleTogglePause}
        onToggleAutoFire={handleToggleAutoFire}
        onOpenBase={() => handleOpenBase('grid')}
        onOpenProfile={() => handleOpenOptions('fish')}
        onOpenShop={() => handleOpenShop('all')}
        onOpenPuzzle={handleOpenPuzzle}
        onOpenAchievements={handleOpenAchievements}
        onOpenOptions={() => handleOpenOptions('audio')}
        onOpenRanking={() => handleOpenRanking()}
      />

      {/* Full-Screen Preloader while all Pixar artwork images decode on startup */}
      {loaderVisible && (
        <LoadingScreen
          loaded={assetsLoaded}
          total={assetsTotal}
          fadingOut={loaderFading}
          language={options.language}
        />
      )}

      {/* Construction Completed Toast */}
      {constructionToast && !activeAchievementToast && levelUpToast === null && (
        <div className="pointer-events-none fixed top-11 left-1/2 z-50 w-auto max-w-[300px] -translate-x-1/2">
          <button
            type="button"
            onClick={() => {
              setConstructionToast(null);
              handleOpenBase('grid');
            }}
            className="animate-comic-pop pointer-events-auto flex items-center gap-2 rounded-xl border-2 border-[#020617]/70 bg-cyan-300/90 backdrop-blur-[2px] px-3 py-1.5 text-left shadow-[2px_2px_0_rgba(2,6,23,0.4)] cursor-pointer"
          >
            <Hammer className="h-3.5 w-3.5 shrink-0 text-slate-950" />
            <span className="font-display text-[11px] sm:text-xs font-black text-slate-950 truncate">
              {options.language === 'pl'
                ? `Ukończono w Bazie: ${constructionToast}`
                : `Base Completed: ${constructionToast}`}
            </span>
          </button>
        </div>
      )}

      {/* Compact, Semi-Transparent Fish Profile Level-Up Toast (never obscures battle) */}
      {levelUpToast !== null && !activeAchievementToast && (
        <div className="pointer-events-none fixed top-11 left-1/2 z-50 w-auto max-w-[260px] -translate-x-1/2">
          <button
            type="button"
            onClick={() => {
              setLevelUpToast(null);
              handleOpenOptions('fish');
            }}
            className="animate-comic-pop pointer-events-auto flex items-center gap-2 rounded-xl border-2 border-[#020617]/70 bg-[#4ade80]/75 backdrop-blur-[2px] px-3 py-1 text-left shadow-[2px_2px_0_rgba(2,6,23,0.4)] opacity-85 hover:opacity-100 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-slate-950" />
            <span className="font-display text-[11px] sm:text-xs font-black text-slate-950 truncate">
              {t.profileLevelUpToast(levelUpToast)}
            </span>
          </button>
        </div>
      )}

      {/* Compact, Semi-Transparent Achievement Unlocked Toast (never blocks battle view) */}
      {activeAchievementToast && (
        <div className="pointer-events-none fixed top-11 left-1/2 z-50 w-auto max-w-[235px] sm:max-w-[275px] -translate-x-1/2">
          <button
            type="button"
            onClick={handleOpenAchievements}
            className="animate-comic-pop pointer-events-auto flex w-full items-center gap-2 rounded-xl border-2 border-[#020617]/70 bg-[#fef08a]/75 backdrop-blur-[2px] px-2.5 py-1.5 text-left shadow-[2px_2px_0_rgba(2,6,23,0.4)] opacity-85 transition-opacity duration-200 hover:opacity-100 cursor-pointer"
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#020617]/80 bg-[#4ade80]/85 text-slate-950">
              <AchievementIcon id={activeAchievementToast} className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="flex items-center gap-1 text-[8px] sm:text-[9px] font-black uppercase tracking-wider text-emerald-900">
                <Award className="h-2.5 w-2.5 shrink-0" />
                {t.achievementUnlockedTag}
              </p>
              <p className="font-display text-[11px] sm:text-xs font-black text-slate-950 truncate">
                {t.achievements[activeAchievementToast].title}
              </p>
            </div>
          </button>
        </div>
      )}

      {/* Brief Holographic Collectible Card Drop Toast (paired with canvas fireworks) */}
      {cardDropToast && (
        <div className="pointer-events-none fixed top-14 right-3 sm:right-5 z-50 w-auto max-w-[270px]">
          <button
            type="button"
            onClick={handleOpenCards}
            className={`animate-comic-pop pointer-events-auto flex w-full items-center gap-2.5 rounded-2xl border-2 px-3 py-2 text-left shadow-[0_12px_32px_rgba(2,6,23,0.55)] backdrop-blur-md cursor-pointer transition-transform hover:scale-[1.02] ${
              cardDropToast.card.category === 'holiday'
                ? 'border-rose-300/80 bg-gradient-to-r from-[#1e1b4b]/90 via-[#4c0519]/90 to-[#0c4a6e]/90'
                : 'border-amber-300/80 bg-gradient-to-r from-[#082f49]/92 via-[#1e1b4b]/92 to-[#064e3b]/92'
            }`}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 via-yellow-200 to-cyan-300 text-slate-950 shadow-inner">
              {cardDropToast.card.category === 'holiday' ? (
                <Snowflake className="h-4.5 w-4.5" />
              ) : (
                <Layers className="h-4.5 w-4.5" />
              )}
            </div>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-wider text-amber-200">
                <Sparkles className="h-2.5 w-2.5 shrink-0" />
                {cardDropToast.card.category === 'holiday'
                  ? options.language === 'pl'
                    ? '❄️ Karta Świąteczna!'
                    : '❄️ Holiday Card!'
                  : cardDropToast.isNew
                  ? options.language === 'pl'
                    ? 'Nowa Karta do Albumu!'
                    : 'New Album Card!'
                  : options.language === 'pl'
                  ? `Karta x${cardDropToast.copyCount}!`
                  : `Card x${cardDropToast.copyCount}!`}
              </p>
              <p className="font-display text-xs sm:text-sm font-black text-white truncate">
                {options.language === 'pl'
                  ? cardDropToast.card.namePl
                  : cardDropToast.card.nameEn}
              </p>
              <p className="text-[10px] text-cyan-200/85 truncate">
                #{String(cardDropToast.card.number).padStart(2, '0')} · HP{' '}
                {cardDropToast.card.hp}
              </p>
            </div>
          </button>
        </div>
      )}

      {/* Dedicated Full-Remaining-Viewport Underwater Battle Area */}
      <div
        ref={battleContainerRef}
        className="relative flex-1 min-h-0 w-full overflow-hidden"
      >
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          className={`block h-full w-full touch-none ${
            hud.phase === 'PLAYING' && !modalActive
              ? hud.isChaseMode || hud.isHybridFinalMode || hud.isFreeRoamMode
                ? 'cursor-crosshair'
                : 'cursor-none'
              : hud.phase === 'CHEST' && hud.chestPhase === 'READY'
              ? 'cursor-pointer'
              : 'cursor-default'
          }`}
        />

        {/* In-Battle Overlays */}
        {hud.phase !== 'TITLE' && (
          <BattleOverlays
            hud={hud}
            language={options.language}
            onSkipIntro={handleSkipIntro}
            onOpenChest={handleOpenChest}
          />
        )}

        {/* Free-Roam Multi-Touch Virtual Joystick + Fire & Turbo Controls */}
        {hud.phase === 'PLAYING' && hud.isFreeRoamMode && !modalActive && (
          <FreeRoamControls
            language={options.language}
            turboEnergy={hud.chaseTurboEnergy}
            turboActive={hud.chaseTurboActive}
            onMoveChange={(dx, dy) =>
              engineRef.current?.setFreeRoamMoveInput(dx, dy)
            }
            onFireHoldChange={(held) =>
              engineRef.current?.setFreeRoamFireHeld(held)
            }
            onTurboHoldChange={(held) =>
              engineRef.current?.setChaseTurboHeld(held)
            }
          />
        )}

        {/* Joyful Pop-Art Comic Start Menu with Strict 1 -> 10 Sequential Stage Unlocking */}
        {hud.phase === 'TITLE' && !modalActive && (
          <StartMenu
            options={options}
            fishProfile={fishProfile}
            progression={progression}
            shop={shop}
            base={baseState}
            bestScore={bestScore}
            puzzleCount={puzzleProgress.unlockedPieces.length}
            puzzle5x5Count={puzzle5x5Progress.unlockedPieces.length}
            puzzleSpongeCount={puzzleSpongeProgress.unlockedPieces.length}
            dailyClaimableCount={dailyClaimableCount}
            achievementCount={achievementCount}
            hasUnseenAchievement={hasUnseenAchievement}
            cardsOwnedCount={cardsOwnedCount}
            cardsTotalCount={COLLECTIBLE_CARDS_TOTAL}
            hasUnseenCard={hasUnseenCard}
            isTester={isTester}
            onPlayStage={handlePlayStage}
            onPlayFreeRoam={handlePlayFreeRoam}
            onPlayEndlessWaves={handlePlayEndlessWaves}
            onPlayWinterEvent={handlePlayWinterEvent}
            onOpenDaily={handleOpenDaily}
            onOpenBase={handleOpenBase}
            onOpenTutorial={handleReplayIntroTutorial}
            onOpenShop={() => handleOpenShop('all')}
            onOpenHolidayShop={() => handleOpenShop('holiday')}
            onOpenPuzzle={handleOpenPuzzle}
            onOpenAchievements={handleOpenAchievements}
            onOpenCards={handleOpenCards}
            onOpenTestPanel={isTester ? handleOpenTestPanel : undefined}
            onOpenCustomize={() => handleOpenOptions('fish')}
            onOpenRanking={() => handleOpenRanking('all', 'score')}
            onOpenOptions={() => handleOpenOptions('audio')}
            onOpenWorldMap={handleOpenWorldMap}
          />
        )}
      </div>

      {/* Ultra-Slim Active Upgrades / Chase Turbo Footer strictly BELOW the battle canvas */}
      {hud.phase !== 'TITLE' && (
        <BottomPowersBar
          hud={hud}
          language={options.language}
          onTurboHoldChange={(held) => engineRef.current?.setChaseTurboHeld(held)}
          onExitFreeRoam={handleExitFreeRoamSafely}
        />
      )}

      {/* Joyful Comic-Book Pause Menu Overlay */}
      {hud.phase === 'PAUSED' && !modalActive && (
        <div
          className="fixed inset-0 z-40 overflow-y-auto bg-[#03263d]/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pause-heading"
        >
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="comic-panel comic-joy-bg relative w-full max-w-sm overflow-hidden rounded-3xl p-6 text-center">
              <div className="comic-halftone-light pointer-events-none absolute inset-0 opacity-60" />
              <div className="relative z-10">
                <div
                  className={`comic-caption mx-auto inline-block -rotate-1 rounded-lg px-3 py-0.5 text-[11px] font-black text-slate-950 uppercase ${
                    hud.isWinterEventMode
                      ? 'bg-gradient-to-r from-[#bae6fd] to-[#e0f2fe]'
                      : 'bg-[#fde047]'
                  }`}
                >
                  {hud.isWinterEventMode
                    ? options.language === 'pl'
                      ? '❄️ Lodowa Jazda'
                      : '❄️ Ice Ride Event'
                    : hud.isEndlessMode
                    ? options.language === 'pl'
                      ? 'Nieskończone Fale'
                      : 'Endless Waves'
                    : hud.isFreeRoamMode
                    ? t.freeRoamBadge
                    : `${t.stage} ${getStageDisplayLabel(hud.stage)}`}
                </div>
                <h2
                  id="pause-heading"
                  className="comic-title-ink mt-2 font-display text-3xl font-black italic text-[#fef08a]"
                >
                  {t.paused}
                </h2>
                <p className="mt-1.5 inline-block rounded-lg border-2 border-[#020617] bg-[#fffdf0] px-3 py-1 text-xs sm:text-sm font-black text-slate-900">
                  {hud.isWinterEventMode
                    ? `${t.wave} ${hud.wave} · ${formatDuration(hud.elapsedSeconds)} · ❄ +${hud.winterSnowflakesEarned}`
                    : hud.isEndlessMode
                    ? `${t.wave} ${hud.wave} · ${formatDuration(hud.elapsedSeconds)} · ${hud.defeatedCount} KO`
                    : hud.isFreeRoamMode
                    ? `${t.freeRoamZones[hud.freeRoamZone]} · ${hud.defeatedCount} KO · ${hud.score.toLocaleString()} ${t.pts}`
                    : hud.isChaseMode || hud.isHybridFinalMode
                    ? `${Math.round(hud.chaseProgress * 100)}% · ${hud.score.toLocaleString()} ${t.pts}`
                    : `${t.wave} ${hud.wave}/${hud.totalWaves} · ${hud.score.toLocaleString()} ${t.pts}`}
                </p>

                <div className="mt-5 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={handleTogglePause}
                    className="comic-btn h-11 w-full rounded-xl bg-gradient-to-r from-[#4ade80] via-[#34d399] to-[#2dd4bf] font-display text-sm sm:text-base font-black text-slate-950 cursor-pointer whitespace-nowrap"
                  >
                    {t.resume}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenBase('grid')}
                    className="comic-btn inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6ee7b7] to-[#38bdf8] font-display text-xs sm:text-sm font-black text-slate-950 cursor-pointer whitespace-nowrap"
                  >
                    <Hammer className="h-4 w-4 shrink-0" />
                    {options.language === 'pl'
                      ? `Baza Rafy (P${baseState.baseLevel})`
                      : `Reef Base (L${baseState.baseLevel})`}
                    <span className="inline-flex items-center gap-1 rounded-md bg-white/85 px-1.5 py-0.5 font-mono-tabular text-[10px]">
                      <ShellIcon className="h-3.5 w-3.5 text-[7px]" />
                      {baseState.shells}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenShop(hud.isWinterEventMode ? 'holiday' : 'all')}
                    className="comic-btn inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#fef08a] to-[#fb923c] font-display text-xs sm:text-sm font-black text-slate-950 cursor-pointer whitespace-nowrap"
                  >
                    <ShoppingBag className="h-4 w-4 shrink-0" />
                    {t.shopBtn}
                    <span className="inline-flex items-center gap-1 rounded-md border-2 border-[#020617] bg-[#fffdf0] px-1.5 py-0.5 font-mono-tabular text-[10px]">
                      <SilverCoinIcon className="h-3.5 w-3.5 text-[7px]" />
                      {shop.silverCoins}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md border-2 border-[#020617] bg-[#fef08a] px-1.5 py-0.5 font-mono-tabular text-[10px]">
                      <GoldCoinIcon className="h-3.5 w-3.5 text-[7px]" />
                      {shop.goldCoins}
                    </span>
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenOptions('fish')}
                      className="comic-btn h-10 rounded-xl bg-[#fffdf0] text-slate-950 font-display text-xs font-black hover:bg-amber-100 cursor-pointer whitespace-nowrap"
                    >
                      {t.customizeFish}
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenCards}
                      className="comic-btn inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#67e8f9] to-[#fde047] text-slate-950 font-display text-xs font-black cursor-pointer whitespace-nowrap"
                    >
                      <Layers className="h-3.5 w-3.5 shrink-0" />
                      {options.language === 'pl' ? 'Karty' : 'Cards'} (
                      {cardsOwnedCount}/{COLLECTIBLE_CARDS_TOTAL})
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenPuzzle(getAlbumForStage(hud.stage))}
                    className="comic-btn h-9 w-full rounded-xl bg-[#7dd3fc] text-slate-950 font-display text-xs font-black hover:bg-sky-300 cursor-pointer whitespace-nowrap"
                  >
                    {t.puzzleBtn} (
                    {getAlbumForStage(hud.stage) === 'doryFriends5x5'
                      ? `${puzzle5x5Progress.unlockedPieces.length}/${PUZZLE_5X5_TOTAL_PIECES}`
                      : getAlbumForStage(hud.stage) === 'sponge10x10'
                      ? `${puzzleSpongeProgress.unlockedPieces.length}/${PUZZLE_TOTAL_PIECES}`
                      : `${puzzleProgress.unlockedPieces.length}/${PUZZLE_TOTAL_PIECES}`}
                    )
                  </button>

                  <div className="grid grid-cols-2 gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() =>
                        hud.isWinterEventMode
                          ? handlePlayWinterEvent()
                          : hud.isEndlessMode
                          ? handlePlayEndlessWaves()
                          : hud.isFreeRoamMode
                          ? handlePlayFreeRoam()
                          : handlePlayStage(hud.stage)
                      }
                      className="comic-btn h-10 rounded-xl bg-[#fde047] text-slate-950 font-display text-xs font-black hover:bg-amber-300 cursor-pointer whitespace-nowrap"
                    >
                      {t.restart}
                    </button>
                    <button
                      type="button"
                      onClick={handleReturnToMenu}
                      className="comic-btn h-10 rounded-xl bg-rose-300 text-slate-950 font-display text-xs font-black hover:bg-rose-400 cursor-pointer whitespace-nowrap"
                    >
                      {t.backToMenu}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Joyful Comic-Book Stage Victory / Game Over Modal */}
      {(hud.phase === 'VICTORY' || hud.phase === 'GAME_OVER') && !modalActive && (
        <div
          className="fixed inset-0 z-40 overflow-y-auto bg-[#03263d]/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="endgame-heading"
        >
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="comic-panel comic-joy-bg animate-comic-pop relative w-full max-w-md overflow-hidden rounded-3xl p-6 sm:p-7 text-center">
              <div className="comic-halftone-light pointer-events-none absolute inset-0 opacity-60" />
              <div className="relative z-10">
                <span
                  className={`comic-caption inline-block -rotate-1 rounded-lg px-3 py-0.5 text-xs font-black uppercase ${
                    hud.isWinterEventMode
                      ? 'bg-gradient-to-r from-sky-300 via-cyan-200 to-rose-300 text-slate-950'
                      : hud.isEndlessMode
                      ? 'bg-gradient-to-r from-orange-400 to-amber-300 text-slate-950'
                      : hud.isFreeRoamMode
                      ? hud.phase === 'VICTORY'
                        ? 'bg-[#34d399] text-slate-950'
                        : 'bg-[#6ee7b7] text-slate-950'
                      : hud.phase === 'VICTORY'
                      ? 'bg-[#4ade80] text-slate-950'
                      : 'bg-rose-400 text-slate-950'
                  }`}
                >
                  {hud.isWinterEventMode
                    ? options.language === 'pl'
                      ? '❄️ EVENT ZIMOWY · LODOWA JAZDA'
                      : '❄️ WINTER EVENT · ICE RIDE'
                    : hud.isEndlessMode
                    ? options.language === 'pl'
                      ? 'NIESKOŃCZONE FALE · KONIEC OBRONY'
                      : 'ENDLESS WAVES · DEFENSE ENDED'
                    : hud.isFreeRoamMode
                    ? hud.phase === 'VICTORY'
                      ? t.freeRoamSafeExitBadge
                      : t.freeRoamDefeatBadge
                    : hud.phase === 'VICTORY'
                    ? stageStory.victoryBadge
                    : t.defeatBadge}
                </span>
                <h2
                  id="endgame-heading"
                  className="comic-title-ink mt-2 font-display text-3xl sm:text-4xl font-black italic text-[#fef08a]"
                >
                  {hud.isWinterEventMode
                    ? options.language === 'pl'
                      ? `Lodowa Jazda: Fala ${hud.wave}!`
                      : `Ice Ride: Wave ${hud.wave}!`
                    : hud.isEndlessMode
                    ? options.language === 'pl'
                      ? `Wytrzymano ${hud.wave} fal!`
                      : `Survived ${hud.wave} Waves!`
                    : hud.isFreeRoamMode
                    ? hud.phase === 'VICTORY'
                      ? t.freeRoamSafeExitTitle
                      : t.freeRoamDefeatTitle
                    : hud.phase === 'VICTORY'
                    ? stageStory.victoryTitle
                    : t.defeatTitle}
                </h2>
                <p className="comic-speech mt-2.5 rounded-2xl px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-900">
                  {hud.isEndlessMode
                    ? options.language === 'pl'
                      ? `Czas przetrwania: ${formatDuration(hud.elapsedSeconds)} · Pokonani wrogowie: ${hud.defeatedCount} · Pokonani Bossowie: ${hud.endlessBossCount}`
                      : `Survival Time: ${formatDuration(hud.elapsedSeconds)} · Enemies Defeated: ${hud.defeatedCount} · Bosses Cleared: ${hud.endlessBossCount}`
                    : hud.isFreeRoamMode
                    ? hud.phase === 'VICTORY'
                      ? t.freeRoamSafeExitBody
                      : t.freeRoamDefeatBody
                    : hud.phase === 'VICTORY'
                    ? stageStory.victoryBody
                    : hud.isChaseMode
                    ? t.chaseDefeatBody(
                        hud.stage,
                        Math.round(hud.chaseProgress * 100)
                      )
                    : t.defeatBody(hud.stage, hud.wave)}
                </p>

                {/* Newly Unlocked Stage / Species Celebration Badges */}
                {hud.phase === 'VICTORY' &&
                  !hud.isFreeRoamMode &&
                  (newlyUnlockedStage || newlyUnlockedSpecies) && (
                    <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
                      {newlyUnlockedStage && (
                        <span className="comic-caption animate-comic-burst inline-flex items-center gap-1 rounded-lg bg-[#fde047] px-2.5 py-1 font-display text-xs font-black text-slate-950">
                          <Sparkles className="h-3.5 w-3.5 shrink-0" />
                          {t.newStageUnlockedBanner(newlyUnlockedStage)}
                        </span>
                      )}
                      {newlyUnlockedSpecies && (
                        <span className="comic-caption inline-flex items-center gap-1 rounded-lg bg-[#4ade80] px-2.5 py-1 font-display text-xs font-black text-slate-950">
                          <Sparkles className="h-3.5 w-3.5 shrink-0" />
                          {t.newSpeciesUnlockedBanner(
                            t.fishSpecies[newlyUnlockedSpecies].name
                          )}
                        </span>
                      )}
                    </div>
                  )}

                {/* Victory Treasure Chest Loot Recap Banner */}
                {hud.phase === 'VICTORY' && !hud.isFreeRoamMode && (
                  <div className="comic-speech-yellow mt-3 rounded-2xl p-3 text-left">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Sparkles className="h-4 w-4 shrink-0 text-amber-700" />
                        <p className="text-xs font-black text-slate-950 leading-snug">
                          {lastRunChestReward?.kind === 'combat_upgrade'
                            ? `${t.permanentUpgrades[lastRunChestReward.upgradeId].title} (${t.permanentUpgrades[lastRunChestReward.upgradeId].effect(lastRunChestReward.newRank)})`
                            : lastRunChestReward?.kind === 'cosmetic'
                            ? `${t.chestRarityCosmetic}: ${t.chestCosmeticNames[lastRunChestReward.cosmeticId].title}`
                            : justUnlockedSkin
                            ? victoryIs5x5
                              ? t.puzzle5x5AllDoneBanner
                              : victoryIsSponge
                              ? t.puzzleSpongeAllDoneBanner
                              : t.puzzleAllDoneBanner
                            : lastAwardedPiece !== null
                            ? t.puzzleNewPieceBanner(
                                lastAwardedPiece + 1,
                                victoryPuzzleCount,
                                victoryPuzzleTotal
                              )
                            : victoryIs5x5
                            ? t.puzzle5x5AllDoneBanner
                            : victoryIsSponge
                            ? t.puzzleSpongeAllDoneBanner
                            : t.puzzleAllDoneBanner}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          lastRunChestReward?.kind === 'cosmetic' ||
                          lastRunChestReward?.kind === 'combat_upgrade'
                            ? handleOpenOptions('fish')
                            : handleOpenPuzzle(victoryAlbum)
                        }
                        className="comic-btn inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-[#38bdf8] px-2.5 text-[11px] font-black text-slate-950 cursor-pointer whitespace-nowrap"
                      >
                        <Puzzle className="h-3.5 w-3.5 shrink-0" />
                        {lastRunChestReward?.kind === 'cosmetic' ||
                        lastRunChestReward?.kind === 'combat_upgrade'
                          ? t.tabFish
                          : t.openPuzzleBtn}
                      </button>
                    </div>
                  </div>
                )}

                {/* Earned Silver, Gold, Muszle, Perły & Found Artifacts Recap Banner */}
                {((lastRunCoins && (lastRunCoins.silver > 0 || lastRunCoins.gold > 0)) ||
                  (lastRunBaseLoot &&
                    (lastRunBaseLoot.shells > 0 ||
                      lastRunBaseLoot.pearls > 0 ||
                      (lastRunBaseLoot.artifacts &&
                        Object.values(lastRunBaseLoot.artifacts).some(
                          (v) => (v ?? 0) > 0
                        ))))) && (
                  <div className="comic-speech mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#fffdf0] px-3.5 py-2 text-left">
                    <span className="text-xs font-black text-slate-950">
                      {options.language === 'pl' ? 'Łupy z wyprawy:' : 'Mission Loot:'}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {lastRunBaseLoot && lastRunBaseLoot.shells > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/60 bg-amber-50 px-1.5 py-0.5 font-mono-tabular text-[11px] font-black text-slate-950">
                          <ShellIcon className="h-3.5 w-3.5 text-[7px]" />
                          +{lastRunBaseLoot.shells}
                        </span>
                      )}
                      {lastRunBaseLoot && lastRunBaseLoot.pearls > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-fuchsia-400/60 bg-fuchsia-50 px-1.5 py-0.5 font-mono-tabular text-[11px] font-black text-slate-950">
                          <PearlIcon className="h-3.5 w-3.5 text-[7px]" />
                          +{lastRunBaseLoot.pearls}
                        </span>
                      )}
                      {lastRunBaseLoot?.artifacts &&
                        Object.entries(lastRunBaseLoot.artifacts).map(([aId, qty]) => {
                          if (!qty || qty <= 0) return null;
                          const def = BASE_ARTIFACT_DEFS[aId as BaseArtifactId];
                          return (
                            <span
                              key={aId}
                              className="inline-flex items-center gap-1 rounded-md border border-cyan-500/60 bg-cyan-50 px-1.5 py-0.5 font-mono-tabular text-[11px] font-black text-slate-950"
                            >
                              <span style={{ color: def.color }}>{def.symbol}</span>
                              +{qty} {options.language === 'pl' ? def.shortPl : def.shortEn}
                            </span>
                          );
                        })}
                      {lastRunCoins && lastRunCoins.silver > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-slate-400/60 bg-slate-100 px-1.5 py-0.5 font-mono-tabular text-[11px] font-black text-slate-950">
                          <SilverCoinIcon className="h-3.5 w-3.5 text-[7px]" />
                          +{lastRunCoins.silver}
                        </span>
                      )}
                      {lastRunCoins && lastRunCoins.gold > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/60 bg-[#fef08a] px-1.5 py-0.5 font-mono-tabular text-[11px] font-black text-slate-950">
                          <GoldCoinIcon className="h-3.5 w-3.5 text-[7px]" />
                          +{lastRunCoins.gold}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Festive Winter Event Snowflakes & Milestone Rewards Card */}
                {hud.isWinterEventMode && lastRunWinterReward && (
                  <div className="mt-3 rounded-2xl border-2 border-sky-300 bg-gradient-to-r from-[#0c4a6e] via-[#155e75] to-[#1e3a8a] p-3 text-left text-white shadow-sm">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <SnowflakeIcon className="h-5 w-5 text-xs" />
                        <div className="min-w-0">
                          <p className="font-display text-xs font-black text-sky-100 uppercase tracking-wide">
                            {options.language === 'pl'
                              ? 'Świąteczne Nagrody · Lodowa Jazda'
                              : 'Holiday Rewards · Ice Ride'}
                          </p>
                          <p className="font-mono-tabular text-sm font-black text-[#fde047]">
                            +{lastRunWinterReward.snowflakes}{' '}
                            {options.language === 'pl' ? 'Śnieżynek ❄' : 'Snowflakes ❄'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleOpenShop('holiday')}
                        className="comic-btn inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-gradient-to-r from-rose-400 to-amber-300 px-2.5 text-[11px] font-black text-slate-950 cursor-pointer whitespace-nowrap"
                      >
                        <Snowflake className="h-3.5 w-3.5 shrink-0" />
                        {options.language === 'pl' ? 'Sklep Świąteczny' : 'Holiday Shop'}
                      </button>
                    </div>
                    {lastRunWinterReward.milestones.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5 border-t border-white/20 pt-2">
                        {lastRunWinterReward.milestones.map((m) => (
                          <span
                            key={m.wave}
                            className="inline-flex items-center gap-1 rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-black text-amber-200"
                          >
                            🎁 {options.language === 'pl' ? m.titlePl : m.titleEn} (+{m.snowflakes}❄)
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="comic-speech mt-3.5 grid grid-cols-2 gap-3 rounded-2xl p-3.5 text-left">
                  <div>
                    <p className="text-[11px] font-black text-slate-600">
                      {hud.isEndlessMode
                        ? options.language === 'pl'
                          ? 'Wytrzymane fale'
                          : 'Waves Survived'
                        : t.finalScore}
                    </p>
                    <p className="font-mono-tabular text-lg font-black text-amber-700">
                      {hud.isEndlessMode
                        ? `${options.language === 'pl' ? 'Fala' : 'Wave'} ${hud.wave}`
                        : `${hud.score.toLocaleString()} ${t.pts}`}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-black text-slate-600">
                      {hud.isEndlessMode
                        ? options.language === 'pl'
                          ? 'Ranking Nieskończonych Fal'
                          : 'Endless Waves Rank'
                        : hud.isFreeRoamMode
                        ? `${t.level} · XP`
                        : `${t.yourRank} (${t.stage} ${getStageDisplayLabel(hud.stage)})`}
                    </p>
                    <p className="font-mono-tabular text-lg font-black text-sky-700">
                      {hud.isFreeRoamMode ? (
                        <>
                          LVL {fishProfile.level}
                          <span className="ml-1.5 text-xs font-black text-emerald-700">
                            (+{hud.runXpEarned} XP)
                          </span>
                        </>
                      ) : (
                        <>
                          {lastRunRank ? `#${lastRunRank}` : '—'}
                          {lastRunKillsRank ? (
                            <span className="ml-1.5 text-xs font-black text-rose-600">
                              ({t.colKills} #{lastRunKillsRank})
                            </span>
                          ) : null}
                        </>
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-black text-slate-600">{t.enemiesStopped}</p>
                    <p className="font-mono-tabular text-base font-black text-slate-950">
                      {hud.defeatedCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-black text-slate-600">{t.timeDefended}</p>
                    <p className="font-mono-tabular text-base font-black text-slate-950">
                      {formatDuration(hud.elapsedSeconds)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-2.5">
                  {hud.isWinterEventMode ? (
                    <button
                      type="button"
                      onClick={handlePlayWinterEvent}
                      className="comic-btn inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-300 via-cyan-300 to-rose-300 font-display text-sm sm:text-base font-black text-slate-950 cursor-pointer whitespace-nowrap"
                    >
                      <Snowflake className="h-4 w-4 shrink-0" />
                      {options.language === 'pl'
                        ? 'Zagraj ponownie · Lodowa Jazda'
                        : 'Play Again · Ice Ride'}
                    </button>
                  ) : hud.isEndlessMode ? (
                    <button
                      type="button"
                      onClick={handlePlayEndlessWaves}
                      className="comic-btn inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-400 via-orange-400 to-amber-300 font-display text-sm sm:text-base font-black text-slate-950 cursor-pointer whitespace-nowrap"
                    >
                      <Flame className="h-4 w-4 shrink-0" />
                      {options.language === 'pl'
                        ? 'Zagraj ponownie · Nieskończone Fale'
                        : 'Play Again · Endless Waves'}
                    </button>
                  ) : hud.isFreeRoamMode ? (
                    <button
                      type="button"
                      onClick={handlePlayFreeRoam}
                      className="comic-btn inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#4ade80] via-[#34d399] to-[#2dd4bf] font-display text-sm sm:text-base font-black text-slate-950 cursor-pointer whitespace-nowrap"
                    >
                      <Compass className="h-4 w-4 shrink-0" />
                      {t.freeRoamPlayAgain}
                    </button>
                  ) : hud.phase === 'VICTORY' && nextStage ? (
                    <button
                      type="button"
                      onClick={() => handlePlayStage(nextStage)}
                      className="comic-btn inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#fef08a] via-[#fde047] to-[#4ade80] font-display text-sm sm:text-base font-black text-slate-950 cursor-pointer whitespace-nowrap"
                    >
                      {t.nextStageBtn(nextStage)}
                      <ArrowRight className="h-4 w-4 shrink-0" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handlePlayStage(hud.stage)}
                      className="comic-btn h-11 w-full rounded-xl bg-gradient-to-r from-[#fef08a] via-[#fde047] to-[#4ade80] font-display text-sm sm:text-base font-black text-slate-950 cursor-pointer whitespace-nowrap"
                    >
                      {t.playAgain}
                    </button>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenBase('grid')}
                      className="comic-btn inline-flex h-10 items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-[#6ee7b7] to-[#38bdf8] text-slate-950 font-display text-xs font-black cursor-pointer whitespace-nowrap"
                    >
                      <Hammer className="h-3.5 w-3.5 shrink-0" />
                      {options.language === 'pl' ? 'Baza' : 'Base'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleOpenShop(hud.isWinterEventMode ? 'holiday' : 'all')
                      }
                      className="comic-btn inline-flex h-10 items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-[#fef08a] to-[#fb923c] text-slate-950 font-display text-xs font-black cursor-pointer whitespace-nowrap"
                    >
                      <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
                      {t.shopBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        hud.isEndlessMode
                          ? handleOpenRanking('all', 'endless')
                          : handleOpenRanking(hud.stage, 'score')
                      }
                      className="comic-btn inline-flex h-10 items-center justify-center gap-1 rounded-xl bg-[#fde047] text-slate-950 font-display text-xs font-black cursor-pointer whitespace-nowrap"
                    >
                      <Trophy className="h-3.5 w-3.5 shrink-0" />
                      {t.ranking}
                    </button>
                    <button
                      type="button"
                      onClick={handleReturnToMenu}
                      className="comic-btn h-10 rounded-xl bg-[#fffdf0] text-slate-950 font-display text-xs font-black hover:bg-amber-100 cursor-pointer whitespace-nowrap"
                    >
                      {t.backToMenu}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Comic-Book Victory Treasure Chest Reward Presentation Modal */}
      {pendingChestReward &&
        !optionsOpen &&
        !rankingOpen &&
        !puzzleOpen &&
        !achievementsOpen &&
        !shopOpen &&
        !cardsOpen &&
        !dailyOpen &&
        !testPanelOpen && (
          <ChestRewardModal
            reward={pendingChestReward}
            fishAppearance={options.fish}
            language={options.language}
            onEquipCosmetic={handleEquipChestCosmetic}
            onOpenPuzzle={(album) => {
              handleContinueFromChest();
              handleOpenPuzzle(album);
            }}
            onContinue={handleContinueFromChest}
          />
        )}

      {/* First-Launch "Taken" Comic Opening Animation & Turbo Dolphin Mini-Tutorial */}
      {!loaderVisible && introTutorialOpen && (
        <TakenIntroTutorialModal
          fishAppearance={options.fish}
          language={options.language}
          onStartStage1={handleStartStage1FromTutorial}
          onStartFreeRoam={handleStartFreeRoamFromTutorial}
          onFinishToMenu={handleFinishIntroTutorialToMenu}
        />
      )}

      {/* Joyful Comic-Book Options, Fish Species & Customization Modal */}
      {optionsOpen && (
        <OptionsModal
          options={options}
          fishProfile={fishProfile}
          puzzleProgress={puzzleProgress}
          puzzle5x5Progress={puzzle5x5Progress}
          chestLoot={chestLoot}
          progression={progression}
          shop={shop}
          initialTab={optionsInitialTab}
          authUser={
            authUser
              ? { email: authUser.email, displayName: authUser.displayName }
              : null
          }
          isTester={isTester}
          onSignInGoogle={handleSignInGoogle}
          onSignOutGoogle={handleSignOutGoogle}
          onOpenTestPanel={isTester ? handleOpenTestPanel : undefined}
          onChange={handleUpdateOptions}
          onSpendSkillPoint={handleSpendSkillPoint}
          onResetFishSkills={handleResetFishSkills}
          onOpenPuzzle={handleOpenPuzzle}
          onReplayIntroTutorial={handleReplayIntroTutorial}
          onClose={handleCloseOptions}
        />
      )}

      {/* 10×10 & 5×5 Puzzle Albums Modal */}
      {puzzleOpen && (
        <PuzzleModal
          options={options}
          initialAlbum={puzzleInitialAlbum}
          progress10x10={puzzleProgress}
          progress5x5={puzzle5x5Progress}
          progressSponge={puzzleSpongeProgress}
          equippedBaseSkin={shop.equippedBaseSkin}
          lastAwardedPiece={lastAwardedPiece}
          lastAwardedAlbum={lastAwardedAlbum}
          onEquipDory={handleEquipDory}
          onEquipClownfish={handleEquipClownfish}
          onEquipSpongeHero={handleEquipSpongeHero}
          onEquipPineappleBase={handleEquipPineappleBase}
          onClaimMilestone={handleClaimPuzzleMilestone}
          onClose={handleClosePuzzle}
        />
      )}

      {/* Achievements & Badges Modal */}
      {achievementsOpen && (
        <AchievementsModal
          state={achievementsState}
          language={options.language}
          onClose={handleCloseAchievements}
        />
      )}

      {/* Comic-Book Ranking Modal (Shared Daily Cloud DB + Local, Per-Stage Score + Kills + Mini Fish Avatars) */}
      {rankingOpen && (
        <RankingModal
          localEntries={rankingEntries}
          cloudEntries={cloudEntries}
          cloudLoading={cloudLoading}
          currentPuzzlesOwned={totalPuzzlesOwned}
          localCareerKills={careerKills}
          highlightId={lastRunId}
          initialStage={rankingInitialStage}
          initialMetric={rankingInitialMetric}
          language={options.language}
          authUser={
            authUser
              ? { uid: authUser.uid, displayName: authUser.displayName }
              : null
          }
          lastSyncedDate={lastSyncedDate}
          isSyncingDaily={isSyncingDaily}
          cloudStatus={cloudStatus}
          onSignInGoogle={handleSignInGoogle}
          onSignOutGoogle={handleSignOutGoogle}
          onSyncTodayNow={handleSyncTodayNow}
          onRefreshCloud={handleRefreshCloud}
          onResetLocal={handleResetRanking}
          onClose={handleCloseRanking}
        />
      )}
      {/* Coral Bastion 5x4 Grid Base Sanctuary Hub & Shell Tavern */}
      {baseOpen && (
        <BaseHubModal
          base={baseState}
          equippedBaseSkin={shop.equippedBaseSkin}
          language={options.language}
          initialTab={baseInitialTab}
          onCollectPassive={handleCollectBasePassive}
          onUpgradeBase={handleUpgradeBaseHub}
          onSpeedUpBase={handleSpeedUpBase}
          onBuildStructure={handleBuildStructure}
          onUpgradeBuilding={handleUpgradeBuilding}
          onSpeedUpBuilding={handleSpeedUpBuilding}
          onRecruitAlly={handleRecruitAlly}
          onUpgradeAlly={handleUpgradeAlly}
          onPlaceAlly={handlePlaceAlly}
          onToggleEquipAlly={handleToggleEquipAlly}
          onPlaceDecor={handlePlaceDecor}
          onRemoveTileEntity={handleRemoveTileEntity}
          onOpenShop={() => handleOpenShop('all')}
          onPlayEndlessWaves={handlePlayEndlessWaves}
          onClose={handleCloseBase}
        />
      )}

      {/* Allegro-Style Reef Marketplace Shop Modal */}
      {shopOpen && (
        <ShopModal
          shop={shop}
          base={baseState}
          fishAppearance={options.fish}
          chestDroneCount={chestDroneCount}
          initialCategory={shopInitialCategory}
          language={options.language}
          onBuyDrone={handleBuyShopDrone}
          onBuyDamage={handleBuyShopDamage}
          onBuyStageBoost={handleBuyStageBoost}
          onBuyHolidayItem={handleBuyHolidayItem}
          onEquipHolidayCosmetic={handleEquipHolidayCosmetic}
          onBuyBaseSkin={handleBuyBaseSkin}
          onEquipBaseSkin={handleEquipBaseSkin}
          onExchangeSnowflakesForGifts={handleExchangeSnowflakesForGifts}
          onQuickBuildStructure={handleQuickBuildStructure}
          onRecruitAlly={handleRecruitAlly}
          onBuyDecor={handleBuyDecor}
          onExchangeSilverForShells={handleExchangeSilverForShells}
          onOpenBase={() => handleOpenBase('grid')}
          onClose={handleCloseShop}
        />
      )}
      {/* Peaceful Massive World Map of Randomly Placed Player Bases */}
      {worldMapOpen && (
        <WorldBasesMapModal
          language={options.language}
          authUser={authUser}
          playerName={options.playerName}
          base={baseState}
          baseSkin={shop.equippedBaseSkin}
          fishProfile={fishProfile}
          appearance={options.fish}
          onClose={handleCloseWorldMap}
          onOpenOwnBase={() => handleOpenBase('grid')}
          onSignInGoogle={handleSignInGoogle}
        />
      )}

      {/* 2026 Holographic Collectible Card Album */}
      {cardsOpen && (
        <CardAlbumModal
          collection={cardCollection}
          language={options.language}
          onClose={handleCloseCards}
        />
      )}

      {/* 7-Day Daily Login Rewards & Daily Missions Hub */}
      {dailyOpen && (
        <DailyHubModal
          daily={dailyState}
          language={options.language}
          onClaimLogin={handleClaimDailyLogin}
          onClaimMission={handleClaimDailyMission}
          onClaimAllMissionsBonus={handleClaimDailyAllBonus}
          onClose={handleCloseDaily}
        />
      )}

      {/* Discreet Test Tools Panel (authorized email only, zero Admin label) */}
      {testPanelOpen && isTester && authUser && (
        <TestToolsModal
          authUser={authUser}
          language={options.language}
          fishProfile={fishProfile}
          base={baseState}
          shop={shop}
          progression={progression}
          cardsOwnedCount={cardsOwnedCount}
          cardsTotalCount={COLLECTIBLE_CARDS_TOTAL}
          onSetFishLevel={handleTestSetFishLevel}
          onSetBaseLevel={handleTestSetBaseLevel}
          onFinishConstructions={handleTestFinishConstructions}
          onSetMaxStage={handleTestSetMaxStage}
          onRecruitAllAllies={handleTestRecruitAllAllies}
          onBuildAllStructures={handleTestBuildAllStructures}
          onAddCurrencies={handleTestAddCurrencies}
          onAddArtifacts={handleTestAddArtifacts}
          onGrantAllSkins={handleTestGrantAllSkins}
          onGrantAllHolidayItems={handleTestGrantAllHolidayItems}
          onCompletePuzzles={handleTestCompletePuzzles}
          onMaxChestUpgrades={handleTestMaxChestUpgrades}
          onGrantCard={handleTestGrantCard}
          onClose={handleCloseTestPanel}
        />
      )}
    </main>
  );
}
