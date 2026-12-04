import { AchievementId } from './achievements';
import { StageBoostId } from './shop';
import {
  FishColorId,
  FishHatId,
  FishOutfitId,
  FishPatternId,
  FishSpeciesId,
  FreeRoamZone,
  Language,
  StageNumber,
} from './types';

export interface StageStoryText {
  title: string;
  shortTitle: string;
  subtitle: string;
  bossName: string;
  bossApproaches: string;
  bossDefeated: string;
  victoryBadge: string;
  victoryTitle: string;
  victoryBody: string;
  introCaptions: {
    peaceful: string;
    ambush: string;
    kidnap: string;
    chase: string;
  };
  introSpeech: {
    captiveHelp: string;
    bossLaugh: string;
    heroCharge: string;
  };
  waveTitles: string[];
}

export interface Translations {
  subtitle: string;
  title: string;
  description: string;
  startGame: string;
  options: string;
  customizeFish: string;
  ranking: string;
  puzzleBtn: string;
  controlsHint: string;
  stage: string;
  stage1Title: string;
  stage1Sub: string;
  stage2Title: string;
  stage2Sub: string;
  stage3Title: string;
  stage3Sub: string;
  stage4Title: string;
  stage4Sub: string;
  stage5Title: string;
  stage5Sub: string;
  stage6Title: string;
  stage6Sub: string;
  stage7Title: string;
  stage7Sub: string;
  stage8Title: string;
  stage8Sub: string;
  stage9Title: string;
  stage9Sub: string;
  stage10Title: string;
  stage10Sub: string;
  stage12Sub: string;
  stage13Sub: string;
  stage14Sub: string;
  campaign1Tab: string;
  campaign2Tab: string;
  campaign3Tab: string;
  campaignCh2Tab: string;
  finalChapterBadge: string;
  sharksIncomingBanner: string;
  sharkDefeatedBanner: (defeated: number, total: number) => string;
  allSharksClearedBanner: string;
  profileLevelTitle: string;
  profileLevelSub: string;
  profileSkillPointsTag: (pts: number) => string;
  profileMaxLevelTag: string;
  profileResetSkillsBtn: string;
  profileLevelUpToast: (lvl: number) => string;
  profileSkills: Record<
    'rapid' | 'multistream' | 'shell' | 'whirlpool' | 'repair',
    { title: string; desc: string; effect: (rank: number) => string }
  >;
  underConstruction: string;
  stagesHeading: string;
  playable: string;
  stageLockedBadge: string;
  stageLockedHint: (prevStage: number) => string;
  stageClearedTag: string;
  newStageUnlockedBanner: (nextStage: StageNumber) => string;
  newSpeciesUnlockedBanner: (speciesName: string) => string;
  fortress: string;
  intact: string;
  damaged: string;
  critical: string;
  level: string;
  wave: string;
  finalBoss: string;
  scoreLabel: string;
  pts: string;
  bestScore: string;
  nextUpgrade: string;
  autoFire: string;
  on: string;
  off: string;
  bossName: string;
  enraged: string;
  noPowersHint: string;
  manualFireHint: string;
  coralMend: string;
  spinningShell: string;
  whirlpool: string;
  rapidStream: string;
  multiStream: string;
  upgradeAddedTag: string;
  yourGuardian: string;
  editLookHint: string;
  clickToPlay: string;
  paused: string;
  resume: string;
  restart: string;
  backToMenu: string;
  victoryBadge: string;
  defeatBadge: string;
  victoryTitle: string;
  defeatTitle: string;
  victoryBody: string;
  defeatBody: (stage: StageNumber, wave: number) => string;
  finalScore: string;
  enemiesStopped: string;
  guardianLevel: string;
  timeDefended: string;
  yourRank: string;
  viewRanking: string;
  playAgain: string;
  nextStageBtn: (nextStage: StageNumber) => string;
  optionsTitle: string;
  tabFish: string;
  tabAudioGame: string;
  playerNameLabel: string;
  playerNamePlaceholder: string;
  fishSpeciesLabel: string;
  fishSpecies: Record<FishSpeciesId, { name: string; unlockHint: string }>;
  fishColorLabel: string;
  fishPatternLabel: string;
  fishOutfitLabel: string;
  fishHatLabel: string;
  fishColors: Record<FishColorId, string>;
  fishPatterns: Record<FishPatternId, string>;
  fishOutfits: Record<FishOutfitId, string>;
  fishHats: Record<FishHatId, string>;
  droneHudLabel: string;
  specialSkinLabel: string;
  specialSkinLocked: (count: number) => string;
  specialSkinUnlocked: string;
  specialSkin5x5Locked: (count: number) => string;
  specialSkin5x5Unlocked: string;
  puzzleTab10x10: string;
  puzzleTab5x5: string;
  puzzleTabSponge: string;
  puzzleTitle: string;
  puzzleSubtitle: string;
  puzzle5x5Title: string;
  puzzle5x5Subtitle: string;
  puzzleSpongeTitle: string;
  puzzleSpongeSubtitle: string;
  puzzleProgressLabel: (count: number, total?: number) => string;
  puzzleNewPieceBanner: (pieceNum: number, total: number, maxPieces?: number) => string;
  puzzleAllDoneBanner: string;
  puzzle5x5AllDoneBanner: string;
  puzzleSpongeAllDoneBanner: string;
  puzzleRewardTitle: string;
  puzzleRewardDesc: string;
  puzzle5x5RewardTitle: string;
  puzzle5x5RewardDesc: string;
  puzzleSpongeRewardTitle: string;
  puzzleSpongeRewardDesc: string;
  equipDorySkin: string;
  dorySkinEquipped: string;
  equipClownfishSkin: string;
  clownfishSkinEquipped: string;
  equipSpongeHero: string;
  spongeHeroEquipped: string;
  equipPineappleBase: string;
  pineappleBaseEquipped: string;
  openPuzzleBtn: string;
  sfxVolume: string;
  ambienceVolume: string;
  muteAll: string;
  particleDensity: string;
  low: string;
  medium: string;
  high: string;
  screenShake: string;
  languageLabel: string;
  testSound: string;
  testMultikill: string;
  done: string;
  rankingTitle: string;
  rankingSubtitle: string;
  rankingMetricScore: string;
  rankingMetricKills: string;
  rankingMetricPuzzles: string;
  rankingAllStages: string;
  colRank: string;
  colPlayer: string;
  colScore: string;
  colKills: string;
  colPuzzles: string;
  colProgress: string;
  colCombo: string;
  chaseModeTag: string;
  chaseProgressLabel: string;
  chaseTurboBtn: string;
  chaseTurboActiveLabel: string;
  chaseControlsHint: string;
  chaseNearMiss: string;
  chaseTurboBoost: string;
  chaseShieldUp: string;
  chaseSectorBanner: (stage: StageNumber, sector: 1 | 2 | 3) => string;
  chaseCaughtBanner: string;
  chaseDefeatBody: (stage: StageNumber, pct: number) => string;
  chaseClearedLabel: (stage: number) => string;
  stageClearedLabel: (stage: number) => string;
  stage1Cleared: string;
  youTag: string;
  resetRanking: string;
  rankingScopeShared: string;
  rankingScopeLocal: string;
  rankingSignInGoogle: string;
  rankingSignOut: string;
  rankingDailySyncDone: (dateKey: string) => string;
  rankingSyncNowBtn: string;
  rankingSyncing: string;
  rankingDailyRuleHint: string;
  rankingEmptyTitle: string;
  rankingEmptySub: string;
  rankingCloudTag: string;
  rankingLoadingCloud: string;
  rankingSyncSaved: (count: number) => string;
  rankingSyncUpToDate: string;
  rankingSyncNoRuns: string;
  rankingSyncError: string;
  skipIntro: string;
  bossSummons: string;
  achievementsBtn: string;
  achievementsTitle: string;
  achievementsSubtitle: string;
  achievementUnlockedTag: string;
  achievementsFilterAll: string;
  achievementsFilterUnlocked: string;
  achievementsFilterLocked: string;
  achievementStatusUnlocked: string;
  achievementStatusLocked: string;
  achievementEmptyFilter: string;
  achievements: Record<AchievementId, { title: string; description: string }>;
  chestSwimmingCaption: string;
  chestReadyTitle: string;
  chestOpenBtn: string;
  chestOddsHint: string;
  chestOpeningCaption: string;
  chestSpeechHero: string;
  chestSpeechCaptive: string;
  chestRarityPuzzle: string;
  chestRarityUpgrade: string;
  chestRarityCosmetic: string;
  chestComicSfxPuzzle: string;
  chestComicSfxUpgrade: string;
  chestComicSfxCosmetic: string;
  chestContinueBtn: string;
  chestEquipNowBtn: string;
  chestEquippedBtn: string;
  chestPermanentTag: string;
  chestExclusiveLockHint: string;
  permanentUpgradesTitle: string;
  permanentUpgradesSubtitle: string;
  permanentUpgrades: {
    damage: { title: string; effect: (rank: number) => string; perRank: string };
    fireRate: { title: string; effect: (rank: number) => string; perRank: string };
    fortressHp: { title: string; effect: (rank: number) => string; perRank: string };
    critChance: { title: string; effect: (rank: number) => string; perRank: string };
    droneFish: { title: string; effect: (rank: number) => string; perRank: string };
  };
  chestCosmeticNames: {
    color_golden: { title: string; desc: string };
    color_prism: { title: string; desc: string };
    outfit_royal_robe: { title: string; desc: string };
    hat_trident_crown: { title: string; desc: string };
  };
  replayTutorialLabel: string;
  replayTutorialBtn: string;
  replayTutorialHint: string;
  introTutorial: {
    actIntroTab: string;
    actTutorialTab: string;
    skipAll: string;
    prevBtn: string;
    nextBtn: string;
    startTutorialBtn: string;
    startStage1Btn: string;
    startFreeRoamBtn: string;
    goToMenuBtn: string;
    replayReminder: string;
    takenScenes: {
      badge: string;
      sfx: string;
      title: string;
      speaker: string;
      bubble: string;
      replySpeaker?: string;
      replyBubble?: string;
    }[];
    tutorialSteps: {
      badge: string;
      title: string;
      dolphinLine: string;
      tip: string;
      actionPrompt: string;
      completedCheer: string;
    }[];
    shootProgress: (hits: number, total: number) => string;
    turboHoldBtn: string;
    turboHoldingBtn: string;
    turboSuccess: string;
    chestOddsMini: string;
    dronesMini: string;
    speciesMini: string;
    profileSkillsMini: string;
    shopCoinsMini: string;
    freeRoamFeaturesMini: [string, string, string];
  };
  tutorialQuickBtn: string;
  freeRoamBtn: string;
  freeRoamBadge: string;
  freeRoamTitle: string;
  freeRoamSubtitle: string;
  freeRoamWelcomeBanner: string;
  freeRoamEliteIncoming: string;
  freeRoamEliteDefeated: string;
  freeRoamHealPickup: string;
  freeRoamSafeExitBadge: string;
  freeRoamSafeExitTitle: string;
  freeRoamSafeExitBody: string;
  freeRoamDefeatBadge: string;
  freeRoamDefeatTitle: string;
  freeRoamDefeatBody: string;
  freeRoamPlayAgain: string;
  freeRoamControlsHint: string;
  freeRoamZones: Record<FreeRoamZone, string>;
  shopBtn: string;
  shopTitle: string;
  shopSubtitle: string;
  shopTabPermanent: string;
  shopTabStageBoosts: string;
  shopSilverLabel: string;
  shopSilverHint: string;
  shopGoldLabel: string;
  shopGoldHint: string;
  shopDroneTitle: string;
  shopDroneDesc: string;
  shopDroneIndependentNote: string;
  shopDroneOwned: string;
  shopDamageTitle: string;
  shopDamageDesc: string;
  shopDamageEffect: (rank: number) => string;
  shopMaxed: string;
  shopBuyBtn: string;
  shopArmedBadge: string;
  shopOneStageBanner: string;
  shopNotEnough: string;
  shopEarnedRunLabel: (silver: number, gold: number) => string;
  stageBoosts: Record<
    StageBoostId,
    { title: string; shortLabel: string; desc: string }
  >;
  stages: Record<StageNumber, StageStoryText>;
}

