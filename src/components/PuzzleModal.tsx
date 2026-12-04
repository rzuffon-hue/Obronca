import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Crown,
  Eye,
  Gift,
  Home,
  Lock,
  Play,
  Puzzle,
  Shield,
  Sparkles,
  Swords,
  X,
  Zap,
} from 'lucide-react';
import {
  BASE_ARTIFACT_DEFS,
  BASE_SKIN_DEFS,
  BaseArtifactId,
  BaseSkinId,
} from '../game/base';
import { getTranslations } from '../game/i18n';
import {
  PUZZLE_5X5_GRID_SIZE,
  PUZZLE_5X5_TOTAL_PIECES,
  PUZZLE_ARTWORK_URLS,
  PUZZLE_GRID_SIZE,
  PUZZLE_MILESTONES,
  PUZZLE_TOTAL_PIECES,
  PuzzleAlbumId,
  PuzzleMilestoneReward,
  PuzzleProgress,
  drawBlueTangPuzzleArtwork,
  drawDoryFriends5x5Artwork,
  drawSpongeReefPuzzleArtwork,
} from '../game/puzzle';
import { drawCustomizedPlayerFish } from '../game/renderer';
import { soundEngine } from '../game/sound';
import { FishAppearance, GameOptions } from '../game/types';
import { GoldCoinIcon, PearlIcon, ShellIcon } from './ShopModal';

interface PuzzleModalProps {
  options: GameOptions;
  initialAlbum?: PuzzleAlbumId;
  progress10x10: PuzzleProgress;
  progress5x5: PuzzleProgress;
  progressSponge: PuzzleProgress;
  equippedBaseSkin: BaseSkinId;
  lastAwardedPiece: number | null;
  lastAwardedAlbum: PuzzleAlbumId | null;
  onEquipDory: () => void;
  onEquipClownfish: () => void;
  onEquipSpongeHero: () => void;
  onEquipPineappleBase: () => void;
  onClaimMilestone: (album: PuzzleAlbumId, threshold: number) => void;
  onClose: () => void;
}

