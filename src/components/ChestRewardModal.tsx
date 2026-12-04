import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Crown,
  Fish,
  Puzzle,
  Shield,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import {
  ChestRewardResult,
  MAX_PERMANENT_UPGRADE_RANK,
  PermanentUpgradeId,
} from '../game/chestLoot';
import { getTranslations } from '../game/i18n';
import {
  PUZZLE_5X5_GRID_SIZE,
  PUZZLE_GRID_SIZE,
  PuzzleAlbumId,
  drawBlueTangPuzzleArtwork,
  drawDoryFriends5x5Artwork,
  drawSpongeReefPuzzleArtwork,
} from '../game/puzzle';
import { soundEngine } from '../game/sound';
import { FishAppearance, Language } from '../game/types';
import { FishPreviewCanvas } from './FishPreviewCanvas';

interface ChestRewardModalProps {
  reward: ChestRewardResult;
  fishAppearance: FishAppearance;
  language: Language;
  onEquipCosmetic: (reward: Extract<ChestRewardResult, { kind: 'cosmetic' }>) => void;
  onOpenPuzzle: (album: PuzzleAlbumId) => void;
  onContinue: () => void;
}

function PuzzlePiecePreview({
  album,
  pieceIndex,
}: {
  album: PuzzleAlbumId;
  pieceIndex: number | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 220;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const grid = album === 'doryFriends5x5' ? PUZZLE_5X5_GRID_SIZE : PUZZLE_GRID_SIZE;
    const cell = size / grid;

    // Draw full artwork dimmed slightly, then highlight the newly won puzzle piece in full brightness!
    if (album === 'doryFriends5x5') {
      drawDoryFriends5x5Artwork(ctx, size);
    } else if (album === 'sponge10x10') {
      drawSpongeReefPuzzleArtwork(ctx, size);
    } else {
      drawBlueTangPuzzleArtwork(ctx, size);
    }

    if (pieceIndex !== null) {
      const col = pieceIndex % grid;
      const row = Math.floor(pieceIndex / grid);
      const px = col * cell;
      const py = row * cell;

      // Dim non-won cells with dark comic halftone veil
      ctx.save();
      ctx.fillStyle = 'rgba(2, 12, 24, 0.72)';
      ctx.beginPath();
      ctx.rect(0, 0, size, size);
      ctx.rect(px, py, cell, cell);
      ctx.fill('evenodd');

      // Subtle grid lines
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
      ctx.lineWidth = 1;
      for (let i = 1; i < grid; i++) {
        ctx.beginPath();
        ctx.moveTo(i * cell, 0);
        ctx.lineTo(i * cell, size);
        ctx.moveTo(0, i * cell);
        ctx.lineTo(size, i * cell);
        ctx.stroke();
      }

      // Bright golden comic frame around the won tile!
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.strokeRect(px + 1, py + 1, cell - 2, cell - 2);
      ctx.restore();
    }
  }, [album, pieceIndex]);

  return (
    <div className="comic-panel-sm relative mx-auto h-[176px] w-[176px] overflow-hidden rounded-xl bg-slate-950">
      <canvas ref={canvasRef} className="h-full w-full" />
      {pieceIndex !== null && (
        <span className="comic-caption absolute right-1.5 bottom-1.5 rounded bg-amber-300 px-1.5 py-0.5 font-mono-tabular text-[11px] font-black text-slate-950">
          #{pieceIndex + 1}
        </span>
      )}
    </div>
  );
}

function PermanentUpgradeIcon({
  id,
  className,
}: {
  id: PermanentUpgradeId;
  className?: string;
}) {
  if (id === 'damage') return <Swords className={className} />;
  if (id === 'fireRate') return <Zap className={className} />;
  if (id === 'fortressHp') return <Shield className={className} />;
  if (id === 'droneFish') return <Fish className={className} />;
  return <Sparkles className={className} />;
}