const PL: Translations = {
  subtitle: '3 Etapy · Ratuj Porwanych Bliskich · Zbieraj Puzzle 10×10',
  title: 'Coral Bastion',
  description:
    'Zawsze ktoś bliski zostaje porwany! Pokonaj bossów 3 etapów, ratuj księżniczkę i swoją rybią żonę, a za każdy ukończony etap zdobywaj losowy puzel do sekretnego skina Dory.',
  startGame: 'Zagraj Etap 1',
  options: 'Opcje',
  customizeFish: 'Personalizuj rybę',
  ranking: 'Ranking',
  puzzleBtn: 'Puzzle',
  controlsHint: 'Mysz/dotyk: celuj i przytrzymaj LPM lub Spację, aby strzelać · F: auto · P: pauza',
  stage: 'Etap',
  stage1Title: 'Etap 1 · Koralowa Twierdza',
  stage1Sub: 'Porwana Księżniczka · Boss: Wielka Ośmiornica',
  stage2Title: 'Etap 2 · Zatopiony Wrak',
  stage2Sub: 'Porwana Żona · Boss: Widmowy Pirat-Kraken',
  stage3Title: 'Etap 3 · Wulkaniczna Głębia',
  stage3Sub: 'Znowu porwana Żona! · Boss: Król Lawy',
  stage4Title: 'Etap 4 · Las Wodorostów',
  stage4Sub: 'Świat Dory · Mewy, Kraby · Boss: Wielka Kałamarnica',
  stage5Title: 'Etap 5 · Skała Lwa Morskiego',
  stage5Sub: 'Świat Dory · Płaszczki, Mewy · Boss: Lew Morski',
  stage6Title: 'Etap 6 · Instytut Morski',
  stage6Sub: 'Świat Dory · Żabnice, Kraby · Boss: Mistrz Kamuflażu',
  stage7Title: 'Etap 7 · Prąd Wschodnioaustralijski',
  stage7Sub: 'Szaleńczy Pościg · Miny, Bramy Rafy i Pierścienie Turbo',
  stage8Title: 'Etap 8 · Kanion Wraków',
  stage8Sub: 'Szaleńczy Pościg · Kotwice, Belki, Węgorze Elektryczne',
  stage9Title: 'Etap 9 · Tunel Lawy',
  stage9Sub: 'Ekstremalny Pościg · Gejzery Magmy, Głazy i Slalom!',
  stage10Title: 'Etap 10 · Rów Krakena (FINAŁ)',
  stage10Sub: 'Pościg + Walka · Rój Wrogów · 3 Rekiny Bossowie · Kraken!',
  stage12Sub: '10 Fal · Inwazja Szalonych Delfinów · Boss Kapitan Sonar!',
  stage13Sub: '10 Fal · Cyber-Delfiny i Fale Uderzeniowe · Admirał Echo!',
  stage14Sub: '10 Fal · Oblężenie Cytadeli · Tytan Delfinów!',
  campaign1Tab: 'Etapy 1–3 · Ratunek',
  campaign2Tab: 'Etapy 4–6 · Świat Dory',
  campaign3Tab: 'Etapy 7–10 · Pościg i Finał',
  campaignCh2Tab: 'Rozdział 2 · Szalone Delfiny',
  finalChapterBadge: 'FINAŁ ROZDZIAŁU',
  sharksIncomingBanner: 'UWAGA! 3 REKINY BOSSOWIE W POŚCIGU!',
  sharkDefeatedBanner: (defeated, total) =>
    `REKIN BOSS POKONANY (${defeated}/${total})!`,
  allSharksClearedBanner: '3 REKINY POKONANE! NADCHODZI KRAKEN!',
  profileLevelTitle: 'Poziom Ryby i Umiejętności',
  profileLevelSub:
    'Zdobywaj XP podczas gry i rozdzielaj punkty umiejętności na stałe w profilu!',
  profileSkillPointsTag: (pts) => `Punkty: ${pts}`,
  profileMaxLevelTag: 'MAX POZIOM!',
  profileResetSkillsBtn: 'Resetuj punkty',
  profileLevelUpToast: (lvl) => `RYBA POZIOM ${lvl}! (+1 pkt w profilu)`,
  profileSkills: {
    rapid: {
      title: 'Szybki Strumień',
      desc: 'Szybsze strzelanie i mocniejsze pociski w każdej walce.',
      effect: (r) => (r === 0 ? 'Nieaktywne' : `+${r * 10}% szybkostrzelności i +${r * 4} obr.`),
    },
    multistream: {
      title: 'Wielostrumień',
      desc: 'Dodatkowe świetliste strumienie pocisków strzelane naraz.',
      effect: (r) => (r === 0 ? '1 strumień' : `${1 + r} strumienie naraz`),
    },
    shell: {
      title: 'Wirująca Muszla',
      desc: 'Automatycznie wypuszcza odbijające się muszle tnące wrogów.',
      effect: (r) => (r === 0 ? 'Nieaktywne' : `Poziom ${r} · auto-muszle`),
    },
    whirlpool: {
      title: 'Wir Głębinowy',
      desc: 'Tworzy wir wciągający i raniący całe ławice przeciwników.',
      effect: (r) => (r === 0 ? 'Nieaktywne' : `Poziom ${r} · auto-wir`),
    },
    repair: {
      title: 'Koralowa Odnowa',
      desc: 'Wzmacnia maksymalne HP muru/ryby i powoli je regeneruje.',
      effect: (r) => (r === 0 ? 'Nieaktywne' : `+${r * 25} HP i regeneracja`),
    },
  },
  underConstruction: 'W budowie',
  stagesHeading: 'Wybierz etap kampanii',
  playable: 'Dostępny',
  stageLockedBadge: 'ZABLOKOWANY',
  stageLockedHint: (prevStage) => `Ukończ Etap ${prevStage}`,
  stageClearedTag: 'UKOŃCZONY!',
  newStageUnlockedBanner: (nextStage) => `ODBLOKOWANO ETAP ${nextStage}!`,
  newSpeciesUnlockedBanner: (speciesName) => `NOWA RYBKA ODBLOKOWANA: ${speciesName}!`,
  fortress: 'Mur',
  intact: 'Cały',
  damaged: 'Ranny',
  critical: 'Alarm',
  level: 'Poz.',
  wave: 'Fala',
  finalBoss: 'Boss Etapu',
  scoreLabel: 'Punkty',
  pts: 'pkt',
  bestScore: 'Rekord',
  nextUpgrade: 'Losowanie dodatku',
  autoFire: 'Auto',
  on: 'Wł.',
  off: 'Wył.',
  bossName: 'Boss Etapu',
  enraged: 'Wściekły',
  noPowersHint: 'Zdobywaj punkty — system sam wylosuje potężny dodatek podczas walki',
  manualFireHint: 'Przytrzymaj LPM / ekran lub Spację, aby strzelać · F: tryb auto',
  coralMend: 'Naprawa Koralu',
  spinningShell: 'Wirująca Lastura',
  whirlpool: 'Głębinowy Wir',
  rapidStream: 'Szybszy Strumień',
  multiStream: 'Dodatkowy Strumień',
  upgradeAddedTag: 'Wylosowano dodatek!',
  yourGuardian: 'Twój strażnik',
  editLookHint: 'Kliknij, aby zmienić wygląd',
  clickToPlay: 'Graj!',
  paused: 'Pauza',
  resume: 'Wznów',
  restart: 'Od nowa',
  backToMenu: 'Menu główne',
  victoryBadge: 'Etap ukończony · Bliscy uratowani!',
  defeatBadge: 'Twierdza przełamana',
  victoryTitle: 'Zwycięstwo!',
  defeatTitle: 'Koniec gry',
  victoryBody: 'Pokonałeś bossa i uwolniłeś porwaną ukochaną z bąbelkowej klatki!',
  defeatBody: (stage, wave) =>
    `Wrogie stwory przełamały koralowy mur podczas Fali ${wave} w Etapie ${stage}.`,
  finalScore: 'Zdobyte punkty',
  enemiesStopped: 'Pokonani wrogowie',
  guardianLevel: 'Poziom strażnika',
  timeDefended: 'Czas obrony',
  yourRank: 'Miejsce w rankingu',
  viewRanking: 'Zobacz Ranking',
  playAgain: 'Zagraj ponownie',
  nextStageBtn: (nextStage) => `Przejdź do Etapu ${nextStage} →`,
  optionsTitle: 'Opcje i personalizacja',
  tabFish: 'Wygląd ryby',
  tabAudioGame: 'Dźwięk i gra',
  playerNameLabel: 'Nazwa gracza (do rankingu)',
  playerNamePlaceholder: 'Wpisz nick...',
  fishSpeciesLabel: 'Gatunek ryby (do odblokowania)',
  fishSpecies: {
    guardian: {
      name: 'Strażnik Rafy',
      unlockHint: 'Odblokowany od startu',
    },
    carp: {
      name: 'Karp Królewski',
      unlockHint: 'Ukończ Etap 1',
    },
    catfish: {
      name: 'Sum Wąsacz',
      unlockHint: 'Ukończ Etap 3',
    },
    dolphin: {
      name: 'Turbo Delfin',
      unlockHint: 'Ukończ Etap 6',
    },
    sponge_hero: {
      name: 'Gąbek Kanciastoporty',
      unlockHint: 'Ułóż Puzzle 10×10 (Rozdział 2)',
    },
  },
  fishColorLabel: 'Kolor łusek',
  fishPatternLabel: 'Wzór na ciele',
  fishOutfitLabel: 'Ubiór / zbroja',
  fishHatLabel: 'Nakrycie głowy / dodatek',
  droneHudLabel: 'Drony',
  fishColors: {
    coral: 'Koralowy',
    aqua: 'Turkusowy',
    royal: 'Królewski',
    sakura: 'Perłowy róż',
    emerald: 'Szmaragd',
    obsidian: 'Głębinowy',
    dory: 'Błękitna Dory',
    clownfish: 'Błazenek Nemo',
    golden: 'Złoty Król',
    prism: 'Tęczowy Kryształ',
  },
  fishPatterns: {
    stripes: 'Paski',
    spots: 'Cętki',
    gradient: 'Gładki',
    scales: 'Łuski',
  },
  fishOutfits: {
    none: 'Brak',
    cape: 'Peleryna',
    armor: 'Zbroja',
    tuxedo: 'Smoking',
    diver: 'Skafander',
    royal_robe: 'Królewski Płaszcz',
    santa_suit: 'Strój Mikołaja',
    elf_tunic: 'Strój Elfa',
    winter_scarf: 'Zimowy Szalik',
  },
  fishHats: {
    none: 'Brak',
    crown: 'Korona',
    pirate: 'Pirat',
    helmet: 'Hełm',
    shades: 'Okulary',
    halo: 'Aureola',
    trident_crown: 'Diadem Posejdona',
    santa_hat: 'Czapka Mikołaja',
    reindeer_antlers: 'Rogi Renifera',
    snowman_tophat: 'Cylinder Bałwanka',
  },
  specialSkinLabel: 'Sekretne skiny z bajki (Puzzle)',
  specialSkinLocked: (count) => `Zablokowany · Ułóż puzzle 10×10 (${count}/100)`,
  specialSkinUnlocked: 'Odblokowany! Specjalny skin Błękitna Dory',
  specialSkin5x5Locked: (count) => `Zablokowany · Ułóż puzzle 5×5 (${count}/25)`,
  specialSkin5x5Unlocked: 'Odblokowany! Specjalny skin Błazenek Nemo',
  puzzleTab10x10: 'Album 10×10 · Etapy 1–3',
  puzzleTab5x5: 'Album 5×5 · Świat Dory (4–6)',
  puzzleTabSponge: 'Album 10×10 · Rozdział 2 (Gąbek)',
  puzzleTitle: 'Album Puzzli 10×10 · Gdzie jest Dory?',
  puzzleSubtitle:
    'Za ukończenie Etapu 1, 2 lub 3 otrzymujesz 1 losowy puzel. Ułóż 100 elementów, aby odblokować skin Błękitnej Dory!',
  puzzle5x5Title: 'Nowe Puzzle 5×5 · Przyjaciele z bajki Dory',
  puzzle5x5Subtitle:
    'Za ukończenie bajkowego Etapu 4, 5 lub 6 zdobywasz 1 losowy puzel z 25! Ułóż cały obrazek 5×5, aby odblokować skin Błazenka Nemo!',
  puzzleSpongeTitle: 'Nowe Puzzle 10×10 · Ananasowa Rafa i Gąbek!',
  puzzleSpongeSubtitle:
    'Za ukończenie trudnych etapów Rozdziału 2 (Szalone Delfiny · 10 fal) zdobywasz puzzle 10×10! Ułóż 100 elementów, aby odblokować DWIE nagrody: bohatera Gąbka Kanciastoportego oraz bazę Ananasową Rafę!',
  puzzleProgressLabel: (count, total = 100) => `Zebrane puzzle: ${count} / ${total}`,
  puzzleNewPieceBanner: (pieceNum, total, maxPieces = 100) =>
    `Zdobyłeś nowy puzel #${pieceNum}! (${total}/${maxPieces})`,
  puzzleAllDoneBanner: 'Cały obrazek 10×10 ułożony! Skin Błękitna Dory odblokowany!',
  puzzle5x5AllDoneBanner: 'Nowy obrazek 5×5 ułożony! Skin Błazenek Nemo odblokowany!',
  puzzleSpongeAllDoneBanner:
    'ALBUM 10×10 UKOŃCZONY! Odblokowano Gąbka Kanciastoportego ORAZ bazę Ananasowa Rafa!',
  puzzleRewardTitle: 'Nagroda za 100/100 puzzli',
  puzzleRewardDesc: 'Specjalny skin ryby „Błękitna Dory” (królewski błękit i żółty ogonek)',
  puzzle5x5RewardTitle: 'Nagroda za 25/25 puzzli 5×5',
  puzzle5x5RewardDesc: 'Specjalny skin ryby „Błazenek Nemo” (pomarańczowe i białe pasy)',
  puzzleSpongeRewardTitle: 'PODWÓJNA NAGRODA ZA 100/100 PUZZLI!',
  puzzleSpongeRewardDesc:
    '1) Nowy bohater: Gąbek Kanciastoporty (złote bąbelki i +15% kryt) · 2) Wyjątkowy wygląd bazy: Ananasowa Rafa!',
  equipDorySkin: 'Załóż skin Dory!',
  dorySkinEquipped: 'Skin Dory założony!',
  equipClownfishSkin: 'Załóż Błazenka!',
  clownfishSkinEquipped: 'Skin Błazenek założony!',
  equipSpongeHero: 'Wybierz Gąbka!',
  spongeHeroEquipped: 'Gąbek aktywny!',
  equipPineappleBase: 'Załóż Bazę Ananas!',
  pineappleBaseEquipped: 'Ananasowa Rafa aktywna!',
  openPuzzleBtn: 'Zobacz Puzzle',
  sfxVolume: 'Dźwięki Quake / CS WC3 Mod',
  ambienceVolume: 'Dźwięki oceanu',
  muteAll: 'Wycisz',
  particleDensity: 'Efekty cząsteczkowe',
  low: 'Niskie',
  medium: 'Średnie',
  high: 'Wysokie',
  screenShake: 'Wstrząsy ekranu',
  languageLabel: 'Język',
  testSound: 'Test WC3 LevelUp',
  testMultikill: 'Test Monster Kill',
  done: 'Gotowe',
  rankingTitle: 'Ranking Obrońców Rafy',
  rankingSubtitle: 'Osobny ranking punktów i zabójstw dla każdego etapu (1–10)',
  rankingMetricScore: 'Ranking Punktów',
  rankingMetricKills: 'Ranking Zabójstw',
  rankingMetricPuzzles: 'Ranking Puzzli',
  rankingAllStages: 'Wszystkie',
  colRank: '#',
  colPlayer: 'Gracz',
  colScore: 'Punkty',
  colKills: 'Zabójstwa',
  colPuzzles: 'Puzzle',
  colProgress: 'Postęp',
  colCombo: 'Combo',
  chaseModeTag: 'POŚCIG',
  chaseProgressLabel: 'Pościg',
  chaseTurboBtn: 'TURBO (SPACJA / KLIK)',
  chaseTurboActiveLabel: 'TURBO MAX!',
  chaseControlsHint: 'Mysz/dotyk lub WASD: omijaj przeszkody · Przytrzymaj LPM/Spację: TURBO',
  chaseNearMiss: 'O WŁOS!',
  chaseTurboBoost: 'TURBO PRĄD!',
  chaseShieldUp: 'TARCZA BĄBELKOWA!',
  chaseSectorBanner: (stage, sector) =>
    sector === 1
      ? `Etap ${stage} · Szaleńczy Pościg — START!`
      : sector === 2
      ? `Etap ${stage} · SEKTOR 2 — PRZYSPIESZENIE TURBO!`
      : `Etap ${stage} · SEKTOR 3 — MAX OVERDRIVE! DOGANIASZ!`,
  chaseCaughtBanner: 'DORWANY!! ŻONA URATOWANA!',
  chaseDefeatBody: (stage, pct) =>
    `Przeszkody zatrzymały Twój pościg na ${pct}% trasy w Etapie ${stage}. Spróbuj ponownie!`,
  chaseClearedLabel: (stage) => `Pościg ${stage} wygrany`,
  stageClearedLabel: (stage) => `Etap ${stage} ukończony`,
  stage1Cleared: 'Etap 1 ukończony',
  youTag: 'Ty',
  resetRanking: 'Wyczyść lokalne',
  rankingScopeShared: 'Wspólna Baza (Online)',
  rankingScopeLocal: 'Moje Lokalne',
  rankingSignInGoogle: 'Zaloguj Google · Zapis dzienny',
  rankingSignOut: 'Wyloguj',
  rankingDailySyncDone: (dateKey) => `Zapisano dzisiaj (${dateKey})`,
  rankingSyncNowBtn: 'Zapisz dzisiejszy rekord',
  rankingSyncing: 'Synchronizacja...',
  rankingDailyRuleHint:
    'Rekordy zapisują się raz dziennie we wspólnej bazie — porównuj się z prawdziwymi graczami!',
  rankingEmptyTitle: 'Brak rekordów w tym widoku!',
  rankingEmptySub:
    'Rozegraj etap, aby zapisać swój pierwszy prawdziwy wynik — zero fałszywych botów!',
  rankingCloudTag: 'BAZA',
  rankingLoadingCloud: 'Pobieranie rekordów ze wspólnej bazy...',
  rankingSyncSaved: (count) =>
    `Zapisano ${count} ${count === 1 ? 'rekord' : 'rekordy'} we wspólnej bazie!`,
  rankingSyncUpToDate: 'Twoje dzisiejsze rekordy we wspólnej bazie są aktualne.',
  rankingSyncNoRuns: 'Zagraj najpierw etap, aby zapisać swój rekord we wspólnej bazie.',
  rankingSyncError: 'Nie udało się zapisać rekordu w bazie — spróbuj ponownie.',
  skipIntro: 'Pomiń animację',
  bossSummons: 'Boss wzywa posiłki!',
  achievementsBtn: 'Odznaki',
  achievementsTitle: 'Osiągnięcia i Odznaki',
  achievementsSubtitle: 'Zdobywaj kamienie milowe podczas obrony rafy i odblokowuj odznaki strażnika',
  achievementUnlockedTag: 'Odblokowano osiągnięcie!',
  achievementsFilterAll: 'Wszystkie',
  achievementsFilterUnlocked: 'Zdobyte',
  achievementsFilterLocked: 'Do zdobycia',
  achievementStatusUnlocked: 'Zdobyta',
  achievementStatusLocked: 'Zablokowana',
  achievementEmptyFilter: 'Brak osiągnięć w tej kategorii — ruszaj do walki!',
  achievements: {
    kills_100: {
      title: 'Pierwsze 100 Zabójstw',
      description: 'Pokonaj łącznie 100 wrogów we wszystkich bitwach.',
    },
    no_damage_wave: {
      title: 'Nietykalna Fala',
      description: 'Ukończ całą falę bez żadnych obrażeń koralowego muru.',
    },
    survive_5_min: {
      title: 'Przetrwaj 5 Minut',
      description: 'Broń twierdzy łącznie przez ponad 5 minut (5:00).',
    },
    first_blood: {
      title: 'Pierwsza Krew',
      description: 'Pokonaj swojego pierwszego przeciwnika na rafie.',
    },
    multikill_5: {
      title: 'Ultra Zabójca (×5)',
      description: 'Zdobądź serię co najmniej 5 szybkich trafień z rzędu.',
    },
    boss_slayer: {
      title: 'Wybawca Księżniczki',
      description: 'Pokonaj Wielką Ośmiornicę i ukończ Etap 1.',
    },
    wife_rescuer: {
      title: 'Mąż na Medal',
      description: 'Pokonaj Pirata-Krakena w Etapie 2 i uratuj swoją Rybią Żonę.',
    },
    campaign_master: {
      title: 'Legenda 3 Etapów',
      description: 'Ukończ wszystkie 3 etapy kampanii ratunkowej.',
    },
    score_10k: {
      title: 'Mistrz 10 000 pkt',
      description: 'Zdobądź co najmniej 10 000 punktów w jednej rozgrywce.',
    },
    puzzle_collector: {
      title: 'Łowca Puzzli',
      description: 'Zbierz co najmniej 5 puzzli do albumu Błękitnej Dory.',
    },
  },
  chestSwimmingCaption: 'Razem z uratowaną podpływacie do złotej skrzyni skarbów!',
  chestReadyTitle: 'SKRZYNIA BOSSA CZEKA!',
  chestOpenBtn: 'OTWÓRZ SKRZYNKĘ!',
  chestOddsHint: 'Szanse: 95% Puzel · 3% Trwałe ulepszenie walki · 1% Rzadki wygląd',
  chestOpeningCaption: 'Otwieranie skrzyni skarbów...',
  chestSpeechHero: 'SKARB!',
  chestSpeechCaptive: 'OTWÓRZMY JĄ!',
  chestRarityPuzzle: '95% · PUZEL Z ALBUMU',
  chestRarityUpgrade: '3% · RZADKIE! TRWAŁE ULEPSZENIE WALKI',
  chestRarityCosmetic: '1% · LEGENDARNE! NOWY WYGLĄD RYBKI',
  chestComicSfxPuzzle: 'ZDOBYTE!',
  chestComicSfxUpgrade: 'MEGA MOC!',
  chestComicSfxCosmetic: 'LEGENDARY!',
  chestContinueBtn: 'Dalej do podsumowania',
  chestEquipNowBtn: 'Załóż teraz!',
  chestEquippedBtn: 'Założono!',
  chestPermanentTag: 'Aktywne na stałe we wszystkich bitwach',
  chestExclusiveLockHint: 'Ze skrzyni bossa (1%)',
  permanentUpgradesTitle: 'Trwałe Ulepszenia Walki (Ze Skrzyń)',
  permanentUpgradesSubtitle: 'Zdobądź z 3% szansą po pokonaniu bossa — działają zawsze!',
  permanentUpgrades: {
    damage: {
      title: 'Koralowe Ostrze',
      effect: (rank) => `+${rank * 10}% obrażeń pocisków na stałe`,
      perRank: '+10% obrażeń na poziom',
    },
    fireRate: {
      title: 'Turbo Płetwa',
      effect: (rank) => `+${rank * 8}% szybkości strzału na stałe`,
      perRank: '+8% szybkostrzelności na poziom',
    },
    fortressHp: {
      title: 'Tytanowy Mur Rafy',
      effect: (rank) => `+${rank * 20} maks. HP twierdzy na stałe`,
      perRank: '+20 maks. HP twierdzy na poziom',
    },
    critChance: {
      title: 'Złota Perła Krytyka',
      effect: (rank) => `${rank * 8}% szans na trafienie krytyczne (×2)`,
      perRank: '+8% szans na krytyk ×2',
    },
    droneFish: {
      title: 'Ryby Pomocnicze (Drony)',
      effect: (rank) => {
        const cnt = rank >= 5 ? 4 : rank >= 4 ? 3 : rank >= 2 ? 2 : 1;
        const unit = cnt === 1 ? 'ryba-dron' : 'ryby-drony';
        return `${cnt} ${unit} strzela obok Ciebie (+${rank * 15}% mocy)`;
      },
      perRank: 'Ryby pomocnicze strzelające obok jak drony',
    },
  },
  chestCosmeticNames: {
    color_golden: {
      title: 'Złoty Król Rafy',
      desc: 'Lśniący, metaliczny złoty kolor łusek ze świetlistą aurą skarbu!',
    },
    color_prism: {
      title: 'Tęczowy Kryształ',
      desc: 'Animowane, opalizujące łuski mieniące się wszystkimi barwami rafy!',
    },
    outfit_royal_robe: {
      title: 'Królewski Płaszcz',
      desc: 'Purpurowo-złoty aksamitny płaszcz władcy oceanu z klejnotem!',
    },
    hat_trident_crown: {
      title: 'Diadem Posejdona',
      desc: 'Lśniąca złota korona z trójzębem i morskim kryształem!',
    },
  },
  replayTutorialLabel: 'Intro „Uprowadzona” i Samouczek Turbo Delfina',
  replayTutorialBtn: 'Odtwórz Intro i Samouczek!',
  replayTutorialHint: 'Obejrzyj ponownie komiksowe porwanie i trening z Turbo Delfinem',
  introTutorial: {
    actIntroTab: 'Komiks „Uprowadzona”',
    actTutorialTab: 'Trening Turbo Delfina',
    skipAll: 'Pomiń',
    prevBtn: 'Wstecz',
    nextBtn: 'Dalej',
    startTutorialBtn: 'Dawaj na trening z Delfinem!',
    startStage1Btn: 'Ruszaj na Etap 1!',
    startFreeRoamBtn: 'Mapa Swobodna (XP)',
    goToMenuBtn: 'Menu Główne',
    replayReminder: 'Psst! Samouczek możesz otworzyć w każdej chwili z Menu lub w Opcjach!',
    takenScenes: [
      {
        badge: 'SCENA 1 · SŁONECZNA RAFA',
        sfx: 'ŁUP!! PLUSK!!',
        title: 'Sielanka... i NAGŁE PORWANIE!',
        speaker: 'Wielka Ośmiornica',
        bubble: 'MUAHAHAHA! Zabieram Twoją Rybią Żonę i Księżniczkę w głąb oceanu! Zostawiam Ci tylko muszlofon!',
        replySpeaker: 'Porwana Żona',
        replyBubble: 'KOCHANIE!! POMOCY!! ZNOWU TO SAMO!!',
      },
      {
        badge: 'SCENA 2 · DZYŃ-DZYŃ! MUSZLOFON!',
        sfx: 'BZZZT! DZYŃ-DZYŃ!',
        title: 'Telefon od porywacza...',
        speaker: 'Wielka Ośmiornica (na linii)',
        bubble: 'Halo?! Słyszysz mnie, mała rybko? Twoja ukochana jest w bąbelkowej klatce! Lepiej nawet nie płyń za mną!',
        replySpeaker: 'Twój Strażnik',
        replyBubble: 'Spokojnie... Zakładam okulary i przełączam płetwy w tryb akcji.',
      },
      {
        badge: 'SCENA 3 · JAK W „UPROWADZONEJ”!',
        sfx: 'DUUUN-DUN-DUUN!',
        title: '„Nie wiem kim jesteś... ale Cię znajdę!”',
        speaker: 'Twój Strażnik (w okularach!)',
        bubble: 'Nie wiem kim jesteś. Nie mam złota ani pereł. Ale mam bardzo szczególny zestaw umiejętności: strzelam bąblami z prędkością TURBO! Puść ją — albo Cię ZNAJDĘ, ominę Twoje miny i zgarnę wszystkie PUZZLE!',
        replySpeaker: 'Ośmiornica (lekko drżąc)',
        replyBubble: 'Eee... p-powodzenia? *gul!*',
      },
      {
        badge: 'SCENA 4 · WEJŚCIE MISTRZA!',
        sfx: 'WHOOOOSH!!',
        title: 'Cześć! Jestem TURBO DELFIN!',
        speaker: 'Turbo Delfin (Twój Trener)',
        bubble: 'SIEMA BOHATERZE! Uwielbiam ten tekst z „Uprowadzonej”! Wskakuj — zanim rozprawisz się z tą ośmiornicą, pokażę Ci wszystkie moce rafy, sklep, finał z Krakenem i nową Mapę Swobodną!',
      },
    ],
    tutorialSteps: [
      {
        badge: 'TRENING 1/7 · CELOWANIE I STRZAŁ',
        title: 'Kliknij i ustrzel wesołe meduzy!',
        dolphinLine: 'W Etapach 1–6 bronisz koralowego muru! Poruszaj myszką lub palcem i kliknij (albo przytrzymaj Spację), żeby strzelać bąblami! Spróbuj trafić 3 meduzy na planszy!',
        tip: 'Wskazówka: Klawisz F włącza wygodny Auto-Strzał!',
        actionPrompt: 'Kliknij w 3 meduzy powyżej, aby poćwiczyć celowanie!',
        completedCheer: 'BAM!! TRAFIONE WSZYSTKIE 3! Masz refleks prawdziwego mistrza!',
      },
      {
        badge: 'TRENING 2/7 · POŚCIGI TURBO I FINAŁ (ETAP 10)',
        title: 'Odpal TURBO, omiń miny i pokonaj Rekiny!',
        dolphinLine: 'W Etapach 7–9 pędzisz w szaleńczym pościgu, a w Etapie 10 (Finał Rozdziału) łączysz pościg z walką: roje wrogów, 3 Rekiny Bossowie i wielki Kraken na końcu! Przytrzymaj TURBO, by mknąć i niszczyć miny!',
        tip: 'Zbieraj złote pierścienie — błyskawicznie ładują pasek TURBO!',
        actionPrompt: 'Przytrzymaj żółty przycisk TURBO poniżej (lub Spację)!',
        completedCheer: 'WOOOW!! 190 KM/H! Nawet 3 Rekiny i Kraken drżą na Twój widok!',
      },
      {
        badge: 'TRENING 3/7 · SKĄD BRAĆ PERŁY XP, PERŁY BAZY, MUSZLE I MONETY?',
        title: 'Wszystkie waluty i skarby oceanu w 1 miejscu!',
        dolphinLine: 'Niebieskie PERŁY XP wypadają z KAŻDEGO pokonanego wroga w Etapach 1–6, Etapie 10 i na Mapie Swobodnej — same przyciągają się do ryby i wbijają Twój POZIOM RYBY (Profil)! Fioletowe PERŁY BAZY zdobywasz za wygrane Etapy, Elitarne Bossy, Skarbiec Pereł w Bazie i Progi Puzzli!',
        tip: 'Muszle i Srebrne Monety lecą z każdego zabójstwa; Złote Monety z Bossów, Elitarnych Rekinów i Skrzyń Puzzli!',
        actionPrompt: 'Kliknij Dalej, aby poznać Sanktuarium Bazy i 4 Artefakty!',
        completedCheer: 'Już wiesz dokładnie skąd brać każdy skarb rafy!',
      },
      {
        badge: 'TRENING 4/7 · BAZA RAFY, CZAS BUDOWY, ARTEFAKTY I TAWERNA',
        title: 'Rozbuduj Sanktuarium Koralowe i rekrutuj Sojuszników!',
        dolphinLine: 'W Bazie klikaj tarasy na mapie rafy, by stawiać i ulepszać budynki! Wyższe poziomy wymagają realnego czasu budowy (możesz przyspieszyć Perłami) oraz 4 rzadkich ARTEFAKTÓW WYPRAW (Rdzeń Koralu, Odłamek Króla, Pradawna Muszla, Serce Głębin) znajdowanych w Etapach i Strefie Swobodnej!',
        tip: 'W Tawernie Muszli zrekrutujesz 4 Sojuszników (Żółw, Ośmiornica, Płaszczka, Rozdymka) — przypisz ich do misji, by walczyli u Twego boku!',
        actionPrompt: 'Kliknij Dalej, aby odkryć Mityczne Nagrody za Puzzle!',
        completedCheer: 'Twoje Sanktuarium będzie potężną twierdzą!',
      },
      {
        badge: 'TRENING 5/7 · MITYCZNE NAGRODY PUZZLI, PROFIL I SKLEP',
        title: 'Zbieraj Mityczne Relikty Puzzli, Skrzynie i Sklep!',
        dolphinLine: 'Każdy boss daje Skrzynię z puzlem! Albumy 10×10 (Królewska Dory) i 5×5 (Słoneczny Błazenek) odblokowują teraz POTĘŻNE MITYCZNE RELIKTY: stałe +25% obrażeń, +1 strumień, +30% XP i Srebra, +20% szybkostrzelności, +60 HP, regenerację, 2× Artefakty oraz 4 Skrzynie Kamieni Milowych!',
        tip: 'Punkty za poziom (Perły XP) wydawaj w Profilu Ryby (Opcje), a Srebrne i Złote Monety na Drony i Boosty w Sklepie!',
        actionPrompt: 'Kliknij Dalej, aby zobaczyć Strefę Swobodną i Bramę Wyjścia!',
        completedCheer: 'Mityczne Puzzle dają ogromną przewagę w każdej bitwie!',
      },
      {
        badge: 'TRENING 6/7 · STREFA SWOBODNA 360° I BRAMA WYJŚCIA!',
        title: 'Eksploruj Otwarty Ocean i wracaj przez Bramę Sanktuarium!',
        dolphinLine: 'Na Mapie Swobodnej pływasz w 360° po 5 strefach, farmisz Perły XP, Muszle, Monety, Artefakty i bijesz Bossów co 60s! Gdy zechcesz bezpiecznie wrócić do bazy z łupami, podpłyń do szmaragdowo-złotej BRAMY WYJŚCIA (oznaczona na minimapie i strzałką kompasu) lub kliknij „Wyjdź ze strefy” na dolnym pasku!',
        tip: 'Bezpieczny powrót przez Bramę daje premię +1 Perła Bazy i +20% Muszli (od 8 zabójstw)!',
        actionPrompt: 'Kliknij Dalej, by ruszyć do akcji!',
        completedCheer: 'Cały ocean i Brama Powrotu stoją przed Tobą otworem!',
      },
      {
        badge: 'TRENING 7/7 · MISJA RATUNKOWA!',
        title: 'Jesteś w 100% gotowy, Mistrzu!',
        dolphinLine: 'PIĄTKA PŁETWĄ!! Znasz już walkę, TURBO, skąd brać Perły XP i Perły Bazy, rozbudowę Sanktuarium z Artefaktami, Mityczne Puzzle oraz Strefę Swobodną z Bramą Wyjścia! Wybierz, od czego zaczynasz!',
        tip: 'Powodzenia! Wesołej zabawy w Coral Bastion!',
        actionPrompt: 'Startujesz w Etapie 1, wypływasz na Mapę Swobodną czy wracasz do Menu?',
        completedCheer: 'LET’S GOOO!!',
      },
    ],
    shootProgress: (hits, total) => `Trafione cele: ${hits} / ${total}`,
    turboHoldBtn: 'PRZYTRZYMAJ TURBO! (SPACJA)',
    turboHoldingBtn: 'TURBO MAX!! WHOOOOSH!!',
    turboSuccess: 'TURBO PRZETESTOWANE! MOC 100%!',
    chestOddsMini: 'Skrzynie Bossów: Puzzle (Mityczne Relikty + 4 Progi), Drony i stroje',
    dronesMini: 'Sklep za Monety: Srebrne za wrogów, Złote za Bossy (Dron + Boosty)',
    speciesMini: 'Profil Ryby: Wbijaj LVL za Perły XP i rozdawaj 5 stałych mocy!',
    profileSkillsMini: 'Perły XP z wrogów → LVL w Profilu (5 stałych umiejętności)',
    shopCoinsMini: 'Srebrne za zabójstwa · Złote za Bossy i Progi Puzzli',
    freeRoamFeaturesMini: [
      'Wielka mapa 360° z 5 biomami, minimapą i Elitarnymi Bossami co 60s',
      'Farmisz Perły XP, Muszle, Monety, Perły Bazy i rzadkie Artefakty',
      'Szmaragdowa Brama Wyjścia (lub przycisk „Wyjdź”) bezpiecznie zapisuje łup + bonus!',
    ],
  },
  tutorialQuickBtn: 'Samouczek',
  freeRoamBtn: 'Mapa Swobodna',
  freeRoamBadge: 'OTWARTA RAFA · 360°',
  freeRoamTitle: 'Mapa Swobodna',
  freeRoamSubtitle: 'Pływaj po wielkim oceanie, pokonuj wrogów i zbieraj XP oraz monety!',
  freeRoamWelcomeBanner: 'OTWARTA RAFA! Pływaj w 360° · Szukaj Bramy Wyjścia, by bezpiecznie wrócić!',
  freeRoamEliteIncoming: 'ELITARNY REKIN NA RADARZE! (+1 ZŁOTA MONETA & PERŁA)',
  freeRoamEliteDefeated: 'ELITARNY REKIN POKONANY! +1 ZŁOTA, +1 PERŁA & BONUS XP!',
  freeRoamHealPickup: '+45 HP ODZYSKANE!',
  freeRoamSafeExitBadge: 'BEZPIECZNY POWRÓT · BRAMA SANKTUARIUM',
  freeRoamSafeExitTitle: 'Powrót do Sanktuarium!',
  freeRoamSafeExitBody: 'Bezpiecznie opuściłeś Strefę Swobodną! Wszystkie Perły XP, Muszle, Perły Bazy, Artefakty oraz Monety zostały zaksięgowane!',
  freeRoamDefeatBadge: 'KONIEC WYPRAWY · OTWARTE MORZE',
  freeRoamDefeatTitle: 'Odpoczynek na Rafie!',
  freeRoamDefeatBody: 'Wróciłeś z otwartego oceanu! Cały zdobyty XP profilu oraz wszystkie zebrane Muszle, Perły i Monety zostały zapisane!',
  freeRoamPlayAgain: 'Płyń Ponownie!',
  freeRoamControlsHint: 'Joystick/WASD: pływaj · Spacja: ogień · Szmaragdowa Brama na mapie = bezpieczne wyjście!',
  freeRoamZones: {
    center: 'Słoneczna Rafa',
    kelp: 'Las Wodorostów',
    wreck: 'Zatopione Wrakowisko',
    abyss: 'Głębia Krakena',
    volcano: 'Komin Wulkaniczny',
  },
  shopBtn: 'Sklep',
  shopTitle: 'Sklep Rafy za Zabójstwa',
  shopSubtitle: 'Srebrne monety za każdego wroga · Złote monety za pokonanie Bossa!',
  shopTabPermanent: 'Stałe Ulepszenia',
  shopTabStageBoosts: 'Super na 1 Etap',
  shopSilverLabel: 'Srebrne',
  shopSilverHint: '+1 za każdego wroga',
  shopGoldLabel: 'Złote',
  shopGoldHint: '+1 za Bossa / Etap',
  shopDroneTitle: 'Sklepowy Dron Bojowy',
  shopDroneDesc: 'Dodatkowa ryba-dron, która zawsze pływa przy Tobie i strzela do wrogów!',
  shopDroneIndependentNote: 'Limit: 1 w sklepie · NIE wlicza się do dronów ze skrzyń (+1 ekstra!)',
  shopDroneOwned: 'KUPIONY! (1/1)',
  shopDamageTitle: 'Zwiększone Obrażenia',
  shopDamageDesc: 'Wzmacnia na stałe wszystkie Twoje pociski oraz ataki dronów!',
  shopDamageEffect: (rank) => `+${rank * 12}% obrażeń na stałe`,
  shopMaxed: 'MAX POZIOM!',
  shopBuyBtn: 'KUP!',
  shopArmedBadge: 'AKTYWNE NA NASTĘPNY ETAP!',
  shopOneStageBanner: 'Super moce działają przez cały najbliższy etap i zużywają się po jego rozpoczęciu!',
  shopNotEnough: 'Za mało monet',
  shopEarnedRunLabel: (silver, gold) =>
    gold > 0
      ? `Zdobyto: +${silver} Srebrnych i +${gold} Złota!`
      : `Zdobyto: +${silver} Srebrnych monet!`,
  stageBoosts: {
    titan_shield: {
      title: 'Tarcza Koralowego Tytana',
      shortLabel: 'Tarcza +100',
      desc: '+100 HP Muru na start (w Pościgu: +2 Serca i Tarcza Bąbelkowa!)',
    },
    twin_barrage: {
      title: 'Podwójna Salwa Turbo',
      shortLabel: 'Salwa +2',
      desc: '+2 strumienie pocisków i +25% szybkostrzelności (w Pościgu: szybsze Turbo!)',
    },
    poseidon_fury: {
      title: 'Furia Posejdona (ZŁOTY OVERDRIVE)',
      shortLabel: 'Furia ×2',
      desc: '×2 Obrażenia, +35% Krytyk ×2 i +2 Złote Drony na cały etap! (Pościg: Super Turbo + Tarcza)',
    },
    golden_bounty: {
      title: 'Złoty Deszcz Punktów',
      shortLabel: 'Punkty ×1.75',
      desc: '×1.75 punktów za wszystkie zabójstwa, bossa i pościg przez cały etap!',
    },
  },
  stages: {
    1: {
      title: 'Etap 1 · Koralowa Twierdza',
      shortTitle: 'Koralowa Twierdza',
      subtitle: '5 fal · Boss: Wielka Ośmiornica',
      bossName: 'Wielka Ośmiornica · Koniec Etapu 1',
      bossApproaches: 'Finał Etapu 1: Wielka Ośmiornica!',
      bossDefeated: 'Ośmiornica pokonana · Księżniczka wolna!',
      victoryBadge: 'Etap 1 ukończony · Księżniczka uratowana!',
      victoryTitle: 'Etap 1 Zwycięski!',
      victoryBody:
        'Pokonałeś Wielką Ośmiornicę i uwolniłeś Rybią Księżniczkę z bąbelkowej klatki!',
      introCaptions: {
        peaceful: 'Spokojny dzień przy Koralowej Twierdzy z Rybią Księżniczką...',
        ambush: 'Uwaga! Z głębin nadpływa Wielka Ośmiornica!',
        kidnap: 'Ośmiornica porwała Rybią Księżniczkę w głąb rafy!',
        chase: 'Etap 1: Ruszaj na ratunek i pokonaj Ośmiornicę!',
      },
      introSpeech: {
        captiveHelp: 'POMOCY!!',
        bossLaugh: 'MUAHAHA!',
        heroCharge: 'NA RATUNEK!',
      },
      waveTitles: [
        'Etap 1 · Fala 1: Najeźdźcy Rafy',
        'Etap 1 · Fala 2: Parzący Przypływ',
        'Etap 1 · Fala 3: Prąd Drapieżników',
        'Etap 1 · Fala 4: Głębinowy Szturm',
        'Koniec Etapu 1 · Boss: Wielka Ośmiornica',
      ],
    },
    2: {
      title: 'Etap 2 · Zatopiony Wrak',
      shortTitle: 'Zatopiony Wrak',
      subtitle: '5 fal · Boss: Widmowy Pirat-Kraken',
      bossName: 'Widmowy Pirat-Kraken · Koniec Etapu 2',
      bossApproaches: 'Finał Etapu 2: Widmowy Pirat-Kraken!',
      bossDefeated: 'Pirat-Kraken pokonany · Żona uratowana!',
      victoryBadge: 'Etap 2 ukończony · Żona uratowana!',
      victoryTitle: 'Etap 2 Zwycięski!',
      victoryBody:
        'Pokonałeś Widmowego Pirata-Krakena wśród zatopionego wraku i odbiłeś swoją ukochaną Rybią Żonę!',
      introCaptions: {
        peaceful: 'Wreszcie chwila spokoju z Twoją ukochaną Rybią Żoną przy wraku...',
        ambush: 'O nie! Z pokładu wraku wyłania się Widmowy Pirat-Kraken!',
        kidnap: 'Znowu porwanie! Pirat-Kraken porwał Twoją Rybią Żonę!',
        chase: 'Etap 2: Nie oddam jej! Naprzód w głąb Zatopionego Wraku!',
      },
      introSpeech: {
        captiveHelp: 'KOCHANIE, RATUJ!!',
        bossLaugh: 'ARRGH! MOJA!',
        heroCharge: 'ODDAJ MOJĄ ŻONĘ!',
      },
      waveTitles: [
        'Etap 2 · Fala 1: Duchy Wraku',
        'Etap 2 · Fala 2: Korsarska Zasadzka',
        'Etap 2 · Fala 3: Morski Sztorm',
        'Etap 2 · Fala 4: Armada Głębin',
        'Koniec Etapu 2 · Boss: Widmowy Pirat-Kraken',
      ],
    },
    3: {
      title: 'Etap 3 · Wulkaniczna Głębia',
      shortTitle: 'Wulkaniczna Głębia',
      subtitle: '5 fal · Boss: Wulkaniczny Król Lawy',
      bossName: 'Wulkaniczny Król Lawy · Koniec Etapu 3',
      bossApproaches: 'Finał Etapu 3: Wulkaniczny Król Lawy!',
      bossDefeated: 'Król Lawy pokonany · Żona znów bezpieczna!',
      victoryBadge: 'Etap 3 ukończony · Żona znów uratowana!',
      victoryTitle: 'Etap 3 Zwycięski!',
      victoryBody:
        'Zgasiłeś furię Wulkanicznego Króla Lawy i po raz kolejny uratowałeś swoją Rybią Żonę z ognistej głębi!',
      introCaptions: {
        peaceful: 'Wracacie razem do domu... Chwila, czy ziemia znowu drży?!',
        ambush: 'Z wulkanicznej szczeliny wynurza się ognisty Król Lawy!',
        kidnap: 'NO NIE! ZNOWU PORWALI TWOJĄ ŻONĘ! Pora na wielki finał!',
        chase: 'Etap 3: Zawsze muszę ją ratować! Ruszaj do Wulkanicznej Głębi!',
      },
      introSpeech: {
        captiveHelp: 'ZNOWU?! POMOCY!!',
        bossLaugh: 'BWAHAHAHA!',
        heroCharge: 'JUŻ PŁYNĘ, KOCHANIE!',
      },
      waveTitles: [
        'Etap 3 · Fala 1: Iskry Otchłani',
        'Etap 3 · Fala 2: Wrzący Prąd',
        'Etap 3 · Fala 3: Piekielne Barakudy',
        'Etap 3 · Fala 4: Erupcja Rafy',
        'Koniec Etapu 3 · Boss: Wulkaniczny Król Lawy',
      ],
    },
    4: {
      title: 'Etap 4 · Las Wodorostów (Świat Dory)',
      shortTitle: 'Las Wodorostów',
      subtitle: '5 fal · Mewy, Kraby, Płaszczki · Boss: Wielka Kałamarnica',
      bossName: 'Wielka Kałamarnica z Wraku · Etap 4',
      bossApproaches: 'Finał Etapu 4: Wielka Kałamarnica z Kontenerów!',
      bossDefeated: 'Kałamarnica pokonana · Żona wolna!',
      victoryBadge: 'Etap 4 ukończony · Puzel 5×5 zdobyty!',
      victoryTitle: 'Etap 4 Zwycięski!',
      victoryBody:
        'Przebiłeś się przez Las Wodorostów, odparłeś chmarę mew i pokonałeś Wielką Kałamarnicę z wraku kontenerów!',
      introCaptions: {
        peaceful: 'Płyniecie razem przez słoneczny Las Wodorostów w poszukiwaniu przyjaciół Dory...',
        ambush: 'Uwaga! Z zatopionego kontenera wyłania się czerwonooka Wielka Kałamarnica!',
        kidnap: 'Kałamarnica chwyciła Twoją Rybią Żonę i wciągnęła ją w głąb lasu kelp!',
        chase: 'Etap 4 (Świat Dory): Zatrzymaj mewy, kraby i odbij ukochaną!',
      },
      introSpeech: {
        captiveHelp: 'RATUNKU!! KAŁAMARNICA!',
        bossLaugh: 'SSSZZZ!!',
        heroCharge: 'PŁYŃ DALEJ! JUŻ IDĘ!',
      },
      waveTitles: [
        'Etap 4 · Fala 1: Mewy „Moje! Moje!”',
        'Etap 4 · Fala 2: Prąd Płaszczek',
        'Etap 4 · Fala 3: Szczypce Krabów',
        'Etap 4 · Fala 4: Głębinowe Żabnice',
        'Koniec Etapu 4 · Boss: Wielka Kałamarnica',
      ],
    },
    5: {
      title: 'Etap 5 · Skała Lwa Morskiego',
      shortTitle: 'Skała Lwa Morskiego',
      subtitle: '5 fal · Mewy, Kraby, Płaszczki · Boss: Lew Morski Baron',
      bossName: 'Lew Morski Baron · Koniec Etapu 5',
      bossApproaches: 'Finał Etapu 5: Grzmiący Lew Morski Baron!',
      bossDefeated: 'Lew Morski pokonany · Żona uratowana!',
      victoryBadge: 'Etap 5 ukończony · Puzel 5×5 zdobyty!',
      victoryTitle: 'Etap 5 Zwycięski!',
      victoryBody:
        'Przegoniłeś zrzędliwego Lwa Morskiego ze skały w zatoce i uwolniłeś swoją Rybią Żonę spod molo!',
      introCaptions: {
        peaceful: 'Dopływacie do słonecznej Zatoki Lwa Morskiego niedaleko Instytutu...',
        ambush: 'Z mokrej skały zsuwa się wielki, zrzędliwy Lew Morski Baron!',
        kidnap: 'ZEJDŹ ZE SKAŁY! Lew Morski porwał Twoją Żonę w bąbelkowej pułapce!',
        chase: 'Etap 5 (Świat Dory): Przebij się przez mewy i kraby na Skałę!',
      },
      introSpeech: {
        captiveHelp: 'KOCHANIE, POMOCY!!',
        bossLaugh: 'OFF! MOJA SKAŁA!',
        heroCharge: 'ODDAJ JĄ NATYCHMIAST!',
      },
      waveTitles: [
        'Etap 5 · Fala 1: Nalot Mew z Molo',
        'Etap 5 · Fala 2: Marsz Krabów Skalnych',
        'Etap 5 · Fala 3: Eskadra Płaszczek',
        'Etap 5 · Fala 4: Szturm Zatoki',
        'Koniec Etapu 5 · Boss: Lew Morski Baron',
      ],
    },
    6: {
      title: 'Etap 6 · Instytut Morski',
      shortTitle: 'Instytut Morski',
      subtitle: '5 fal · Żabnice, Mewy, Kraby · Boss: Mistrz Kamuflażu',
      bossName: 'Ośmiornica Kamuflażu · Wielki Finał',
      bossApproaches: 'Finał Etapu 6: Mistrz Kamuflażu z Instytutu!',
      bossDefeated: 'Mistrz Kamuflażu pokonany · Wielkie Zwycięstwo!',
      victoryBadge: 'Etap 6 ukończony · Mistrz Świata Dory!',
      victoryTitle: 'Wielki Finał Zwycięski!',
      victoryBody:
        'Przechytrzyłeś Ośmiornicę Kamuflażu w szklanych tunelach Instytutu Morskiego i uratowałeś ukochaną!',
      introCaptions: {
        peaceful: 'Wreszcie dotarliście do lśniącego Instytutu Życia Morskiego...',
        ambush: 'Nagle ze szklanej ściany wyłania się sprytna Ośmiornica Kamuflażu!',
        kidnap: 'Mistrz Kamuflażu znika z Twoją Żoną w tunelu wielkiego akwarium!',
        chase: 'Etap 6 (Wielki Finał Dory): Dogonić ją zanim zniknie w tunelach!',
      },
      introSpeech: {
        captiveHelp: 'GDZIE JEST WYJŚCIE?!',
        bossLaugh: 'NIE ZŁAPIESZ MNIE!',
        heroCharge: 'NIKOGO NIE ZOSTAWIAM!',
      },
      waveTitles: [
        'Etap 6 · Fala 1: Patrol Akwarium',
        'Etap 6 · Fala 2: Zasadzka Krabów i Mew',
        'Etap 6 · Fala 3: Latarnie Żabnic',
        'Etap 6 · Fala 4: Alarm Instytutu',
        'Wielki Finał Etapu 6 · Boss: Ośmiornica Kamuflażu',
      ],
    },
    7: {
      title: 'Etap 7 · Prąd Wschodnioaustralijski',
      shortTitle: 'Prąd Wsch.-Austr.',
      subtitle: 'Szaleńczy pościg zręcznościowy · Miny, Bramy Rafy, Pierścienie Turbo',
      bossName: 'Uciekający Pirat-Kraken',
      bossApproaches: 'Porywacz przyspiesza!',
      bossDefeated: 'Porywacz dogoniony · Żona uratowana!',
      victoryBadge: 'Pościg Etapu 7 Wygrany · Skrzynia Skarbów!',
      victoryTitle: 'Niesamowity Refleks!',
      victoryBody:
        'Przeleciałeś z zawrotną prędkością przez Prąd Wschodnioaustralijski, ominąłeś pola minowe i dogoniłeś porywacza!',
      introCaptions: {
        peaceful: 'Odpoczywacie na skraju wielkiego Prądu Wschodnioaustralijskiego...',
        ambush: 'Pirat-Kraken wyskakuje z wiru i chce uciec z prądem oceanu!',
        kidnap: 'Porwał Twoją Żonę i wskoczył w najszybszy nurt! Nie ma czasu na walkę — GOŃ GO!',
        chase: 'Etap 7 (Szaleńczy Pościg): Steruj myszą/WASD i przytrzymaj TURBO (Spacja/Klik), by omijać przeszkody!',
      },
      introSpeech: {
        captiveHelp: 'PŁYŃ ZA NAMI!!',
        bossLaugh: 'ZŁAP MNIE W PRĄDZIE!',
        heroCharge: 'PEŁNA PRĘDKOŚĆ!!',
      },
      waveTitles: [
        'Etap 7 · Sektor 1: Start w Prądzie',
        'Etap 7 · Sektor 2: Pole Minowe',
        'Etap 7 · Sektor 3: Max Overdrive!',
      ],
    },
    8: {
      title: 'Etap 8 · Kanion Wraków',
      shortTitle: 'Kanion Wraków',
      subtitle: 'Szaleńczy pościg · Kotwice, Belki, Węgorze Elektryczne i Wiry',
      bossName: 'Uciekająca Kałamarnica',
      bossApproaches: 'Uwaga na belki i kotwice!',
      bossDefeated: 'Kałamarnica schwytana · Żona wolna!',
      victoryBadge: 'Pościg Etapu 8 Wygrany · Mistrz Slalomu!',
      victoryTitle: 'Królewski Slalom!',
      victoryBody:
        'Przemknąłeś między rozbitymi masztami, kotwicami i elektrycznymi barierami w Kanionie Wraków, doganiając porywacza!',
      introCaptions: {
        peaceful: 'Płyniecie bezpiecznym skrótem nad ciemnym Kanionem Wraków...',
        ambush: 'Z rozbitego galeonu wystrzeliła Wielka Kałamarnica z turbodoładowaniem!',
        kidnap: 'Znowu porwała Twoją Żonę i ucieka prosto w gąszcz wraków i kotwic!',
        chase: 'Etap 8 (Szaleńczy Pościg): Zręcznie omijaj belki i odpalaj TURBO na prostej!',
      },
      introSpeech: {
        captiveHelp: 'UWAŻAJ NA KOTWICE!!',
        bossLaugh: 'NIE PRZELECISZ!',
        heroCharge: 'TRZYMAJ SIĘ! JUŻ LECĘ!',
      },
      waveTitles: [
        'Etap 8 · Sektor 1: Wejście do Kanionu',
        'Etap 8 · Sektor 2: Elektryczne Pułapki',
        'Etap 8 · Sektor 3: Finałowy Sprint!',
      ],
    },
    9: {
      title: 'Etap 9 · Tunel Lawy',
      shortTitle: 'Tunel Lawy',
      subtitle: 'Ekstremalny pościg · Gejzery Magmy, Głazy, Podwójne Miny i Slalom',
      bossName: 'Płonący Lewiatan',
      bossApproaches: 'Tunel wybucha — MAX PRĘDKOŚĆ!',
      bossDefeated: 'Lewiatan zatrzymany · Legenda Pościgu!',
      victoryBadge: 'Etap 9 Ukończony · Mistrz Szaleńczego Pościgu!',
      victoryTitle: 'Legendarny Pościg!',
      victoryBody:
        'Przetrwałeś piekielny slalom przez wybuchający Tunel Lawy przy maksymalnej prędkości i wyrwałeś ukochaną ze szponów Lewiatana!',
      introCaptions: {
        peaceful: 'To miała być już spokojna droga powrotna przez podwodny kanion...',
        ambush: 'Z wulkanicznej szczeliny wystrzelił Król Lawy z ognistym dopalaczem!',
        kidnap: 'Porwał Twoją Żonę w głąb wybuchającego Tunelu Lawy! Maksymalny refleks!',
        chase: 'Etap 9 (Ekstremalny Pościg): Gejzery, głazy, miny — przetrwaj i dogoń Lewiatana!',
      },
      introSpeech: {
        captiveHelp: 'GORĄCO!! RATUNKU!!',
        bossLaugh: 'SPŁONIESZ W TUNELU!',
        heroCharge: 'NIC MNIE NIE ZATRZYMA!',
      },
      waveTitles: [
        'Etap 9 · Sektor 1: Wulkaniczny Wlot',
        'Etap 9 · Sektor 2: Erupcja Gejzerów',
        'Etap 9 · Sektor 3: PIEKIELNY OVERDRIVE!',
      ],
    },
    10: {
      title: 'Etap 10 · Rów Krakena (FINAŁ)',
      shortTitle: 'Rów Krakena',
      subtitle: 'Finał Rozdziału · Pościg + Walka · 3 Rekiny Bossowie i Kraken!',
      bossName: 'Kraken Głębin (Finał)',
      bossApproaches: 'FINAŁ ROZDZIAŁU · KRAKEN WYŁANIA SIĘ Z ROWU!',
      bossDefeated: 'KRAKEN POKONANY · ROZDZIAŁ UKOŃCZONY!',
      victoryBadge: 'ETAP 10 · MISTRZ CAŁEGO ROZDZIAŁU!',
      victoryTitle: 'Kraken Pokonany!',
      victoryBody:
        'Przebiłeś się przez szaleńczy pościg pełen wrogów, pokonałeś 3 potężne Rekiny Bossów w połowie drogi i zwyciężyłeś samego Krakena Głębin!',
      introCaptions: {
        peaceful: 'To już finał tego rozdziału! Ostatni rów oceaniczny przed wolnością...',
        ambush: 'Władca Głębin — legendarny Kraken — zagradza drogę wraz z flotą rekinów!',
        kidnap: 'Rozpętał sztorm w Rowie Krakena! Połącz pościg z pełną walką!',
        chase: 'Etap 10 (FINAŁ): Omijaj miny, niszcz roje wrogów, pokonaj 3 Rekiny i Krakena!',
      },
      introSpeech: {
        captiveHelp: 'TO KRAKEN I REKINY!!',
        bossLaugh: 'NIKT NIE UJDZIE Z ROWU!',
        heroCharge: 'DO BOJU! FINAŁOWY ATAK!',
      },
      waveTitles: [
        'Etap 10 · Fala 1: Sztormowy Pościg i Rój',
        'Etap 10 · Fala 2: Zasadzka w Rowie',
        'Etap 10 · Fala 3: 3 REKINY BOSSOWIE!',
        'Etap 10 · Fala 4: Ostatni Szturm przed Krakenem',
        'Etap 10 · FINAŁ: KRAKEN GŁĘBIN!',
      ],
    },
    12: {
      title: 'Rozdział 2-1 · Inwazja Szalonych Delfinów',
      shortTitle: '2-1 · Szalone Delfiny',
      subtitle: '10 FAL · TRUDNY · Delfiny chcą przejąć rafę! Boss: Kapitan Flipper-Szaleniec',
      bossName: 'Kapitan Flipper-Szaleniec (Boss 2-1)',
      bossApproaches: 'FALA 10/10 · NADCHODZI KAPITAN FLIPPER-SZALENIEC!',
      bossDefeated: 'Kapitan Flipper odparty · Rafa obroniona!',
      victoryBadge: 'Rozdział 2-1 Ukończony · Rafa Obronna!',
      victoryTitle: 'Szturm Delfinów Odparty!',
      victoryBody:
        'Przetrwałeś 10 brutalnych fal Szalonych Delfinów i rozbiłeś flagowy szturm Kapitana Flippera! Rafa pozostaje wolna!',
      introCaptions: {
        peaceful: 'Rozdział 2: Spokój nad rafą nie trwa długo — na horyzoncie widać sztandary inwazji!',
        ambush: 'To SZALONE DELFINY! Tym razem nikogo nie porywają — chcą siłą przejąć całą naszą rafę!',
        kidnap: 'Kapitan Flipper wbija sygnał bojowy: „Ta rafa od dziś należy do stada!”',
        chase: 'Rozdział 2-1 (10 Fal · Wysoki Poziom): Utrzymaj Koralowy Mur przed inwazją!',
      },
      introSpeech: {
        captiveHelp: 'ALARM RAFY!!',
        bossLaugh: 'RAFA JEST NASZA!',
        heroCharge: 'NIGDY JEJ NIE ODDAM!',
      },
      waveTitles: [
        '2-1 · Fala 1/10: Awangarda Delfinów',
        '2-1 · Fala 2/10: Maniakalny Zygzak',
        '2-1 · Fala 3/10: Eskadra Zwiadu',
        '2-1 · Fala 4/10: Pancerny Taran',
        '2-1 · Fala 5/10: Półmetek Inwazji',
        '2-1 · Fala 6/10: Cyber-Delfiny',
        '2-1 · Fala 7/10: Sonarowa Nawałnica',
        '2-1 · Fala 8/10: Furia Stada',
        '2-1 · Fala 9/10: Gwardia Kapitana',
        '2-1 · FALA 10/10 · BOSS: Kapitan Flipper-Szaleniec!',
      ],
    },
    13: {
      title: 'Rozdział 2-2 · Kanion Echa i Sonaru',
      shortTitle: '2-2 · Kanion Echa',
      subtitle: '10 FAL · BARDZO TRUDNY · Elitarne Cyber-Delfiny · Boss: Admirał Echo-Burza',
      bossName: 'Admirał Echo-Burza (Boss 2-2)',
      bossApproaches: 'FALA 10/10 · ADMIRAŁ ECHO-BURZA PRZEJMUJE KANION!',
      bossDefeated: 'Admirał Echo-Burza pokonany · Blokada złamana!',
      victoryBadge: 'Rozdział 2-2 Ukończony · Mistrz Obrony!',
      victoryTitle: 'Kanion Echa Oczyszczony!',
      victoryBody:
        'Przełamałeś naddźwiękową blokadę 10 fal w Kanionie Echa i uciszyłeś potężnego Admirała Echo-Burzę!',
      introCaptions: {
        peaceful: 'Flota Szalonych Delfinów zajmuje strategiczny Kanion Echa tuż przed Sanktuarium...',
        ambush: 'Z fal sonarowych wyłania się Admirał Echo-Burza z ciężką flotą Cyber-Delfinów!',
        kidnap: 'Żadnych negocjacji — delfiny zakładają blokadę, by zagarnąć całą rafę!',
        chase: 'Rozdział 2-2 (10 Fal · Bardzo Trudny): Złam blokadę sonarową i broń rafy!',
      },
      introSpeech: {
        captiveHelp: 'BLOKADA SONAROWA!!',
        bossLaugh: 'CAŁA RAFA UPADNIE!',
        heroCharge: 'ROZBIJAMY BLOKADĘ!',
      },
      waveTitles: [
        '2-2 · Fala 1/10: Echolokacja',
        '2-2 · Fala 2/10: Szybki Nalot',
        '2-2 · Fala 3/10: Stalowe Płetwy',
        '2-2 · Fala 4/10: Podwójny Kleszcz',
        '2-2 · Fala 5/10: Burza Sonarowa',
        '2-2 · Fala 6/10: Szwadron Cyber',
        '2-2 · Fala 7/10: Przełamanie Muru',
        '2-2 · Fala 8/10: Szaleńczy Sztorm',
        '2-2 · Fala 9/10: Elita Admirała',
        '2-2 · FALA 10/10 · BOSS: Admirał Echo-Burza!',
      ],
    },
    14: {
      title: 'Rozdział 2-3 · Oblężenie Korony Rafy',
      shortTitle: '2-3 · Oblężenie Rafy',
      subtitle: '10 FAL · EKSTREMALNY · Armada Delfinów · Boss: Cesarski Delfin-Tytan',
      bossName: 'Cesarski Delfin-Tytan (Boss 2-3)',
      bossApproaches: 'FALA 10/10 · CESARSKI DELFIN-TYTAN ATAKUJE SANKTUARIUM!',
      bossDefeated: 'CESARSKI DELFIN-TYTAN POKONANY · RAFA JEST BEZPIECZNA!',
      victoryBadge: 'Rozdział 2-3 Ukończony · Pogromca Szalonych Delfinów!',
      victoryTitle: 'Wielka Obrona Rafy!',
      victoryBody:
        'Odepchnąłeś najcięższe 10-falowe oblężenie w historii oceanu i pokonałeś Cesarskiego Delfina-Tytana! Nasza rafa pozostała niezdobyta!',
      introCaptions: {
        peaceful: 'Wszystkie sygnały alarmowe wyją — cała Cesarska Armada Delfinów płynie na Sanktuarium!',
        ambush: 'Na czele inwazji płynie opancerzony Cesarski Delfin-Tytan — chce ogłosić się władcą rafy!',
        kidnap: '„Dziś przejmujemy każdy koral i każdą perłę!” — rusza ostateczne oblężenie!',
        chase: 'Rozdział 2-3 (10 Fal · Ekstremalny): Wykorzystaj Bazę, Pomocników i wszystkie moce!',
      },
      introSpeech: {
        captiveHelp: 'OBLĘŻENIE RAFY!!',
        bossLaugh: 'KLĘKNIJ PRZED STADEM!',
        heroCharge: 'ZA KORALOWĄ RAFĘ!!',
      },
      waveTitles: [
        '2-3 · Fala 1/10: Pierwsza Linia Armady',
        '2-3 · Fala 2/10: Fala Cyber-Szturmu',
        '2-3 · Fala 3/10: Drapieżna Flanka',
        '2-3 · Fala 4/10: Oblężenie Północne',
        '2-3 · Fala 5/10: Zmasowane Natarcie',
        '2-3 · Fala 6/10: Tytanowe Delfiny',
        '2-3 · Fala 7/10: Naddźwiękowy Huragan',
        '2-3 · Fala 8/10: Totalny Szturm',
        '2-3 · Fala 9/10: Cesarska Gwardia',
        '2-3 · FALA 10/10 · BOSS: Cesarski Delfin-Tytan!',
      ],
    },
  },
};