export function PuzzleModal({
  options,
  initialAlbum = 'dory10x10',
  progress10x10,
  progress5x5,
  progressSponge,
  equippedBaseSkin,
  lastAwardedPiece,
  lastAwardedAlbum,
  onEquipDory,
  onEquipClownfish,
  onEquipSpongeHero,
  onEquipPineappleBase,
  onClaimMilestone,
  onClose,
}: PuzzleModalProps) {
  const [activeAlbum, setActiveAlbum] = useState<PuzzleAlbumId>(initialAlbum);
  const [actionPreviewAlbum, setActionPreviewAlbum] =
    useState<PuzzleAlbumId | null>(null);
  const [artworkReadyTick, setArtworkReadyTick] = useState(0);
  const [claimedNotice, setClaimedNotice] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImagesRef = useRef<Partial<Record<PuzzleAlbumId, HTMLImageElement>>>({});

  const t = getTranslations(options.language);
  const isPl = options.language === 'pl';

  const is5x5 = activeAlbum === 'doryFriends5x5';
  const isSponge = activeAlbum === 'sponge10x10';
  const progress = is5x5
    ? progress5x5
    : isSponge
    ? progressSponge
    : progress10x10;
  const gridSize = is5x5 ? PUZZLE_5X5_GRID_SIZE : PUZZLE_GRID_SIZE;
  const totalPieces = is5x5 ? PUZZLE_5X5_TOTAL_PIECES : PUZZLE_TOTAL_PIECES;
  const milestones = PUZZLE_MILESTONES[activeAlbum];

  const unlockedCount = progress.unlockedPieces.length;
  const pct = Math.round((unlockedCount / totalPieces) * 100);
  const rewardColorId = is5x5 ? 'clownfish' : 'dory';
  const isRewardEquipped = options.fish.bodyColor === rewardColorId;
  const isSpongeHeroEquipped = options.fish.species === 'sponge_hero';
  const isPineappleBaseEquipped = equippedBaseSkin === 'pineapple_reef';
  const highlightPiece =
    lastAwardedAlbum === activeAlbum ? lastAwardedPiece : null;
  const artworkUrl = PUZZLE_ARTWORK_URLS[activeAlbum];

  useEffect(() => {
    if (!claimedNotice) return;
    const timer = window.setTimeout(() => setClaimedNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [claimedNotice]);

  // Preload all 3 Pixar 3D Mythic Relic artworks into memory for instant crisp canvas rendering
  useEffect(() => {
    let active = true;
    (['dory10x10', 'doryFriends5x5', 'sponge10x10'] as PuzzleAlbumId[]).forEach((albumId) => {
      if (loadedImagesRef.current[albumId]?.complete) return;
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.onload = () => {
        loadedImagesRef.current[albumId] = img;
        if (active) setArtworkReadyTick((n) => n + 1);
      };
      img.src = PUZZLE_ARTWORK_URLS[albumId];
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 460;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;

    ctx.save();
    ctx.scale(dpr, dpr);

    // 1. Draw high-definition Pixar 3D Mythic Collector Artwork underneath
    const loadedImg = loadedImagesRef.current[activeAlbum];
    if (loadedImg && loadedImg.complete && loadedImg.naturalWidth > 0) {
      ctx.drawImage(loadedImg, 0, 0, size, size);
    } else if (is5x5) {
      drawDoryFriends5x5Artwork(ctx, size);
    } else if (isSponge) {
      drawSpongeReefPuzzleArtwork(ctx, size);
    } else {
      drawBlueTangPuzzleArtwork(ctx, size);
    }

    // 2. Overlay sculpted pearl-glass mosaic tiles for locked vs unlocked pieces
    const unlockedSet = new Set(progress.unlockedPieces);
    const cell = size / gridSize;

    for (let row = 0; row < gridSize; row++) {
      for (let col = 0; col < gridSize; col++) {
        const idx = row * gridSize + col;
        const x = col * cell;
        const y = row * cell;
        const isUnlocked = unlockedSet.has(idx);

        if (!isUnlocked) {
          // Deep ocean sapphire/emerald sculpted cover tile
          const tileGrad = ctx.createLinearGradient(x, y, x + cell, y + cell);
          if ((row + col) % 2 === 0) {
            tileGrad.addColorStop(0, is5x5 ? '#0d5c63' : '#0b3c6d');
            tileGrad.addColorStop(1, is5x5 ? '#063b41' : '#062447');
          } else {
            tileGrad.addColorStop(0, is5x5 ? '#0f766e' : '#124e89');
            tileGrad.addColorStop(1, is5x5 ? '#084c4b' : '#082f59');
          }
          ctx.fillStyle = tileGrad;
          ctx.fillRect(x, y, cell, cell);

          // Soft specular diagonal bevel on locked puzzle tile
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x + 2, y + cell - 2);
          ctx.lineTo(x + 2, y + 2);
          ctx.lineTo(x + cell - 2, y + 2);
          ctx.stroke();

          ctx.fillStyle = 'rgba(254, 249, 195, 0.85)';
          ctx.font = is5x5
            ? '800 17px "Outfit", sans-serif'
            : '700 10px "Outfit", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`${idx + 1}`, x + cell / 2, y + cell / 2);

          ctx.strokeStyle = 'rgba(2, 12, 27, 0.72)';
          ctx.lineWidth = is5x5 ? 1.8 : 1;
          ctx.strokeRect(x + 0.5, y + 0.5, cell - 1, cell - 1);
        } else {
          // Delicate gleaming golden hairline around unlocked tiles
          ctx.strokeStyle = 'rgba(254, 240, 138, 0.32)';
          ctx.lineWidth = is5x5 ? 1.2 : 0.75;
          ctx.strokeRect(x + 0.4, y + 0.4, cell - 0.8, cell - 0.8);
        }
      }
    }

    // 3. Highlight newly won puzzle piece in radiant gold!
    if (highlightPiece !== null && unlockedSet.has(highlightPiece)) {
      const row = Math.floor(highlightPiece / gridSize);
      const col = highlightPiece % gridSize;
      const x = col * cell;
      const y = row * cell;

      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = is5x5 ? 4.5 : 3.5;
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 16;
      ctx.strokeRect(x + 2, y + 2, cell - 4, cell - 4);
      ctx.restore();
    }

    ctx.restore();
  }, [
    activeAlbum,
    progress.unlockedPieces,
    highlightPiece,
    is5x5,
    gridSize,
    artworkReadyTick,
  ]);

  const handleClaim = (m: PuzzleMilestoneReward) => {
    soundEngine.playAchievementUnlock();
    onClaimMilestone(activeAlbum, m.threshold);
    setClaimedNotice(
      isPl
        ? `Odebrano: ${m.labelPl} (+${m.shells} Muszli, +${m.pearls} Pereł, +${m.goldCoins} Złota)!`
        : `Claimed: ${m.labelEn} (+${m.shells} Shells, +${m.pearls} Pearls, +${m.goldCoins} Gold)!`
    );
  };

  const claimable10Count = PUZZLE_MILESTONES.dory10x10.filter(
    (m) =>
      progress10x10.unlockedPieces.length >= m.threshold &&
      !progress10x10.claimedMilestones.includes(m.threshold)
  ).length;
  const claimable5Count = PUZZLE_MILESTONES.doryFriends5x5.filter(
    (m) =>
      progress5x5.unlockedPieces.length >= m.threshold &&
      !progress5x5.claimedMilestones.includes(m.threshold)
  ).length;
  const claimableSpongeCount = PUZZLE_MILESTONES.sponge10x10.filter(
    (m) =>
      progressSponge.unlockedPieces.length >= m.threshold &&
      !progressSponge.claimedMilestones.includes(m.threshold)
  ).length;

  const mythicPerks = isSponge
    ? [
        {
          icon: <Crown className="h-3.5 w-3.5 text-yellow-300 shrink-0" />,
          text: isPl
            ? 'NAGRODA 1: Nowy grywalny bohater — Gąbek Kanciastoporty (+12% DMG, +15% Krytyk, złote bańki!)'
            : 'REWARD 1: New playable hero — Square Sponge (+12% DMG, +15% Crit, golden bubbles!)',
        },
        {
          icon: <Home className="h-3.5 w-3.5 text-amber-300 shrink-0" />,
          text: isPl
            ? 'NAGRODA 2: Wyjątkowy wygląd Bazy — Ananasowa Rafa Kanciastoportego (widoczny też na Mapie Świata!)'
            : 'REWARD 2: Unique Base Appearance — Pineapple Reef Stronghold (also visible on World Map!)',
        },
        {
          icon: <Sparkles className="h-3.5 w-3.5 text-cyan-300 shrink-0" />,
          text: isPl
            ? 'Bonus za komplet: +20% DMG, +12% Krytyk, +10% Szybkostrzelność i +80 Max HP na stałe!'
            : 'Completion bonus: +20% DMG, +12% Crit, +10% Fire Rate & +80 Max HP permanently!',
        },
      ]
    : is5x5
    ? [
        {
          icon: <Zap className="h-3.5 w-3.5 text-amber-300 shrink-0" />,
          text: isPl
            ? '+20% Szybkostrzelności i +15% Szansy na Krytyk na stałe'
            : '+20% Fire Rate & +15% Crit Chance permanently',
        },
        {
          icon: <Shield className="h-3.5 w-3.5 text-emerald-300 shrink-0" />,
          text: isPl
            ? '+60 Max HP Twierdzy/Ryby + auto-regeneracja +3 HP co 4s'
            : '+60 Max HP + automatic +3 HP regen every 4s',
        },
        {
          icon: <Sparkles className="h-3.5 w-3.5 text-cyan-300 shrink-0" />,
          text: isPl
            ? 'Podwójna szansa na rzadkie Artefakty + Słoneczna Aura Anemona w walce'
            : 'Double Rare Artifact drop chance + Solar Anemone Battle Aura',
        },
      ]
    : [
        {
          icon: <Swords className="h-3.5 w-3.5 text-amber-300 shrink-0" />,
          text: isPl
            ? '+25% Obrażeń oraz +1 dodatkowy Strumień Pocisków w każdej walce'
            : '+25% Damage & +1 extra Projectile Stream in every battle',
        },
        {
          icon: <Sparkles className="h-3.5 w-3.5 text-cyan-300 shrink-0" />,
          text: isPl
            ? '+30% więcej Pereł XP i Srebrnych Monet ze wszystkich wrogów'
            : '+30% more XP Pearls & Silver Coins from every enemy',
        },
        {
          icon: <Crown className="h-3.5 w-3.5 text-yellow-300 shrink-0" />,
          text: isPl
            ? 'Mityczna Skórka z 3 krążącymi Perłami i królewską aurą w bitwie'
            : 'Mythic Skin with 3 orbiting Pearls & royal golden battle aura',
        },
      ];

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-[#021426]/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="puzzle-heading"
    >
      <div className="flex min-h-full items-center justify-center p-2.5 sm:p-5">
        <div className="relative w-full max-w-5xl overflow-hidden rounded-3xl border border-amber-200/35 bg-gradient-to-br from-[#062442] via-[#073157] to-[#041d36] p-4 sm:p-6 text-white shadow-[0_28px_80px_rgba(2,12,27,0.75)]">
          {/* Subtle radiant caustic highlight */}
          <div
            className={`pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full blur-3xl opacity-35 ${
              is5x5
                ? 'bg-gradient-to-r from-amber-400 via-orange-400 to-emerald-400'
                : 'bg-gradient-to-r from-sky-400 via-amber-300 to-indigo-400'
            }`}
          />

          <div className="relative z-10">
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-white/15 pb-3.5">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-yellow-500 text-slate-950 shadow-md shrink-0">
                    <Puzzle className="h-5 w-5" />
                  </span>
                  <div>
                    <h2
                      id="puzzle-heading"
                      className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-amber-100"
                    >
                      {isSponge
                        ? isPl
                          ? 'Puzzle 10×10 · Gąbek i Ananasowa Rafa'
                          : '10×10 Puzzle · Sponge & Pineapple Reef'
                        : is5x5
                        ? isPl
                          ? 'Mityczne Puzzle 5×5 · Słoneczny Błazenek'
                          : 'Mythic 5×5 Puzzle · Solar Clownfish'
                        : isPl
                        ? 'Mityczne Puzzle 10×10 · Królewska Dory'
                        : 'Mythic 10×10 Puzzle · Sovereign Dory'}
                    </h2>
                    <p className="mt-0.5 text-xs text-sky-200/90">
                      {isSponge
                        ? isPl
                          ? 'Zbieraj fragmenty w Rozdziale 2 (Etapy 2-1, 2-2, 2-3), aby zdobyć nowego bohatera Gąbka ORAZ wyjątkowy wygląd bazy Ananasowa Rafa!'
                          : 'Earn pieces in Chapter 2 (Stages 2-1, 2-2, 2-3) to unlock the Square Sponge Hero AND the Pineapple Reef Base!'
                        : is5x5
                        ? isPl
                          ? 'Zbieraj fragmenty w Etapach 4–6, odbieraj Kamienie Milowe i odblokuj Mityczną Moc Błazenka!'
                          : 'Earn pieces in Stages 4–6, claim Milestone Chests, and unlock the Mythic Solar Clownfish!'
                        : isPl
                        ? 'Zbieraj fragmenty w Etapach 1–3, odbieraj Kamienie Milowe i odblokuj Mityczną Moc Królewskiej Dory!'
                        : 'Earn pieces in Stages 1–3, claim Milestone Chests, and unlock Mythic Sovereign Dory!'}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onClose();
                }}
                aria-label={t.done}
                className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/20 bg-rose-500/90 text-white hover:bg-rose-400 transition-colors cursor-pointer shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 3-Album Switcher */}
            <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setActiveAlbum('dory10x10');
                }}
                className={`flex h-11 items-center justify-between gap-2 rounded-2xl border px-3 text-xs font-extrabold transition-all cursor-pointer ${
                  activeAlbum === 'dory10x10'
                    ? 'border-amber-300 bg-gradient-to-r from-amber-300 via-yellow-300 to-sky-300 text-slate-950 shadow-md'
                    : 'border-white/20 bg-white/8 text-sky-100 hover:bg-white/14'
                }`}
              >
                <span className="truncate flex items-center gap-1.5">
                  <Crown className="h-4 w-4 shrink-0" />
                  {isPl ? 'Dory (10×10)' : 'Dory (10×10)'}
                </span>
                <span className="flex items-center gap-1 font-mono-tabular shrink-0">
                  {claimable10Count > 0 && (
                    <span className="rounded-md bg-emerald-400 px-1.5 py-0.5 text-[10px] font-black text-slate-950">
                      +{claimable10Count}
                    </span>
                  )}
                  <span>
                    {progress10x10.unlockedPieces.length}/{PUZZLE_TOTAL_PIECES}
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setActiveAlbum('doryFriends5x5');
                }}
                className={`flex h-11 items-center justify-between gap-2 rounded-2xl border px-3 text-xs font-extrabold transition-all cursor-pointer ${
                  is5x5
                    ? 'border-amber-300 bg-gradient-to-r from-orange-300 via-amber-300 to-emerald-300 text-slate-950 shadow-md'
                    : 'border-white/20 bg-white/8 text-sky-100 hover:bg-white/14'
                }`}
              >
                <span className="truncate flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 shrink-0" />
                  {isPl ? 'Błazenek (5×5)' : 'Clownfish (5×5)'}
                </span>
                <span className="flex items-center gap-1 font-mono-tabular shrink-0">
                  {claimable5Count > 0 && (
                    <span className="rounded-md bg-emerald-400 px-1.5 py-0.5 text-[10px] font-black text-slate-950">
                      +{claimable5Count}
                    </span>
                  )}
                  <span>
                    {progress5x5.unlockedPieces.length}/{PUZZLE_5X5_TOTAL_PIECES}
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setActiveAlbum('sponge10x10');
                }}
                className={`flex h-11 items-center justify-between gap-2 rounded-2xl border px-3 text-xs font-extrabold transition-all cursor-pointer ${
                  isSponge
                    ? 'border-yellow-200 bg-gradient-to-r from-yellow-300 via-amber-300 to-lime-300 text-slate-950 shadow-md'
                    : 'border-white/20 bg-white/8 text-sky-100 hover:bg-white/14'
                }`}
              >
                <span className="truncate flex items-center gap-1.5">
                  <Home className="h-4 w-4 shrink-0" />
                  {isPl ? 'Gąbek & Ananas (10×10)' : 'Sponge & Reef (10×10)'}
                </span>
                <span className="flex items-center gap-1 font-mono-tabular shrink-0">
                  {claimableSpongeCount > 0 && (
                    <span className="rounded-md bg-emerald-400 px-1.5 py-0.5 text-[10px] font-black text-slate-950">
                      +{claimableSpongeCount}
                    </span>
                  )}
                  <span>
                    {progressSponge.unlockedPieces.length}/{PUZZLE_TOTAL_PIECES}
                  </span>
                </span>
              </button>
            </div>

            {claimedNotice && (
              <div className="mt-3 rounded-2xl border border-emerald-300/60 bg-emerald-900/75 px-4 py-2 text-center text-xs font-extrabold text-emerald-100">
                {claimedNotice}
              </div>
            )}

            {/* Main 2-Column Collector Layout */}
            <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* LEFT 6 COLS: Interactive Mosaic Board + 4-Tier Milestone Chests */}
              <div className="lg:col-span-6 flex flex-col gap-3.5">
                <div className="relative mx-auto w-full max-w-[420px] overflow-hidden rounded-2xl border-2 border-amber-300/60 bg-[#041d36] shadow-[0_18px_48px_rgba(2,12,27,0.65)]">
                  <canvas ref={canvasRef} className="block aspect-square w-full" />
                  {highlightPiece !== null && (
                    <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-xl border border-amber-200 bg-slate-950/88 px-3 py-1 text-xs font-extrabold text-amber-200 shadow-lg">
                      <Sparkles className="mr-1 inline h-3.5 w-3.5 text-amber-300" />
                      {t.puzzleNewPieceBanner(
                        highlightPiece + 1,
                        unlockedCount,
                        totalPieces
                      )}
                    </div>
                  )}
                </div>

                {/* Progress Bar */}
                <div className="rounded-2xl border border-white/15 bg-[#031b32]/85 p-3.5">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-bold text-sky-100">
                      {t.puzzleProgressLabel(unlockedCount, totalPieces)}
                    </span>
                    <span className="font-mono-tabular font-extrabold text-amber-300">
                      {pct}%
                    </span>
                  </div>
                  <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-950/90 border border-white/15">
                    <div
                      className={`h-full transition-all duration-300 ${
                        is5x5
                          ? 'bg-gradient-to-r from-orange-400 via-amber-300 to-emerald-400'
                          : 'bg-gradient-to-r from-sky-400 via-cyan-300 to-amber-300'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-2 text-[11px] text-sky-200/85">
                    {progress.skinUnlocked
                      ? isSponge
                        ? isPl
                          ? 'Album 10×10 ukończony! OBA prezenty odblokowane: Bohater Gąbek Kanciastoporty oraz wygląd bazy Ananasowa Rafa!'
                          : '10×10 Album complete! BOTH rewards unlocked: Square Sponge Hero & Pineapple Reef Base!'
                        : isPl
                        ? 'Album ukończony w 100%! Wszystkie Mityczne Moce są już na stałe aktywne w każdej walce.'
                        : '100% Complete! All Mythic Superpowers are permanently active in every battle.'
                      : isSponge
                      ? isPl
                        ? `Brakuje ${totalPieces - unlockedCount} fragmentów. Pokonuj Szalone Delfiny w Rozdziale 2 (Etapy 2-1, 2-2, 2-3), aby odblokować Gąbka i Ananasową Rafę!`
                        : `${totalPieces - unlockedCount} pieces remaining. Clear Chapter 2 (Stages 2-1, 2-2, 2-3) to unlock Square Sponge & Pineapple Reef!`
                      : is5x5
                      ? isPl
                        ? `Brakuje ${totalPieces - unlockedCount} fragmentów. Przechodź Etap 4, 5 lub 6, aby zdobywać losowe puzzle 5×5 i odblokować kolejne Skarbce!`
                        : `${totalPieces - unlockedCount} pieces remaining. Clear Stage 4, 5, or 6 to earn random 5×5 pieces!`
                      : isPl
                      ? `Brakuje ${totalPieces - unlockedCount} fragmentów. Przechodź Etap 1, 2 lub 3, aby zdobywać losowe puzzle 10×10 i odblokować kolejne Skarbce!`
                      : `${totalPieces - unlockedCount} pieces remaining. Clear Stage 1, 2, or 3 to earn random 10×10 pieces!`}
                  </p>
                </div>
              </div>

              {/* RIGHT 6 COLS: Mythic Legend Showcase Card + Permanent Superpowers + Milestone Vaults */}
              <div className="lg:col-span-6 flex flex-col gap-3.5">
                {/* Prestigious Mythic Reward Showcase */}
                <div
                  className={`relative overflow-hidden rounded-2xl border-2 p-4 shadow-xl ${
                    is5x5
                      ? 'border-amber-300/75 bg-gradient-to-br from-[#0a383c] via-[#09293b] to-[#1a1f36]'
                      : 'border-amber-300/80 bg-gradient-to-br from-[#0b2b59] via-[#091f42] to-[#1d1845]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    {/* High-Fidelity Pixar 3D Mythic Relic Medallion (Clickable -> Live Action Preview!) */}
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        setActionPreviewAlbum(activeAlbum);
                      }}
                      title={
                        isPl
                          ? 'Kliknij, aby zobaczyć nagrodę w akcji!'
                          : 'Click to watch this Mythic reward in action!'
                      }
                      className="group relative h-36 w-36 shrink-0 overflow-hidden rounded-2xl border-2 border-amber-300 shadow-[0_0_28px_rgba(251,191,36,0.38)] bg-slate-950 cursor-pointer transition-transform hover:scale-[1.03]"
                    >
                      <img
                        src={artworkUrl}
                        alt={
                          is5x5
                            ? isPl
                              ? 'Mityczna Nagroda Słoneczny Błazenek'
                              : 'Mythic Solar Clownfish Reward'
                            : isPl
                            ? 'Mityczna Nagroda Królewska Dory'
                            : 'Mythic Sovereign Dory Reward'
                        }
                        referrerPolicy="no-referrer"
                        className={`h-full w-full object-cover transition-all duration-300 group-hover:scale-105 ${
                          progress.skinUnlocked
                            ? 'brightness-105'
                            : 'brightness-90 saturate-95'
                        }`}
                      />
                      <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/30 rounded-2xl" />
                      <div className="absolute top-1.5 right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-amber-300/95 text-slate-950 shadow-md transition-transform group-hover:scale-110">
                        <Play className="h-3.5 w-3.5 fill-slate-950 ml-0.5" />
                      </div>
                      <div className="absolute bottom-1.5 left-1.5 right-1.5 rounded-lg bg-slate-950/80 px-2 py-0.5 text-center text-[10px] font-extrabold text-amber-300 backdrop-blur-xs">
                        {progress.skinUnlocked
                          ? isPl
                            ? 'ODBLOKOWANO ✓'
                            : 'UNLOCKED ✓'
                          : isPl
                          ? 'PODGLĄD W AKCJI'
                          : 'WATCH IN ACTION'}
                      </div>
                    </button>

                    {/* Title + Permanent Superpowers */}
                    <div className="min-w-0 flex-1 text-left">
                      <p className="text-[11px] font-extrabold tracking-wide text-amber-300">
                        {isSponge
                          ? isPl
                            ? 'PODWÓJNA NAGRODA GŁÓWNA · 100/100 PUZZLI'
                            : 'DUAL GRAND REWARDS · 100/100 PIECES'
                          : is5x5
                          ? isPl
                            ? 'NAGRODA GŁÓWNA · 25/25 PUZZLI'
                            : 'GRAND REWARD · 25/25 PIECES'
                          : isPl
                          ? 'NAGRODA GŁÓWNA · 100/100 PUZZLI'
                          : 'GRAND REWARD · 100/100 PIECES'}
                      </p>
                      <h3 className="mt-0.5 font-display text-lg font-extrabold text-white leading-tight">
                        {isSponge
                          ? isPl
                            ? 'Gąbek Kanciastoporty + Ananasowa Rafa'
                            : 'Square Sponge Hero + Pineapple Reef Base'
                          : is5x5
                          ? isPl
                            ? 'Słoneczny Błazenek · Duch Anemona'
                            : 'Solar Clownfish · Anemone Spirit'
                          : isPl
                          ? 'Królewska Dory · Władczyni Prądów'
                          : 'Sovereign Dory · Tidal Empress'}
                      </h3>

                      <div className="mt-2.5 space-y-1.5">
                        {mythicPerks.map((perk, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-2 text-xs font-semibold text-sky-100/95 leading-snug"
                          >
                            <span className="mt-0.5">{perk.icon}</span>
                            <span>{perk.text}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Bonus Base Skin Preview Strip for Sponge 10x10 */}
                  {isSponge && (
                    <div className="mt-3 flex items-center gap-3 rounded-xl border border-yellow-300/35 bg-slate-950/50 p-2.5">
                      <img
                        src={BASE_SKIN_DEFS.pineapple_reef.imageSrc}
                        alt={BASE_SKIN_DEFS.pineapple_reef.namePl}
                        referrerPolicy="no-referrer"
                        className="h-14 w-20 shrink-0 rounded-lg border border-amber-300/60 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-black uppercase tracking-wider text-yellow-300">
                          {isPl ? 'Druga Nagroda · Wygląd Bazy' : 'Second Reward · Base Appearance'}
                        </p>
                        <p className="font-display text-xs sm:text-sm font-extrabold text-white truncate">
                          {isPl
                            ? BASE_SKIN_DEFS.pineapple_reef.namePl
                            : BASE_SKIN_DEFS.pineapple_reef.nameEn}
                        </p>
                        <p className="text-[11px] text-sky-200/80 line-clamp-1">
                          {isPl
                            ? BASE_SKIN_DEFS.pineapple_reef.descPl
                            : BASE_SKIN_DEFS.pineapple_reef.descEn}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Action Row: Live Interactive Preview + Equip / Locked Status */}
                  <div className="mt-3.5 flex flex-col gap-2 border-t border-white/15 pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        setActionPreviewAlbum(activeAlbum);
                      }}
                      className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-amber-200/75 bg-gradient-to-r from-cyan-400 via-sky-300 to-amber-300 font-display text-xs sm:text-sm font-black text-slate-950 shadow-[0_8px_24px_rgba(56,189,248,0.3)] hover:brightness-105 transition-all cursor-pointer whitespace-nowrap"
                    >
                      <Eye className="h-4 w-4 shrink-0" />
                      {isPl
                        ? 'Zobacz nagrodę w akcji (Podgląd na żywo!)'
                        : 'Watch Mythic Reward in Action (Live Preview!)'}
                    </button>

                    {progress.skinUnlocked ? (
                      isSponge ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playUiClick();
                              onEquipSpongeHero();
                            }}
                            disabled={isSpongeHeroEquipped}
                            className={`flex h-11 items-center justify-center gap-1.5 rounded-2xl px-3 font-display text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap ${
                              isSpongeHeroEquipped
                                ? 'bg-emerald-400 text-slate-950 cursor-default'
                                : 'bg-gradient-to-r from-yellow-300 via-amber-300 to-lime-300 text-slate-950 hover:brightness-105 cursor-pointer shadow-md'
                            }`}
                          >
                            <Check className="h-4 w-4 shrink-0" />
                            {isSpongeHeroEquipped
                              ? t.spongeHeroEquipped
                              : t.equipSpongeHero}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playUiClick();
                              onEquipPineappleBase();
                            }}
                            disabled={isPineappleBaseEquipped}
                            className={`flex h-11 items-center justify-center gap-1.5 rounded-2xl px-3 font-display text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap ${
                              isPineappleBaseEquipped
                                ? 'bg-emerald-400 text-slate-950 cursor-default'
                                : 'bg-gradient-to-r from-amber-300 via-orange-300 to-yellow-300 text-slate-950 hover:brightness-105 cursor-pointer shadow-md'
                            }`}
                          >
                            <Home className="h-4 w-4 shrink-0" />
                            {isPineappleBaseEquipped
                              ? t.pineappleBaseEquipped
                              : t.equipPineappleBase}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playUiClick();
                            if (is5x5) onEquipClownfish();
                            else onEquipDory();
                          }}
                          disabled={isRewardEquipped}
                          className={`flex h-11 w-full items-center justify-center gap-2 rounded-2xl font-display text-sm font-extrabold transition-all whitespace-nowrap ${
                            isRewardEquipped
                              ? 'bg-emerald-400 text-slate-950 cursor-default'
                              : 'bg-gradient-to-r from-amber-300 via-yellow-300 to-emerald-300 text-slate-950 hover:brightness-105 cursor-pointer shadow-md'
                          }`}
                        >
                          <Check className="h-4 w-4 shrink-0" />
                          {is5x5
                            ? isRewardEquipped
                              ? t.clownfishSkinEquipped
                              : t.equipClownfishSkin
                            : isRewardEquipped
                            ? t.dorySkinEquipped
                            : t.equipDorySkin}
                        </button>
                      )
                    ) : (
                      <div className="flex h-10 w-full items-center justify-between rounded-xl bg-slate-950/55 px-3.5 text-xs font-bold text-sky-200">
                        <span className="inline-flex items-center gap-1.5">
                          <Lock className="h-3.5 w-3.5 text-amber-300" />
                          {isSponge
                            ? isPl
                              ? 'Ułóż 100/100 puzzli, aby odblokować Gąbka + Ananasową Rafę'
                              : 'Complete 100/100 to unlock Square Sponge + Pineapple Reef'
                            : isPl
                            ? 'Zbierz cały obrazek, aby aktywować Mityczne Moce i Skórkę'
                            : 'Complete the artwork to activate Mythic Powers & Skin'}
                        </span>
                        <span className="font-mono-tabular font-extrabold text-amber-300">
                          {unlockedCount}/{totalPieces}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* 4-Step Interactive Milestone Chests Track */}
                <div className="rounded-2xl border border-white/15 bg-[#031b32]/85 p-3.5">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <h4 className="font-display text-sm font-extrabold text-amber-200 flex items-center gap-1.5">
                      <Gift className="h-4 w-4 text-amber-300 shrink-0" />
                      {isPl
                        ? 'Kamienie Milowe · Natychmiastowe Skarbce'
                        : 'Milestone Chests · Bonus Vaults'}
                    </h4>
                    <span className="text-[11px] font-semibold text-sky-300">
                      {isPl ? 'Muszle · Perły · Złoto · Artefakty' : 'Shells · Pearls · Gold · Artifacts'}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {milestones.map((m) => {
                      const reached = unlockedCount >= m.threshold;
                      const claimed = progress.claimedMilestones.includes(m.threshold);
                      const canClaim = reached && !claimed;
                      const artifactEntries = m.artifacts
                        ? (Object.entries(m.artifacts) as [BaseArtifactId, number][])
                        : [];

                      return (
                        <div
                          key={m.threshold}
                          className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition-colors ${
                            canClaim
                              ? 'border-amber-300 bg-amber-400/15'
                              : claimed
                              ? 'border-emerald-400/35 bg-emerald-950/35'
                              : 'border-white/10 bg-white/5'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <p className="font-bold text-white">
                              {isPl ? m.labelPl : m.labelEn}
                            </p>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] font-mono-tabular font-bold text-sky-100/90">
                              <span className="inline-flex items-center gap-0.5 text-amber-200">
                                <ShellIcon className="h-3.5 w-3.5" />+{m.shells}
                              </span>
                              <span className="inline-flex items-center gap-0.5 text-fuchsia-200">
                                <PearlIcon className="h-3.5 w-3.5" />+{m.pearls}
                              </span>
                              <span className="inline-flex items-center gap-0.5 text-yellow-200">
                                <GoldCoinIcon className="h-3.5 w-3.5" />+{m.goldCoins}
                              </span>
                              {artifactEntries.map(([aId, qty]) => {
                                const def = BASE_ARTIFACT_DEFS[aId];
                                return (
                                  <span key={aId} className="text-cyan-200">
                                    <span style={{ color: def.color }}>{def.symbol}</span> +{qty}{' '}
                                    {isPl ? def.shortPl : def.shortEn}
                                  </span>
                                );
                              })}
                            </div>
                          </div>

                          <div className="shrink-0">
                            {claimed ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-300">
                                <Check className="h-3.5 w-3.5" />
                                {isPl ? 'Odebrano' : 'Claimed'}
                              </span>
                            ) : canClaim ? (
                              <button
                                type="button"
                                onClick={() => handleClaim(m)}
                                className="inline-flex h-8 items-center gap-1 rounded-xl bg-gradient-to-r from-amber-300 to-emerald-300 px-3 font-display text-xs font-extrabold text-slate-950 hover:brightness-105 cursor-pointer whitespace-nowrap shadow-sm"
                              >
                                <Gift className="h-3.5 w-3.5" />
                                {isPl ? 'Odbierz!' : 'Claim!'}
                              </button>
                            ) : (
                              <span className="font-mono-tabular text-[11px] font-bold text-sky-300/75">
                                {unlockedCount}/{m.threshold}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive 60 FPS Live Action Showcase Theatre for Mythic Puzzle Rewards */}
      {actionPreviewAlbum && (
        <MythicActionPreviewModal
          album={actionPreviewAlbum}
          isPl={isPl}
          onSwitchAlbum={(next) => {
            soundEngine.playUiClick();
            setActionPreviewAlbum(next);
          }}
          onClose={() => {
            soundEngine.playUiClick();
            setActionPreviewAlbum(null);
          }}
        />
      )}
    </div>
  );
}

interface MythicActionPreviewModalProps {
  album: PuzzleAlbumId;
  isPl: boolean;
  onSwitchAlbum: (album: PuzzleAlbumId) => void;
  onClose: () => void;
}

function MythicActionPreviewModal({
  album,
  isPl,
  onSwitchAlbum,
  onClose,
}: MythicActionPreviewModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 430,
    y: 165,
    active: false,
  });
  const burstTriggerRef = useRef(0);
  const is5x5 = album === 'doryFriends5x5';
  const isSponge = album === 'sponge10x10';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 620;
    const H = 350;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);

    const appearance: FishAppearance = isSponge
      ? {
          species: 'sponge_hero',
          bodyColor: 'golden',
          pattern: 'spots',
          outfit: 'none',
          hat: 'none',
        }
      : is5x5
      ? {
          species: 'guardian',
          bodyColor: 'clownfish',
          pattern: 'stripes',
          outfit: 'cape',
          hat: 'halo',
        }
      : {
          species: 'guardian',
          bodyColor: 'dory',
          pattern: 'scales',
          outfit: 'royal_robe',
          hat: 'crown',
        };

    interface DemoBolt {
      x: number;
      y: number;
      vx: number;
      vy: number;
      color: string;
      glow: string;
      radius: number;
      life: number;
    }
    interface DemoTarget {
      x: number;
      y: number;
      vy: number;
      vx: number;
      r: number;
      hp: number;
      maxHp: number;
      phase: number;
      hue: string;
      hitFlash: number;
    }
    interface DemoSpark {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      color: string;
      life: number;
      maxLife: number;
      ring?: boolean;
    }
    interface DemoText {
      x: number;
      y: number;
      text: string;
      color: string;
      life: number;
      maxLife: number;
    }

    const bolts: DemoBolt[] = [];
    const targets: DemoTarget[] = [];
    const sparks: DemoSpark[] = [];
    const texts: DemoText[] = [];
    const bubbles = Array.from({ length: 26 }, (_, i) => ({
      x: (i * 59) % W,
      y: (i * 37) % H,
      r: 2 + (i % 5) * 1.4,
      spd: 18 + (i % 6) * 9,
      wobble: i * 0.9,
    }));

    const spawnTarget = (initX?: number) => {
      const palette = is5x5
        ? ['#c084fc', '#f472b6', '#38bdf8']
        : ['#a855f7', '#fb7185', '#22d3ee'];
      targets.push({
        x: initX ?? W + 30 + Math.random() * 60,
        y: 58 + Math.random() * (H - 120),
        vx: -(42 + Math.random() * 34),
        vy: (Math.random() - 0.5) * 26,
        r: 19 + Math.random() * 7,
        hp: 3,
        maxHp: 3,
        phase: Math.random() * Math.PI * 2,
        hue: palette[Math.floor(Math.random() * palette.length)],
        hitFlash: 0,
      });
    };

    for (let i = 0; i < 4; i++) {
      spawnTarget(380 + i * 65);
    }

    let rafId = 0;
    let last = performance.now();
    let t = 0;
    let fireTimer = 0.15;
    let healTimer = 1.6;
    let lastHandledBurst = burstTriggerRef.current;
    let heroX = 148;
    let heroY = H * 0.52;
    let heroRecoil = 0;
    let muzzleFlash = 0;

    const fireVolley = (aimAngle: number, superBurst: boolean) => {
      heroRecoil = superBurst ? 11 : 5;
      muzzleFlash = 1;
      const streams = superBurst ? (is5x5 ? 7 : 7) : is5x5 ? 3 : 4;
      const spreadStep = superBurst ? 0.14 : 0.11;
      const speed = is5x5 ? 520 : 490;
      const baseColor = is5x5 ? '#fb923c' : '#38bdf8';
      const altColor = is5x5 ? '#fef08a' : '#fde047';
      for (let i = 0; i < streams; i++) {
        const offset = (i - (streams - 1) / 2) * spreadStep;
        const ang = aimAngle + offset;
        bolts.push({
          x: heroX + Math.cos(ang) * 34,
          y: heroY + Math.sin(ang) * 34,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          color: i % 2 === 0 ? altColor : baseColor,
          glow: is5x5 ? '#f97316' : '#0ea5e9',
          radius: superBurst ? 7.2 : 5.4,
          life: 1.4,
        });
      }
      if (superBurst) {
        sparks.push({
          x: heroX,
          y: heroY,
          vx: 0,
          vy: 0,
          r: 22,
          color: is5x5 ? '#fde047' : '#67e8f9',
          life: 0.45,
          maxLife: 0.45,
          ring: true,
        });
        texts.push({
          x: heroX + 18,
          y: heroY - 46,
          text: is5x5
            ? isPl
              ? 'SŁONECZNA FALA!'
              : 'SOLAR BURST!'
            : isPl
            ? 'KRÓLEWSKI PRĄD!'
            : 'TIDAL SURGE!',
          color: '#fef08a',
          life: 1.05,
          maxLife: 1.05,
        });
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;

      // Graceful figure-8 hero patrol
      const targetHeroY = pointerRef.current.active
        ? Math.max(70, Math.min(H - 70, pointerRef.current.y))
        : H * 0.52 + Math.sin(t * 1.9) * 58;
      heroX = 148 + Math.cos(t * 1.4) * 18;
      heroY += (targetHeroY - heroY) * Math.min(1, dt * 6);
      heroRecoil = Math.max(0, heroRecoil - dt * 28);
      muzzleFlash = Math.max(0, muzzleFlash - dt * 9);

      // Pick aim target
      const aimX = pointerRef.current.active
        ? Math.max(heroX + 80, pointerRef.current.x)
        : targets[0]?.x ?? W * 0.78;
      const aimY = pointerRef.current.active
        ? pointerRef.current.y
        : targets[0]?.y ?? H * 0.48;
      const aimAngle = Math.atan2(aimY - heroY, aimX - heroX);

      // Super burst click trigger
      if (burstTriggerRef.current !== lastHandledBurst) {
        lastHandledBurst = burstTriggerRef.current;
        fireVolley(aimAngle, true);
      }

      // Automatic rhythmic combat preview fire
      fireTimer -= dt;
      if (fireTimer <= 0) {
        fireTimer = is5x5 ? 0.34 : 0.44;
        fireVolley(aimAngle, false);
      }

      // Periodic mythic aura perk callout
      healTimer -= dt;
      if (healTimer <= 0) {
        healTimer = is5x5 ? 2.6 : 2.9;
        sparks.push({
          x: heroX,
          y: heroY,
          vx: 0,
          vy: 0,
          r: 24,
          color: is5x5 ? '#4ade80' : '#fde047',
          life: 0.65,
          maxLife: 0.65,
          ring: true,
        });
        texts.push({
          x: heroX,
          y: heroY - 48,
          text: is5x5
            ? isPl
              ? '+3 HP REGENERACJA!'
              : '+3 HP REGEN!'
            : isPl
            ? '+30% XP · +25% DMG'
            : '+30% XP · +25% DMG',
          color: is5x5 ? '#4ade80' : '#fde047',
          life: 1.2,
          maxLife: 1.2,
        });
      }

      // Update targets
      if (targets.length < 4 && Math.random() < dt * 2.2) {
        spawnTarget();
      }
      for (let i = targets.length - 1; i >= 0; i--) {
        const tg = targets[i];
        tg.phase += dt * 4.2;
        tg.x += tg.vx * dt;
        tg.y += (tg.vy + Math.sin(tg.phase) * 28) * dt;
        tg.hitFlash = Math.max(0, tg.hitFlash - dt * 7);
        if (tg.y < 48) {
          tg.y = 48;
          tg.vy = Math.abs(tg.vy);
        }
        if (tg.y > H - 56) {
          tg.y = H - 56;
          tg.vy = -Math.abs(tg.vy);
        }
        if (tg.x < 255) {
          tg.x = W + 35;
          tg.y = 58 + Math.random() * (H - 120);
        }
      }

      // Update bolts & collisions
      for (let i = bolts.length - 1; i >= 0; i--) {
        const b = bolts[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.life -= dt;
        let hit = false;
        for (let j = targets.length - 1; j >= 0; j--) {
          const tg = targets[j];
          if (Math.hypot(b.x - tg.x, b.y - tg.y) <= tg.r + b.radius + 4) {
            hit = true;
            tg.hp -= 1;
            tg.hitFlash = 1;
            for (let s = 0; s < 6; s++) {
              const a = Math.random() * Math.PI * 2;
              const spd = 65 + Math.random() * 110;
              sparks.push({
                x: b.x,
                y: b.y,
                vx: Math.cos(a) * spd,
                vy: Math.sin(a) * spd,
                r: 2.5 + Math.random() * 2.5,
                color: b.color,
                life: 0.35 + Math.random() * 0.2,
                maxLife: 0.55,
              });
            }
            if (tg.hp <= 0) {
              sparks.push({
                x: tg.x,
                y: tg.y,
                vx: 0,
                vy: 0,
                r: 14,
                color: '#fde047',
                life: 0.4,
                maxLife: 0.4,
                ring: true,
              });
              texts.push({
                x: tg.x,
                y: tg.y - 16,
                text: is5x5 ? 'SOLAR KO! ×2' : 'CRIT! +25%',
                color: is5x5 ? '#fdba74' : '#67e8f9',
                life: 0.85,
                maxLife: 0.85,
              });
              targets.splice(j, 1);
            }
            break;
          }
        }
        if (hit || b.life <= 0 || b.x > W + 40 || b.y < -30 || b.y > H + 30) {
          bolts.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.life -= dt;
        if (sp.ring) {
          sp.r += dt * 155;
        } else {
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.vx *= 0.94;
          sp.vy *= 0.94;
        }
        if (sp.life <= 0) sparks.splice(i, 1);
      }

      for (let i = texts.length - 1; i >= 0; i--) {
        const tx = texts[i];
        tx.life -= dt;
        tx.y -= dt * 32;
        if (tx.life <= 0) texts.splice(i, 1);
      }

      // === RENDER SUNLIT VOLUMETRIC UNDERWATER THEATRE ===
      ctx.save();
      ctx.scale(dpr, dpr);

      const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      if (is5x5) {
        bgGrad.addColorStop(0, '#0a4a5e');
        bgGrad.addColorStop(0.55, '#072c44');
        bgGrad.addColorStop(1, '#041427');
      } else {
        bgGrad.addColorStop(0, '#0a3e72');
        bgGrad.addColorStop(0.55, '#07224b');
        bgGrad.addColorStop(1, '#04102b');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Animated sunbeams from surface
      for (let s = 0; s < 5; s++) {
        const bx = 75 + s * 125 + Math.sin(t * 0.7 + s * 1.4) * 28;
        const rayGrad = ctx.createLinearGradient(bx, 0, bx + 45, H);
        rayGrad.addColorStop(
          0,
          is5x5 ? 'rgba(253,224,71,0.18)' : 'rgba(125,211,252,0.19)'
        );
        rayGrad.addColorStop(1, 'rgba(56,189,248,0)');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(bx - 26, 0);
        ctx.lineTo(bx + 26, 0);
        ctx.lineTo(bx + 92, H);
        ctx.lineTo(bx - 12, H);
        ctx.closePath();
        ctx.fill();
      }

      // Coral reef silhouettes along seafloor
      ctx.fillStyle = is5x5 ? 'rgba(12, 46, 56, 0.75)' : 'rgba(10, 32, 68, 0.78)';
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 28) {
        const ridge =
          H - 28 - Math.sin(x * 0.025 + 0.6) * 14 - Math.cos(x * 0.06) * 8;
        ctx.lineTo(x, ridge);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // Swaying bioluminescent kelp fronds
      for (let k = 0; k < 7; k++) {
        const kx = 48 + k * 88;
        const kh = 52 + (k % 3) * 20;
        const sway = Math.sin(t * 2.1 + k) * 12;
        ctx.strokeStyle = is5x5
          ? 'rgba(52, 211, 153, 0.45)'
          : 'rgba(56, 189, 248, 0.42)';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(kx, H);
        ctx.quadraticCurveTo(kx + sway, H - kh * 0.55, kx + sway * 1.4, H - kh);
        ctx.stroke();
      }

      // Rising ambient bubbles
      for (const b of bubbles) {
        b.y -= b.spd * dt;
        if (b.y < -12) {
          b.y = H + 12;
          b.x = Math.random() * W;
        }
        const bx = b.x + Math.sin(t * 2 + b.wobble) * 5;
        ctx.strokeStyle = 'rgba(224,242,254,0.45)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(bx, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Luminous plasma bolts with glowing trails
      for (const b of bolts) {
        ctx.save();
        ctx.strokeStyle = b.glow;
        ctx.lineWidth = b.radius * 2.2;
        ctx.lineCap = 'round';
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x - b.vx * 0.05, b.y - b.vy * 0.05);
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.fillStyle = b.color;
        ctx.shadowColor = b.glow;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius * 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Animated jellyfish targets
      for (const tg of targets) {
        ctx.save();
        ctx.translate(tg.x, tg.y);
        const pulse = 1 + Math.sin(tg.phase) * 0.08;
        ctx.scale(pulse, 1 / pulse);

        // Tentacles
        ctx.strokeStyle = tg.hitFlash > 0.2 ? '#ffffff' : tg.hue;
        ctx.lineWidth = 2.6;
        ctx.globalAlpha = 0.72;
        for (let tent = -2; tent <= 2; tent++) {
          ctx.beginPath();
          ctx.moveTo(tent * 5, 4);
          ctx.quadraticCurveTo(
            tent * 7 + Math.sin(tg.phase + tent) * 7,
            18,
            tent * 5 + Math.cos(tg.phase + tent) * 5,
            30
          );
          ctx.stroke();
        }
        ctx.globalAlpha = 1;

        // Dome
        ctx.fillStyle = tg.hitFlash > 0.2 ? '#ffffff' : tg.hue;
        ctx.shadowColor = tg.hue;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(0, 2, tg.r, Math.PI, 0);
        ctx.closePath();
        ctx.fill();

        // Cute glowing eyes
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(-6, -4, 2.7, 0, Math.PI * 2);
        ctx.arc(6, -4, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-7, -5, 1.1, 0, Math.PI * 2);
        ctx.arc(5, -5, 1.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Render the Mythic Hero Fish with full Golden Aura & Orbiting Pearls / Solar Petals!
      drawCustomizedPlayerFish(
        ctx,
        heroX,
        heroY,
        aimAngle,
        t * 8,
        heroRecoil,
        muzzleFlash,
        appearance,
        1.55
      );

      // Impact sparks & shockwave rings
      for (const sp of sparks) {
        const a = Math.max(0, sp.life / sp.maxLife);
        ctx.save();
        ctx.globalAlpha = a;
        if (sp.ring) {
          ctx.strokeStyle = sp.color;
          ctx.lineWidth = 3.5 * a;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.fillStyle = sp.color;
          ctx.shadowColor = sp.color;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Floating perk callouts
      for (const tx of texts) {
        const a = Math.max(0, tx.life / tx.maxLife);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.font = '900 13px "Fredoka", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#020617';
        ctx.lineWidth = 3.5;
        ctx.strokeText(tx.text, tx.x, tx.y);
        ctx.fillStyle = tx.color;
        ctx.fillText(tx.text, tx.x, tx.y);
        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [is5x5, isSponge, isPl]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl overflow-hidden rounded-3xl border-2 border-amber-300/80 bg-gradient-to-b from-[#07264a] via-[#051a36] to-[#031024] p-4 sm:p-5 text-white shadow-[0_28px_80px_rgba(2,12,27,0.9)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
              {isPl
                ? 'PODGLĄD MITYCZNEJ NAGRODY W AKCJI'
                : 'MYTHIC REWARD LIVE ACTION PREVIEW'}
            </p>
            <h3 className="font-display text-lg sm:text-xl font-black text-white">
              {isSponge
                ? isPl
                  ? 'Gąbek Kanciastoporty · Bohater Ananasowej Rafy (10×10)'
                  : 'Square Sponge Hero · Pineapple Reef Champion (10×10)'
                : is5x5
                ? isPl
                  ? 'Słoneczny Błazenek · Duch Anemona (5×5)'
                  : 'Solar Clownfish · Anemone Spirit (5×5)'
                : isPl
                ? 'Królewska Dory · Władczyni Prądów (10×10)'
                : 'Sovereign Dory · Tidal Empress (10×10)'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/25 bg-rose-500 text-white hover:bg-rose-400 cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Quick Live Switcher between all 3 Mythic Heroes */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onSwitchAlbum('dory10x10')}
            className={`flex h-9 items-center justify-center gap-1 rounded-xl border text-[11px] sm:text-xs font-extrabold cursor-pointer transition-all ${
              album === 'dory10x10'
                ? 'border-amber-300 bg-gradient-to-r from-amber-300 via-yellow-300 to-sky-300 text-slate-950'
                : 'border-white/20 bg-white/8 text-sky-100 hover:bg-white/15'
            }`}
          >
            <Crown className="h-3.5 w-3.5 shrink-0" />
            {isPl ? 'Dory (10×10)' : 'Dory (10×10)'}
          </button>
          <button
            type="button"
            onClick={() => onSwitchAlbum('doryFriends5x5')}
            className={`flex h-9 items-center justify-center gap-1 rounded-xl border text-[11px] sm:text-xs font-extrabold cursor-pointer transition-all ${
              is5x5
                ? 'border-amber-300 bg-gradient-to-r from-orange-300 via-amber-300 to-emerald-300 text-slate-950'
                : 'border-white/20 bg-white/8 text-sky-100 hover:bg-white/15'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            {isPl ? 'Błazenek (5×5)' : 'Clownfish (5×5)'}
          </button>
          <button
            type="button"
            onClick={() => onSwitchAlbum('sponge10x10')}
            className={`flex h-9 items-center justify-center gap-1 rounded-xl border text-[11px] sm:text-xs font-extrabold cursor-pointer transition-all ${
              isSponge
                ? 'border-yellow-200 bg-gradient-to-r from-yellow-300 via-amber-300 to-lime-300 text-slate-950'
                : 'border-white/20 bg-white/8 text-sky-100 hover:bg-white/15'
            }`}
          >
            <Home className="h-3.5 w-3.5 shrink-0" />
            {isPl ? 'Gąbek (10×10)' : 'Sponge (10×10)'}
          </button>
        </div>

        {/* Interactive 60 FPS Battle Stage Canvas */}
        <div className="relative mt-3 overflow-hidden rounded-2xl border-2 border-cyan-300/60 bg-slate-950 shadow-inner">
          <canvas
            ref={canvasRef}
            onPointerMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              pointerRef.current = {
                x: ((e.clientX - rect.left) / rect.width) * 620,
                y: ((e.clientY - rect.top) / rect.height) * 350,
                active: true,
              };
            }}
            onPointerLeave={() => {
              pointerRef.current.active = false;
            }}
            onClick={() => {
              soundEngine.playShoot();
              burstTriggerRef.current += 1;
            }}
            className="block aspect-[620/350] w-full cursor-crosshair"
          />
          <div className="pointer-events-none absolute bottom-2 left-2.5 right-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
            <span className="rounded-lg bg-slate-950/75 px-2.5 py-1 text-cyan-200 backdrop-blur-xs">
              {isPl
                ? 'Poruszaj kursorem, aby celować · Kliknij na ocean, aby użyć Mitycznej Salwy!'
                : 'Move pointer to aim · Click ocean to unleash a Mythic Super Burst!'}
            </span>
            <span className="rounded-lg bg-amber-300/95 px-2.5 py-1 font-extrabold text-slate-950">
              {is5x5
                ? isPl
                  ? 'Aura Słoneczna + 5 Płatków'
                  : 'Solar Aura + 5 Petals'
                : isPl
                ? 'Złota Aura + 3 Perły'
                : 'Golden Aura + 3 Pearls'}
            </span>
          </div>
        </div>

        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-xl bg-gradient-to-r from-amber-300 to-emerald-300 px-5 font-display text-xs sm:text-sm font-black text-slate-950 hover:brightness-105 cursor-pointer"
          >
            {isPl ? 'Zamknij podgląd' : 'Close Preview'}
          </button>
        </div>
      </div>
    </div>
  );
}