export function ChestRewardModal({
  reward,
  fishAppearance,
  language,
  onEquipCosmetic,
  onOpenPuzzle,
  onContinue,
}: ChestRewardModalProps) {
  const t = getTranslations(language);
  const [equipped, setEquipped] = useState(false);

  const isCosmetic = reward.kind === 'cosmetic';
  const isUpgrade = reward.kind === 'combat_upgrade';

  const rarityBannerText = isCosmetic
    ? t.chestRarityCosmetic
    : isUpgrade
    ? t.chestRarityUpgrade
    : t.chestRarityPuzzle;

  const comicSfxText = isCosmetic
    ? t.chestComicSfxCosmetic
    : isUpgrade
    ? t.chestComicSfxUpgrade
    : t.chestComicSfxPuzzle;

  const frameGradient = isCosmetic
    ? 'from-[#2e1065] via-[#4a044e] to-[#78350f]'
    : isUpgrade
    ? 'from-[#064e3b] via-[#0c4a6e] to-[#451a03]'
    : 'from-[#082f49] via-[#0c4a6e] to-[#042f2e]';

  const badgeBg = isCosmetic
    ? 'bg-gradient-to-r from-amber-300 via-fuchsia-300 to-yellow-300 text-slate-950'
    : isUpgrade
    ? 'bg-gradient-to-r from-emerald-300 via-amber-300 to-yellow-300 text-slate-950'
    : 'bg-gradient-to-r from-sky-300 to-cyan-200 text-slate-950';

  const sfxBg = isCosmetic
    ? 'bg-fuchsia-500 text-amber-200'
    : isUpgrade
    ? 'bg-amber-400 text-slate-950'
    : 'bg-yellow-300 text-slate-950';

  const previewAppearance: FishAppearance = isCosmetic
    ? {
        ...fishAppearance,
        [reward.slot]: reward.value,
      }
    : fishAppearance;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#020d17]/65 p-3 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="chest-reward-heading"
    >
      <div
        className={`animate-comic-pop comic-panel relative w-full max-w-md overflow-hidden rounded-2xl bg-gradient-to-br ${frameGradient} p-5 sm:p-6 text-center`}
      >
        {/* Comic Halftone Texture */}
        <div className="comic-halftone-light pointer-events-none absolute inset-0 opacity-60" />

        {/* Rotating Comic Sunburst Rays Behind Reward */}
        <svg
          viewBox="0 0 400 400"
          aria-hidden="true"
          className="animate-comic-spin pointer-events-none absolute top-1/2 left-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 opacity-20"
        >
          {Array.from({ length: 16 }).map((_, idx) => {
            const a0 = (idx / 16) * Math.PI * 2;
            const a1 = a0 + Math.PI / 28;
            const x1 = 200 + Math.cos(a0) * 240;
            const y1 = 200 + Math.sin(a0) * 240;
            const x2 = 200 + Math.cos(a1) * 240;
            const y2 = 200 + Math.sin(a1) * 240;
            return (
              <polygon
                key={idx}
                points={`200,200 ${x1},${y1} ${x2},${y2}`}
                fill={isCosmetic ? '#fde047' : isUpgrade ? '#6ee7b7' : '#7dd3fc'}
              />
            );
          })}
        </svg>

        {/* Top-Right Slanted Comic SFX Burst Badge */}
        <div
          className={`animate-comic-burst comic-caption absolute top-3 right-3 z-20 rounded-lg px-2.5 py-1 font-display text-xs font-black tracking-wider uppercase ${sfxBg}`}
        >
          {comicSfxText}
        </div>

        <div className="relative z-10 flex flex-col items-center">
          {/* Comic Rarity Header Strip */}
          <div
            className={`comic-caption -rotate-1 rounded-lg px-3 py-1 font-display text-[11px] sm:text-xs font-black tracking-wide uppercase ${badgeBg}`}
          >
            {rarityBannerText}
          </div>

          {/* Centerpiece Content Based on Reward Tier */}
          {reward.kind === 'puzzle' && (
            <>
              <h2
                id="chest-reward-heading"
                className="comic-title-ink mt-3 font-display text-2xl sm:text-3xl font-black text-amber-200"
              >
                {reward.justUnlockedSkin
                  ? reward.album === 'doryFriends5x5'
                    ? t.puzzle5x5AllDoneBanner
                    : t.puzzleAllDoneBanner
                  : reward.pieceIndex !== null
                  ? t.puzzleNewPieceBanner(
                      reward.pieceIndex + 1,
                      reward.unlockedCount,
                      reward.totalPieces
                    )
                  : reward.album === 'doryFriends5x5'
                  ? t.puzzle5x5AllDoneBanner
                  : t.puzzleAllDoneBanner}
              </h2>

              <div className="mt-4">
                <PuzzlePiecePreview
                  album={reward.album}
                  pieceIndex={reward.pieceIndex}
                />
              </div>

              {/* Album Progress Bar */}
              <div className="comic-panel-sm mt-4 w-full rounded-xl bg-slate-950/75 px-3.5 py-2.5 text-left">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-sky-200">
                    {reward.album === 'doryFriends5x5'
                      ? t.puzzleTab5x5
                      : t.puzzleTab10x10}
                  </span>
                  <span className="font-mono-tabular text-amber-300">
                    {reward.unlockedCount} / {reward.totalPieces}
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full border border-slate-700 bg-slate-900">
                  <div
                    className="h-full bg-gradient-to-r from-sky-400 via-cyan-300 to-amber-300 transition-all duration-300"
                    style={{
                      width: `${Math.min(
                        100,
                        (reward.unlockedCount / Math.max(1, reward.totalPieces)) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </>
          )}

          {reward.kind === 'combat_upgrade' && (
            <>
              <h2
                id="chest-reward-heading"
                className="comic-title-ink mt-3 font-display text-2xl sm:text-3xl font-black text-emerald-200"
              >
                {t.permanentUpgrades[reward.upgradeId].title}
              </h2>

              {/* Bold Comic Emblem */}
              <div className="comic-panel mt-4 flex h-28 w-28 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 via-yellow-400 to-emerald-400 text-slate-950">
                <PermanentUpgradeIcon id={reward.upgradeId} className="h-14 w-14" />
              </div>

              <div className="comic-panel-sm mt-4 w-full rounded-xl bg-slate-950/80 px-4 py-3">
                <p className="font-display text-base sm:text-lg font-extrabold text-amber-300">
                  {t.permanentUpgrades[reward.upgradeId].effect(reward.newRank)}
                </p>
                <p className="mt-1 text-xs font-semibold text-emerald-200">
                  {t.chestPermanentTag}
                </p>

                {/* Rank Progress Pips 1..5 */}
                <div className="mt-3 flex items-center justify-center gap-1.5">
                  {Array.from({ length: MAX_PERMANENT_UPGRADE_RANK }).map((_, idx) => {
                    const filled = idx < reward.newRank;
                    return (
                      <div
                        key={idx}
                        className={`h-3 flex-1 rounded-sm border-2 border-[#020617] ${
                          filled
                            ? 'bg-gradient-to-r from-emerald-400 to-amber-300'
                            : 'bg-slate-800'
                        }`}
                      />
                    );
                  })}
                  <span className="ml-1.5 font-mono-tabular text-xs font-black text-white">
                    {t.level} {reward.newRank}/{reward.maxRank}
                  </span>
                </div>
              </div>
            </>
          )}

          {reward.kind === 'cosmetic' && (
            <>
              <h2
                id="chest-reward-heading"
                className="comic-title-ink mt-3 font-display text-2xl sm:text-3xl font-black text-amber-200"
              >
                {t.chestCosmeticNames[reward.cosmeticId].title}
              </h2>

              <div className="comic-panel-sm relative mt-4 overflow-hidden rounded-2xl bg-[#041d2e]">
                <FishPreviewCanvas
                  appearance={previewAppearance}
                  size="md"
                />
                <span className="comic-caption absolute top-2 left-2 inline-flex items-center gap-1 rounded bg-amber-300 px-2 py-0.5 text-[10px] font-black text-slate-950">
                  <Crown className="h-3 w-3" />
                  1% MYTHIC
                </span>
              </div>

              <div className="comic-panel-sm mt-3.5 w-full rounded-xl bg-slate-950/80 px-4 py-2.5">
                <p className="text-xs sm:text-sm font-semibold text-amber-100">
                  {t.chestCosmeticNames[reward.cosmeticId].desc}
                </p>
              </div>
            </>
          )}

          {/* Action Buttons */}
          <div className="mt-5 flex w-full flex-col gap-2">
            {reward.kind === 'cosmetic' && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onEquipCosmetic(reward);
                  setEquipped(true);
                }}
                className={`comic-panel-sm inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl font-display text-sm sm:text-base font-black transition-transform active:translate-y-0.5 cursor-pointer whitespace-nowrap ${
                  equipped
                    ? 'bg-emerald-400 text-slate-950'
                    : 'bg-gradient-to-r from-amber-300 via-yellow-300 to-fuchsia-300 text-slate-950 hover:brightness-105'
                }`}
              >
                {equipped ? (
                  <>
                    <Check className="h-4 w-4 shrink-0" />
                    {t.chestEquippedBtn}
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 shrink-0" />
                    {t.chestEquipNowBtn}
                  </>
                )}
              </button>
            )}

            {reward.kind === 'puzzle' && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onOpenPuzzle(reward.album);
                }}
                className="comic-panel-sm inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-sky-400 font-display text-xs sm:text-sm font-black text-slate-950 hover:bg-sky-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Puzzle className="h-4 w-4 shrink-0" />
                {t.openPuzzleBtn}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onContinue();
              }}
              className="comic-panel-sm inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-300 font-display text-sm sm:text-base font-black text-slate-950 hover:brightness-105 transition-all cursor-pointer whitespace-nowrap"
            >
              {t.chestContinueBtn}
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