const EN: Translations = {
  subtitle: '3 Stages · Rescue Kidnapped Loved Ones · 10×10 Puzzle',
  title: 'Coral Bastion',
  description:
    'Someone dear is always getting kidnapped! Clear all 3 stages to rescue the Princess and your Fish Wife, earning 1 random puzzle piece per victory to unlock the special Dory Blue Tang skin.',
  startGame: 'Play Stage 1',
  options: 'Options',
  customizeFish: 'Customize Fish',
  ranking: 'Ranking',
  puzzleBtn: 'Puzzle',
  controlsHint: 'Mouse/touch: aim & hold click or Space to fire · F: auto · P: pause',
  stage: 'Stage',
  stage1Title: 'Stage 1 · Coral Fortress',
  stage1Sub: 'Princess Kidnapped · Boss: Giant Octopus',
  stage2Title: 'Stage 2 · Sunken Wreck',
  stage2Sub: 'Wife Kidnapped · Boss: Ghost Pirate Kraken',
  stage3Title: 'Stage 3 · Volcanic Trench',
  stage3Sub: 'Wife Kidnapped Again! · Boss: Lava King',
  stage4Title: 'Stage 4 · Kelp Forest',
  stage4Sub: 'Dory World · Seagulls & Crabs · Boss: Giant Squid',
  stage5Title: 'Stage 5 · Sea Lion Rock',
  stage5Sub: 'Dory World · Stingrays & Seagulls · Boss: Sea Lion',
  stage6Title: 'Stage 6 · Marine Institute',
  stage6Sub: 'Dory World · Anglers & Crabs · Boss: Camo Octopus',
  stage7Title: 'Stage 7 · East Australian Current',
  stage7Sub: 'Frantic Chase · Sea Mines, Reef Gates & Turbo Rings',
  stage8Title: 'Stage 8 · Shipwreck Canyon',
  stage8Sub: 'Frantic Chase · Anchors, Beams & Electric Eel Barriers',
  stage9Title: 'Stage 9 · Magma Escape Tunnel',
  stage9Sub: 'Extreme Chase · Lava Geysers, Boulders & Tight Slalom!',
  stage10Title: 'Stage 10 · Kraken Trench (FINALE)',
  stage10Sub: 'Chase + Combat · Huge Swarms · 3 Shark Bosses · Final Kraken!',
  stage12Sub: '10 Waves · Crazy Dolphin Invasion · Boss Captain Sonar!',
  stage13Sub: '10 Waves · Cyber-Dolphins & Shockwaves · Admiral Echo!',
  stage14Sub: '10 Waves · Citadel Siege · Dolphin Titan Warlord!',
  campaign1Tab: 'Stages 1–3 · Rescue',
  campaign2Tab: 'Stages 4–6 · Dory World',
  campaign3Tab: 'Stages 7–10 · Chase & Finale',
  campaignCh2Tab: 'Chapter 2 · Crazy Dolphins',
  finalChapterBadge: 'CHAPTER FINALE',
  sharksIncomingBanner: 'WARNING! 3 SHARK MID-BOSSES AHEAD!',
  sharkDefeatedBanner: (defeated, total) =>
    `SHARK BOSS DEFEATED (${defeated}/${total})!`,
  allSharksClearedBanner: 'ALL 3 SHARKS DOWN! KRAKEN INCOMING!',
  profileLevelTitle: 'Fish Profile Level & Skills',
  profileLevelSub:
    'Earn XP in battle and invest permanent skill points right in your fish profile!',
  profileSkillPointsTag: (pts) => `Points: ${pts}`,
  profileMaxLevelTag: 'MAX LEVEL!',
  profileResetSkillsBtn: 'Reset Points',
  profileLevelUpToast: (lvl) => `FISH LEVEL ${lvl}! (+1 skill point)`,
  profileSkills: {
    rapid: {
      title: 'Rapid Stream',
      desc: 'Faster firing cadence and stronger bolts in every fight.',
      effect: (r) => (r === 0 ? 'Inactive' : `+${r * 10}% fire rate & +${r * 4} dmg`),
    },
    multistream: {
      title: 'Multi-Stream',
      desc: 'Fires extra parallel luminous bolt streams simultaneously.',
      effect: (r) => (r === 0 ? '1 stream' : `${1 + r} parallel streams`),
    },
    shell: {
      title: 'Spinning Shell',
      desc: 'Automatically launches ricocheting shells that slice swarms.',
      effect: (r) => (r === 0 ? 'Inactive' : `Rank ${r} · auto-shells`),
    },
    whirlpool: {
      title: 'Abyssal Whirlpool',
      desc: 'Spawns pulling vortexes that trap and shred enemy schools.',
      effect: (r) => (r === 0 ? 'Inactive' : `Rank ${r} · auto-vortex`),
    },
    repair: {
      title: 'Coral Mend',
      desc: 'Boosts max Wall/Fish HP and steadily regenerates hull health.',
      effect: (r) => (r === 0 ? 'Inactive' : `+${r * 25} max HP & regen`),
    },
  },
  underConstruction: 'Under Construction',
  stagesHeading: 'Choose Campaign Stage',
  playable: 'Playable',
  stageLockedBadge: 'LOCKED',
  stageLockedHint: (prevStage) => `Clear Stage ${prevStage}`,
  stageClearedTag: 'CLEARED!',
  newStageUnlockedBanner: (nextStage) => `STAGE ${nextStage} UNLOCKED!`,
  newSpeciesUnlockedBanner: (speciesName) => `NEW FISH UNLOCKED: ${speciesName}!`,
  fortress: 'Wall',
  intact: 'Intact',
  damaged: 'Hit',
  critical: 'Low',
  level: 'Lv.',
  wave: 'Wave',
  finalBoss: 'Stage Boss',
  scoreLabel: 'Score',
  pts: 'pts',
  bestScore: 'Best',
  nextUpgrade: 'Random Roll',
  autoFire: 'Auto',
  on: 'On',
  off: 'Off',
  bossName: 'Stage Boss',
  enraged: 'Enraged',
  noPowersHint: 'Score points to automatically roll random upgrades during battle',
  manualFireHint: 'Hold Click / touch or Space to fire · Press F for Auto-Fire',
  coralMend: 'Coral Mend',
  spinningShell: 'Spinning Shell',
  whirlpool: 'Abyssal Whirlpool',
  rapidStream: 'Rapid Stream',
  multiStream: 'Extra Bolt Stream',
  upgradeAddedTag: 'Random Upgrade Rolled!',
  yourGuardian: 'Your Guardian',
  editLookHint: 'Click to customize look',
  clickToPlay: 'Play!',
  paused: 'Paused',
  resume: 'Resume',
  restart: 'Restart',
  backToMenu: 'Main Menu',
  victoryBadge: 'Stage Cleared · Loved One Rescued!',
  defeatBadge: 'Fortress Breached',
  victoryTitle: 'Victory!',
  defeatTitle: 'Game Over',
  victoryBody: 'You defeated the boss and freed your kidnapped loved one!',
  defeatBody: (stage, wave) =>
    `Hostile forces breached the coral fortress on Wave ${wave} of Stage ${stage}.`,
  finalScore: 'Final Score',
  enemiesStopped: 'Enemies Stopped',
  guardianLevel: 'Guardian Level',
  timeDefended: 'Time Defended',
  yourRank: 'Leaderboard Rank',
  viewRanking: 'View Ranking',
  playAgain: 'Replay Stage',
  nextStageBtn: (nextStage) => `Continue to Stage ${nextStage} →`,
  optionsTitle: 'Options & Customization',
  tabFish: 'Fish Style',
  tabAudioGame: 'Audio & Game',
  playerNameLabel: 'Player Name (for Ranking)',
  playerNamePlaceholder: 'Enter name...',
  fishSpeciesLabel: 'Fish Species (Unlockable)',
  fishSpecies: {
    guardian: {
      name: 'Reef Guardian',
      unlockHint: 'Unlocked from start',
    },
    carp: {
      name: 'Royal Carp',
      unlockHint: 'Clear Stage 1',
    },
    catfish: {
      name: 'Whisker Catfish',
      unlockHint: 'Clear Stage 3',
    },
    dolphin: {
      name: 'Turbo Dolphin',
      unlockHint: 'Clear Stage 6',
    },
    sponge_hero: {
      name: 'Square Sponge Hero',
      unlockHint: 'Complete Chapter 2 10×10 Puzzle',
    },
  },
  fishColorLabel: 'Scale Color',
  fishPatternLabel: 'Body Pattern',
  fishOutfitLabel: 'Outfit / Armor',
  fishHatLabel: 'Headwear / Accessory',
  droneHudLabel: 'Drones',
  fishColors: {
    coral: 'Coral',
    aqua: 'Turquoise',
    royal: 'Royal Blue',
    sakura: 'Pearl Pink',
    emerald: 'Emerald',
    obsidian: 'Deep Gold',
    dory: 'Blue Tang Dory',
    clownfish: 'Reef Clownfish',
    golden: 'Golden King',
    prism: 'Rainbow Prism',
  },
  fishPatterns: {
    stripes: 'Stripes',
    spots: 'Spots',
    gradient: 'Smooth',
    scales: 'Scales',
  },
  fishOutfits: {
    none: 'None',
    cape: 'Hero Cape',
    armor: 'Coral Armor',
    tuxedo: 'Tuxedo',
    diver: 'Dive Suit',
    royal_robe: 'Royal Mantle',
    santa_suit: 'Santa Suit',
    elf_tunic: 'Elf Tunic',
    winter_scarf: 'Winter Scarf',
  },
  fishHats: {
    none: 'None',
    crown: 'Crown',
    pirate: 'Pirate Hat',
    helmet: 'Knight Helm',
    shades: 'Shades',
    halo: 'Halo',
    trident_crown: 'Poseidon Tiara',
    santa_hat: 'Santa Hat',
    reindeer_antlers: 'Reindeer Antlers',
    snowman_tophat: 'Snowman Hat',
  },
  specialSkinLabel: 'Secret Cartoon Skins (Puzzles)',
  specialSkinLocked: (count) => `Locked · Complete 10×10 puzzle (${count}/100)`,
  specialSkinUnlocked: 'Unlocked! Special Blue Tang Dory Skin',
  specialSkin5x5Locked: (count) => `Locked · Complete 5×5 puzzle (${count}/25)`,
  specialSkin5x5Unlocked: 'Unlocked! Special Reef Clownfish Skin',
  puzzleTab10x10: '10×10 Album · Stages 1–3',
  puzzleTab5x5: '5×5 Album · Dory World (4–6)',
  puzzleTabSponge: '10×10 Album · Chapter 2 (Sponge)',
  puzzleTitle: '10×10 Puzzle Album · Finding Dory Style',
  puzzleSubtitle:
    'Complete Stage 1, 2, or 3 to earn 1 random piece. Collect all 100 pieces to unlock the special Royal Blue Tang skin!',
  puzzle5x5Title: 'New 5×5 Puzzle · Finding Dory Friends',
  puzzle5x5Subtitle:
    'Clear themed Stage 4, 5, or 6 to earn 1 random piece out of 25! Complete the 5×5 artwork to unlock the Reef Clownfish skin!',
  puzzleSpongeTitle: 'New 10×10 Puzzle · Pineapple Reef & Sponge Hero!',
  puzzleSpongeSubtitle:
    'Clear the intense 10-wave Chapter 2 stages (Crazy Dolphins) to earn pieces! Complete 100/100 to unlock TWO rewards: the Square Sponge Hero AND the Pineapple Reef base appearance!',
  puzzleProgressLabel: (count, total = 100) => `Pieces collected: ${count} / ${total}`,
  puzzleNewPieceBanner: (pieceNum, total, maxPieces = 100) =>
    `You unlocked Puzzle Piece #${pieceNum}! (${total}/${maxPieces})`,
  puzzleAllDoneBanner: 'All 100 pieces complete! Blue Tang Dory skin unlocked!',
  puzzle5x5AllDoneBanner: 'New 5×5 puzzle complete! Reef Clownfish skin unlocked!',
  puzzleSpongeAllDoneBanner:
    '10×10 ALBUM COMPLETE! Square Sponge Hero AND Pineapple Reef Base Skin unlocked!',
  puzzleRewardTitle: '100/100 Completion Reward',
  puzzleRewardDesc: 'Special "Blue Tang Dory" fish skin (royal blue with bright yellow tail)',
  puzzle5x5RewardTitle: '25/25 Completion Reward (5×5)',
  puzzle5x5RewardDesc: 'Special "Reef Clownfish" skin (bright sunset orange with white stripes)',
  puzzleSpongeRewardTitle: 'DUAL GRAND REWARD FOR 100/100!',
  puzzleSpongeRewardDesc:
    '1) New Playable Hero: Square Sponge Hero (golden bubbles & +15% crit) · 2) Unique Base Skin: Pineapple Reef!',
  equipDorySkin: 'Equip Dory Skin!',
  dorySkinEquipped: 'Dory Skin Equipped!',
  equipClownfishSkin: 'Equip Clownfish!',
  clownfishSkinEquipped: 'Clownfish Equipped!',
  equipSpongeHero: 'Equip Sponge Hero!',
  spongeHeroEquipped: 'Sponge Hero Active!',
  equipPineappleBase: 'Equip Pineapple Base!',
  pineappleBaseEquipped: 'Pineapple Reef Active!',
  openPuzzleBtn: 'View Puzzle',
  sfxVolume: 'Quake & CS WC3 Mod Audio',
  ambienceVolume: 'Ocean Ambience',
  muteAll: 'Mute',
  particleDensity: 'Particle Effects',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  screenShake: 'Screen Shake',
  languageLabel: 'Language',
  testSound: 'Test WC3 LevelUp',
  testMultikill: 'Test Monster Kill',
  done: 'Done',
  rankingTitle: 'Reef Defenders Ranking',
  rankingSubtitle: 'Dedicated Score & Kills leaderboards for every stage (1–10)',
  rankingMetricScore: 'Score Ranking',
  rankingMetricKills: 'Kills Ranking',
  rankingMetricPuzzles: 'Puzzles Ranking',
  rankingAllStages: 'All',
  colRank: '#',
  colPlayer: 'Player',
  colScore: 'Score',
  colKills: 'Kills',
  colPuzzles: 'Puzzles',
  colProgress: 'Progress',
  colCombo: 'Combo',
  chaseModeTag: 'CHASE',
  chaseProgressLabel: 'Chase',
  chaseTurboBtn: 'TURBO (SPACE / HOLD)',
  chaseTurboActiveLabel: 'TURBO MAX!',
  chaseControlsHint: 'Mouse/touch or WASD: dodge obstacles · Hold Click/Space: TURBO',
  chaseNearMiss: 'CLOSE CALL!',
  chaseTurboBoost: 'TURBO BOOST!',
  chaseShieldUp: 'BUBBLE SHIELD!',
  chaseSectorBanner: (stage, sector) =>
    sector === 1
      ? `Stage ${stage} · Frantic Chase — GO!`
      : sector === 2
      ? `Stage ${stage} · SECTOR 2 — TURBO SPEED!`
      : `Stage ${stage} · SECTOR 3 — MAX OVERDRIVE! CATCH UP!`,
  chaseCaughtBanner: 'CAUGHT!! WIFE RESCUED!',
  chaseDefeatBody: (stage, pct) =>
    `Obstacles halted your pursuit at ${pct}% of Stage ${stage}. Give it another run!`,
  chaseClearedLabel: (stage) => `Chase ${stage} Clear`,
  stageClearedLabel: (stage) => `Stage ${stage} Clear`,
  stage1Cleared: 'Stage 1 Clear',
  youTag: 'You',
  resetRanking: 'Clear local runs',
  rankingScopeShared: 'Shared DB (Online)',
  rankingScopeLocal: 'My Local Runs',
  rankingSignInGoogle: 'Sign in Google · Daily Sync',
  rankingSignOut: 'Sign out',
  rankingDailySyncDone: (dateKey) => `Saved today (${dateKey})`,
  rankingSyncNowBtn: 'Sync today’s best',
  rankingSyncing: 'Syncing...',
  rankingDailyRuleHint:
    'Player records sync once per day to the shared database for real comparison!',
  rankingEmptyTitle: 'No records here yet!',
  rankingEmptySub:
    'Play a stage to record your first real score — zero fake bots!',
  rankingCloudTag: 'LIVE',
  rankingLoadingCloud: 'Loading shared records...',
  rankingSyncSaved: (count) =>
    `Saved ${count} ${count === 1 ? 'record' : 'records'} to the shared database!`,
  rankingSyncUpToDate: 'Your daily records in the shared database are up to date.',
  rankingSyncNoRuns: 'Play a stage first to upload your record to the shared database.',
  rankingSyncError: 'Could not save to the shared database — please try again.',
  skipIntro: 'Skip Intro',
  bossSummons: 'Boss Summons Escorts!',
  achievementsBtn: 'Badges',
  achievementsTitle: 'Achievements & Badges',
  achievementsSubtitle: 'Hit combat milestones while defending the reef to earn guardian badges',
  achievementUnlockedTag: 'Achievement Unlocked!',
  achievementsFilterAll: 'All',
  achievementsFilterUnlocked: 'Unlocked',
  achievementsFilterLocked: 'Locked',
  achievementStatusUnlocked: 'Earned',
  achievementStatusLocked: 'Locked',
  achievementEmptyFilter: 'No achievements in this tab yet — dive into battle!',
  achievements: {
    kills_100: {
      title: 'First 100 Kills',
      description: 'Defeat a total of 100 hostile sea creatures across all runs.',
    },
    no_damage_wave: {
      title: 'Untouched Wave',
      description: 'Complete an entire wave with zero damage taken by the fortress.',
    },
    survive_5_min: {
      title: '5-Minute Survivor',
      description: 'Defend the bastion for over 5 minutes (5:00) of total combat time.',
    },
    first_blood: {
      title: 'First Blood',
      description: 'Defeat your very first reef invader.',
    },
    multikill_5: {
      title: 'Ultra Slayer (×5)',
      description: 'Reach at least a ×5 multikill streak in combat.',
    },
    boss_slayer: {
      title: 'Princess Rescuer',
      description: 'Defeat the Giant Octopus and clear Stage 1.',
    },
    wife_rescuer: {
      title: 'Devoted Rescuer',
      description: 'Defeat the Pirate Kraken in Stage 2 and rescue your Fish Wife.',
    },
    campaign_master: {
      title: '3-Stage Legend',
      description: 'Clear all 3 rescue campaign stages.',
    },
    score_10k: {
      title: '10,000 Point Master',
      description: 'Score at least 10,000 points in a single run.',
    },
    puzzle_collector: {
      title: 'Puzzle Hunter',
      description: 'Collect at least 5 pieces in the Blue Tang Dory puzzle album.',
    },
  },
  chestSwimmingCaption: 'You and your rescued loved one swim together to the golden treasure chest!',
  chestReadyTitle: 'BOSS TREASURE CHEST!',
  chestOpenBtn: 'OPEN CHEST!',
  chestOddsHint: 'Odds: 95% Puzzle · 3% Permanent Combat Upgrade · 1% Rare Look',
  chestOpeningCaption: 'Opening the treasure chest...',
  chestSpeechHero: 'TREASURE!',
  chestSpeechCaptive: 'OPEN IT!',
  chestRarityPuzzle: '95% · ALBUM PUZZLE PIECE',
  chestRarityUpgrade: '3% · RARE! PERMANENT COMBAT UPGRADE',
  chestRarityCosmetic: '1% · MYTHIC! NEW FISH COSMETIC',
  chestComicSfxPuzzle: 'LOOTED!',
  chestComicSfxUpgrade: 'POWER UP!',
  chestComicSfxCosmetic: 'LEGENDARY!',
  chestContinueBtn: 'Continue to Summary',
  chestEquipNowBtn: 'Equip Now!',
  chestEquippedBtn: 'Equipped!',
  chestPermanentTag: 'Permanently active in every future battle',
  chestExclusiveLockHint: 'Boss Chest Drop (1%)',
  permanentUpgradesTitle: 'Permanent Combat Upgrades (From Chests)',
  permanentUpgradesSubtitle: 'Won at 3% odds from boss chests — always active in battle!',
  permanentUpgrades: {
    damage: {
      title: 'Coral Blade',
      effect: (rank) => `+${rank * 10}% permanent bolt damage`,
      perRank: '+10% bolt damage per rank',
    },
    fireRate: {
      title: 'Turbo Fin',
      effect: (rank) => `+${rank * 8}% permanent fire speed`,
      perRank: '+8% fire speed per rank',
    },
    fortressHp: {
      title: 'Titanium Reef Wall',
      effect: (rank) => `+${rank * 20} permanent max fortress HP`,
      perRank: '+20 max wall HP per rank',
    },
    critChance: {
      title: 'Golden Crit Pearl',
      effect: (rank) => `${rank * 8}% chance for 2× critical hits`,
      perRank: '+8% chance for 2× crit',
    },
    droneFish: {
      title: 'Wingman Drone Fish',
      effect: (rank) => {
        const cnt = rank >= 5 ? 4 : rank >= 4 ? 3 : rank >= 2 ? 2 : 1;
        return `${cnt} wingman drone fish firing beside you (+${rank * 15}% power)`;
      },
      perRank: 'Sidekick drone fish that auto-fire beside you',
    },
  },
  chestCosmeticNames: {
    color_golden: {
      title: 'Golden Reef Sovereign',
      desc: 'Gleaming metallic gold scales with a radiant treasure aura!',
    },
    color_prism: {
      title: 'Rainbow Prism',
      desc: 'Animated iridescent scales shimmering across every reef color!',
    },
    outfit_royal_robe: {
      title: 'Royal Ocean Mantle',
      desc: 'Crimson & gold velvet ocean ruler cloak with a glowing pearl clasp!',
    },
    hat_trident_crown: {
      title: 'Poseidon’s Trident Tiara',
      desc: 'Radiant golden 3-pronged trident crown set with a sea crystal!',
    },
  },
  replayTutorialLabel: '“Taken” Comic Intro & Turbo Dolphin Tutorial',
  replayTutorialBtn: 'Replay Intro & Tutorial!',
  replayTutorialHint: 'Rewatch the hilarious kidnapping intro and Turbo Dolphin coaching',
  introTutorial: {
    actIntroTab: '“Taken” Comic Intro',
    actTutorialTab: 'Turbo Dolphin Training',
    skipAll: 'Skip',
    prevBtn: 'Back',
    nextBtn: 'Next',
    startTutorialBtn: 'Meet Turbo Dolphin!',
    startStage1Btn: 'Launch Stage 1!',
    startFreeRoamBtn: 'Free-Roam Map (XP)',
    goToMenuBtn: 'Main Menu',
    replayReminder: 'Psst! You can open this tutorial anytime from the Menu or Options!',
    takenScenes: [
      {
        badge: 'PANEL 1 · SUNNY CORAL REEF',
        sfx: 'YOINK!! SPLASH!!',
        title: 'A Sunny Day... Until THE KIDNAPPING!',
        speaker: 'Giant Octopus',
        bubble: 'MUAHAHAHA! I’m taking your Fish Wife & Princess to the deep abyss! All I’m leaving behind is this conch phone!',
        replySpeaker: 'Kidnapped Wife',
        replyBubble: 'HONEY!! HELP!! NOT AGAIN!!',
      },
      {
        badge: 'PANEL 2 · RING-RING! CONCH PHONE!',
        sfx: 'BZZZT! RING-RING!',
        title: 'A Call from the Kidnapper...',
        speaker: 'Giant Octopus (on the line)',
        bubble: 'Hello?! Hear me, little fish? Your loved one is in my bubble cage! Don’t even bother swimming after me!',
        replySpeaker: 'Your Guardian',
        replyBubble: 'Hold on... Putting on my shades and switching fins to hero mode.',
      },
      {
        badge: 'PANEL 3 · FULL “TAKEN” MODE!',
        sfx: 'DUN-DUN-DUUUN!',
        title: '“I don’t know who you are... I WILL find you!”',
        speaker: 'Your Guardian (with shades!)',
        bubble: 'I don’t know who you are. I don’t have pearls or gold. What I do have is a very particular set of skills: TURBO bubble-blasting! Let her go — or I WILL find you, dodge your mines, and win every PUZZLE!',
        replySpeaker: 'Octopus (sweating)',
        replyBubble: 'Uhh... g-good luck? *gulp!*',
      },
      {
        badge: 'PANEL 4 · ENTER THE COACH!',
        sfx: 'WHOOOOSH!!',
        title: 'Hey! I’m TURBO DOLPHIN!',
        speaker: 'Turbo Dolphin (Your Coach)',
        bubble: 'YO CHAMPION! Loved that “Taken” speech! Before we rescue her, let me show you our powers, the Fish Profile, Kill-Coin Shop, Stage 10 Finale, and the brand-new Free-Roam Open Map!',
      },
    ],
    tutorialSteps: [
      {
        badge: 'TRAINING 1/7 · AIM & BLAST',
        title: 'Click to splash the goofy jellies!',
        dolphinLine: 'In Stages 1–6 you defend the coral wall! Aim with mouse or touch and click (or hold Space) to fire comic bubbles! Try splashing 3 goofy jellyfish right here!',
        tip: 'Pro tip: Press F anytime to toggle hands-free Auto-Fire!',
        actionPrompt: 'Click or tap the 3 jellyfish above to practice your aim!',
        completedCheer: 'POW!! ALL 3 SPLASHED! You’ve got champion reflexes!',
      },
      {
        badge: 'TRAINING 2/7 · TURBO CHASE & STAGE 10 FINALE',
        title: 'Fire up TURBO & battle the 3 Shark Bosses!',
        dolphinLine: 'Stages 7–9 are frantic high-speed chases, and Stage 10 (Chapter Finale) blends chase + combat: massive swarms, 3 Shark Bosses mid-run, and the Kraken at the end! Hold TURBO to dash & smash mines!',
        tip: 'Fly through golden rings to recharge TURBO energy in a flash!',
        actionPrompt: 'Hold the yellow TURBO button below (or press Space)!',
        completedCheer: 'WOOOW!! 190 KM/H! Even the 3 Sharks & Kraken are shaking!',
      },
      {
        badge: 'TRAINING 3/7 · WHERE TO GET XP PEARLS, BASE PEARLS, SHELLS & COINS',
        title: 'Every Ocean Currency & Treasure Explained!',
        dolphinLine: 'Glowing cyan XP PEARLS drop from EVERY defeated enemy in Stages 1–6, Stage 10, and Free-Roam — they magnetically pull to your fish to raise your FISH LEVEL (Profile)! Purple BASE PEARLS come from clearing Stages, Free-Roam Elites, Base Pearl Vault harvests, and Puzzle Milestones!',
        tip: 'Shells & Silver Coins drop on every kill; Gold Coins come from Bosses, Free-Roam Elites, and Puzzle Milestone Chests!',
        actionPrompt: 'Hit Next to explore the Reef Sanctuary Base & 4 Rare Artifacts!',
        completedCheer: 'Now you know exactly where every treasure drops!',
      },
      {
        badge: 'TRAINING 4/7 · REEF SANCTUARY BASE, TIMERS, 4 ARTIFACTS & TAVERN',
        title: 'Build Your Reef Sanctuary & Recruit Tavern Allies!',
        dolphinLine: 'Tap terraced plots across the underwater Reef Sanctuary to construct and upgrade buildings! Higher levels take real-time construction (speed up with Base Pearls) and require 4 rare MISSION ARTIFACTS (Coral Core, King Shard, Ancient Conch, Abyss Heart) found on expeditions!',
        tip: 'Recruit 4 Shell Tavern Allies (Turtle, Octopus, Manta, Puffer) and equip them so they fight right beside you in battle!',
        actionPrompt: 'Hit Next to discover the Mythic Puzzle Relic Rewards!',
        completedCheer: 'Your Reef Sanctuary will become an unstoppable fortress!',
      },
      {
        badge: 'TRAINING 5/7 · MYTHIC PUZZLE RELICS, PROFILE & SHOP',
        title: 'Collect Mythic Puzzle Relics, Boss Chests & Shop Upgrades!',
        dolphinLine: 'Boss Chests drop puzzle pieces! Completing 10×10 Sovereign Dory & 5×5 Solar Clownfish unlocks MYTHIC RELIC SUPERPOWERS permanently: +25% DMG, +1 Stream, +30% XP & Silver, +20% Fire Rate, +60 Max HP, HP Regen, 2× Artifact drops, plus 4 Milestone Chests per album!',
        tip: 'Spend XP level points in Fish Profile (Options) and Silver/Gold coins on Combat Drones & Boosts in the Reef Shop!',
        actionPrompt: 'Hit Next to see the Free-Roam 360° Map & Exit Portal!',
        completedCheer: 'Mythic Puzzle Relics give a massive permanent edge in battle!',
      },
      {
        badge: 'TRAINING 6/7 · FREE-ROAM 360° & SANCTUARY EXIT PORTAL!',
        title: 'Explore Open Ocean & Extract Through the Exit Portal!',
        dolphinLine: 'Swim 360° across 5 biomes in Free-Roam to farm XP Pearls, Shells, Coins, Artifacts & 60s Elite Sharks! Ready to leave with all your loot? Swim into the glowing emerald-gold SANCTUARY EXIT PORTAL (marked on your minimap & edge compass) or tap “Leave Zone” on the bottom bar!',
        tip: 'Safely extracting via the Portal grants a Safe Return bonus (+1 Base Pearl & +20% Shells with 8+ kills)!',
        actionPrompt: 'Hit Next for the grand send-off!',
        completedCheer: 'The entire ocean and Return Portal are yours!',
      },
      {
        badge: 'TRAINING 7/7 · RESCUE MISSION!',
        title: 'You’re 100% Ready, Hero!',
        dolphinLine: 'FIN HIGH-FIVE!! You’ve mastered combat, TURBO chases, XP & Base Pearls, Reef Base building with 4 Artifacts, Mythic Puzzle Relics, and Free-Roam Extraction! Pick where you want to dive in first!',
        tip: 'Have a blast playing Coral Bastion!',
        actionPrompt: 'Launch Stage 1, explore the Free-Roam Map, or head to the Main Menu!',
        completedCheer: 'LET’S GOOO!!',
      },
    ],
    shootProgress: (hits, total) => `Targets splashed: ${hits} / ${total}`,
    turboHoldBtn: 'HOLD FOR TURBO! (SPACE)',
    turboHoldingBtn: 'TURBO MAX!! WHOOOOSH!!',
    turboSuccess: 'TURBO TESTED! 100% POWER!',
    chestOddsMini: 'Boss Chests: Puzzles (Mythic Relics + 4 Milestones), Drones & Looks',
    dronesMini: 'Kill-Coin Shop: Silver per kill, Gold per boss (Drone + Boosts)',
    speciesMini: 'Fish Profile: Collect XP Pearls to unlock & max 5 permanent skills!',
    profileSkillsMini: 'XP Pearls from enemies → Fish Profile LVL (5 permanent skills)',
    shopCoinsMini: 'Silver per kill · Gold from Bosses & Puzzle Milestones',
    freeRoamFeaturesMini: [
      'Huge 360° open ocean with 5 biomes, minimap & 60s Elite Bosses',
      'Farm XP Pearls, Shells, Coins, Base Pearls & 4 rare Artifacts',
      'Emerald Exit Portal (or Leave Zone button) safely banks loot + bonus!',
    ],
  },
  tutorialQuickBtn: 'Tutorial',
  freeRoamBtn: 'Free-Roam Map',
  freeRoamBadge: 'OPEN REEF · 360°',
  freeRoamTitle: 'Free-Roam Map',
  freeRoamSubtitle: 'Swim freely across a vast reef, battle enemies, and collect XP & coins!',
  freeRoamWelcomeBanner: 'OPEN REEF! Swim 360° · Find the Emerald Exit Portal to return safely!',
  freeRoamEliteIncoming: 'ELITE SHARK ON RADAR! (+1 GOLD COIN & PEARL)',
  freeRoamEliteDefeated: 'ELITE SHARK DEFEATED! +1 GOLD, +1 PEARL & BONUS XP!',
  freeRoamHealPickup: '+45 HP RESTORED!',
  freeRoamSafeExitBadge: 'SAFE EXTRACTION · SANCTUARY PORTAL',
  freeRoamSafeExitTitle: 'Returned to Sanctuary!',
  freeRoamSafeExitBody: 'You safely extracted from Free-Roam! Every XP Pearl, Shell, Base Pearl, Artifact, and Coin has been banked!',
  freeRoamDefeatBadge: 'EXPEDITION COMPLETE · OPEN REEF',
  freeRoamDefeatTitle: 'Back to Safe Waters!',
  freeRoamDefeatBody: 'You returned from the open ocean! All earned Fish Profile XP plus every Shell, Pearl, and Coin have been saved!',
  freeRoamPlayAgain: 'Swim Again!',
  freeRoamControlsHint: 'Joystick/WASD: swim · Space: shoot · Emerald Portal on map = safe exit!',
  freeRoamZones: {
    center: 'Sunlit Coral Shallows',
    kelp: 'Emerald Kelp Grove',
    wreck: 'Sunken Shipwreck',
    abyss: 'Kraken Trench',
    volcano: 'Volcanic Vents',
  },
  shopBtn: 'Shop',
  shopTitle: 'Reef Kill-Coin Shop',
  shopSubtitle: 'Silver coins from every kill · Gold coins from every Boss defeated!',
  shopTabPermanent: 'Permanent Upgrades',
  shopTabStageBoosts: '1-Stage Super Boosts',
  shopSilverLabel: 'Silver',
  shopSilverHint: '+1 per enemy kill',
  shopGoldLabel: 'Gold',
  shopGoldHint: '+1 per Boss / Stage',
  shopDroneTitle: 'Shop Combat Drone',
  shopDroneDesc: 'A permanent sidekick drone fish hovering beside you and auto-firing!',
  shopDroneIndependentNote: 'Shop limit: 1 · Does NOT count toward Boss Chest drones (+1 extra!)',
  shopDroneOwned: 'OWNED! (1/1)',
  shopDamageTitle: 'Boosted Damage',
  shopDamageDesc: 'Permanently boosts all your bubble bolts and drone firepower!',
  shopDamageEffect: (rank) => `+${rank * 12}% permanent damage`,
  shopMaxed: 'MAX LEVEL!',
  shopBuyBtn: 'BUY!',
  shopArmedBadge: 'ARMED FOR NEXT STAGE!',
  shopOneStageBanner: 'Super powers activate for your entire next stage run and are consumed when it starts!',
  shopNotEnough: 'Need more coins',
  shopEarnedRunLabel: (silver, gold) =>
    gold > 0
      ? `Earned: +${silver} Silver & +${gold} Gold!`
      : `Earned: +${silver} Silver coins!`,
  stageBoosts: {
    titan_shield: {
      title: 'Coral Titan Shield',
      shortLabel: 'Shield +100',
      desc: '+100 Wall HP at start (Chase: +2 Hearts & Bubble Shield!)',
    },
    twin_barrage: {
      title: 'Twin Turbo Barrage',
      shortLabel: 'Barrage +2',
      desc: '+2 extra projectile streams & +25% fire rate (Chase: boosted Turbo!)',
    },
    poseidon_fury: {
      title: 'Poseidon Fury (GOLD OVERDRIVE)',
      shortLabel: 'Fury ×2',
      desc: '2× Damage, +35% Crit & +2 Golden Drones all stage! (Chase: Super Turbo + Shield)',
    },
    golden_bounty: {
      title: 'Golden Score Shower',
      shortLabel: 'Score ×1.75',
      desc: '1.75× Score on every kill, boss, and chase distance all stage!',
    },
  },
  stages: {
    1: {
      title: 'Stage 1 · Coral Fortress',
      shortTitle: 'Coral Fortress',
      subtitle: '5 waves · Boss: Giant Octopus',
      bossName: 'Giant Octopus · Stage 1 Finale',
      bossApproaches: 'Stage 1 Finale: Giant Octopus Boss!',
      bossDefeated: 'Octopus Defeated · Princess Freed!',
      victoryBadge: 'Stage 1 Cleared · Princess Rescued!',
      victoryTitle: 'Stage 1 Complete!',
      victoryBody:
        'You defeated the Giant Octopus and freed the Fish Princess from the bubble cage!',
      introCaptions: {
        peaceful: 'A peaceful day at Coral Fortress with the Fish Princess...',
        ambush: 'Watch out! The Giant Octopus swoops down from the abyss!',
        kidnap: 'The Octopus snatched the Fish Princess away!',
        chase: 'Stage 1: Chase after them and defeat the Octopus!',
      },
      introSpeech: {
        captiveHelp: 'HELP ME!!',
        bossLaugh: 'MUAHAHA!',
        heroCharge: 'TO THE RESCUE!',
      },
      waveTitles: [
        'Stage 1 · Wave 1: Reef Raiders',
        'Stage 1 · Wave 2: Stinging Tide',
        'Stage 1 · Wave 3: Predator Current',
        'Stage 1 · Wave 4: Deep Reef Surge',
        'Stage 1 Finale · Boss: Giant Octopus',
      ],
    },
    2: {
      title: 'Stage 2 · Sunken Wreck',
      shortTitle: 'Sunken Wreck',
      subtitle: '5 waves · Boss: Ghost Pirate Kraken',
      bossName: 'Ghost Pirate Kraken · Stage 2 Finale',
      bossApproaches: 'Stage 2 Finale: Ghost Pirate Kraken!',
      bossDefeated: 'Pirate Kraken Defeated · Wife Freed!',
      victoryBadge: 'Stage 2 Cleared · Wife Rescued!',
      victoryTitle: 'Stage 2 Complete!',
      victoryBody:
        'You defeated the Ghost Pirate Kraken in the Sunken Wreck and rescued your beloved Fish Wife!',
      introCaptions: {
        peaceful: 'Finally a quiet swim with your beloved Fish Wife by the wreck...',
        ambush: 'Look out! The Ghost Pirate Kraken rises from the sunken hull!',
        kidnap: 'Not again! The Pirate Kraken kidnapped your Fish Wife!',
        chase: 'Stage 2: Let her go! Charge into the Sunken Wreck!',
      },
      introSpeech: {
        captiveHelp: 'DARLING, HELP!!',
        bossLaugh: 'ARRGH! MINE!',
        heroCharge: 'GIVE MY WIFE BACK!',
      },
      waveTitles: [
        'Stage 2 · Wave 1: Wreck Phantoms',
        'Stage 2 · Wave 2: Corsair Ambush',
        'Stage 2 · Wave 3: Haunted Tide',
        'Stage 2 · Wave 4: Abyssal Armada',
        'Stage 2 Finale · Boss: Ghost Pirate Kraken',
      ],
    },
    3: {
      title: 'Stage 3 · Volcanic Trench',
      shortTitle: 'Volcanic Trench',
      subtitle: '5 waves · Boss: Volcanic Lava King',
      bossName: 'Volcanic Lava King · Stage 3 Finale',
      bossApproaches: 'Stage 3 Finale: Volcanic Lava King!',
      bossDefeated: 'Lava King Defeated · Wife Safe Again!',
      victoryBadge: 'Stage 3 Cleared · Wife Rescued Again!',
      victoryTitle: 'Stage 3 Complete!',
      victoryBody:
        'You extinguished the Volcanic Lava King and saved your Fish Wife from the fiery trench once again!',
      introCaptions: {
        peaceful: 'Heading home together... Wait, why is the seafloor shaking again?!',
        ambush: 'From the lava fissure emerges the fiery Volcanic Lava King!',
        kidnap: 'OH NO! YOUR WIFE GOT KIDNAPPED AGAIN! Time for the grand finale!',
        chase: 'Stage 3: Here we go again! Dive into the Volcanic Trench!',
      },
      introSpeech: {
        captiveHelp: 'AGAIN?! HELP!!',
        bossLaugh: 'BWAHAHAHA!',
        heroCharge: 'HOLD ON, HONEY!',
      },
      waveTitles: [
        'Stage 3 · Wave 1: Abyssal Embers',
        'Stage 3 · Wave 2: Boiling Surge',
        'Stage 3 · Wave 3: Magma Barracudas',
        'Stage 3 · Wave 4: Trench Eruption',
        'Stage 3 Finale · Boss: Volcanic Lava King',
      ],
    },
    4: {
      title: 'Stage 4 · Kelp Forest (Dory World)',
      shortTitle: 'Kelp Forest',
      subtitle: '5 waves · Seagulls, Crabs, Rays · Boss: Giant Squid',
      bossName: 'Giant Shipwreck Squid · Stage 4',
      bossApproaches: 'Stage 4 Finale: Giant Shipwreck Squid!',
      bossDefeated: 'Giant Squid Defeated · Wife Freed!',
      victoryBadge: 'Stage 4 Cleared · 5×5 Puzzle Piece Earned!',
      victoryTitle: 'Stage 4 Complete!',
      victoryBody:
        'You pushed through the sunlit Kelp Forest, fended off diving seagulls, and defeated the Giant Shipwreck Squid!',
      introCaptions: {
        peaceful: 'Swimming peacefully through the California Kelp Forest with Dory’s reef friends...',
        ambush: 'Look out! A red-eyed Giant Squid emerges from the sunken shipping container!',
        kidnap: 'The Giant Squid snatched your Fish Wife deep into the kelp canopy!',
        chase: 'Stage 4 (Dory World): Just keep swimming! Chase down the Giant Squid!',
      },
      introSpeech: {
        captiveHelp: 'HELP!! GIANT SQUID!',
        bossLaugh: 'SSSZZZ!!',
        heroCharge: 'JUST KEEP SWIMMING!',
      },
      waveTitles: [
        'Stage 4 · Wave 1: "Mine! Mine!" Seagulls',
        'Stage 4 · Wave 2: Eagle Ray Glide',
        'Stage 4 · Wave 3: Snapping Crab March',
        'Stage 4 · Wave 4: Deep Angler Ambush',
        'Stage 4 Finale · Boss: Giant Shipwreck Squid',
      ],
    },
    5: {
      title: 'Stage 5 · Sea Lion Rock',
      shortTitle: 'Sea Lion Rock',
      subtitle: '5 waves · Seagulls, Crabs, Rays · Boss: Sea Lion Baron',
      bossName: 'Sea Lion Baron · Stage 5 Finale',
      bossApproaches: 'Stage 5 Finale: Grumpy Sea Lion Baron!',
      bossDefeated: 'Sea Lion Defeated · Wife Safe!',
      victoryBadge: 'Stage 5 Cleared · 5×5 Puzzle Piece Earned!',
      victoryTitle: 'Stage 5 Complete!',
      victoryBody:
        'You chased the grumpy Sea Lion off his boulder by the pier and rescued your beloved Fish Wife!',
      introCaptions: {
        peaceful: 'Arriving at sunlit Sea Lion Cove near the Marine Institute pier...',
        ambush: 'A huge grumpy whiskered Sea Lion splashes down from the rock!',
        kidnap: 'OFF OFF OFF! The Sea Lion Baron trapped your Wife in a bubble!',
        chase: 'Stage 5 (Dory World): Break past the seagulls and crabs to the Rock!',
      },
      introSpeech: {
        captiveHelp: 'DARLING, HELP!!',
        bossLaugh: 'OFF! MY ROCK!',
        heroCharge: 'LET HER GO NOW!',
      },
      waveTitles: [
        'Stage 5 · Wave 1: Pier Seagull Dive',
        'Stage 5 · Wave 2: Rock Crab Phalanx',
        'Stage 5 · Wave 3: Spotted Ray Squadron',
        'Stage 5 · Wave 4: Cove Stampede',
        'Stage 5 Finale · Boss: Sea Lion Baron',
      ],
    },
    6: {
      title: 'Stage 6 · Marine Life Institute',
      shortTitle: 'Marine Institute',
      subtitle: '5 waves · Anglers, Seagulls, Crabs · Boss: Camo Octopus',
      bossName: 'Camouflage Octopus · Grand Finale',
      bossApproaches: 'Stage 6 Finale: Master Camouflage Octopus!',
      bossDefeated: 'Camouflage Master Defeated · Grand Victory!',
      victoryBadge: 'Stage 6 Cleared · Dory World Champion!',
      victoryTitle: 'Grand Finale Victory!',
      victoryBody:
        'You outsmarted the clever Camouflage Octopus in the glowing glass tunnels of the Marine Life Institute!',
      introCaptions: {
        peaceful: 'At last you reach the sparkling glass domes of the Marine Life Institute...',
        ambush: 'Suddenly a sneaky orange Camouflage Octopus peels right off the aquarium glass!',
        kidnap: 'The Camo Master escapes with your Wife down the aquarium tunnel!',
        chase: 'Stage 6 (Dory Grand Finale): Catch the escape artist before the tunnel seals!',
      },
      introSpeech: {
        captiveHelp: 'WHERE IS THE EXIT?!',
        bossLaugh: 'YOU CAN’T SEE ME!',
        heroCharge: 'NOBODY LEFT BEHIND!',
      },
      waveTitles: [
        'Stage 6 · Wave 1: Aquarium Patrol',
        'Stage 6 · Wave 2: Crab & Seagull Ambush',
        'Stage 6 · Wave 3: Angler Lantern Glow',
        'Stage 6 · Wave 4: Institute Lockdown',
        'Stage 6 Grand Finale · Boss: Camouflage Octopus',
      ],
    },
    7: {
      title: 'Stage 7 · East Australian Current',
      shortTitle: 'East Aus. Current',
      subtitle: 'Frantic arcade chase · Sea Mines, Reef Gates & Turbo Rings',
      bossName: 'Fleeing Pirate Kraken',
      bossApproaches: 'Kidnapper accelerates!',
      bossDefeated: 'Kidnapper caught · Wife rescued!',
      victoryBadge: 'Stage 7 Chase Clear · Treasure Chest!',
      victoryTitle: 'Lightning Reflexes!',
      victoryBody:
        'You rocketed through the East Australian Current, threaded every minefield, and caught up to the kidnapper!',
      introCaptions: {
        peaceful: 'Cruising calmly beside the roaring East Australian Current...',
        ambush: 'The Pirate Kraken bursts out and dives into the supersonic current!',
        kidnap: 'He grabbed your Wife and took off at full speed! No time to fight — CHASE HIM!',
        chase: 'Stage 7 (Frantic Chase): Steer with Mouse/WASD and DASH (Space/Click) to dodge & smash mines!',
      },
      introSpeech: {
        captiveHelp: 'CATCH US!!',
        bossLaugh: 'CATCH ME IF YOU CAN!',
        heroCharge: 'FULL SPEED AHEAD!!',
      },
      waveTitles: [
        'Stage 7 · Sector 1: Current Entry',
        'Stage 7 · Sector 2: Minefield Slalom',
        'Stage 7 · Sector 3: Max Overdrive!',
      ],
    },
    8: {
      title: 'Stage 8 · Shipwreck Canyon',
      shortTitle: 'Shipwreck Canyon',
      subtitle: 'Frantic chase · Swinging Anchors, Wreck Beams & Electric Eels',
      bossName: 'Fleeing Giant Squid',
      bossApproaches: 'Watch out for beams and anchors!',
      bossDefeated: 'Squid intercepted · Wife freed!',
      victoryBadge: 'Stage 8 Chase Clear · Slalom Master!',
      victoryTitle: 'Masterful Slalom!',
      victoryBody:
        'You weaved past collapsing masts, swinging anchors, and electric traps through Shipwreck Canyon to catch the kidnapper!',
      introCaptions: {
        peaceful: 'Taking a scenic shortcut above the shadowed Shipwreck Canyon...',
        ambush: 'A turbocharged Giant Squid erupts from a sunken galleon!',
        kidnap: 'Your Wife is snatched again—straight down the treacherous wreck canyon!',
        chase: 'Stage 8 (Frantic Chase): Dodge beams & shocks, and DASH straight through mines!',
      },
      introSpeech: {
        captiveHelp: 'WATCH THE ANCHORS!!',
        bossLaugh: 'TOO NARROW FOR YOU!',
        heroCharge: 'HOLD ON! COMING THROUGH!',
      },
      waveTitles: [
        'Stage 8 · Sector 1: Canyon Drop',
        'Stage 8 · Sector 2: Electric Hazards',
        'Stage 8 · Sector 3: Final Sprint!',
      ],
    },
    9: {
      title: 'Stage 9 · Magma Escape Tunnel',
      shortTitle: 'Magma Tunnel',
      subtitle: 'Extreme chase · Lava Geysers, Boulders & High-Speed Slalom',
      bossName: 'Blazing Leviathan',
      bossApproaches: 'Tunnel erupting — MAX VELOCITY!',
      bossDefeated: 'Leviathan caught · Chase Legend!',
      victoryBadge: 'Stage 9 Complete · Frantic Chase Champion!',
      victoryTitle: 'Legendary Pursuit!',
      victoryBody:
        'You survived the blistering slalom through the erupting Magma Escape Tunnel at maximum velocity and rescued your Wife!',
      introCaptions: {
        peaceful: 'Finally heading home across the deep trench... Wait, the vents are roaring!',
        ambush: 'The Volcanic Lava King blasts out with blazing magma thrusters!',
        kidnap: 'He fled with your Wife straight into the erupting Magma Tunnel! Ultimate reflex test!',
        chase: 'Stage 9 (Extreme Chase): Geysers, boulders, twin mines — survive and catch the Leviathan!',
      },
      introSpeech: {
        captiveHelp: 'SO HOT!! HELP!!',
        bossLaugh: 'EAT MY MAGMA!',
        heroCharge: 'NOTHING STOPS ME!',
      },
      waveTitles: [
        'Stage 9 · Sector 1: Volcanic Entry',
        'Stage 9 · Sector 2: Geyser Eruption',
        'Stage 9 · Sector 3: MAGMA OVERDRIVE!',
      ],
    },
    10: {
      title: 'Stage 10 · Kraken Trench (FINALE)',
      shortTitle: 'Kraken Trench',
      subtitle: 'Chapter Finale · Chase + Combat · 3 Shark Bosses & Final Kraken!',
      bossName: 'Abyssal Kraken (Finale)',
      bossApproaches: 'CHAPTER FINALE · THE ABYSSAL KRAKEN RISES!',
      bossDefeated: 'KRAKEN DEFEATED · CHAPTER COMPLETE!',
      victoryBadge: 'STAGE 10 · CHAPTER FINALE CHAMPION!',
      victoryTitle: 'Kraken Conquered!',
      victoryBody:
        'You tore through a relentless chase swarming with enemies, defeated all 3 Shark Mid-Bosses mid-run, and conquered the mighty Abyssal Kraken!',
      introCaptions: {
        peaceful: 'The final trench of this chapter lies just ahead...',
        ambush: 'The Abyssal Kraken blocks the trench with a pack of 3 armored Shark Bosses!',
        kidnap: 'A massive storm erupts! Time to combine high-speed chase with full combat!',
        chase: 'Stage 10 (FINALE): Dodge mines, blast huge swarms, defeat 3 Sharks & the Kraken!',
      },
      introSpeech: {
        captiveHelp: 'SHARKS AND THE KRAKEN!!',
        bossLaugh: 'NONE ESCAPE THE TRENCH!',
        heroCharge: 'FULL THROTTLE! FINAL BATTLE!',
      },
      waveTitles: [
        'Stage 10 · Wave 1: Storm Chase Swarm',
        'Stage 10 · Wave 2: Trench Ambush',
        'Stage 10 · Wave 3: 3 SHARK MID-BOSSES!',
        'Stage 10 · Wave 4: Final Swarm Blitz',
        'Stage 10 · FINALE: ABYSSAL KRAKEN!',
      ],
    },
    12: {
      title: 'Chapter 2-1 · Crazy Dolphin Invasion',
      shortTitle: '2-1 · Crazy Dolphins',
      subtitle: '10 WAVES · HARD · Dolphins invade to conquer the reef! Boss: Captain Flipper-Mad',
      bossName: 'Captain Flipper-Mad (Boss 2-1)',
      bossApproaches: 'WAVE 10/10 · CAPTAIN FLIPPER-MAD CHARGES IN!',
      bossDefeated: 'Captain Flipper Repelled · Reef Saved!',
      victoryBadge: 'Chapter 2-1 Cleared · Reef Defended!',
      victoryTitle: 'Dolphin Assault Repelled!',
      victoryBody:
        'You endured 10 fierce waves of Crazy Dolphins and crushed Captain Flipper’s vanguard! The reef remains free!',
      introCaptions: {
        peaceful: 'Chapter 2: Peace over the reef shatters as war banners rise on the horizon!',
        ambush: 'It’s the CRAZY DOLPHINS! No kidnappings this time — they want to conquer the entire reef!',
        kidnap: 'Captain Flipper sounds the horn: "This reef belongs to our pod now!"',
        chase: 'Chapter 2-1 (10 Waves · Hard): Hold the Coral Wall against the invasion!',
      },
      introSpeech: {
        captiveHelp: 'REEF ALERT!!',
        bossLaugh: 'THE REEF IS OURS!',
        heroCharge: 'NOT ON MY WATCH!',
      },
      waveTitles: [
        '2-1 · Wave 1/10: Dolphin Vanguard',
        '2-1 · Wave 2/10: Manic Zigzag',
        '2-1 · Wave 3/10: Scout Squadron',
        '2-1 · Wave 4/10: Armored Ram',
        '2-1 · Wave 5/10: Invasion Midpoint',
        '2-1 · Wave 6/10: Cyber-Dolphins',
        '2-1 · Wave 7/10: Sonic Barrage',
        '2-1 · Wave 8/10: Pod Fury',
        '2-1 · Wave 9/10: Captain’s Guard',
        '2-1 · WAVE 10/10 · BOSS: Captain Flipper-Mad!',
      ],
    },
    13: {
      title: 'Chapter 2-2 · Echo Sonar Canyon',
      shortTitle: '2-2 · Echo Canyon',
      subtitle: '10 WAVES · VERY HARD · Elite Cyber-Dolphins · Boss: Admiral Echo-Storm',
      bossName: 'Admiral Echo-Storm (Boss 2-2)',
      bossApproaches: 'WAVE 10/10 · ADMIRAL ECHO-STORM CLAIMS THE CANYON!',
      bossDefeated: 'Admiral Echo-Storm Defeated · Blockade Broken!',
      victoryBadge: 'Chapter 2-2 Cleared · Defense Master!',
      victoryTitle: 'Echo Canyon Liberated!',
      victoryBody:
        'You shattered the 10-wave supersonic blockade in Echo Canyon and silenced Admiral Echo-Storm!',
      introCaptions: {
        peaceful: 'The Crazy Dolphin fleet occupies strategic Echo Canyon right outside the Sanctuary...',
        ambush: 'Admiral Echo-Storm surges through sonic waves backed by heavy Cyber-Dolphins!',
        kidnap: 'No captives, no mercy — they are sealing off the canyon to annex the whole reef!',
        chase: 'Chapter 2-2 (10 Waves · Very Hard): Break the sonic blockade and defend the reef!',
      },
      introSpeech: {
        captiveHelp: 'SONIC BLOCKADE!!',
        bossLaugh: 'THE REEF WILL FALL!',
        heroCharge: 'BREAK THE LINE!',
      },
      waveTitles: [
        '2-2 · Wave 1/10: Echolocation',
        '2-2 · Wave 2/10: Swift Raid',
        '2-2 · Wave 3/10: Steel Fins',
        '2-2 · Wave 4/10: Twin Pincer',
        '2-2 · Wave 5/10: Sonar Storm',
        '2-2 · Wave 6/10: Cyber Squadron',
        '2-2 · Wave 7/10: Wall Breaker',
        '2-2 · Wave 8/10: Frenzy Surge',
        '2-2 · Wave 9/10: Admiral’s Elite',
        '2-2 · WAVE 10/10 · BOSS: Admiral Echo-Storm!',
      ],
    },
    14: {
      title: 'Chapter 2-3 · Siege of the Reef Crown',
      shortTitle: '2-3 · Reef Siege',
      subtitle: '10 WAVES · EXTREME · Imperial Armada · Boss: Imperial Dolphin-Titan',
      bossName: 'Imperial Dolphin-Titan (Boss 2-3)',
      bossApproaches: 'WAVE 10/10 · IMPERIAL DOLPHIN-TITAN STORMS THE SANCTUARY!',
      bossDefeated: 'IMPERIAL DOLPHIN-TITAN DEFEATED · REEF SAVED!',
      victoryBadge: 'Chapter 2-3 Cleared · Crazy Dolphin Vanquisher!',
      victoryTitle: 'Grand Reef Defense!',
      victoryBody:
        'You withstood the fiercest 10-wave siege in ocean history and defeated the Imperial Dolphin-Titan! The reef stands unconquered!',
      introCaptions: {
        peaceful: 'Every alarm across the lagoon blares — the Imperial Dolphin Armada is marching on our Sanctuary!',
        ambush: 'Leading the armada is the armored Imperial Dolphin-Titan, determined to claim the Reef Crown!',
        kidnap: '"Every coral and pearl will be ours today!" — the final siege begins!',
        chase: 'Chapter 2-3 (10 Waves · Extreme): Unleash your Base, Allies, and every hero power!',
      },
      introSpeech: {
        captiveHelp: 'REEF UNDER SIEGE!!',
        bossLaugh: 'BOW TO THE POD!',
        heroCharge: 'FOR THE CORAL REEF!!',
      },
      waveTitles: [
        '2-3 · Wave 1/10: Armada Frontline',
        '2-3 · Wave 2/10: Cyber Blitz',
        '2-3 · Wave 3/10: Predator Flank',
        '2-3 · Wave 4/10: Northern Siege',
        '2-3 · Wave 5/10: Mass Offensive',
        '2-3 · Wave 6/10: Titan Dolphins',
        '2-3 · Wave 7/10: Supersonic Hurricane',
        '2-3 · Wave 8/10: Total Assault',
        '2-3 · Wave 9/10: Imperial Guard',
        '2-3 · WAVE 10/10 · BOSS: Imperial Dolphin-Titan!',
      ],
    },
  },
};

export function getTranslations(lang: Language): Translations {
  return lang === 'en' ? EN : PL;
}
